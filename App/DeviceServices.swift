import CuvenGame
import LinkPresentation
import SwiftUI
import UIKit

/// What the frame around the game has to know: see `Attention`.
@Observable final class ScreenState { var attention = Attention.relaxed }

/// The device side of the game: sound, haptics, storage, sharing, network.
final class DeviceServices: NSObject, Services {
    weak var host: GameController?
    let screen = ScreenState()
    private let box = SoundBox()
    private lazy var session = URLSession(configuration: configuration, delegate: nil, delegateQueue: .main)
    private var configuration: URLSessionConfiguration {
        let c = URLSessionConfiguration.ephemeral                                          // no cookies, no cache, nothing stays on the device
        c.timeoutIntervalForRequest = 10; c.waitsForConnectivity = false; c.httpAdditionalHeaders = ["User-Agent": "CuvenHamburger"]
        return c
    }

    var language: Language { Bundle.main.preferredLocalizations.first?.hasPrefix("zh") == true ? .zh : .en }
    var reduceMotion: Bool { UIAccessibility.isReduceMotionEnabled }
    let canVibrate = UIDevice.current.userInterfaceIdiom == .phone

    func active(_ on: Bool) { box.active(on) }
    func play(_ sound: String, volume: Double, rate: Double, pan: Double) { box.play(sound, volume: Float(volume), rate: Float(rate), pan: Float(pan)) }
    func loop(_ sound: String, volume: Double, rate: Double) { box.loop(sound, volume: Float(volume), rate: Float(rate)) }
    func music(_ track: String?, fade: Double, then next: String?) { box.music(track, fade: fade, then: next) }
    func setVolumes(sound: Double, music: Double) { box.setVolumes(sound: Float(sound), music: Float(music)) }

    private let light = UIImpactFeedbackGenerator(style: .light), soft = UIImpactFeedbackGenerator(style: .soft), medium = UIImpactFeedbackGenerator(style: .medium), heavy = UIImpactFeedbackGenerator(style: .heavy), notice = UINotificationFeedbackGenerator()
    func feel(_ h: Haptic) {
        switch h {
        case .tap: light.impactOccurred(); light.prepare()
        case .soft: soft.impactOccurred(); soft.prepare()
        case .thud: medium.impactOccurred(); medium.prepare()
        case .heavy: heavy.impactOccurred(); heavy.prepare()
        case .success: notice.notificationOccurred(.success)
        case .warning: notice.notificationOccurred(.warning)
        case .error: notice.notificationOccurred(.error)
        }
    }

    func attention(_ a: Attention) {
        guard a != screen.attention else { return }
        screen.attention = a; UIApplication.shared.isIdleTimerDisabled = a != .relaxed
    }

    func load(_ key: String) -> String? { UserDefaults.standard.string(forKey: key) }
    func save(_ key: String, _ value: String?) { UserDefaults.standard.set(value, forKey: key) }

    func share(_ text: String, link: String, from button: CGRect) {
        guard let host, host.presentedViewController == nil else { return }
        let sheet = UIActivityViewController(activityItems: [Invitation(text, link), Invitation.Link(link)], applicationActivities: nil), all = host.view.bounds
        sheet.popoverPresentationController?.sourceView = host.view                         // on wide screens the sheet is a bubble that points at the button
        sheet.popoverPresentationController?.sourceRect = button.isNull ? CGRect(x: all.midX, y: all.midY, width: 1, height: 1) : CGRect(x: button.minX, y: all.height - button.maxY, width: button.width, height: button.height)
        host.present(sheet, animated: true)
    }
    func copy(_ text: String) { UIPasteboard.general.string = text }
    func openLink(_ link: String) { if let url = URL(string: link) { UIApplication.shared.open(url) } }
    func announce(_ text: String) { UIAccessibility.post(notification: .announcement, argument: text) }

    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) {
        guard let url = URL(string: url) else { return answer(0, "") }
        var r = URLRequest(url: url); r.httpMethod = "POST"; r.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        Task {
            do {
                let (data, response) = try await session.data(for: r)
                answer((response as? HTTPURLResponse)?.statusCode ?? 0, String(decoding: data, as: UTF8.self))
            } catch { answer(0, "") }
        }
    }
    func socket(_ url: String, token: String, _ event: @escaping @MainActor (SocketEvent) -> Void) -> any SocketLine {
        guard let url = URL(string: url) else { event(.closed(status: 0, code: 0, body: "")); return DeadLine() }
        var r = URLRequest(url: url); r.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        return Socket(r, configuration, event)
    }
}

/// The invitation: a text that contains the link. In the head of the share sheet it shows the name of the room and the icon.
private final class Invitation: NSObject, UIActivityItemSource {
    /// WeChat, QQ, DingTalk and Lark take a link but no text; AirDrop opens a link at once. Everybody else gets the text, and not the link a second time.
    static func wantsLink(_ type: UIActivity.ActivityType?) -> Bool {
        guard let type else { return false }
        return type == .airDrop || ["tencent", "laiwang", "dingtalk", "lark", "feishu"].contains { type.rawValue.lowercased().contains($0) }
    }
    final class Link: NSObject, UIActivityItemSource {
        private let link: URL
        init(_ link: String) { self.link = URL(string: link) ?? URL(filePath: "/") }
        func activityViewControllerPlaceholderItem(_ controller: UIActivityViewController) -> Any { link }
        func activityViewController(_ controller: UIActivityViewController, itemForActivityType type: UIActivity.ActivityType?) -> Any? { wantsLink(type) ? link : nil }
    }
    private let text: String, link: String
    init(_ text: String, _ link: String) { self.text = text; self.link = link }
    func activityViewControllerPlaceholderItem(_ controller: UIActivityViewController) -> Any { text }
    func activityViewController(_ controller: UIActivityViewController, itemForActivityType type: UIActivity.ActivityType?) -> Any? { Self.wantsLink(type) ? nil : text }
    func activityViewController(_ controller: UIActivityViewController, subjectForActivityType type: UIActivity.ActivityType?) -> String { "Cuven Hamburger" }
    func activityViewControllerLinkMetadata(_ controller: UIActivityViewController) -> LPLinkMetadata? {
        let m = LPLinkMetadata(); m.title = text.split(separator: "\n").first.map(String.init); m.originalURL = URL(string: link)
        if let icon = UIImage(named: "ShareIcon") { m.iconProvider = NSItemProvider(object: icon) }
        return m
    }
}

private final class DeadLine: SocketLine { func send(_ text: String) {}; func close() {} }

/// One WebSocket. Reports `closed` exactly once.
private final class Socket: NSObject, SocketLine, URLSessionWebSocketDelegate {
    private var session: URLSession!, task: URLSessionWebSocketTask!, event: ((SocketEvent) -> Void)?
    init(_ request: URLRequest, _ configuration: URLSessionConfiguration, _ event: @escaping @MainActor (SocketEvent) -> Void) {
        self.event = event; super.init()
        session = URLSession(configuration: configuration, delegate: self, delegateQueue: .main)
        task = session.webSocketTask(with: request); task.maximumMessageSize = 64 * 1024; task.resume()
        listen()
    }
    private func listen() {
        Task { [weak self] in
            while let task = self?.task {
                do {
                    let m = try await task.receive()
                    if case .string(let s) = m { self?.event?(.text(s)) }
                } catch { self?.ended(); return }
            }
        }
    }
    private func ended() {
        guard let e = event else { return }
        event = nil
        let status = (task.response as? HTTPURLResponse)?.statusCode ?? 0
        e(.closed(status: status == 101 ? 0 : status, code: task.closeCode.rawValue, body: "")); session.finishTasksAndInvalidate()
    }
    func send(_ text: String) { task.send(.string(text)) { _ in } }                          // a broken line shows up in `receive`
    func close() { event = nil; task.cancel(with: .normalClosure, reason: nil); session.finishTasksAndInvalidate() }

    nonisolated func urlSession(_ session: URLSession, webSocketTask: URLSessionWebSocketTask, didOpenWithProtocol protocol: String?) {
        MainActor.assumeIsolated { event?(.open) }
    }
    nonisolated func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: (any Error)?) {
        MainActor.assumeIsolated { ended() }
    }
}

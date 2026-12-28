import CuvenGame
import UIKit

/// The device side of the game: sound, haptics, storage, sharing, network.
final class DeviceServices: NSObject, Services {
    weak var host: GameController?
    private let box = SoundBox()
    private lazy var session = URLSession(configuration: configuration, delegate: nil, delegateQueue: .main)
    private var configuration: URLSessionConfiguration {
        let c = URLSessionConfiguration.ephemeral                                          // no cookies, no cache, nothing stays on the device
        c.timeoutIntervalForRequest = 10; c.waitsForConnectivity = false; c.httpAdditionalHeaders = ["User-Agent": "CuvenHamburger"]
        return c
    }

    var language: Language { Bundle.main.preferredLocalizations.first?.hasPrefix("zh") == true ? .zh : .en }
    var reduceMotion: Bool { UIAccessibility.isReduceMotionEnabled }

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

    func load(_ key: String) -> String? { UserDefaults.standard.string(forKey: key) }
    func save(_ key: String, _ value: String?) { UserDefaults.standard.set(value, forKey: key) }

    func share(_ text: String, link: String) {
        guard let host, host.presentedViewController == nil else { return }
        var items: [Any] = [text]; if let url = URL(string: link) { items.append(url) }
        let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = host.view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 1, height: 1)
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

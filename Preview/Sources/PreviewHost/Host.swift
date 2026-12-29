// What the web page can call. Two files on purpose: a single file would be compiled as a script, and its globals would never be set up.
import CuvenCore
import CuvenGame
import SpriteKit

// MARK: The page calls these.

final class WebServices: Services {
    var language = Language.zh, reduceMotion = false, isTrial = false
    var canVibrate: Bool { min(view.bounds.width, view.bounds.height) < 700 }
    private var store: [String: String] = [:], lines: [Int: WebLine] = [:], posts: [Int: (Int, String) -> Void] = [:], next = 1
    private func call(_ kind: Int32, _ text: String) { withText(text) { js_service(kind, $0, $1) } }
    func play(_ sound: String, volume: Double, rate: Double, pan: Double) { call(1, "\(sound)|\(volume)|\(rate)|\(pan)") }
    func loop(_ sound: String, volume: Double, rate: Double) { call(2, "\(sound)|\(volume)|\(rate)") }
    func music(_ track: String?, fade: Double, then next: String?, at time: Double?) { call(3, "\(track ?? "")|\(fade)|\(next ?? "")|\(time.map { "\($0)" } ?? "")") }
    func hush(_ seconds: Double) { call(17, "\(seconds)") }
    func setVolumes(sound: Double, music: Double) { call(4, "\(sound)|\(music)") }
    func feel(_ h: Haptic, strength: Double) { call(5, "\(h)|\(rounded(strength))") }
    /// Written when it begins, when it has changed by a fifth, and when it ends (strength 0).
    private var held: (h: Haptic, strength: Double)?
    func hold(_ h: Haptic?, strength: Double) {
        if let old = held, old.h != h { call(5, "\(old.h)|hold|0") } else if let old = held, abs(old.strength - strength) < 0.2 { return }
        held = h.map { ($0, strength) }
        if let h { call(5, "\(h)|hold|\(rounded(strength))") }
    }
    private func rounded(_ x: Double) -> Double { (x * 100).rounded() / 100 }
    func attention(_ a: Attention) { call(15, "\(a)") }
    func load(_ key: String) -> String? { store[key] }
    func save(_ key: String, _ value: String?) { store[key] = value; call(6, value == nil ? key : "\(key)=\(value!)") }
    func preload(_ key: String, _ value: String) { store[key] = value }
    func share(_ text: String, link: String, from: CGRect) { call(7, "\(text) \(link)") }
    private var copied: String?
    func copy(_ text: String) { copied = text; call(8, text) }
    func pace(_ isLively: Bool) {}
    func pasted() -> String? { copied }
    func openLink(_ link: String) { call(9, link) }
    func announce(_ text: String) { call(10, text) }
    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) { posts[next] = answer; call(11, "\(next)|\(url)|\(token)"); next += 1 }
    func socket(_ url: String, token: String, _ event: @escaping @MainActor (SocketEvent) -> Void) -> any SocketLine {
        let l = WebLine(id: next, event: event) { [unowned self] k, t in call(k, t) }
        lines[next] = l; call(12, "\(next)|\(url)|\(token)"); next += 1; return l
    }
    func answer(_ text: String) {                                             // "post|id|status|body", "open|id", "text|id|…", "closed|id|status|code|body"
        let p = text.split(separator: "|", maxSplits: 2, omittingEmptySubsequences: false).map(String.init); guard p.count >= 2, let id = Int(p[1]) else { return }
        let rest = p.count > 2 ? p[2] : ""
        switch p[0] {
        case "post": let q = rest.split(separator: "|", maxSplits: 1, omittingEmptySubsequences: false).map(String.init); let f = posts.removeValue(forKey: id); f?(Int(q[0]) ?? 0, q.count > 1 ? q[1] : "")
        case "open": lines[id]?.event(.open)
        case "text": lines[id]?.event(.text(rest))
        case "closed": let q = rest.split(separator: "|", maxSplits: 2, omittingEmptySubsequences: false).map(String.init); let l = lines.removeValue(forKey: id); l?.event(.closed(status: Int(q[0]) ?? 0, code: q.count > 1 ? Int(q[1]) ?? 0 : 0, body: q.count > 2 ? q[2] : ""))
        default: break
        }
    }
}
final class WebLine: SocketLine {
    let id: Int, event: (SocketEvent) -> Void, call: (Int32, String) -> Void
    init(id: Int, event: @escaping (SocketEvent) -> Void, call: @escaping (Int32, String) -> Void) { self.id = id; self.event = event; self.call = call }
    func send(_ text: String) { call(13, "\(id)|\(text)") }
    func close() { call(14, "\(id)") }
}

let canvas = WebCanvas(), services = WebServices(), view = SKView(frame: .zero)
var stage: Stage?

/// JavaScript writes UTF-8 into this buffer and then calls `receive` or `command`.
private var buffer = UnsafeMutablePointer<UInt8>.allocate(capacity: 1 << 16)
private func taken(_ n: Int32) -> String { String(decoding: UnsafeBufferPointer(start: buffer, count: Int(n)), as: UTF8.self) }
@_cdecl("alloc") func alloc() -> UnsafeMutablePointer<UInt8> { buffer }

@_cdecl("boot") func boot(_ w: Double, _ h: Double, _ top: Double, _ left: Double, _ bottom: Double, _ right: Double) {
    SKAction.complain = { t in MainActor.assumeIsolated { services.announce("COMPLAINT " + t) } }
    SKHost.fetch = { name, done in let id = withText(name) { js_bring($0, $1) }; if id == 0 { done() } else { awaited[id] = done } }; SKHost.drop = { withText($0) { js_drop($0, $1) } }
    SKHost.canvas = canvas; view.resize(CGSize(width: w, height: h), safe: UIEdgeInsets(top: top, left: left, bottom: bottom, right: right))
    let s = Stage(size: view.bounds.size, services: services) { Game.firstScreen($0) }
    stage = s; view.presentScene(s)
}
@_cdecl("resize") func resize(_ w: Double, _ h: Double, _ top: Double, _ left: Double, _ bottom: Double, _ right: Double) {
    view.resize(CGSize(width: w, height: h), safe: UIEdgeInsets(top: top, left: left, bottom: bottom, right: right)); stage?.refreshWindow()
}
@_cdecl("tick") func tick(_ time: Double, _ paint: Int32) { view.frame(at: time); if paint != 0 { view.draw(canvas) } }
/// What is there, without a step of the game: so iOS shows a window that has just been turned.
@_cdecl("paint") func paint() { view.draw(canvas) }
@_cdecl("pointer") func pointer(_ phase: Int32, _ id: Int32, _ x: Double, _ y: Double, _ time: Double) {
    view.touch([UITouchPhase.began, .moved, .ended, .cancelled][Int(phase)], id: Int(id), x: x, y: y, time: time)
}
/// Writes the state of the game into the buffer and returns its length.
@_cdecl("probe") func probe() -> Int32 {
    guard let stage else { return 0 }
    let u = Array(Probe.state(stage).utf8.prefix(1 << 16)); for (i, b) in u.enumerated() { buffer[i] = b }
    return Int32(u.count)
}
/// Sheets of pictures that are on their way.
private var awaited: [Int32: @Sendable () -> Void] = [:]
@_cdecl("brought") func brought(_ id: Int32) { awaited.removeValue(forKey: id)?() }
@_cdecl("receive") func receive(_ n: Int32) { services.answer(taken(n)) }
/// "set key=value" and "trial 1" before boot, "lang en", "calm 1", "active 0", or anything that `Game.debug` understands.
@_cdecl("command") func command(_ n: Int32) {
    let c = taken(n), p = c.split(separator: " ", maxSplits: 1).map(String.init)
    switch p.first {
    case "set": let kv = p[1].split(separator: "=", maxSplits: 1).map(String.init); services.preload(kv[0], kv.count > 1 ? kv[1] : "")
    case "lang": services.language = Language(rawValue: p[1]) ?? .zh
    case "calm": services.reduceMotion = p[1] == "1"
    case "trial": services.isTrial = p[1] == "1"
    case "active": stage?.active(p[1] == "1")
    case "asleep": stage?.asleep(p[1] == "1")
    case "facts": if let stage { stage.put(FactsScreen()); stage.screen?.appeared() }
    default: if let stage { Game.debug(c, stage) }
    }
}

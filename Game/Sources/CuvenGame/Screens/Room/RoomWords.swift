import CuvenCore
import SpriteKit

/// Words that only the room needs.
enum RoomWords {
    /// On the big board: one or two words, dots follow while something is awaited. VoiceOver says the long sentences of `Say`.
    static let opening = Phrase("正在开门", "Opening"), wait = Phrase("等朋友来", "Waiting"), hold = Phrase("等朋友回来", "Hold on"), lost = Phrase("正在重连", "Reconnecting"), start = Phrase("开打！", "Here we go!")
    static let lostLong = Phrase("网断了，正在连回来。", "No signal. Reconnecting.")
    /// Under a name plate.
    static let empty = Phrase("还没来", "Not here yet"), choosing = Phrase("还在挑人物", "Still choosing"), away = Phrase("离开了一下", "Stepped out"), learning = Phrase("在学做汉堡，马上来", "Taking a quick lesson"), coming = Phrase("马上来", "On the way"), offline = Phrase("掉线了", "Offline"), updating = Phrase("在更新游戏", "Updating the game")
    /// On the strip under the ticket.
    static let left = Phrase("朋友走了，可以再发一次", "Your friend left. Send it again?"), hisOld = Phrase("朋友要先更新，房间给你们留着", "Your friend must update. The room stays open.")
    /// The noses meet because I have come in, not my friend.
    static let met = Phrase("碰头了！", "There you are!")
    static let friendReady = Phrase("朋友准备好了", "Your friend is ready")
    /// Who is ready cannot change his cook any more.
    static let first = Phrase("先点「再等等」再换人", "Tap “Not yet” to change")
    static let next = Phrase("下一个人物", "Next chef"), previous = Phrase("上一个人物", "Previous chef")
}

/// The big coral board at the top. It turns over when its words change (calm: they fade), and lets three dots jump while something is awaited.
final class RoomHeadline {
    let node = SKNode()
    private let board = Sprite.headlineCoral.node(), turn = SKNode()
    private var word: Lettering?, dots: [Lettering] = [], text = "", isWaiting = false, clock = 0.0
    /// Seconds for which the board is blank, and what it will say afterwards.
    private var quiet = 0.0, later: (text: String, isWaiting: Bool)?
    var isCalm = false
    init() { turn.addChild(board); node.addChild(turn) }

    /// Something louder is shouted in front of the board: its words make room.
    func rest(_ seconds: Double) { quiet = seconds; later = later ?? (text, isWaiting); text = ""; isWaiting = false; turn.removeAllActions(); turn.yScale = 1; turn.alpha = 1; write(false) }
    func say(_ s: String, dots: Bool, atOnce: Bool) {
        if quiet > 0 { later = (s, dots); return }
        guard s != text || dots != isWaiting else { return }
        text = s; isWaiting = dots
        if atOnce { write(dots) } else if isCalm {
            turn.run(.sequence([.fadeAlpha(to: 0.3, duration: 0.15), .call { [weak self] in self?.write(dots) }, .fadeIn(withDuration: 0.25)]), withKey: "turn")
        } else {
            turn.run(.sequence([SKAction.scaleY(to: 0.02, duration: 0.11).eased(Ease.into), .call { [weak self] in self?.write(dots) }, SKAction.scaleY(to: 1, duration: 0.34) { Ease.back($0, 3.2) }]), withKey: "turn")
        }
    }
    private func write(_ isWaiting: Bool) {
        word?.node.removeFromParent(); dots.forEach { $0.node.removeFromParent() }; dots = []
        let shade = Palette.hex(0x8E2B3B), l = Lettering(text, size: 84, color: Palette.foam, face: .hand, shadow: (shade, CGVector(dx: 5, dy: -5)), maxWidth: isWaiting ? 330 : 400), y: CGFloat = 0
        l.node.zPosition = 1; turn.addChild(l.node); word = l
        guard isWaiting else { l.node.position = CGPoint(x: -4, y: y); return }
        l.node.position = CGPoint(x: -34, y: y)
        for i in 0 ..< 3 {
            let d = Lettering(".", size: 84, color: Palette.foam, face: .digit, shadow: (shade, CGVector(dx: 5, dy: -5))); d.node.position = CGPoint(x: -34 + l.width / 2 + 20 + CGFloat(i) * 26, y: y); d.node.zPosition = 1
            dots.append(d); turn.addChild(d.node)
        }
    }
    func step(_ dt: Double) {
        clock += dt
        if quiet > 0 { quiet -= dt; if quiet <= 0, let next = later { later = nil; say(next.text, dots: next.isWaiting, atOnce: false) } }
        // calm: the dots appear one after the other instead of jumping
        for (i, d) in dots.enumerated() { if isCalm { d.node.alpha = Int(clock * 1.6) % 4 > i ? 1 : 0.25; continue }; let t = (clock * 1.1 - Double(i) * 0.16).truncatingRemainder(dividingBy: 1); d.node.position.y = t > 0 && t < 0.4 ? CGFloat(sin(t / 0.4 * .pi)) * 16 : 0 }
    }
}

/// One line on a strip of paper under the ticket: how the friend gets in, or why he cannot; for a few seconds also what has just happened.
final class RoomHint {
    let strip = Strip()
    var usual: String { didSet { if usual != oldValue, left <= 0 { text = usual; write(); strip.hop() } } }
    private var text = "", left = 0.0, width: CGFloat = 300, size: CGFloat = 14
    init(_ s: any Services) { usual = s.say(Say.Room.how); text = usual }
    func fit(width: CGFloat, size: CGFloat) { self.width = width; self.size = size; write() }
    func flash(_ s: String, seconds: Double) { left = seconds; text = s; write(); strip.hop() }
    func step(_ dt: Double) { if left > 0 { left -= dt; if left <= 0 { text = usual; write() } } }
    private func write() { strip.write(text, size: size, width: width) }
}

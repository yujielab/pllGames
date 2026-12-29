import CuvenCore
import SpriteKit

/// Words that only the room needs.
enum RoomWords {
    /// On the big board: one or two words, dots follow while something is awaited. VoiceOver says the long sentences of `Say`.
    static let opening = Phrase("正在开门", "Opening"), wait = Phrase("等朋友来", "Waiting"), hold = Phrase("等朋友回来", "Hold on"), lost = Phrase("正在重连", "Reconnecting"), start = Phrase("开打！", "Here we go!"), stake = Phrase("谁输谁戴面包盖！", "Loser wears the bun!")
    static let lostLong = Phrase("掉线了，正在连回来。", "Offline. Reconnecting.")
    /// My friend is at the door with an older game.
    static let holdOld = Phrase("等朋友更新", "Hold on")
    /// One of us is ready: whose turn it is.
    static let myTurn = Phrase("就等你了！", "Your turn!"), hisTurn = Phrase("就差朋友了", "Friend’s turn")
    /// Under a name plate.
    static let mean = Phrase("刚学会使坏！", "Just learned to prank!")
    /// For VoiceOver only.
    static let duck = Phrase("幸运小鸭：带上它，出餐更有劲", "Lucky duck: bring it along for a stronger push")
    static let empty = Phrase("还没来", "Not here yet"), gone = Phrase("走了", "Left"), choosing = Phrase("还在挑厨师", "Still choosing"), atResult = Phrase("还在看结果", "Still at the result"), away = Phrase("走开了", "Stepped out"), learning = Phrase("在学做汉堡，马上来", "In a quick lesson"), coming = Phrase("马上来", "On the way"), offline = Phrase("掉线了", "Offline"), updating = Phrase("正在更新", "Updating")
    /// On the strip under the ticket.
    static let elsewhere = Phrase("朋友切到别的 App 了，马上回来", "Your friend is in another app. Back any second."), noSignal = Phrase("朋友没信号，房间给你们留着", "No signal over there. The room stays open.")
    static let left = Phrase("朋友走了，可以再发一次", "Your friend left. Invite again?"), hisOld = Phrase("朋友要先更新，房间给你们留着", "Friend must update. Room stays open.")
    /// The coral board while he is away, and the message it sends: he is in the chat, so it finds him, and the link brings him back.
    static let call = Phrase("喊朋友回来", "Ping your friend")
    static let calling = Phrase("我到码头了，就差你！快回来开打，房间号 {code}\n{link}", "I’m on the pier. Where are you? Come back and cook. Room code {code}\n{link}")
    /// The noses meet because I have come in, not my friend.
    static let met = Phrase("碰头了！", "Head to head!")
    static let friendReady = Phrase("朋友准备好了", "Your friend is ready")
    /// Who is ready cannot change his cook any more.
    static let first = Phrase("先点「换厨师」", "Tap “Change chef” first")
    static let next = Phrase("下一个厨师", "Next chef"), previous = Phrase("上一个厨师", "Previous chef")
}

/// The big coral board at the top. It turns over when its words change (calm: they fade), and lets three dots jump while something is awaited.
final class RoomHeadline {
    let node = SKNode()
    private let board = Sprite.headlineCoral.node(), turn = SKNode()
    private var word: Lettering?, dots: [SKSpriteNode] = [], text = "", isWaiting = false, clock = 0.0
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
        word?.node.removeFromParent(); dots.forEach { $0.removeFromParent() }; dots = []
        let shade = Palette.hex(0x8E2B3B), l = Lettering(text, size: 84, color: Palette.foam, face: .hand, shadow: (shade, CGVector(dx: 5, dy: -5)), maxWidth: isWaiting ? 310 : 400)
        l.node.zPosition = 1; turn.addChild(l.node); word = l
        guard isWaiting else { l.node.position.x = -4; return }
        l.node.position.x = -58
        for i in 0 ..< 3 { let d = Sprite.headlineDot.node(at: CGPoint(x: -58 + l.width / 2 + 27 + CGFloat(i) * 34, y: Self.floor), z: 1); dots.append(d); turn.addChild(d) }
    }
    /// Height of the bubbles that lie beside the words.
    private static let floor: CGFloat = -22
    func step(_ dt: Double) {
        clock += dt
        if quiet > 0 { quiet -= dt; if quiet <= 0, let next = later { later = nil; say(next.text, dots: next.isWaiting, atOnce: false) } }
        // calm: the dots appear one after the other instead of jumping
        for (i, d) in dots.enumerated() {
            if isCalm { d.alpha = Int(clock * 1.6) % 4 > i ? 1 : 0.25; continue }
            let t = (clock * 1.05 - Double(i) * 0.15).truncatingRemainder(dividingBy: 1), hop = t > 0 && t < 0.36 ? sin(t / 0.36 * .pi) : 0, land = t > 0.36 && t < 0.5 ? sin((t - 0.36) / 0.14 * .pi) : 0
            d.position.y = Self.floor + CGFloat(hop) * 30 - CGFloat(land) * 3; d.yScale = CGFloat(1 + hop * 0.12 - land * 0.24); d.xScale = CGFloat(1 - hop * 0.08 + land * 0.2)
        }
    }
}

/// One line on a strip of paper under the ticket: how the friend gets in, or why he cannot; for a few seconds also what has just happened.
final class RoomHint {
    let strip = Strip()
    var usual: String { didSet { if usual != oldValue, left <= 0 { text = usual; write(); strip.hop() } } }
    private var text = "", left = 0.0, width: CGFloat = 300, size: CGFloat = 14
    init(_ s: any Services) { usual = s.say(Say.Room.how); text = usual }
    /// The usual sentence needs two lines at this width.
    func isTall(size: CGFloat, width: CGFloat) -> Bool { Strip.isLong(usual, size: size, width: width) }
    func fit(width: CGFloat, size: CGFloat) { self.width = width; self.size = size; write() }
    func flash(_ s: String, seconds: Double) { left = seconds; text = s; write(); strip.hop() }
    func step(_ dt: Double) { if left > 0 { left -= dt; if left <= 0 { text = usual; write() } } }
    private func write() { strip.write(text, size: size, width: width, isTall: true) }
}

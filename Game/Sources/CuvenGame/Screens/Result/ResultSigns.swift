import CuvenCore
import SpriteKit

/// "Rematch" and its back: one board that turns over when I have said yes, and back when I take it back. While my own line is down the back says so.
final class RematchSign {
    enum Side { case ask, waiting, lost }
    let node = SKNode(), again: SignButton, waiting: Button
    private let back = SKNode(), board = Slices.sign(.signCream, width: 420), glass = Sprite.iconWait[0].node(z: 2), services: any Services
    private var word: Lettering?, side = Side.ask, size = CGSize(width: 176, height: 58), clock = 0.0

    init(_ screen: Screen, ask: @escaping @MainActor (Bool) -> Void) {
        services = screen.services; back.addChild(board); back.addChild(glass)
        again = SignButton(services.say(Say.Result.again), .coral, icon: .iconAgain) { ask(true) }
        waiting = Button(back, area: .zero, label: "") { ask(false) }; waiting.isHidden = true; waiting.sound = "ui_back"
        screen.add(again, to: node); screen.add(waiting, to: node)
    }
    func resize(_ s: CGSize) {
        size = s; again.resize(width: s.width, height: s.height); waiting.area = again.area
        board.setScale(s.height / 130); board.resize(width: s.width / (s.height / 130)); write()
    }
    /// The hourglass and the words beside it. Long words take two lines if their letters stay larger that way.
    private func write() {
        let h = size.height, text = services.say(side == .lost ? RoomWords.lost : Say.Result.waiting), wide = h * 0.46, gap = h * 0.12, room = size.width - h * 0.86 - wide - gap
        func words(_ share: CGFloat, wrap: CGFloat?) -> Lettering { Lettering(text, size: h * share, color: Palette.navy, maxWidth: room, wrap: wrap) }
        var l = words(0.42, wrap: nil), y: CGFloat = 0; if l.node.xScale * 0.42 < 0.3 { l = words(0.3, wrap: room); y = l.height / 2 }
        word?.node.removeFromParent(); word = l; waiting.label = text; l.node.zPosition = 1; back.addChild(l.node)
        let all = wide + gap + l.width, up = 7 * h / 130
        l.node.position = CGPoint(x: all / 2 - l.width / 2, y: y + up); glass.setScale(wide / 66); glass.position = CGPoint(x: -all / 2 + wide / 2, y: up)
    }
    func turn(to s: Side, calm: Bool) {
        guard s != side else { return }
        let old = side; side = s; if s != .ask { write() }
        guard (old == .ask) != (s == .ask) else { return }
        let a = s == .ask ? waiting : again, b = s == .ask ? again : waiting
        a.face.removeAllActions(); b.face.removeAllActions()
        if calm { a.isHidden = true; b.isHidden = false; b.face.yScale = 1; b.face.alpha = 0; return b.face.run(.fadeIn(withDuration: 0.25)) }
        a.face.run(.sequence([SKAction.scaleY(to: 0.03, duration: 0.1).eased(Ease.into), .call {
            a.isHidden = true; a.face.yScale = 1; b.isHidden = false; b.face.yScale = 0.03; b.face.run(SKAction.scaleY(to: 1, duration: 0.32) { Ease.back($0, 3) })
        }]))
    }
    /// The friend wants to play again: the board jumps so that it is seen.
    func beckon() { again.face.run(.sequence([.squash(amount: 0.2), .wiggle(0.035, times: 2)])) }
    func step(_ dt: Double, calm: Bool) { clock += dt; if !waiting.isHidden { glass.show(Sprite.iconWait[Int(clock * 3.5) % 4]); if !calm { glass.zRotation = CGFloat(sin(clock * 2)) * 0.08 } } }
}

/// The ferry ticket of this room, now with the matches we have won in it. The newest one is punched in before the eyes of the players.
final class TallyTicket {
    let node = SKNode()
    private let digits: [Lettering], new: [Int]

    init(_ services: any Services, me: Chef, friend: Chef, before: [Int], after: [Int]) {
        new = after; node.addChild(Sprite.ferryTicket.node())
        let title = Lettering(services.say(Phrase("这间房", "This room")), size: 42, color: Palette.navy, face: .hand, maxWidth: 230); title.node.position = CGPoint(x: -44, y: 62); node.addChild(title.node)
        digits = zip(before, [ScoreRow.mine, ScoreRow.his]).map { Lettering(String($0), size: 88, color: $1, face: .digit, outline: (Palette.ink, 7), maxWidth: 58) }
        let colon = Lettering(":", size: 66, color: Palette.navy, face: .digit)
        for (l, x) in [(digits[0], -86.0), (colon, -44), (digits[1], -2)] { l.node.position = CGPoint(x: x, y: l === colon ? -8 : -20); node.addChild(l.node) }
        // our two heads, looking at each other
        for (c, side) in [(me, -1.0), (friend, 1)] { let n = c.looks.happy.node(at: CGPoint(x: -44 + side * 113, y: -28), scale: 0.72); if c.looks.looksRight == (side > 0) { n.xScale *= -1 }; node.addChild(n) }
        node.children.dropFirst().forEach { $0.zPosition = 1 }
    }
    /// The new number is stamped on.
    func punch(calm: Bool) {
        for (i, d) in digits.enumerated() where d.text != String(new[i]) {
            d.set(String(new[i])); if calm { continue }
            let s = d.node.xScale; d.node.setScale(3 * s); d.node.run(SKAction.scale(to: s, duration: 0.2).eased(Ease.into)); node.run(.sequence([.wait(forDuration: 0.18), .squash(node.xScale, amount: 0.12)]))
        }
    }
}

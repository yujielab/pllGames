import CuvenCore
import SpriteKit

/// "Rematch" and, on its back, "Waiting for your friend": one board that turns over when I have said yes, and back when I take it back.
final class RematchSign {
    let node = SKNode(), again: SignButton, waiting: SignButton
    private let glass = Sprite.iconWait[0].node(z: 3)
    private var isAsked = false, clock = 0.0

    init(_ screen: Screen, ask: @escaping @MainActor (Bool) -> Void) {
        again = SignButton(screen.services.say(Say.Result.again), .coral, icon: .iconAgain) { ask(true) }
        waiting = SignButton(screen.services.say(Say.Result.waiting), .cream) { ask(false) }; waiting.isHidden = true; waiting.sound = "ui_back"
        screen.add(again, to: node); screen.add(waiting, to: node); waiting.addChild(glass)
    }
    func resize(_ s: CGSize) { again.resize(width: s.width, height: s.height); waiting.resize(width: s.width, height: s.height); glass.setScale(s.height * 0.6 / 80); glass.position = CGPoint(x: -s.width / 2 + 2, y: s.height / 2 - 4) }
    func turn(_ asked: Bool) {
        guard asked != isAsked else { return }
        isAsked = asked; let a = asked ? again : waiting, b = asked ? waiting : again
        a.face.removeAllActions(); b.face.removeAllActions()
        a.face.run(.sequence([SKAction.scaleY(to: 0.03, duration: 0.1).eased(Ease.into), .call {
            a.isHidden = true; a.face.yScale = 1; b.isHidden = false; b.face.yScale = 0.03; b.face.run(SKAction.scaleY(to: 1, duration: 0.32).eased { Ease.back($0, 3) })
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
        let title = Lettering(services.say(Phrase("这间房", "This room")), size: 42, color: Palette.navy, maxWidth: 230); title.node.position = CGPoint(x: -44, y: 62); node.addChild(title.node)
        digits = zip(before, [ScoreRow.mine, ScoreRow.his]).map { Lettering(String($0), size: 88, color: $1, face: .digit, outline: (Palette.ink, 7)) }
        let colon = Lettering(":", size: 66, color: Palette.navy, face: .digit)
        for (l, x) in [(digits[0], -80.0), (colon, -44), (digits[1], -8)] { l.node.position = CGPoint(x: x, y: l === colon ? -8 : -20); node.addChild(l.node) }
        // our two heads, looking at each other
        for (c, side) in [(me, -1.0), (friend, 1)] { let n = c.looks.happy.node(at: CGPoint(x: -44 + side * 108, y: -28), scale: 0.72); if c.looks.looksRight == (side > 0) { n.xScale *= -1 }; node.addChild(n) }
        node.children.dropFirst().forEach { $0.zPosition = 1 }
    }
    /// The new number is stamped on.
    func punch(calm: Bool) {
        for (i, d) in digits.enumerated() where d.text != String(new[i]) { d.set(String(new[i])); if !calm { d.node.setScale(3); d.node.run(SKAction.scale(to: 1, duration: 0.2).eased(Ease.into)); node.run(.sequence([.wait(forDuration: 0.18), .squash(node.xScale, amount: 0.12)])) } }
    }
}

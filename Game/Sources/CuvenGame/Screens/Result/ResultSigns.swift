import CuvenCore
import SpriteKit

/// A board with a whole sentence on it, in two lines where that keeps the letters larger: coral for the big one, cream for the one beside it. `icon` = what the board does, whatever the sentence says.
final class BoastSign: Button {
    private let board: Slices, words = SKNode(), text: String, isCream: Bool, icon: Sprite?, picture: SKSpriteNode?
    private var high: CGFloat = 58
    init(_ text: String, label: String, icon i: Sprite? = nil, isCream c: Bool = false, action: @escaping @MainActor () -> Void) {
        self.text = text; isCream = c; icon = i; picture = i?.node(); board = Slices.sign(c ? .signCream : .signCoral, width: 420); super.init(SKNode(), area: .zero, label: label, action: action)
        words.zPosition = 1; face.addChild(board); face.addChild(words)
    }
    required init?(coder aDecoder: NSCoder) { nil }
    func resize(width: CGFloat, height h: CGFloat) {
        high = h; area = CGRect(x: -width / 2, y: -h / 2, width: width, height: h); board.setScale(h / 130); board.resize(width: width / (h / 130)); words.removeAllChildren()
        let side = icon == nil ? 0 : h * 0.56, gap = icon == nil ? 0 : h * 0.1, room = width - h * (icon == nil ? 0.7 : 0.62) - side - gap
        func line(_ share: CGFloat, wrap: CGFloat?) -> Lettering { Lettering(text, size: h * share, color: isCream ? Palette.navy : Palette.foam, outline: isCream ? nil : (Palette.coralDeep, h * share * 0.12), maxWidth: room, wrap: wrap) }
        var l = line(0.42, wrap: nil); if l.node.xScale < 0.8 { l = line(0.32, wrap: room); l.node.position.y = l.height / 2 }
        let all = side + gap + l.width; l.node.position.x = all / 2 - l.width / 2
        if let picture, let icon { picture.setScale(side / max(icon.width, icon.height)); picture.position.x = -all / 2 + side / 2; words.addChild(picture) }
        words.addChild(l.node); pressed(isDown)
    }
    override func pressed(_ on: Bool) { let k = high / 130; board.show(isCream ? on ? .signCreamDown : .signCream : on ? .signCoralDown : .signCoral); words.position = on ? CGPoint(x: 5 * k, y: -5 * k) : CGPoint(x: 0, y: 7 * k) }
}

/// "Rematch" and its back: one board that turns over when I have said yes, and back when I take it back. While my own line is down, or my friend is in the room already, the back says so.
final class RematchSign {
    enum Side { case ask, waiting, changing, lost }
    let node = SKNode(), waiting: Button
    /// The plain board, or the one with the excuse of somebody who has just lost.
    private let plain: SignButton?, boast: BoastSign?
    var again: Button { plain ?? boast ?? waiting }
    private let back = SKNode(), board = Slices.sign(.signCream, width: 420), glass = Sprite.iconWait[0].node(z: 2), services: any Services
    private var word: Lettering?, side = Side.ask, size = CGSize(width: 176, height: 58), clock = 0.0

    /// `boast` = what I say instead of "Rematch"; the arrow stays beside it, and VoiceOver adds what the board is for.
    init(_ screen: Screen, boast b: Phrase?, ask: @escaping @MainActor (Bool) -> Void) {
        services = screen.services; back.addChild(board); back.addChild(glass); let usual = screen.services.say(Say.Result.again), words = b.map(screen.services.say)
        boast = words.map { BoastSign($0, label: "\($0) \(usual)", icon: .iconAgain) { ask(true) } }; plain = words == nil ? SignButton(usual, .coral, icon: .iconAgain) { ask(true) } : nil
        waiting = Button(back, area: .zero, label: "") { ask(false) }; waiting.isHidden = true; waiting.sound = "ui_back"
        screen.add(again, to: node); screen.add(waiting, to: node)
    }
    func resize(_ s: CGSize) {
        size = s; plain?.resize(width: s.width, height: s.height); boast?.resize(width: s.width, height: s.height); waiting.area = again.area
        board.setScale(s.height / 130); board.resize(width: s.width / (s.height / 130)); write()
    }
    /// The hourglass and the words beside it. Long words take two lines if their letters stay larger that way.
    private func write() {
        let h = size.height, text = services.say(side == .lost ? RoomWords.lost : side == .changing ? ResultScreen.changing : Say.Result.waiting), wide = h * 0.46, gap = h * 0.12, room = size.width - h * 0.86 - wide - gap
        func words(_ share: CGFloat, wrap: CGFloat?) -> Lettering { Lettering(text, size: h * share, color: Palette.navy, maxWidth: room, wrap: wrap) }
        var l = words(0.42, wrap: nil), y: CGFloat = 0, share: CGFloat = 0.3
        // two lines have room on the board, a third one has not
        if l.node.xScale * 0.42 < 0.3 { l = words(share, wrap: room); while l.lineCount > 2, share > 0.2 { share -= 0.02; l = words(share, wrap: room) }; y = l.height / 2 }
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
    /// The window decides how large the ticket is, the stamp only shakes the paper.
    private let paper = SKNode()
    private let digits: [Lettering], new: [Int]

    /// `cooks`, `before`, `after`: left and right as they stand in the picture. `mine` = my place among them.
    init(_ services: any Services, cooks: [Chef], before: [Int], after: [Int], mine: Int) {
        new = after; node.addChild(paper); paper.addChild(Sprite.ferryTicket.node())
        let title = Lettering(services.say(Phrase("这间房", "This room")), size: 42, color: Palette.navy, face: .hand, maxWidth: 230); title.node.position = CGPoint(x: -44, y: 62); paper.addChild(title.node)
        digits = before.enumerated().map { Lettering(String($1), size: 88, color: $0 == mine ? ScoreRow.mine : ScoreRow.his, face: .digit, outline: ($0 == mine ? Palette.tealDeep : Palette.seaDeep, 5), maxWidth: 58) }
        let colon = Lettering(":", size: 66, color: Palette.navy, face: .digit)
        for (l, x) in [(digits[0], -86.0), (colon, -44), (digits[1], -2)] { l.node.position = CGPoint(x: x, y: l === colon ? -8 : -20); paper.addChild(l.node) }
        // our two heads, looking at each other
        for (c, side) in zip(cooks, [-1.0, 1]) { let n = c.badge.happy.node(at: CGPoint(x: -44 + side * 113, y: -28), scale: 0.72); if c.looks.looksRight == (side > 0) { n.xScale *= -1 }; paper.addChild(n) }
        paper.children.dropFirst().forEach { $0.zPosition = 1 }
    }
    /// The new number is stamped on.
    func punch(calm: Bool) {
        for (i, d) in digits.enumerated() where d.text != String(new[i]) {
            d.set(String(new[i])); if calm { continue }
            let s = d.node.xScale; d.node.setScale(3 * s); d.node.run(SKAction.scale(to: s, duration: 0.2).eased(Ease.into)); paper.run(.sequence([.wait(forDuration: 0.18), .squash(amount: 0.12)]))
        }
    }
}

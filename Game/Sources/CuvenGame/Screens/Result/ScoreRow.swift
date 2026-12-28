import CuvenCore
import SpriteKit

/// One board on the post: a word on the blue side, the numbers on the other. It turns over into the picture and the numbers count up.
/// Art units; the point of the node is the middle of the board.
final class ScoreRow {
    let node = SKNode()
    private let turn = SKNode(), values: [Int], tilt: CGFloat, isBest: Bool
    private var digits: [Lettering] = [], extras: [SKNode] = [], shown = [0, 0], clock = 0.0, lastTick = -1.0, isOpen = false, isDone = false, nudge = Spring(0, frequency: 1.6, damping: 0.18)
    /// Seconds in which the numbers run.
    static let run = 0.42
    /// A number has jumped (0...1 = how far); all numbers stand.
    var ticked: @MainActor (Double) -> Void = { _ in }, done: @MainActor (_ isBest: Bool) -> Void = { _ in }
    static let mine = Palette.turquoise, his = Palette.hex(0x5B8BE0)

    /// `isBest`: a single golden number, the better of the two, with the head of the cook who made it.
    init(_ word: String, _ values: [Int], tilt: CGFloat, versus: String, isBest: Bool = false, heads: [Chef] = []) {
        self.values = values; self.tilt = tilt; self.isBest = isBest
        turn.addChild(Sprite.scoreBoard.node()); turn.isHidden = true; node.addChild(turn); node.zRotation = tilt
        let l = Lettering(word, size: 50, color: Palette.foam, face: .hand, outline: (Palette.navy, 3.4), maxWidth: 192); l.node.position = CGPoint(x: -106, y: 1); l.node.zPosition = 1; turn.addChild(l.node)
        if isBest {
            let star = { (x: CGFloat) in Sprite.iconStar.node(at: CGPoint(x: x, y: 2), scale: 0.62, z: 1) }, top = Lettering(String(max(values[0], values[1])), size: 66, face: .digit).width / 2 + 27, x: CGFloat = 104
            digits = [number(Palette.yellow, x: x, size: 66)]
            extras = [star(x - top), values[0] == values[1] ? star(x + top) : head(values[0] > values[1] ? heads[0] : heads[1], x: x + top + 14)]
        } else {
            // two long numbers move apart, so that the word between them stays free
            let size: CGFloat = values.allSatisfy { $0 > 9 } ? 58 : 64, v = Lettering(versus, size: 34, color: Palette.navy, face: .hand)
            let side = values.map { max(53, v.width / 2 + 9 + Lettering(String($0), size: size, face: .digit).width / 2) }
            digits = [number(Self.mine, x: 115 - side[0], size: size), number(Self.his, x: 115 + side[1], size: size)]
            v.node.position = CGPoint(x: 115, y: 0); v.node.zPosition = 1; turn.addChild(v.node)
        }
        extras.forEach { $0.isHidden = true; turn.addChild($0) }
    }
    private func number(_ c: SKColor, x: CGFloat, size: CGFloat) -> Lettering {
        let l = Lettering("0", size: size, color: c, face: .digit, outline: (Palette.ink, 6)); l.node.position = CGPoint(x: x, y: 0); l.node.zPosition = 2; turn.addChild(l.node); return l
    }
    /// The best cook looks at his number.
    private func head(_ c: Chef, x: CGFloat) -> SKNode {
        let n = c.looks.happy.node(at: CGPoint(x: x, y: -8), scale: 0.84, z: 3); if c.looks.looksRight { n.xScale *= -1 }; return n
    }
    func open(calm: Bool) {
        guard !isOpen else { return }
        isOpen = true; turn.isHidden = false
        if calm { turn.alpha = 0; turn.run(.fadeIn(withDuration: 0.25)); finish(); return }
        turn.yScale = 0.02; turn.zRotation = 0.1; clock = -0.2
        turn.run(.group([SKAction.scaleY(to: 1, duration: 0.34) { Ease.back($0, 3) }, SKAction.rotate(toAngle: 0, duration: 0.4) { Ease.back($0, 4) }]))
    }
    /// All numbers at once.
    func finish() {
        guard isOpen, !isDone else { return }
        isDone = true; write(values)
        for (i, e) in extras.enumerated() { let s = abs(e.xScale), side: CGFloat = e.xScale < 0 ? -1 : 1; e.isHidden = false; e.setScale(0.01); e.run(.sequence([.wait(forDuration: Double(i) * 0.09), .group([SKAction.scaleX(to: s * side, y: s, duration: 0.34) { Ease.back($0, 3) }, SKAction.rotate(byAngle: i == 0 ? -4 * .pi / 5 : 0, duration: 0.4).eased(Ease.out)])])) }
        let top = isBest || values[0] >= values[1] ? 0 : 1
        digits[top].node.run(.squash(amount: 0.34)); if !isBest, values[0] == values[1] { digits[1].node.run(.squash(amount: 0.34)) }
        done(isBest)
    }
    private func write(_ v: [Int]) { shown = v; if isBest { digits[0].set(String(max(v[0], v[1]))) } else { for i in 0 ... 1 { digits[i].set(String(v[i])) } } }
    /// Poked: it swings on its nail.
    func poke() { nudge.velocity += 1.6 }

    func step(_ dt: Double, calm: Bool) {
        nudge.step(dt); if !calm { node.zRotation = tilt + CGFloat(nudge.value) * 0.06 }
        guard isOpen, !isDone else { return }
        clock += dt; let t = Ease.clamp(clock / Self.run), now = values.map { Int((Double($0) * Ease.inOut(t)).rounded()) }
        if now != shown { write(now); if clock - lastTick > 0.045 { lastTick = clock; ticked(t) } }
        if t >= 1 { finish() }
    }
}

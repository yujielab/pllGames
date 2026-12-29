import CuvenCore
import SpriteKit

/// One board on the post: a word in the middle, on both sides of it the numbers, each on the side where its cook stands and in his colour.
/// It turns over into the picture and the numbers count up; then the better one turns golden. Art units; the point of the node is the middle of the board.
final class ScoreRow {
    let node = SKNode()
    private let turn = SKNode(), values: [Int], tilt: CGFloat, hasStar: Bool, digits: [Lettering]
    private var stars: [SKSpriteNode] = [], shown = [0, 0], clock = 0.0, lastTick = -1.0, isOpen = false, isDone = false, nudge = Spring(0, frequency: 1.6, damping: 0.18)
    /// Seconds in which the numbers run.
    static let run = 0.42
    /// Middles of the two numbers.
    static let side: CGFloat = 164
    static let mine = Palette.turquoise, his = Palette.hex(0x5B8BE0)
    /// A number has jumped (0...1 = how far); all numbers stand.
    var ticked: @MainActor (Double) -> Void = { _ in }, done: @MainActor () -> Void = {}
    /// The better side: -1 left, 1 right, 0 both the same.
    var best: CGFloat { values[0] > values[1] ? -1 : values[0] < values[1] ? 1 : 0 }

    /// `values` = left and right. `hasStar`: the better number gets a star.
    init(_ word: String, _ values: [Int], isMineLeft: Bool, tilt: CGFloat, hasStar: Bool = false) {
        self.values = values; self.tilt = tilt; self.hasStar = hasStar
        digits = [-Self.side, Self.side].map { x in let l = Lettering("0", size: 60, color: Palette.cream, face: .digit, outline: ((x < 0) == isMineLeft ? Palette.tealDeep : Palette.seaDeep, 4), maxWidth: 92); l.node.position = CGPoint(x: x, y: 0); l.node.zPosition = 2; return l }
        turn.addChild(Sprite.scoreRow[isMineLeft ? 0 : 1].node()); turn.isHidden = true; node.addChild(turn); node.zRotation = tilt
        let l = Lettering(word, size: 46, color: Palette.navy, face: .hand, maxWidth: 178); l.node.position = CGPoint(x: 0, y: 1); l.node.zPosition = 1; turn.addChild(l.node)
        digits.forEach { turn.addChild($0.node) }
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
        for (i, d) in digits.enumerated() where best == 0 ? hasStar && values[0] > 0 : (best > 0) == (i == 1) {
            d.color = Palette.yellow; d.node.run(.squash(d.node.xScale, amount: 0.34))
            guard hasStar else { continue }
            let s = Sprite.iconStar.node(at: CGPoint(x: i == 0 ? -232 : 232, y: 30), scale: 0.01, z: 3); turn.addChild(s); stars.append(s)
            s.run(.group([SKAction.scale(to: 0.6, duration: 0.34) { Ease.back($0, 3) }, SKAction.rotate(byAngle: -4 * .pi / 5, duration: 0.4).eased(Ease.out)]))
        }
        done()
    }
    private func write(_ v: [Int]) { shown = v; for i in 0 ... 1 { digits[i].set(String(v[i])) } }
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

/// The two cooks as small heads that look over the uppermost board, each above his own numbers: the winner laughs, the loser is still wet.
/// Not after a draw: there both stand beside the boards in full size. Art units; the point of the node is the middle of the upper edge of that board.
final class ScoreHeads {
    private struct Head { let node: SKSpriteNode, open: Sprite, shut: Sprite?; var y = Spring(-120, frequency: 3, damping: 0.42), blink = Double.random(in: 1 ... 3) }
    let node = SKNode()
    private var heads: [Head] = []
    /// How far they stick out of the board, and their places on it.
    static let high: CGFloat = 74, side: CGFloat = 180

    /// The winner is always on the left.
    init(winner: Chef, loser: Chef) {
        for (c, x) in [(winner, -1.0), (loser, 1.0)] {
            let l = c.looks, open = x < 0 ? l.happy : l.wet, n = open.node(at: CGPoint(x: x * Self.side, y: -120), scale: 0.84)
            if l.looksRight != (x < 0) { n.xScale *= -1 }                                                 // both look at the numbers of the other one
            node.addChild(n); heads.append(Head(node: n, open: open, shut: x < 0 ? c.happyBlink : nil))
        }
        node.isHidden = true
    }
    func show(calm: Bool) {
        node.isHidden = false; for i in heads.indices { heads[i].y.goal = 6; if calm { heads[i].y.jump(to: 6); heads[i].node.position.y = 6 } }
        if calm { node.alpha = 0; node.run(.fadeIn(withDuration: 0.25)) }
    }
    /// Who was better in this line jumps, the other one ducks. `side` as in `ScoreRow.best`.
    func cheer(_ side: CGFloat) { for i in heads.indices { heads[i].y.velocity += side == 0 ? 160 : (side < 0) == (i == 0) ? 420 : -260 } }
    func step(_ dt: Double, calm: Bool) {
        guard !node.isHidden else { return }
        for i in heads.indices {
            if let shut = heads[i].shut { heads[i].blink -= dt; if heads[i].blink <= 0 { let isShut = heads[i].node.texture === shut.texture; heads[i].node.show(isShut ? heads[i].open : shut); heads[i].blink = isShut ? .random(in: 1.8 ... 4.2) : 0.13 } }
            if !calm { heads[i].y.step(dt); heads[i].node.position.y = CGFloat(min(26, heads[i].y.value)) }
        }
    }
}

private extension Chef {
    /// Keel and Minnow laugh with their eyes shut anyway.
    var happyBlink: Sprite? { switch self { case .cuven: .cuvenFaceHappyBlink; case .granny: .grannyFaceHappyBlink; default: nil } }
}

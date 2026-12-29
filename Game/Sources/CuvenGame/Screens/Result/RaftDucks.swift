import SpriteKit

/// The lucky ducks of the one who has lost. The big one sits on the edge of his sign, its ducklings behind it. Whoever takes them along sees them leap:
/// once onto the right end of the big board, once more to its left end, and the board goes down under the weight.
/// On the sign they are measured in art units, on the board in points.
final class RaftDucks {
    private final class Duck {
        let sprite = Sprite.duck[0].node(), isBig: Bool
        /// 0 = on the sign, 1 = on the board, between them it is in the air: half a leap each.
        var way = 0.0, wait = 0.0, quack = 0.0, wink = 0.0
        var hop = Faller(0, gravity: 1500, bounce: 0.3), flat = Spring(0, frequency: 4.5, damping: 0.35)
        init(isBig: Bool) { self.isBig = isBig }
    }
    /// Sits on the sign, at the place of the big one.
    let nest = SKNode()
    private var ducks: [Duck] = [], key: Button?, clock = Double.random(in: 0 ... 2), idle = 4.0, look = 0.0, size: CGFloat = 60, plank = CGSize(width: 176, height: 58)
    private weak var screen: Screen?, board: SKNode?
    /// They belong to the board now, or they are on their way to it.
    private(set) var isAboard = false
    /// The big one has hit the board: at its right end (1), at its left end (2).
    var hit: @MainActor (Int) -> Void = { _ in }
    private static let wide: CGFloat = 98.8

    /// `tap` = what a finger on them does; `label` is for VoiceOver.
    init(_ n: Int, on s: Screen, board b: SKNode, label: String, tap: @escaping @MainActor () -> Void) {
        screen = s; board = b
        for i in 0 ..< max(1, min(3, n)) { let d = Duck(isBig: i == 0); d.sprite.zPosition = CGFloat(i == 0 ? 0 : 3 - i); ducks.append(d); nest.addChild(d.sprite) }
        let k = Button(SKNode(), area: .zero, label: label, action: tap); k.sound = nil; k.haptic = .soft; s.add(k, to: nest); key = k
    }
    var count: Int { ducks.count }
    /// `width` = of the big one, in units of the sign; `unit` = points for one of these; `board` = size of the big board in points.
    func layout(at p: CGPoint, width: CGFloat, unit: CGFloat, board b: CGSize) {
        nest.position = p; size = width; plank = b; let a = 84 / unit
        // the ducklings sit at her feet and belong to the same key
        key?.area = CGRect(x: -a / 2, y: -a * 0.12, width: a + (count > 1 ? width * 0.3 : 0), height: a)
    }
    /// How far the family reaches to the right of her place, as a multiple of her width.
    var reach: CGFloat { count > 1 ? 0.92 : 0.5 }
    /// She in the middle, one at each side of her feet: a family that huddles together leaves room for his words.
    private static let huddle = [CGPoint(x: 0.1, y: 0), CGPoint(x: 0.6, y: -0.06), CGPoint(x: -0.2, y: -0.1)]
    func remove() { if let key { screen?.remove(key) }; ducks.forEach { $0.sprite.removeFromParent() }; nest.removeFromParent() }

    /// All of them leap over to the board, or back onto the sign.
    func leap(aboard on: Bool, calm: Bool) {
        guard on != isAboard else { return }
        isAboard = on; key?.isListening = !on
        for (i, d) in ducks.enumerated() { d.wait = calm ? 0 : Double(i) * 0.1; if calm { d.way = on ? 1 : 0; d.sprite.alpha = 0; d.sprite.run(.fadeIn(withDuration: 0.25)) } else { d.flat.velocity += 6 } }
    }
    /// The big one says something, and the small ones say it after her.
    func quack() { for (i, d) in ducks.enumerated() { d.quack = 0.32 + Double(i) * 0.12; d.hop.speed = d.isBig ? 210 : 260 + 40 * Double(i) } }
    /// First she looks over to the board, then at the player.
    func hint() { look = 1.1; quack() }

    /// Places on the board, seen from its middle: she sits at the left end as if she wanted to pull it down, the small ones at her feet.
    private func seat(_ i: Int) -> CGPoint {
        let p = [CGPoint(x: -0.22, y: -0.3), CGPoint(x: -0.68, y: -0.44), CGPoint(x: 0.08, y: -0.5)][i]
        return CGPoint(x: -plank.width / 2 + p.x * plank.height, y: p.y * plank.height)
    }
    /// Where they touch it first: on its upper edge near the right end.
    private func middle(_ i: Int) -> CGPoint { CGPoint(x: plank.width / 2 - plank.height * (0.5 + 0.3 * CGFloat(i)), y: plank.height * 0.42) }

    func step(_ dt: Double, calm: Bool) {
        guard let screen, let board else { return }
        let high = plank.height
        clock += dt; look -= dt; idle -= dt
        if idle <= 0 { idle = .random(in: 2.2 ... 4.5); if let d = ducks.randomElement() { if Bool.random() { d.wink = 0.22 } else { d.quack = 0.3; d.hop.speed = 160 } } }
        for (i, d) in ducks.enumerated() {
            d.quack -= dt; d.wink -= dt; _ = d.hop.step(dt); d.flat.step(dt)
            let goal = isAboard ? 1.0 : 0; if d.wait > 0 { d.wait -= dt } else if d.way != goal {
                let old = d.way; d.way = goal > old ? min(1, old + dt * 2) : max(0, old - dt * 2.4)
                if (old < 0.5) != (d.way < 0.5) { d.flat.velocity += 7; if d.isBig, isAboard { hit(1) } }
                if d.way == goal { d.flat.velocity += 9; if d.isBig, isAboard { hit(2) }; if !isAboard { d.quack = 0.25 } }
            }
            // on the sign: they rock on the water, each for itself
            let small: CGFloat = d.isBig ? 1 : 0.6, q = count > 1 ? Self.huddle[i] : .zero, rock = calm ? 0 : sin(clock * 5.7 + Double(i) * 1.3), up = CGFloat(d.hop.height) * size / 130
            let here = CGPoint(x: q.x * size, y: q.y * size + CGFloat(rock) * size * 0.025 + up), s: CGFloat, p: CGPoint, parent: SKNode
            let mine = size * small / Self.wide, his = high * (d.isBig ? 0.88 : 0.46) / Self.wide
            if d.way <= 0 { parent = nest; p = here; s = mine } else if d.way >= 1 { parent = board; let q = seat(i); p = CGPoint(x: q.x, y: q.y + CGFloat(d.hop.height) * 0.25); s = his } else {
                parent = screen; let a = screen.convert(here, from: nest), m = screen.convert(middle(i), from: board), b = screen.convert(seat(i), from: board), isFirst = d.way < 0.5, t = CGFloat(isFirst ? d.way * 2 : d.way * 2 - 1), f = isFirst ? a : m, g = isFirst ? m : b
                p = CGPoint(x: f.x + (g.x - f.x) * t, y: f.y + (g.y - f.y) * t + 4 * (isFirst ? 1.1 : 0.7) * high * t * (1 - t)); let unit = screen.convert(CGPoint(x: 1, y: 0), from: nest).x - screen.convert(CGPoint.zero, from: nest).x
                s = mine * unit + (his - mine * unit) * CGFloat(d.way)
            }
            if d.sprite.parent !== parent { d.sprite.removeFromParent(); parent.addChild(d.sprite); d.sprite.zPosition = parent === nest ? CGFloat(d.isBig ? 0 : 3 - i) : (parent === board ? 4 : 226) + CGFloat(i) * 0.1 }
            let isLeft = d.way > 0 && d.way < 1 ? isAboard : d.way <= 0 && look > 0.45, flat = calm ? 0 : CGFloat(d.flat.value)
            d.sprite.show(Sprite.duck[d.quack > 0 ? 1 : d.wink > 0 || look > 0 && look < 0.4 ? 2 : 0]); d.sprite.position = p
            d.sprite.xScale = s * (isLeft ? -1 : 1) * (1 + flat * 0.12); d.sprite.yScale = s * (1 - flat * 0.16); d.sprite.zRotation = CGFloat(rock) * (d.way >= 1 ? 0.02 : 0.05)
        }
    }
}

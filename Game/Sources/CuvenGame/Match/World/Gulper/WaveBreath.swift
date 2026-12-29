import SpriteKit

/// What leaves the mouth of the big wave: the ring of a burp, the bubble of a hiccup and a drop of drool. `node` lies in the units of the bay, like the wave itself.
final class WaveBreath {
    let node = SKNode()
    /// Middle of the open mouth in the bay, scale of the wave and which way it looks; the wave sets them in every frame.
    var home = CGPoint.zero, scale: CGFloat = 1, side = 1.0
    private final class Ring { let picture = Sprite.gulperRing[0].node(); var age = 9.0, from = CGPoint.zero, size = 1.0, side = 1.0 }
    private let rings = (0 ..< 3).map { _ in Ring() }
    private let glitter = (0 ..< 5).map { Sprite.glint[$0 % 2].node(z: 7) }
    private let ball = Sprite.gulperBubble[0].node(z: 6)
    private let drop = Sprite.gulperDrool.node(z: 5)
    private var ballAge = 9.0, ballFrom = CGPoint.zero, isGolden = false, dropAge = 9.0, dropFrom = CGPoint.zero

    init() { for n in rings.map(\.picture) + [ball, drop] + glitter { n.isHidden = true; node.addChild(n) } }

    func mouth(ahead x: CGFloat, up y: CGFloat) -> CGPoint { CGPoint(x: home.x + side * x * scale, y: home.y + y * scale) }
    /// Three rings, one behind the other, the first one is the largest. `isMore` = the last one of them goes to another side than the others.
    func blow(size: Double, isGolden g: Bool, side s: Double, isMore: Bool = false) {
        isGolden = g
        if isMore { let r = rings[2]; r.age = 0; r.from = home; r.size = size; r.side = s; r.picture.isHidden = true; return }
        for (i, r) in rings.enumerated() { r.age = -0.11 * Double(i); r.from = home; r.size = size * [1, 0.72, 0.5][i]; r.side = s; r.picture.isHidden = true }
        if size < 1 { rings[2].age = 9 }
    }
    /// A drop swells at the tip of the tongue and falls.
    func drools(at p: CGPoint) { guard dropAge > 0.9 else { return }; dropAge = 0; dropFrom = p }
    func dries() { dropAge = 9; drop.isHidden = true }
    /// The wave stands somewhere else now: what has left its mouth is gone.
    func clear() { for r in rings { r.age = 9 }; ballAge = 9; dries(); for n in rings.map(\.picture) + [ball] + glitter { n.isHidden = true } }
    func bubble() { ballAge = -0.1; ballFrom = home; ball.show(Sprite.gulperBubble[0]) }

    func update(_ dt: Double) {
        for r in rings where r.age < Self.life {
            r.age += dt; let u = Ease.clamp(r.age / Self.life); r.picture.isHidden = r.age < 0 || u >= 1; guard r.age >= 0 else { continue }
            let far = Ease.out(u), k = scale * r.size * (0.5 + 1.0 * far)
            r.picture.show(Sprite.gulperRing[u < 0.2 ? 0 : u < 0.62 ? 1 : 2]); r.picture.xScale = r.side * k * (1.25 - 0.3 * u); r.picture.yScale = k
            r.picture.position = CGPoint(x: r.from.x + r.side * (30 + 330 * far) * scale * r.size, y: r.from.y + 26 * far * scale); r.picture.alpha = 1 - Ease.ramp(u, 0.55, 1)
        }
        if ballAge < 1.4 {
            ballAge += dt; let t = max(0, ballAge), pops = t > 1.05
            ball.isHidden = ballAge < 0 || t > 1.17; ball.position = CGPoint(x: ballFrom.x + side * (70 + 34 * sin(t * 5)) * scale, y: ballFrom.y + (40 + 150 * Ease.out(Ease.clamp(t / 1.2))) * scale)
            ball.setScale(scale * (pops ? 1.15 : Ease.back(Ease.clamp(t / 0.26), 2.6)) * 0.9); if pops { ball.show(Sprite.gulperBubble[1]) }
        }
        if dropAge < 0.9 {
            dropAge += dt; let falls = max(0, dropAge - 0.45), y = 0.5 * 900 * falls * falls; drop.isHidden = y > 60 || dropAge >= 0.9
            drop.position = CGPoint(x: dropFrom.x, y: dropFrom.y - y * scale); drop.setScale(scale * Ease.out(Ease.clamp(dropAge / 0.45))); drop.yScale = scale * (falls > 0 ? 1.25 : Ease.out(Ease.clamp(dropAge / 0.45)))
        }
        let r = rings[0], isOn = isGolden && r.age > 0 && r.age < Self.life
        for (i, g) in glitter.enumerated() {
            g.isHidden = !isOn; guard isOn else { continue }
            let a = Double(i) * 1.257 + r.age * 2.4, k = Double(r.picture.yScale); g.position = CGPoint(x: r.picture.position.x + 66 * k * cos(a), y: r.picture.position.y + 128 * k * sin(a)); g.setScale(CGFloat(1.5 * abs(sin(r.age * 9 + Double(i) * 1.7)))); g.alpha = r.picture.alpha
        }
    }
    private static let life = 0.62
}

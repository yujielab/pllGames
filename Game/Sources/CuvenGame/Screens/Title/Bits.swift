import SpriteKit

/// Dust, feathers and crumbs that the wind of the chase carries away. A small fixed set of nodes is used again and again.
/// Units: art units, y up.
final class Bits {
    let node = SKNode()
    private struct Bit { let node: SKSpriteNode; var v = CGVector.zero, spin = 0.0, age = 0.0, life = 0.0, size = 1.0, floor: Double?, isPuff = false, bounces = 0 }
    private var list: [Bit] = (0 ..< 22).map { _ in let n = Sprite.cloudDust[0].node(); n.isHidden = true; return Bit(node: n) }
    private var next = 0
    init() { list.forEach { node.addChild($0.node) } }

    private func start(_ s: Sprite, at p: CGPoint, _ v: CGVector, size: Double, life: Double, spin: Double = 0, floor: Double? = nil, isPuff: Bool = false) {
        var b = list[next]; b.v = v; b.spin = spin; b.age = 0; b.life = life; b.size = size; b.floor = floor; b.isPuff = isPuff; b.bounces = 0
        b.node.show(s); b.node.position = p; b.node.zRotation = spin == 0 ? 0 : .random(in: -3 ... 3); b.node.isHidden = false; b.node.alpha = 1; b.node.setScale(0.01); list[next] = b; next = (next + 1) % list.count
    }
    /// A puff of dust that stays behind.
    func puff(_ p: CGPoint, _ size: Double, drift: Double) { start(.cloudDust[1], at: p, CGVector(dx: drift, dy: 30), size: size, life: 0.5, isPuff: true) }
    func feather(from p: CGPoint) { start(Sprite.feather.randomElement()!, at: p, CGVector(dx: .random(in: -260 ... -120), dy: .random(in: 180 ... 320)), size: 0.8, life: 2.2, spin: .random(in: -2 ... 2)) }
    /// A bit of the burger: flies back, hits the planks, bounces.
    func crumb(from p: CGPoint, drift: Double) {
        let s: [Sprite] = [.confetti[0], .confetti[2], .confetti[3], .crumb[0], .crumb[1], .crumb[3]]
        start(s.randomElement()!, at: p, CGVector(dx: drift * .random(in: 0.7 ... 1.1), dy: .random(in: 60 ... 260)), size: 0.62, life: 1.8, spin: .random(in: -9 ... 9), floor: .random(in: -478 ... -440))
    }
    /// Something thrown out of the brawl.
    func toss(_ s: Sprite, from p: CGPoint, _ v: CGVector, size: Double = 1) { start(s, at: p, v, size: size, life: 1.6, spin: v.dx > 0 ? -8 : 8, floor: -470) }

    func update(_ dt: Double) {
        for i in list.indices where !list[i].node.isHidden {
            var b = list[i]; b.age += dt; let t = b.age / b.life
            guard t < 1 else { b.node.isHidden = true; continue }
            if b.isPuff {
                b.v.dx *= pow(0.12, dt); b.node.show(.cloudDust[t < 0.35 ? 1 : t < 0.75 ? 2 : 3]); b.node.setScale(b.size * Ease.back(min(1, t * 4), 2)); b.node.alpha = Ease.clamp((1 - t) * 3)
            } else {
                let isFeather = b.floor == nil
                b.v.dy -= dt * (isFeather ? 260 : 1500); if isFeather { b.v.dx *= pow(0.4, dt); b.v.dy = max(-90, b.v.dy) }
                if let f = b.floor, b.node.position.y < f, b.v.dy < 0 { b.v.dy = b.bounces < 2 ? -b.v.dy * 0.42 : 0; b.v.dx *= 0.75; b.bounces += 1; b.node.position.y = f; b.spin *= 0.6 }
                b.node.zRotation += isFeather ? sin(b.age * 5) * 0.03 + b.spin * dt * 0.3 : b.spin * dt; b.node.setScale(b.size * min(1, b.age * 12) * Ease.clamp((1 - t) * 6))
            }
            b.node.position.x += b.v.dx * dt; b.node.position.y += b.v.dy * dt; list[i] = b
        }
    }
}

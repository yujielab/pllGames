import CuvenCore
import SpriteKit

extension Prank {
    /// The picture inside a glass float, its grey ghost, and the water of its colour.
    var art: (icon: Sprite, ghost: Sprite, water: Sprite) {
        switch self {
        case .gull: (.iconGull, .iconGullOff, .floatWaterGull)
        case .ink: (.iconInk, .iconInkOff, .floatWaterInk)
        case .wave: (.iconWave, .iconWaveOff, .floatWaterWave)
        case .fish: (.iconFish, .iconFishOff, .floatWaterFish)
        }
    }
}

/// A glass float in its net. Good burgers fill it with coloured water; full, it glows and begs to be sent across the bay.
final class PrankFloat {
    let node = SKNode()
    private let body = SKNode(), glow = Sprite.floatGlow.node(), back = Sprite.floatBack.node(z: 1), ghost = SKSpriteNode(texture: nil, size: .zero), water = SKSpriteNode(texture: nil, size: .zero), icon = SKSpriteNode(texture: nil, size: .zero), net = Sprite.float.node(z: 6)
    private var kind: Prank?, shown = -1.0, level = Spring(0, frequency: 1.4, damping: 0.5), swing = Spring(0, frequency: 1.3, damping: 0.1), pop = Spring(1, frequency: 3.4, damping: 0.25), light = Spring(0, frequency: 2, damping: 0.6), press = Spring(0, frequency: 7, damping: 0.4), time: Double, unit: CGFloat = 1

    init(_ i: Int) {
        time = Double(i) * 1.9; node.addChild(body); ghost.zPosition = 2; water.zPosition = 3; icon.zPosition = 4
        for n in [glow, back, ghost, water, icon, net] { body.addChild(n) }
    }
    func layout(_ s: HudPlan.Stand) { node.position = s.at; unit = s.unit }
    func rattle() { swing.velocity += swing.value > 0 ? -9 : 9 }
    func press(_ on: Bool) { press.goal = on ? 1 : 0; if on { press.velocity = 16 } }
    func ring() { pop.velocity += 9 }

    func update(_ dt: Double, _ f: Float2, isOver: Bool, isCalm: Bool) {
        time += dt; if f.kind != kind { kind = f.kind; ghost.show(f.kind.art.ghost); shown = -1 }
        level.goal = f.isFull ? 1 : min(0.94, f.fill); level.step(dt); swing.step(dt); pop.step(dt); press.step(dt); light.goal = f.isFull && !isOver ? 1 : 0; light.step(dt)
        let l = max(0, min(1, isCalm ? level.goal : level.value)); if abs(l - shown) > 0.004 { shown = l; fill(l, f.kind) }
        let ready = CGFloat(max(0, light.value)); glow.isHidden = ready < 0.02; glow.alpha = min(1, ready); glow.setScale(ready * (1 + 0.05 * sin(time * 6)))
        guard !isCalm else { body.setScale(unit); return }
        let hop = f.isFull && !isOver ? abs(sin(time * 3.4)) * 5 : 0
        body.position.y = CGFloat(hop) * unit; body.zRotation = CGFloat(0.05 * swing.value + 0.03 * sin(time * 1.5)); let p = CGFloat(pop.value - 0.08 * press.value); body.xScale = unit * (2 - p); body.yScale = unit * p; if p > 1 { body.xScale = unit * p }
        body.alpha = isOver ? 0.75 : 1
    }
    /// Water and coloured picture up to this level, 0...1.
    private func fill(_ l: Double, _ k: Prank) {
        cut(water, k.art.water, below: -62.5 + 125 * l); cut(icon, k.art.icon, below: -62.5 + 125 * l)
    }
    /// Shows only what lies below a height, in units from the middle of the glass.
    private func cut(_ n: SKSpriteNode, _ s: Sprite, below y: Double) {
        let part = (y + s.anchor.y * s.height) / s.height; n.isHidden = part <= 0.01; guard part > 0.01 else { return }
        let h = min(1, part); n.texture = h >= 1 ? s.texture : SKTexture(rect: CGRect(x: 0, y: 0, width: 1, height: h), in: s.texture)
        n.size = CGSize(width: s.width, height: s.height * h); n.anchorPoint = CGPoint(x: s.anchor.x, y: s.anchor.y / h)
    }
}

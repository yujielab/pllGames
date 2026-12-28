import CuvenCore
import SpriteKit

/// The ship's bell above the crates. It swings when it is struck, and beckons as soon as the burger is complete.
final class BellView {
    let node = SKNode()
    private let bell = Sprite.bell.node(z: 2), arm = Sprite.bellArm.node(z: 1), rings = Sprite.bellRing[0].node(z: 3), glow = Sprite.floatGlow.node(at: CGPoint(x: 0, y: -66))
    private var swing = Spring(0, frequency: 1.7, damping: 0.075), light = Spring(0, frequency: 2.4, damping: 0.6), pull = Spring(0, frequency: 7, damping: 0.4), sway = Spring(0, frequency: 5, damping: 0.18)
    private var time = 0.0, rung = 9.0, beckon = 0.0, unit: CGFloat = 1, side: CGFloat = 1

    init() { for n in [glow, rings, arm, bell] { node.addChild(n) }; rings.isHidden = true; glow.isHidden = true }
    func layout(_ p: KitchenPlan) { unit = p.bell.unit; side = p.side; node.position = p.bell.at; node.xScale = unit * side; node.yScale = unit }
    /// A finger rests on it.
    func press(_ on: Bool) { pull.goal = on ? 1 : 0; if on { pull.velocity = 18 } }
    func ring() { swing.velocity = swing.velocity > 0 ? 7.6 : -7.6; rung = 0; sway.velocity += 2.6 }
    /// A dull knock: it hardly moves.
    func refuse() { swing.velocity += swing.velocity > 0 ? -2.2 : 2.2; sway.velocity += 1.2 }
    /// Look here!
    func call() { beckon = 0; light.velocity += 6 }

    func update(_ dt: Double, isReady: Bool, isStunned: Bool, calm: Bool, rock: Double) {
        time += dt; rung += dt; beckon += dt; swing.goal = calm ? 0 : 0.02 * sin(time * 1.1) - rock * 3; swing.step(dt); pull.step(dt); sway.step(dt)
        if isReady, light.goal == 0 { beckon = 0 }
        light.goal = isReady ? 1 : 0; light.step(dt)
        // while the burger is ready: two small swings, then a rest
        let beat = beckon.truncatingRemainder(dividingBy: 1.15), nod = isReady && !calm && beat < 0.6 ? 0.13 * sin(beat / 0.6 * 4 * .pi) * sin(beat / 0.6 * .pi) : 0
        bell.zRotation = calm ? 0 : max(-0.75, min(0.75, swing.value)) + nod; bell.position.y = -5 * pull.value; bell.yScale = 1 + 0.04 * pull.value
        arm.zRotation = calm ? 0 : sway.value * 0.02 + rock * 0.5
        rings.isHidden = rung > 0.34 || calm; rings.show(Sprite.bellRing[min(2, Int(rung * 9))])
        let l = max(0, light.value); glow.isHidden = l < 0.02; glow.alpha = min(1, l) * (0.8 + 0.2 * sin(time * 6)); glow.setScale(0.95 * l + 0.05 * sin(time * 6))
        let dull = isStunned ? CGFloat(1) : 0; if bell.colorBlendFactor != dull { bell.color = SKColor(red: 0.62, green: 0.68, blue: 0.86, alpha: 1); bell.colorBlendFactor = dull }
    }
}

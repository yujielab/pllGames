import CuvenCore
import SpriteKit

/// The ship's bell above the crates. It swings when it is struck, its clapper follows, and it beckons as soon as the burger is complete.
final class BellView {
    let node = SKNode()
    private let bell = Sprite.bell.node(z: 2), cord = Sprite.bellCord.node(z: 1.5), arm = Sprite.bellArm.node(z: 1), rings = Sprite.bellRing[0].node(z: 3), glow = Sprite.glowSun.node(at: CGPoint(x: 0, y: -66))
    private var swing = Spring(0, frequency: 1.7, damping: 0.075), clapper = Spring(0, frequency: 2.3, damping: 0.1), light = Spring(0, frequency: 2.4, damping: 0.6), pull = Spring(0, frequency: 7, damping: 0.4), sway = Spring(0, frequency: 5, damping: 0.18)
    private var time = 0.0, rung = 9.0, beckon = 0.0
    /// The sound strikes twice, this far apart.
    private static let second = 0.22

    init() { for n in [glow, rings, arm, cord, bell] { node.addChild(n) }; rings.isHidden = true; glow.isHidden = true }
    func layout(_ p: KitchenPlan) { node.position = p.bell.at; node.xScale = p.bell.unit * p.side; node.yScale = p.bell.unit }
    func cast(_ s: KitchenShades) { s.add(.bellArm, of: arm, onlyBig: true); s.add(.bell, of: bell, far: 1.3, onlyBig: true) }
    /// A finger pulls the cord.
    func press(_ on: Bool) { pull.goal = on ? 1 : 0; if on { pull.velocity = 18 } }
    func ring() { swing.velocity = swing.velocity > 0 ? 7.6 : -7.6; clapper.velocity = -swing.velocity * 0.5; rung = 0; sway.velocity += 2.6 }
    /// A dull knock: it hardly moves, only the clapper does.
    func refuse() { swing.velocity += swing.velocity > 0 ? -2.2 : 2.2; clapper.velocity += clapper.velocity > 0 ? -6 : 6; sway.velocity += 1.2 }
    /// The counter has come to a stop.
    func jump() { swing.velocity += 1.7; clapper.velocity -= 4; sway.velocity += 2 }
    /// Look here!
    func call() { beckon = 0; light.velocity += 6 }

    /// `isQuiet` = something else asks for attention right now: it shines, but it does not nod.
    func update(_ dt: Double, isReady: Bool, isQuiet: Bool, calm: Bool, rock: Double) {
        time += dt; rung += dt; beckon += dt; swing.goal = calm ? 0 : 0.02 * sin(time * 1.1) - rock * 3; swing.step(dt); pull.step(dt); sway.step(dt)
        if isReady, light.goal == 0 { beckon = 0 }
        light.goal = isReady ? 1 : 0; light.step(dt)
        // while the burger is ready: two small swings, then a rest
        let beat = beckon.truncatingRemainder(dividingBy: 1.15), nod = isReady && !isQuiet && !calm && beat < 0.6 ? 0.13 * sin(beat / 0.6 * 4 * .pi) * sin(beat / 0.6 * .pi) : 0
        let a = calm ? 0 : max(-0.75, min(0.75, swing.value)) + nod; clapper.goal = a; clapper.step(dt)
        bell.zRotation = a; bell.position.y = -4 * pull.value; cord.zRotation = calm ? 0 : max(a - 0.2, min(a + 0.2, clapper.value)); cord.position.y = -9 * pull.value
        arm.zRotation = calm ? 0 : sway.value * 0.02 + rock * 0.5
        let r = rung < Self.second ? rung : rung - Self.second; rings.isHidden = r > 0.27; rings.show(Sprite.bellRing[calm ? 1 : min(2, Int(r * 11))]); rings.alpha = calm ? 1 - r / 0.27 : 1
        let l = max(0, light.value); glow.isHidden = l < 0.02; glow.alpha = min(1, l) * (0.8 + 0.2 * sin(time * 6)); glow.setScale(1.06 * l + (calm ? 0 : 0.05 * sin(time * 6))); glow.zRotation = calm ? 0 : -time * 0.14
    }
}

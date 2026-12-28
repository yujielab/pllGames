import CuvenCore
import SpriteKit

/// The clock of one patty: a pennant climbs a pole. At the star it is time to flip or to take off, at the top it is too late.
/// While the patty is on time the pennant stands exactly where the kitchen says; falling down and fluttering are its own.
final class Flagpole {
    enum Mood { case rests, climbs, calls, warns }
    let node = SKNode()
    /// Height of the star, and way of the pennant from the foot to the top, art units.
    static let star = 0.66, way = 80.0
    private let pole = Sprite.pole.node(), light = Sprite.starHit.node(at: CGPoint(x: -25, y: 77), z: 0.1), pennant = Sprite.pennant[0].node(z: 0.2)
    private var time: Double, drop = Faller(gravity: 1500, bounce: 0.3), droop = Spring(-0.55, frequency: 2.6, damping: 0.35), slap = Spring(0, frequency: 5.5, damping: 0.16), bend = Spring(0, frequency: 6, damping: 0.13), glow = Spring(0, frequency: 3.4, damping: 0.42)

    init(seed: Double) { time = seed; for n in [pole, light, pennant] { node.addChild(n) }; light.isHidden = true }

    /// The star is reached: the cloth cracks like a whip, the pole gives.
    func strike() { slap.velocity = 30; bend.velocity = 2.4; glow.velocity = 26 }
    /// Too early: the star shows for a blink where the pennant has to get to.
    func remind() { glow.velocity = 24; bend.velocity += 1.2 }
    /// Something heavy has hit the iron.
    func jolt(_ power: Double) { bend.velocity += 1.5 * power; slap.velocity += 5 * power }

    /// `level`: 0 = foot, `star`, 1 = top.
    func update(_ dt: Double, level: Double, mood: Mood, calm: Bool) {
        time += dt
        if level * Self.way >= drop.height { drop.height = level * Self.way; drop.speed = 0 } else if drop.step(dt) { slap.velocity += 7; bend.velocity += 0.7 }
        droop.goal = mood == .rests ? -0.55 : 0; glow.goal = mood == .calls ? 1 : 0
        droop.step(dt); slap.step(dt); bend.step(dt); glow.step(dt)
        let hurry = mood == .warns && !calm, shake = hurry ? sin(time * 47) * 0.035 : 0
        node.zRotation = calm ? 0 : bend.value * 0.055 + shake
        pennant.position.y = 24 + drop.height
        pennant.show(Sprite.pennant[Int(time * (hurry ? 15 : mood == .rests ? 3.5 : 8)) % 4])
        pennant.zRotation = droop.value + slap.value * 0.085; pennant.xScale = 1 + min(0.2, abs(slap.value) * 0.05); pennant.yScale = 2 - pennant.xScale
        let g = glow.value; light.isHidden = g < 0.02; light.alpha = Ease.clamp(g * 1.4)
        light.setScale(max(0.01, (0.35 + 0.65 * g) * (calm ? 1 : 1 + 0.07 * sin(time * 15) * Ease.clamp(g)))); light.zRotation = calm ? 0 : sin(time * 7.5) * 0.1
    }
}

import CuvenCore
import SpriteKit

/// The clock of one patty: a pennant climbs a pole with a star on its tip. At the star it is time to flip or to take off; after that the cloth is singed.
/// While the patty is on time the pennant stands exactly where the kitchen says; falling down and fluttering are its own.
/// It is the most important thing on the iron, so it is large, and the wind blows it over its own patty: the neighbour's stays free.
/// No meat, no pole: it shoots up out of the iron when the meat has been smashed, and sinks into it when the meat has gone.
final class Flagpole {
    enum Mood { case rests, climbs, calls, warns }
    let node = SKNode()
    /// How much larger than drawn; the pole grows less in height, so that the star of the upper row stays below what hangs over the griddle.
    private static let size = 1.5, high = 1.25
    /// Middle of the star; the collar of the pennant at the foot, and its way up to the star. Art units.
    static let tip = 96 * high
    private static let foot = 34.0, way = 48.0
    private let pole = Sprite.flagPole.node(), rays = Sprite.flagRays.node(at: CGPoint(x: 0, y: tip), z: 0.05), cloth = Sprite.flagCream[0].node(z: 0.2), warm = Sprite.flagCoral[0].node(z: 0.21), star = Sprite.flagStarOff.node(at: CGPoint(x: 0, y: tip), z: 0.3)
    private var time: Double, drop = Faller(gravity: 900, bounce: 0.3), droop = Spring(-0.5, frequency: 2.6, damping: 0.35), slap = Spring(0, frequency: 5.5, damping: 0.16), bend = Spring(0, frequency: 6, damping: 0.13)
    private var up = Spring(0, frequency: 4.6, damping: 0.42), lit = Spring(0, frequency: 3.6, damping: 0.34), size = Spring(1, frequency: 3.4, damping: 0.4), hasStar = true

    /// The first side was no good: the star lights up all the same, but it does not cheer.
    var isQuiet = false

    init(seed: Double) { time = seed; for n in [rays, pole, cloth, warm, star] { node.addChild(n) }; pole.xScale = Self.size; pole.yScale = Self.high }

    /// The star is reached: it lights up, the cloth cracks like a whip, the pole gives.
    func strike() { slap.velocity = 30; bend.velocity = 2.4; lit.velocity = 24 }
    /// The star leaves its pole and flies to the patty. A new one grows when the next side has begun to cook.
    func giveStar() { hasStar = false; size.jump(to: 0); bend.velocity -= 1.8 }
    /// Too early: the star shows for a blink where the pennant has to get to.
    func remind() { lit.velocity = 20; bend.velocity += 1.2 }
    /// Something heavy has hit the iron.
    func jolt(_ power: Double) { bend.velocity += 1.5 * power; slap.velocity += 5 * power }

    /// `level`: 0 = foot, 1 = star. `isUp` = there is meat here.
    func update(_ dt: Double, level: Double, mood: Mood, isUp: Bool, calm: Bool) {
        time += dt; stand(dt, isUp, calm)
        if level * Self.way >= drop.height { drop.height = level * Self.way; drop.speed = 0 } else if drop.step(dt) { slap.velocity += 7; bend.velocity += 0.7 }
        droop.goal = mood == .rests ? -0.5 : 0; lit.goal = mood == .calls ? 1 : 0; if mood == .climbs { hasStar = true }; size.goal = hasStar ? 1 : 0
        droop.step(dt); slap.step(dt); bend.step(dt); lit.step(dt); size.step(dt)
        let isLate = mood == .warns, shake = isLate && !calm ? sin(time * 47) * 0.04 : 0
        node.zRotation = calm ? 0 : bend.value * 0.055 + shake
        // cream on its way, coral when it is nearly there
        let i = Int(time * (isLate ? 15 : mood == .rests ? 3.5 : 8)) % 4, near = isLate ? 0 : Ease.ramp(level, 0.78, 0.94)
        cloth.show(isLate ? Sprite.flagLate[i] : Sprite.flagCream[i]); warm.show(Sprite.flagCoral[i]); warm.isHidden = near < 0.01; warm.alpha = near; cloth.isHidden = near > 0.99
        for n in [cloth, warm] {
            let long = min(0.2, abs(slap.value) * 0.05)
            n.position.y = Self.foot + drop.height; n.zRotation = -droop.value - slap.value * 0.085; n.xScale = -Self.size * (1 + long); n.yScale = Self.size * (1 - long)
        }
        let g = max(0, lit.value), beat = calm ? 0 : sin(time * 11) * Ease.clamp(g)
        star.show(g > 0.45 ? .flagStarOn : .flagStarOff); star.isHidden = size.value < 0.03; star.setScale(max(0.01, Self.size * size.value * (1 + (isQuiet ? 0.12 : 0.3) * g + 0.05 * beat))); star.zRotation = calm ? 0 : 0.12 * beat + (isLate ? 0.2 : 0)
        rays.isHidden = g < 0.04 || !hasStar || isQuiet; rays.alpha = Ease.clamp(g * 1.5); rays.setScale(max(0.01, Self.size * (0.45 + 0.7 * g) * (1 + 0.06 * beat))); rays.zRotation = calm ? 0 : -time * 0.7
    }
    private func stand(_ dt: Double, _ isUp: Bool, _ calm: Bool) {
        // down it goes faster, and without a second look
        if isUp, up.goal == 0 { up.frequency = 4.6; up.damping = 0.42; droop.value = -1.2; hasStar = true; size.jump(to: 1) } else if !isUp, up.goal == 1 { up.frequency = 5; up.damping = 1 }
        up.goal = isUp ? 1 : 0; up.step(dt)
        let h = max(0, up.value); node.isHidden = !isUp && h < 0.03; node.alpha = calm ? min(1, h) : 1
        node.yScale = calm ? 1 : max(0.02, h); node.xScale = calm ? 1 : max(0.4, 1 + (1 - h) * 0.3)
    }
}

import SpriteKit

/// What sets the whole counter moving: the big wave rocks it, high water makes the light things float, and a fish in the cook's face turns everything into jelly.
/// Every thing has a beat of its own (`seed`), so nothing sways in step.
struct Unrest {
    private var time = 0.0, isCalm = false
    private var swell = Spring(0, frequency: 1.4, damping: 0.9)
    /// How far we have gone under, 0...1.
    private var float = Spring(0, frequency: 0.5, damping: 0.9)
    /// Seconds since the fish has hit the cook.
    private var dizzy = 99.0

    /// `depth` = how far the water stands above us, 0...1.
    mutating func update(_ dt: Double, isRocking: Bool, isStunned: Bool, depth: Double, calm: Bool) {
        time += dt; isCalm = calm; swell.goal = isRocking ? 1 : 0; swell.step(dt); float.goal = Ease.ramp(depth, 0.45, 0.9); float.step(dt)
        dizzy = !isStunned ? 99 : dizzy > 9 ? 0 : dizzy + dt
    }

    /// How far a thing leans while the wave rocks the counter.
    func rock(_ seed: Double) -> Double { swell.value < 0.01 || isCalm ? 0 : swell.value * 0.045 * sin(time * 5.4 + seed) }
    /// The same for what is not needed for aiming: it also floats when the water is at our door.
    func loose(_ seed: Double) -> Double { rock(seed) + (float.value < 0.01 || isCalm ? 0 : float.value * 0.035 * sin(time * 2.2 + seed * 1.9)) }
    /// How much a thing is stretched right now: quickly at first, then slower and slower.
    func jelly(_ seed: Double) -> Double {
        guard dizzy < 3, !isCalm else { return 0 }
        return (0.03 + 0.1 * max(0, 1 - dizzy / 1.3)) * min(1, dizzy * 12) * sin(2 * .pi * (6.4 * dizzy - 1.2 * dizzy * dizzy) + seed)
    }
    /// It keeps its feet on the ground: `foot` = how far they are below its origin.
    func stretch(_ n: SKNode, _ s: KitchenPlan.Stand, foot: CGFloat, _ seed: Double) {
        let j = jelly(seed); guard j != 0 || n.yScale != s.unit else { return }
        n.yScale = s.unit * (1 + j); n.xScale = (n.xScale < 0 ? -1 : 1) * s.unit * (1 - 0.7 * j); n.position = CGPoint(x: s.at.x, y: s.at.y + foot * s.unit * j)
    }
}

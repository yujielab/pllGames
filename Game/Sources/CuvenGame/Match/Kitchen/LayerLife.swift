import CuvenCore
import SpriteKit

/// What some layers do by themselves once they lie on the burger: cheese melts over its edge, and the yolk of an egg trembles
/// until the next layer squashes it and it runs down in front.
final class LayerLife {
    private let sprite: SKSpriteNode, yolk: SKSpriteNode?
    private var age = 0.0, burst: Double?, jelly = Spring(1, frequency: 5.5, damping: 0.12), speed = 0.0
    /// How much longer the drops of cheese are than in their picture, so that they creep down and do not jump from picture to picture.
    private(set) var stretch = 1.0

    /// nil = this food just lies there.
    init?(_ f: Food?, _ s: SKSpriteNode) {
        guard f == .cheddar || f == .egg else { return nil }
        sprite = s; yolk = f == .egg ? Sprite.eggYolk.node(at: CGPoint(x: 14, y: -18), z: 0.05) : nil
        if let y = yolk { s.show(.eggWhite); s.addChild(y) } else { s.show(Sprite.melt[0]) }
    }
    /// `speed` = how fast this floor of the burger moves up, `isCovered` = something lies on it, `isWarm` = beef lies right under it.
    /// True in the frame in which the yolk bursts.
    func update(_ dt: Double, speed now: Double, isCovered: Bool, isWarm: Bool, calm: Bool) -> Bool {
        guard let y = yolk else { melt(dt * (isWarm ? 1 : 0.45)); return false }
        jelly.velocity += (now - speed) * 0.018; speed = now; jelly.step(dt)
        let bursts = isCovered && burst == nil; if bursts { burst = 0; jelly.velocity -= 6 }
        if let t = burst { burst = t + dt; y.show(Sprite.eggRun[t < 0.06 ? 0 : t < 0.16 ? 1 : t < 0.32 ? 2 : 3]) }
        let q = calm ? 1 : max(0.62, min(1.4, burst == nil ? jelly.value : 1 + (jelly.value - 1) * 0.4)); y.yScale = q; y.xScale = 1 + (1 - q) * 0.45
        return bursts
    }
    private func melt(_ dt: Double) {
        guard age < 1 else { stretch = 1; return }
        age += dt; let p = 6 * Ease.ramp(age, 0.12, 0.8), i = Int(p)
        sprite.show(i >= 5 ? .layerCheddar : Sprite.melt[i]); stretch = i >= 5 ? 1 : 1 + 0.07 * (p - Double(i))
    }
}

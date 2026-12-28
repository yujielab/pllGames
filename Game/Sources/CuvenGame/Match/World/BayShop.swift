import CuvenCore
import SpriteKit

/// The rival's shop: five pictures from dry to drowned. It stands on stilts until the water lifts it; from then on it bobs, leans and sinks.
final class BayShop {
    let node = SKNode()
    let cook: BayCook, shutter = BayShutter(), spray = Splashes()
    /// 0 dry ... 4 only roof and window above the water.
    private(set) var stage = 0
    private let hull = SKNode(), houses = [Sprite.shop[0].node(), Sprite.shop[0].node(z: 0.1)], ledges = [Sprite.shopLedge[0].node(z: 3), Sprite.shopLedge[0].node(z: 3.1)]
    private var change = 1.0, time = 0.0, afloat = Spring(0, frequency: 0.6, damping: 0.8), bob = Spring(0, frequency: 1.25, damping: 0.2), lean = Spring(0, frequency: 0.95, damping: 0.18), depth = Spring(0, frequency: 0.7, damping: 0.6)
    /// How far it has gone down after the final bell, 0...1.
    private var sinking = 0.0, isLost = false

    init(_ c: Chef) {
        cook = BayCook(c); node.addChild(hull); node.addChild(spray.node); spray.node.zPosition = 6
        for n in houses + ledges { hull.addChild(n) }; houses[1].isHidden = true; ledges[1].isHidden = true
        cook.node.zPosition = 1; hull.addChild(cook.node); shutter.node.zPosition = 2; hull.addChild(shutter.node); cook.spill.zPosition = 4; hull.addChild(cook.spill); shutter.dress(.shop[0])
    }
    /// Something hits the house: a swell, a splash, a prank.
    func hit(_ power: Double) { bob.velocity += 46 * power; lean.velocity += (Bool.random() ? 1 : -1) * 0.2 * power }
    /// Water shoots up along its front, `x` from -1 to 1.
    func splash(_ x: CGFloat, scale: CGFloat, after d: Double = 0) { spray.play(at: CGPoint(x: x * 290, y: [-70, -48, -28, 10, 34][stage]), scale: scale, after: d) }
    func goDown() { isLost = true }

    /// Upper limits of the stages. The water must pass one clearly before the picture changes.
    private static let steps = [0.1, 0.32, 0.56, 0.8]
    func update(_ dt: Double, tide: Double, heave: Double, act: Act, isCalm: Bool) {
        time += dt
        let up = isLost ? 4 : Self.steps.count { tide > $0 + 0.025 }, down = isLost ? 4 : Self.steps.count { tide > $0 - 0.025 }
        if change >= 1 { let next = max(up, min(down, stage)); if next != stage { turn(to: next > stage ? stage + 1 : stage - 1, isCalm) } }
        if change < 1 {
            // the new picture comes over the old one, then the old one goes: the sky never shines through
            change = min(1, change + dt / 0.6); houses[1].alpha = Ease.ramp(change, 0, 0.55); ledges[1].alpha = houses[1].alpha; houses[0].alpha = 1 - Ease.ramp(change, 0.5, 1); ledges[0].alpha = houses[0].alpha
            if change == 1 { houses[0].show(.shop[stage]); ledges[0].show(.shopLedge[stage]); for n in houses + ledges { n.alpha = 1 }; houses[1].isHidden = true; ledges[1].isHidden = true }
        }
        if isLost { sinking = min(1, sinking + dt / 2.6) }
        let low = stage == 0 ? 0 : Self.steps[stage - 1], high = stage == 4 ? 1 : Self.steps[stage]
        afloat.goal = [0, 0.18, 0.55, 0.85, 1][stage]; depth.goal = stage < 2 ? 0 : 9 * Ease.ramp(tide, low, high); let f = afloat.step(dt) * heave, d = depth.step(dt)
        hull.position.y = (isCalm ? 0 : f * (3.4 * sin(time * 1.45) + 1.8 * sin(time * 2.7 + 1)) + bob.step(dt)) - d - 78 * Ease.inOut(sinking)
        hull.zRotation = (isCalm ? 0 : f * 0.013 * sin(time * 0.95 + 0.6) + 0.03 * lean.step(dt)) + 0.06 * Ease.inOut(sinking)
        cook.isWet = stage >= 2; cook.update(dt, act: act, isCalm: isCalm); cook.spill.isHidden = cook.spill.isHidden || shutter.closed > 0.6; cook.node.isHidden = shutter.closed > 0.6
        shutter.update(dt, isCalm: isCalm); spray.update(dt)
    }
    private func turn(to s: Int, _ isCalm: Bool) {
        stage = s; change = 0; houses[1].show(.shop[s]); ledges[1].show(.shopLedge[s]); for n in [houses[1], ledges[1]] { n.isHidden = false; n.alpha = 0 }
        shutter.dress(.shop[s]); if !isCalm { hit(0.5); splash(-0.6, scale: 0.42); splash(0.55, scale: 0.36, after: 0.12) }
    }
}

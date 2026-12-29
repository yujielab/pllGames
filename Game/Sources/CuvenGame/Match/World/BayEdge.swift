import SpriteKit

/// What is close to our eyes: the planks I cook on with the rope at their back edge, the awning over me, and the water that slaps over the edge when we are losing.
final class BayEdge {
    /// Planks and splashes. Origin = middle of the window.
    let node = SKNode()
    let awning = Sprite.awning.node()
    /// My own burger, when the wave has spat it back: it slides down between the bay and my planks.
    let splat = Splat()
    private let planks = Sprite.counter.node(), spray = Splashes(drying: 1.5)
    private var time = 0.0, frame: BayFrame?

    init() { node.addChild(planks); node.addChild(spray.node); spray.node.zPosition = 1; node.addChild(splat.node); splat.node.zPosition = -5 }
    func layout(_ f: BayFrame) {
        frame = f; let k = f.near
        planks.setScale(k); planks.position = CGPoint(x: -768 * k, y: f.counter + 500 * k); awning.setScale(k); awning.position = CGPoint(x: -768 * k, y: f.half.height)
    }
    /// Water shoots over the rope at `x`, in units from the middle of the window.
    func slap(at x: CGFloat, power: CGFloat, after d: Double = 0) { if let f = frame { spray.play(at: CGPoint(x: x, y: f.counter - 8 * f.near), scale: f.near * power, after: d) } }
    /// `away` = how far my counter has gone down. When it leaves the picture the awning leaves it too, to the other side.
    func update(_ dt: Double, away: CGFloat) {
        time += dt; spray.update(dt); splat.update(dt); guard let f = frame else { return }
        awning.position = CGPoint(x: -768 * f.near + 2.5 * sin(time * 0.7), y: f.half.height + 1.5 + 1.5 * sin(time * 1.1) + max(0, away - f.half.height * 0.4) * 0.5)
    }
}

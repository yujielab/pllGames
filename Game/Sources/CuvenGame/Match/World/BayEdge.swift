import CuvenCore
import SpriteKit

/// What is close to our eyes: the planks I cook on with the rope at their back edge, the awning over me, and the water that slaps over the edge when we are losing.
final class BayEdge {
    /// Planks and splashes. Origin = middle of the window.
    let node = SKNode()
    let awning = Sprite.awning.node()
    /// My own burger, when the wave has spat it back: it slides down between the bay and my planks.
    let splat = Splat()
    /// The light on my planks, and the sea that comes over them when I am losing.
    let light = PierLight(), flood: PierFlood
    private let planks = Sprite.counter.node(), spray = Splashes(drying: 1.5)
    private var time = 0.0, frame: BayFrame?

    init(_ s: any Services) {
        flood = PierFlood(s); light.wash(.planks, [planks]); light.wash(.awning, [awning])
        for (n, z) in [(planks, 0), (light.node, 0.3), (flood.node, 0.6), (light.glow, 0.8), (spray.node, 1), (splat.node, -5)] as [(SKNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
    }
    func layout(_ f: BayFrame, _ w: Window, _ l: MatchLayout) {
        // in another window the edge is somewhere else: what has slapped over the old one is gone
        if let old = frame, old.half != f.half || old.counter != f.counter { spray.clear(); splat.clear() }
        frame = f; let k = f.near; light.layout(f, w, l); flood.layout(f, w, l)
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

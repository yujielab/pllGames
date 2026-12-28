import CuvenCore
import SpriteKit

/// The big wave. Its side, height and place say at a glance to whose shop the water runs: small and far away when it goes to the rival, tall and close when it comes to us.
final class TideWave {
    let node = SKNode()
    /// How near it is, for the camera.
    private(set) var depth = 1.1
    /// Left edge of the window in the picture: the crest stays inside.
    var edge: CGFloat = 0
    private let picture = Sprite.wave[0].node()
    /// 1 = it rolls to the rival's shop, -1 = to ours. When that changes it sinks, turns round and rises again.
    private var side: CGFloat = 1, height = Spring(1, frequency: 1.5, damping: 0.5), push = Spring(0, frequency: 0.9, damping: 0.3)
    private var frame = 0.0, time = 0.0
    /// What has to happen at a certain time.
    private var later: [(at: Double, call: () -> Void)] = []

    /// Middle of its foot in the picture and its scale at tide -1, -0.5, 0, 0.5, 1. The lip never reaches the face of the cook.
    private static let path: [(x: Double, y: Double, scale: Double)] = [(640, 516, 1.46), (590, 494, 1.28), (535, 470, 1.12), (540, 448, 1), (590, 434, 0.92)]

    // What World tells it. This is the plain wave: it swallows at once and answers at once.
    /// Where a burger disappears, in the units of the bay: under the lip.
    var mouth: CGPoint { CGPoint(x: picture.position.x + 96 * picture.xScale, y: picture.position.y + 86 * picture.yScale) }
    /// My burger is so far finished, 0 ... 1.
    var appetite = 0.0
    /// What it looks at, in the units of the bay. nil = it looks where it likes.
    func watch(_ p: CGPoint?) {}
    /// A burger is on its way to the mouth.
    func expect(in seconds: Double) {}
    /// It is in. What it thinks of it comes with `burp`, when the room has answered.
    func swallow(_ quality: Int, golden: Bool) {}
    /// `release` is called in the frame in which the ring of foam leaves the mouth: then the swell starts there.
    func burp(to side: Side, quality: Int, golden: Bool, release: @escaping () -> Void) { release() }
    /// How it takes something that happens in the bay.
    enum Mood { case curious, hungry, pleased, startled, sulks }
    func feel(_ mood: Mood) {}
    /// A finger has touched it, at `p` in the units of the bay.
    func poked(at p: CGPoint) {}
    /// The end by a knock-out: it goes to `p`, grows to `scale`, opens wide and swallows the shop. `closed` = the frame in which the mouth is shut round it, `burp` = the frame in which it spits out the raft.
    func devour(at p: CGPoint, scale: CGFloat, closed: @escaping () -> Void, burp: @escaping () -> Void) { later = [(time + 1.3, closed), (time + 2.6, burp)] }

    init() { node.addChild(picture) }
    /// A burger has gone into the water.
    func kick(_ power: Double) { push.velocity += 4.2 * power }

    /// True in the moment in which the lip hits the water.
    func update(_ dt: Double, tide: Double, heave: Double) -> Bool {
        time += dt; push.step(dt)
        let due = later.filter { $0.at <= time }; later.removeAll { $0.at <= time }; due.forEach { $0.call() }
        if tide * side < -0.07 { height.goal = 0; if height.value < 0.12 { side = -side } } else { height.goal = 1 }
        let u = max(0, min(3.999, (tide + 1) * 2)), i = Int(u), f = u - Double(i), a = Self.path[i], b = Self.path[i + 1], h = max(0, height.step(dt))
        let y = Ease.mix(a.y, b.y, f), s = Ease.mix(a.scale, b.scale, f) * (1 + 0.02 * sin(time * 0.8) + 0.13 * push.value)
        let x = max(Ease.mix(a.x, b.x, f), edge + 250) + 11 * sin(time * 0.47) + Double(side) * 46 * push.value
        picture.position = BayFrame.at(x, y + 5 * sin(time * 0.9) * heave + 70 * (1 - min(1, h)))
        picture.xScale = side * s; picture.yScale = s * (0.35 + 0.65 * h); picture.alpha = min(1, h * 2.2)
        depth = max(1.06, BayFrame.depth(y))
        let old = Int(frame); frame += dt * (8 + 4 * min(1, heave)); picture.show(Sprite.wave[Int(frame) % 6])
        return old != Int(frame) && Int(frame) % 6 == 4 && h > 0.6
    }
}

import CuvenCore
import SpriteKit

/// The big wave between the shops. Its side, height and place say at a glance to whose shop the water runs: small and far away when it goes to the rival, tall and close when it comes to us.
/// It has a face and a stomach: it eats every burger and burps at the shop that gets the swell (`Gulper/`).
final class TideWave {
    let node = SKNode()
    /// How near it is, for the camera.
    private(set) var depth = 1.1
    /// Set with every layout.
    var edge: CGFloat = 0 { didSet { if let t = table { path = WavePath(t.window, t.layout) } } }
    /// Its window, its voice, its words and whether the player wants it calm.
    weak var table: Table? { didSet { acting.table = table } }
    private var path: WavePath?
    private let place = SKNode(), body = Gulper(), breath = WaveBreath(), acting: WaveActing, mind: WaveMind
    /// Its height is 0 while it turns round in the calm version.
    private var height = Spring(1, frequency: 1.5, damping: 0.5), push = Spring(0, frequency: 0.9, damping: 0.3), lead = Spring(1, frequency: 3, damping: 0.7)
    private var frame = 0.0, time = 0.0, rush = 0.0
    /// Every burger is one heave of the whole wave towards the shop that gets it: seconds since it began, and how strong it is.
    private var surge = (age: 9.0, size: 0.0)
    /// What has to happen at a certain time.
    private var later: [(at: Double, call: () -> Void)] = []

    /// Middle of its foot in the picture and its scale at tide -1, -0.5, 0, 0.5, 1. The lip never reaches the face of the cook.
    private static let plain: [(x: Double, y: Double, scale: Double)] = [(640, 516, 1.46), (590, 494, 1.28), (535, 470, 1.12), (540, 448, 1), (590, 434, 0.92)]

    init() {
        acting = WaveActing(body, breath); mind = WaveMind(body, acting, breath)
        place.addChild(body.node); node.addChild(place); node.addChild(breath.node); breath.node.zPosition = 20
        acting.heaves = { [weak self] in self?.surge = (-0.2, $0) }
    }

    // MARK: What World tells it

    /// Where a burger disappears, in the units of the bay: the middle of the open mouth.
    var mouth: CGPoint { CGPoint(x: place.position.x + 72 * body.heading * place.xScale, y: place.position.y + 94 * place.yScale) }
    private var eyes: CGPoint { CGPoint(x: place.position.x - 18 * body.heading * place.xScale, y: place.position.y + 225 * place.yScale) }
    /// My burger is so far finished, 0 ... 1.
    var appetite: Double { get { mind.appetite } set { mind.appetite = newValue } }
    /// What it looks at, in the units of the bay. nil = it looks where it likes.
    func watch(_ p: CGPoint?) { mind.watched = p }
    /// A burger is on its way to the mouth.
    func expect(in seconds: Double) { acting.expect(in: seconds) }
    /// It is in. The wave chews until the room has answered and `burp` comes.
    func swallow(_ quality: Int, golden: Bool) { acting.swallow(quality, golden: golden) }
    /// `release` is called once, in the frame in which the ring of foam leaves the mouth: then the swell starts there.
    func burp(to side: Side, quality: Int, golden: Bool, release: @escaping () -> Void) { acting.burp(to: (side == .rival ? 1 : -1) * (path?.toRival ?? 1), quality: quality, golden: golden, release: release) }
    /// How it takes something that happens in the bay.
    enum Mood { case curious, hungry, pleased, startled, sulks }
    func feel(_ mood: Mood) { mind.feel([.curious: .eager, .hungry: .sad, .pleased: .joyful, .startled: .startled, .sulks: .cross][mood]!, for: 1.4) }
    /// A finger has touched it, at `p` in the units of the bay.
    func poked(at p: CGPoint) { mind.poked(at: p, eyes: eyes, scale: place.yScale) }
    /// The end by a knock-out: it goes to `p`, grows to `scale`, opens wide and swallows the shop. `closed` = the frame in which the mouth is shut round it, `burp` = the frame in which it spits out the raft.
    func devour(at p: CGPoint, scale: CGFloat, closed: @escaping () -> Void, burp: @escaping () -> Void) { later = [(time + 1.3, closed), (time + 2.6, burp)] }
    /// A push from the match: it swells for a moment.
    func kick(_ power: Double) { push.velocity += (acting.isFree ? 4.2 : 1.6) * power }

    private func stand(_ tide: Double) -> (Double, Double, Double) {
        if let p = path { return p.at(tide) }
        let u = max(0, min(3.999, (tide + 1) * 2)), i = Int(u), f = u - Double(i), a = Self.plain[i], b = Self.plain[i + 1]
        return (max(Ease.mix(a.x, b.x, f), edge + 250) - 954, 376 - Ease.mix(a.y, b.y, f), Ease.mix(a.scale, b.scale, f))
    }

    /// True in the moment in which the lip hits the water.
    func update(_ dt: Double, tide: Double, heave: Double) -> Bool {
        let isCalm = table?.isCalm ?? false; time += dt; push.step(dt)
        let due = later.filter { $0.at <= time }; later.removeAll { $0.at <= time }; due.forEach { $0.call() }
        height.goal = 1
        if acting.isFree, tide * body.heading * (path?.toRival ?? 1) < -0.07 {
            if !isCalm { body.turn(to: -body.heading); body.hop.velocity = 420 } else { height.goal = 0; if height.value < 0.12 { body.face(-body.heading) } }
        }
        rush += ((table?.isHighTide ?? false ? 1 : 0) - rush) * min(1, dt); surge.age += dt; let up = isCalm ? 0 : surge.size * sin(.pi * Ease.clamp(surge.age / 0.6))
        let (x, y, size) = stand(tide), h = max(0, height.step(dt)), s = size * (1 + 0.02 * sin(time * 0.8) + 0.06 * rush + 0.08 * up + (isCalm ? 0 : 0.1 * push.value)); lead.goal = body.heading; lead.step(dt)
        place.position = CGPoint(x: x + WavePath.nod * s * lead.value + 9 * sin(time * 0.47) + lead.value * 40 * (push.value + up), y: y - 5 * sin(time * 0.9) * heave - 70 * (1 - min(1, h)))
        place.xScale = s; place.yScale = s * (0.35 + 0.65 * h); place.alpha = min(1, h * 2.2); depth = max(1.06, BayFrame.depth(376 - y))
        body.room = path?.room(for: body.head, foot: place.position, scale: s, side: body.side) ?? 1
        breath.home = mouth; breath.scale = s; breath.side = body.heading
        acting.update(dt); mind.update(dt, eyes: eyes, scale: s, tide: tide, isHighTide: table?.isHighTide ?? false, isCalm: isCalm); body.update(dt); breath.update(dt)
        // it goes on rolling with a shut mouth
        guard acting.isFree else { frame = 4; return false }
        let old = Int(frame); frame += dt * (8 + 4 * min(1, heave) + 2 * rush); if Int(frame) != old || body.pose != .rolls { body.roll(to: Int(frame) % 6) }
        return old != Int(frame) && Int(frame) % 6 == 4 && h > 0.6
    }
}

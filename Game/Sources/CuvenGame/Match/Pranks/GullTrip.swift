import CuvenCore
import SpriteKit

/// I send Nabs over: he jumps out of my float, flies to the other shop and comes home past me, with a patty or with nothing but a headache.
final class GullTrip: Caper {
    let kind = Prank.gull, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, float: Mooring
    private let bird = Sprite.gullHover[0].node(z: 3), swatter = Swatter()
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// Where he was when it was decided.
    private var spot: Mooring?
    private var start: CGPoint { float.now }
    private var last: CGPoint { spot?.now ?? bird.position }
    private func stops() { spot = Mooring(bird.position, s) { [s] in s.cook } }
    /// Seconds in which he shows himself above the float before he leaves.
    private static let pose = 0.42

    init(_ s: Scenery, from m: Mooring) {
        self.s = s; float = m; air = Beat(-s.flight()); let p = m.now
        node.addChild(bird); node.addChild(swatter.node)
        s.fx.pop(.gull, at: p); s.play("throw", x: p.x)
    }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)); stops() }

    /// 1 = the shop is to the right of my float.
    private var side: CGFloat { s.shop.x > start.x ? 1 : -1 }
    /// Over the patty beside the cook, on the side he comes from: the cook's face stays free. On a phone he hovers lower, below the figures of the clock.
    private var perch: CGPoint {
        let p = s.shift(s.cook, -128 * side, 40), l = s.table.layout; guard !l.isRegular else { return p }
        return CGPoint(x: p.x, y: min(p.y, s.table.window.height - CGFloat(l.clock.maxY) - Self.wings * CGFloat(Scenery.far) * s.unit))
    }
    /// So far his wings reach above the middle of him while he bobs up and down there.
    private static let wings: CGFloat = 268
    private var up: CGPoint { s.shift(start, 0, 110) }
    var middle: CGPoint { bird.position }
    /// A last laugh has taken him over: he comes home in another way.
    private var isTaken = false
    var hasLeft: Bool { isOver && !isTaken }
    private func isTaken(over e: Ending, at p: CGPoint, size: CGFloat? = nil) -> Bool {
        guard s.table.encore(Exit(side: .rival, kind: .gull, ending: e, place: p, size: size ?? s.unit * Scenery.far, looksRight: side > 0)) else { return false }
        isTaken = true; isOver = true; return true
    }
    var rebound: CGPoint? { ending == .countered && tail?.hits(Swatter.hit) == true ? last : nil }
    var size: CGFloat { abs(bird.yScale) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        if let t = tail, t.now >= 0 { if t.hits(0) { stops() }; ending == .suffered ? home(t) : beaten(t) } else { fly() }
        if air.now > 9, tail == nil { isOver = true }
    }
    private func fly() {
        let u = s.unit, t = air.now + s.flight(), far = Double(u) * Scenery.far
        if air.hits(0.15 - s.flight()) { s.play("gull_call_0", x: start.x, volume: 0.5) }
        if t < Self.pose {                                                                    // out of the glass, wings wide: here I am
            let k = Ease.clamp(t / 0.3)
            bird.play(Sprite.gullHover, t, fps: s.isCalm ? 5 : 10); bird.position = s.shift(start, 0, s.isCalm ? 110 : CGFloat(Ease.back(k, 2.2)) * 110); bird.alpha = s.isCalm ? CGFloat(k) : 1
            bird.squash(u * CGFloat(s.isCalm ? 0.62 : Ease.mix(0.2, 0.62, Ease.back(k, 3))), -0.2 * exp(-t * 9) * cos(t * 30) * s.swing, flipped: side > 0); return
        }
        if air.now < 0 {
            let g = s.glide(Ease.clamp((t - Self.pose) / (s.flight() - Self.pose))), p = g.way, way = Arc(a: up, b: s.shift(up, -90 * side, 120), c: s.shift(perch, -260 * side, 260), d: perch).below(s.roof)
            bird.position = way.at(Ease.inOut(p) * 0.5 + p * 0.5); bird.play(Sprite.gullFly, t, fps: s.isCalm ? 5 : 12); bird.squash(CGFloat(Ease.mix(0.62 * Double(u), far, p)), 0, flipped: side > 0); bird.zRotation = CGFloat(sin(p * .pi)) * 0.25 * side; bird.alpha = g.veil
            return
        }
        // he has arrived and looks down at the griddle over there, from side to side
        bird.play(Sprite.gullHover, t, fps: s.isCalm ? 4 : 10); bird.position = s.shift(perch, CGFloat(sin(air.now * 2.4) * s.swing) * 16, CGFloat(sin(t * 6) * s.swing) * 6); bird.squash(CGFloat(far), 0, flipped: side > 0); bird.zRotation = 0; bird.alpha = 1
    }
    /// The way home past me and out of the window; calm: he fades away over there.
    private func leave(_ t: Double, _ seconds: Double, from a: CGPoint, height: CGFloat, size: Double, _ frames: [Sprite], fps: Double) {
        let u = s.unit, p = s.isCalm ? 0 : Ease.clamp(t / seconds), end = CGPoint(x: side > 0 ? -190 * u : s.table.window.width + 190 * u, y: s.edge + height * u)
        let way = Arc(a: a, b: s.shift(a, -50 * side, 190), c: s.shift(end, 520 * side, 260), d: end).below(s.roof)
        bird.position = way.at(max(0, t) == 0 ? 0 : Ease.inOut(p) * 0.3 + p * 0.7); bird.position.y += CGFloat(sin(t * 7) * s.swing) * 9 * u; bird.play(frames, t, fps: s.isCalm ? 4 : fps)
        bird.squash(CGFloat(Ease.mix(Double(u) * Scenery.far, Double(u) * size, pow(p, 1.4))), 0, flipped: side < 0); bird.zRotation = CGFloat(sin(t * 8) * s.swing) * 0.08
        if s.isCalm { bird.alpha = CGFloat(1 - Ease.ramp(t, 0.5, 0.9)) }
        isOver = t >= (s.isCalm ? 0.9 : seconds)
    }
    /// He has got one: home with a grin.
    private func home(_ t: Beat) {
        let u = s.unit, far = u * Scenery.far, down = s.shift(perch, 18 * side, -52)
        if t.now < 0.12 { let f = Ease.into(t.now / 0.12); bird.position = CGPoint(x: Ease.mix(last.x, down.x, f), y: Ease.mix(last.y, down.y, f)); bird.zRotation = -0.3 * side; return }
        if t.hits(0.12) { s.struck(.rival, .gull); s.play("gull_steal", x: s.shop.x, volume: 0.15); s.fx.burst(.crumbs(.patty), at: down, power: 0.5); s.fx.burst(.dust, at: down, power: 0.35) }
        if t.now < 0.36 { bird.zRotation = 0; bird.position = down; bird.play(Sprite.gullGrab, t.now, fps: 10); bird.squash(far, 0.25 * exp(-(t.now - 0.12) * 9) * cos((t.now - 0.12) * 34) * s.swing, flipped: side > 0); return }
        if t.hits(0.36), isTaken(over: .suffered, at: down) { return }
        if t.hits(0.8) { s.play("gull_call_1", x: bird.position.x, volume: 0.2) }
        leave(t.now - 0.36, 1.7, from: down, height: 170, size: 1.05, Sprite.gullGrab, fps: 10)
    }
    /// They have swatted him so hard that his boot flies home ahead of him.
    private func beaten(_ t: Beat) {
        let u = s.unit, far = u * Scenery.far, k = t.now - Swatter.hit, floor = s.shift(perch, 0, -84)
        swatter.show(t.now, at: last, scale: far)
        if k < 0 { return }
        if t.hits(Swatter.hit) { s.play("gull_swat", x: last.x, volume: 0.15); s.fx.burst(.feathers, at: last, power: 0.6); s.fx.burst(.stars, at: last, power: 0.5) }
        if k < 0.6 { bird.show(.gullFlat); bird.zRotation = 0; bird.position = CGPoint(x: last.x, y: Ease.mix(last.y, floor.y, Ease.into(Ease.clamp(k / 0.1)))); bird.squash(far, 0.25 * exp(-k * 9) * cos(k * 36) * s.swing, flipped: side > 0); return }
        if k > 0.6, k < 1.9, isTaken(over: .countered, at: bird.position, size: size) { return }                // as soon as the boot on my head leaves the stage to him
        if t.hits(1.15) { s.play("gull_call_0", x: bird.position.x, volume: 0.15, rate: 0.8) }
        if t.hits(1.3) || t.hits(1.6) || t.hits(1.9) { s.fx.drip(Sprite.dripWater, at: s.shift(bird.position, 0, -90 * bird.yScale / u), size: 0.7) }
        leave(k - 0.6, 2, from: s.shift(floor, 0, 34), height: 110, size: 0.95, Sprite.gullFly, fps: 9)
    }
}

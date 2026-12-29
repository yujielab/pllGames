import CuvenCore
import SpriteKit

/// The fish on its way to the rival: out of my float, or thrown back by my finger.
final class FishTrip: Caper {
    let kind = Prank.fish, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, origin: Mooring, isFloat: Bool, leg: Int, flight: Double
    private let body: Fish, count: Tally?
    private var air: Beat, tail: Beat?, ending = Ending.suffered

    init(_ s: Scenery, from m: Mooring, isFloat: Bool, leg: Int) {
        let p = m.now; self.s = s; origin = m; self.isFloat = isFloat; self.leg = leg; flight = s.flight(leg); body = Fish(leg); air = Beat(-flight); count = isFloat ? nil : Tally(leg, at: s.shift(p, 0, 110), s, far: false); node.addChild(body.node); if let c = count { node.addChild(c.node) }
        if isFloat { s.fx.pop(.fish, at: p); s.play("throw", x: p.x) } else {
            s.play("fish_throw", x: p.x, rate: Fish.pitch(leg)); s.table.services.feel(.throw); let hit = s.shift(p, 0, 90); s.fx.burst(.impact, at: hit, power: 1.2, inFront: true); s.fx.burst(.water, at: hit, power: 1.2, inFront: true)
        }
    }
    /// Sent back again it goes on as a `FishRaid`. After the last round nobody throws it any more, and it jumps into the water.
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }

    private var start: CGPoint { origin.now }
    /// 1 = it comes from the left and lies to the left of the other cook. His face stays free.
    private var side: CGFloat { isFloat == s.table.layout.isMirrored ? -1 : 1 }
    private var sill: CGPoint { s.shift(s.shop, -100 * side, 2) }
    var middle: CGPoint { body.middle }
    var size: CGFloat { abs(body.node.yScale) }
    var foot: CGPoint { body.node.position }

    func update(_ dt: Double) { air.step(dt); tail?.step(dt); go(); count?.update(dt) }
    private func go() {
        let u = s.unit, near = u * Fish.size(leg), far = near * CGFloat(Scenery.far) * 1.15, t = air.now
        if t < 0 {
            let p = Ease.clamp(1 + t / flight), g = s.glide(p), way = Arc.toss(start, sill, high: 330 * u, wide: isFloat ? 0 : -260 * side * u).below(s.roof), out = s.isCalm ? 1 : Ease.back(Ease.clamp(p * flight / 0.2), 2.4)
            body.turn(t + 9, p); body.node.position = way.at(g.way); body.node.alpha = g.veil
            body.scale(CGFloat(Ease.mix(Double(near) * (0.6 + 0.4 * out), Double(far), Ease.out(g.way))), -0.08 * s.swing, flipped: side > 0 && !Fish.isFat(leg)); body.smoke(air, s); return
        }
        body.node.zRotation = 0; body.node.alpha = 1
        if air.hits(0) { s.fx.burst(.water, at: sill, power: 0.4); s.play("fish_flop_0", x: sill.x, volume: 0.1) }
        guard let k = tail, k.now >= 0 else {
            body.lie(t, winds: false); body.node.position = s.shift(sill, 0, CGFloat(abs(sin(t * 9)) * 8 * s.swing)); body.scale(far, 0.25 * exp(-t * 9) * cos(t * 30) * s.swing, flipped: side > 0); isOver = t > 9; return
        }
        finish(k, far)
    }
    private func finish(_ k: Beat, _ size: CGFloat) {
        let t = k.now, sea = s.shift(sill, -120 * side, -70), stay = ending == .suffered ? 0.7 : 0
        if k.hits(0) { if ending == .suffered { s.struck(.rival, .fish, returned: leg % 2 == 1) }; s.play(ending == .suffered ? "fish_slap" : "fish_throw", x: sill.x, volume: 0.15); s.fx.burst(.impact, at: ending == .suffered ? s.cook : sill, power: 0.5); if ending == .suffered { s.fx.burst(.stars, at: s.cook, power: 0.7) } }
        if t < stay { body.slap(); body.node.position = sill; body.scale(size, 0.3 * exp(-t * 8) * cos(t * 32) * s.swing, flipped: side > 0); return }
        let p = Ease.clamp((t - stay) / 0.5), g = s.glide(p), way = Arc.toss(sill, sea, high: 50 * s.unit)
        if ending == .countered || !body.deflate(k, stay, 0.5, way: way, loop: 25 * s.unit, s, volume: 0.09) { body.turn(t, p); body.node.position = way.at(g.way) }
        body.node.alpha = g.veil; body.scale(size * CGFloat(1 - 0.3 * g.way), 0)
        if k.hits(stay + 0.48) { s.fx.burst(.splash, at: sea, power: 0.3); s.play("drop_wet", x: sea.x, volume: 0.1) }
        isOver = t > stay + 0.5
    }
}

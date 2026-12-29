import CuvenCore
import SpriteKit

/// My ink goes over: the ball drops into the water beside the rival's shop, the octopus comes up there and squirts at the cook.
/// The blots lie round his face: his eyes stay free, they are the funniest thing in the picture. Only the ball is in the air above everything; octopus and ink belong to the far side, behind my crane, my tickets and my burger.
final class InkTrip: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, float: Mooring
    private let ball = Sprite.inkball.node(z: 3), octopus = Octopus(up: -0.76, aim: -0.56, squirt: -0.24, down: 0.6), shots: [SKSpriteNode], blots: [SKSpriteNode]
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    private static let plop = -0.9
    /// The blots on his window, measured from the middle of his face: over the hat, on his good side, on the board in front of him.
    private static let spots: [(x: CGFloat, y: CGFloat, size: CGFloat, frames: [Sprite])] = [(-74, 96, 0.3, Sprite.inkB), (100, 14, 0.27, Sprite.inkA), (-24, -92, 0.3, Sprite.inkC)]

    init(_ s: Scenery, from m: Mooring) {
        let p = m.now; self.s = s; float = m; air = Beat(-s.flight()); shots = Self.spots.map { _ in Sprite.inkball.node(z: 5) }; blots = Self.spots.map { $0.frames[0].node(z: 4) }
        octopus.node.zPosition = 2; behind.addChild(octopus.node); node.addChild(ball); for n in shots + blots { n.isHidden = true; behind.addChild(n) }
        s.fx.pop(.ink, at: p); s.play("throw", x: p.x)
    }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }

    private var start: CGPoint { float.now }
    /// 1 = the shop is to the right of my float. He comes up on the near side.
    private var side: CGFloat { s.shop.x > start.x ? 1 : -1 }
    private var sea: CGPoint { s.shift(s.shop, -168 * side, -66) }
    /// In a low window the lowest one sits higher: it ends above my counter.
    private func spot(_ i: Int) -> CGPoint {
        let q = Self.spots[i], ink = q.frames[0], p = s.shift(s.cook, q.x * side, q.y); return CGPoint(x: p.x, y: max(p.y, s.edge + 5 * s.unit + ink.height * ink.anchor.y * q.size * s.unit))
    }
    var middle: CGPoint { air.now < Self.plop ? ball.position : air.now < 0 ? s.shift(sea, 0, 24) : s.cook }
    var size: CGFloat { abs(ball.yScale) }
    var biggest: Stain? { air.now > 0.3 && !blots[0].isHidden ? Stain(node: blots[0], finger: nil) : nil }
    var rebound: CGPoint? { ending == .countered && tail?.hits(0.3) == true ? s.cook : nil }
    var hasLeft: Bool { air.now > octopus.down + Octopus.gone }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        fall(); pose(); if air.now >= 0 { stain() }
    }
    private func fall() {
        let u = s.unit, t = air.now, flight = s.flight(); ball.isHidden = t > Self.plop
        if !ball.isHidden {
            let p = Ease.clamp((t + flight) / (flight + Self.plop)), g = s.glide(p), way = Arc.toss(start, sea, high: 250 * u).below(s.roof)
            ball.position = way.at(g.way); ball.zRotation = way.angle(g.way) + .pi; ball.alpha = g.veil; ball.squash(u * CGFloat(Ease.mix(1.2, 0.36, g.way) * (s.isCalm ? 1 : Ease.back(Ease.clamp(p * 6), 3))), 0)
        }
        if air.hits(Self.plop) { s.fx.burst(.splash, at: sea, power: 0.36); s.play("drop_wet", x: sea.x, volume: 0.1) }
    }
    private func pose() {
        let u = s.unit, t = air.now, size = u * Scenery.far * 1.25
        if air.hits(octopus.aim - 0.08) { s.play("octopus", x: sea.x, volume: 0.15) }
        if air.hits(octopus.down + Octopus.under) { s.fx.burst(.splash, at: sea, power: 0.42) }
        octopus.node.position = sea; octopus.node.xScale = -size * side; octopus.node.yScale = size; octopus.show(t, calm: s.isCalm)
        for (i, n) in shots.enumerated() {
            let k = Ease.clamp((t - octopus.squirt - Double(i) * 0.02) / -octopus.squirt); n.isHidden = k <= 0 || k >= 1 || t >= 0 || s.isCalm; guard !n.isHidden else { continue }
            let way = Arc.toss(s.shift(sea, 0, 16), spot(i), high: 60 * u).below(s.roof); n.position = way.at(k); n.zRotation = way.angle(k) + .pi; n.setScale(u * 0.36)
        }
        if air.hits(0) { s.struck(.rival, .ink); s.play("ink_hit", x: s.cook.x, volume: 0.15); s.fx.burst(.ink, at: s.cook, power: 0.6) }
    }
    /// The blots on his window: he wipes them off one after the other, or he cooks on behind them until they dry.
    private func stain() {
        let t = tail?.now ?? -1, isWiped = ending == .countered && t >= 0
        if tail?.hits(0) == true, ending == .countered { s.play("ink_clear", x: s.cook.x, volume: 0.15); s.fx.burst(.gleam, at: s.cook, power: 0.5) }
        for (i, n) in blots.enumerated() {
            let q = Self.spots[i], since = air.now - Double(i) * 0.03, wipe = t - Double(i) * 0.12; n.isHidden = since < 0; guard since >= 0 else { continue }
            n.position = spot(i); n.show(q.frames[isWiped ? max(0, min(3, Int(wipe * 9))) : 0]); n.setScale(s.unit * q.size * CGFloat(s.isCalm ? 1 : Ease.back(Ease.clamp(since / 0.18), 2.6)))
            n.alpha = CGFloat(1 - (isWiped ? Ease.ramp(wipe, 0.32, 0.5) : Ease.ramp(t, 2 + 0.2 * Double(i), 2.5 + 0.2 * Double(i))))
        }
        isOver = t > (isWiped ? 0.8 : 3) && hasLeft || air.now > 9
    }
}

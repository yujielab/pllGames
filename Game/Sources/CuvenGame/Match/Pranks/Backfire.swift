import CuvenCore
import SpriteKit

/// What was meant for the other one comes home: an old boot, a wad of inky towel, a small roller that runs back crying.
/// Half a second over the water, then it hits the one who sent it, right in the face.
final class Backfire {
    static let flight = 0.5
    let node = SKNode()
    private(set) var isOver = false
    private let s: Scenery, kind: Prank, victim: Side, start: CGPoint, thing: SKSpriteNode, face: RollerFace?
    private var time = Beat(0)

    init(_ s: Scenery, _ k: Prank, to v: Side, from p: CGPoint) {
        self.s = s; kind = k; victim = v; start = p; thing = (k == .gull ? Sprite.boot : k == .ink ? Sprite.wad : Sprite.roller[0]).node(z: 1); face = k == .wave ? RollerFace() : nil
        node.zPosition = 35; node.addChild(thing); if let f = face { f.node.zPosition = 2; node.addChild(f.node) }
        s.play(k == .wave ? "tide_back_0" : "throw", x: p.x, volume: v == .rival ? 0.8 : 0.2, rate: 1.15)
    }
    private var isWave: Bool { kind == .wave }
    /// The head of the other cook, or my portrait on the bar.
    private var goal: CGPoint { victim == .me ? s.table.point(.porthole(.me)) : isWave ? s.shift(s.shop, 0, -44) : s.shift(s.cook, 0, 26) }

    func update(_ dt: Double) {
        time.step(dt); let u = s.unit, t = time.now, f = Self.flight, isFar = victim == .rival, near = Double(u) * (isWave ? 0.5 : 0.8), far = Double(u) * (isWave ? 0.2 : 0.3)
        let from = isFar ? near : far, to = isFar ? far : isWave ? near : near * 0.8
        if time.hits(f) { hit() }
        if t < f {
            let g = s.glide(Ease.clamp(t / f)), way = isWave ? Arc.toss(start, goal, high: 0) : Arc.toss(start, goal, high: 230 * u).below(isFar ? s.roof : goal.y + 40 * u)
            thing.position = way.at(g.way); thing.setScale(CGFloat(Ease.mix(from, to, g.way))); thing.zRotation = isWave ? 0 : CGFloat(g.way * 3.6 * .pi) * (goal.x > start.x ? -1 : 1); thing.alpha = g.veil
        } else {
            // off his head it bounces, turning, and down it goes
            let q = t - f, k = CGFloat(to), away: CGFloat = start.x < goal.x ? -1 : 1
            thing.position = isWave ? goal : CGPoint(x: goal.x + away * 420 * k * CGFloat(q), y: goal.y + (760 * CGFloat(q) - 2300 * CGFloat(q * q)) * k); thing.zRotation += isWave ? 0 : away * -7 * CGFloat(dt * s.swing)
            if isWave { thing.yScale = k * CGFloat(max(0.01, 1 - Ease.ramp(q, 0, 0.3))) }
            thing.alpha = CGFloat(1 - Ease.ramp(q, isWave ? 0.15 : 0.3, 0.5)); isOver = q > 0.5
        }
        face?.ride(thing, curled: false, at: goal, .hurt, dt, calm: s.isCalm)
    }
    private func hit() {
        let isFar = victim == .rival, power: CGFloat = isFar ? 0.55 : 0.9
        s.struck(victim, kind, returned: true)
        if !isWave { s.fx.burst(.impact, at: goal, power: power, inFront: true) }
        switch kind {
        case .gull, .fish: s.fx.burst(.stars, at: goal, power: power, inFront: true); s.play("hat_on", x: goal.x, volume: isFar ? 0.2 : 1)
        case .ink: s.fx.burst(.ink, at: goal, power: power, inFront: true); s.play("splat_cloth", x: goal.x, volume: isFar ? 0.2 : 1)
        case .wave: s.fx.burst(.surf, at: goal, power: power, inFront: true); s.fx.burst(.water, at: goal, power: power, inFront: true); s.play("roller_hit", x: goal.x, volume: isFar ? 0.12 : 0.7, rate: 1.3)
        }
    }
}

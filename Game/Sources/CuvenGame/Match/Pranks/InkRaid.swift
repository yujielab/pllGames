import CuvenCore
import SpriteKit

/// An octopus pops up behind my counter, takes aim and squirts. The blots stay until they are rubbed off or dry.
final class InkRaid: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let ball = Sprite.inkball.node(z: 3), octopus = Sprite.octopus[0].node(z: 2), blots: Blots
    private var shots: [SKSpriteNode] = []
    private var air: Beat, tail: Beat?

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); blots = Blots(s)
        node.addChild(ball); behind.addChild(octopus); octopus.isHidden = true; node.addChild(blots.node)
        shots = blots.places.map { _ in let n = Sprite.inkball.node(z: 6); n.isHidden = true; node.addChild(n); return n }
        s.play("throw", x: s.shop.x, volume: 0.6)
    }
    func strike() { air.jump(to: 0); shots.forEach { $0.isHidden = true }; blots.splat(); s.play("ink_hit"); s.fx.shout(s.table.say(Say.Match.ink), at: s.call, .prank, hold: 1.6) }
    func end(_ e: Ending) { guard tail == nil else { return }; tail = Beat(0); if e == .countered { blots.clear() } }
    func layout() { blots.layout() }
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat { blots.rub(from: a, to: b) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt); blots.update(dt)
        let u = s.unit, t = air.now, home = CGPoint(x: s.gap.x, y: s.edge + 4 * u)
        ball.isHidden = t > -1.15 || t < -s.flight
        if t <= -1.15 {
            let p = Ease.clamp((t + s.flight) / (s.flight - 1.15)), a = s.shift(s.shop, 0, 20)
            ball.position = CGPoint(x: Ease.mix(a.x, home.x, p), y: Ease.mix(a.y, home.y, p) + 4 * 130 * Double(u) * p * (1 - p)); ball.setScale(u * CGFloat(Ease.mix(0.3, 0.75, p))); ball.zRotation = .pi + CGFloat(Ease.mix(1.1, -1.2, p)) * (home.x > a.x ? 1 : -1)
        }
        if air.hits(-1.15) { s.fx.burst(.splash, at: home, power: 0.45) }
        if air.hits(-1.0) { s.play("incoming", x: home.x, volume: 0.6, rate: 1.6) }
        if air.hits(-0.78) { s.play("octopus", x: home.x) }
        // up, a deep breath with one eye closed, out with it; then a grin and down
        octopus.isHidden = t < -1.0 || t > 0.9
        let up = t < 0.55 ? Ease.back(Ease.clamp((t + 1.0) / 0.24), 2.2) : 1 - Ease.windUp(Ease.clamp((t - 0.55) / 0.3), 1.4)
        octopus.position = CGPoint(x: home.x, y: home.y - CGFloat(1 - up) * 260 * u)
        let aim = Ease.ramp(t, -0.76, -0.44)
        octopus.show(Sprite.octopus[t < -0.76 ? 0 : t < -0.42 ? 1 : t < 0.1 ? 2 : 0])
        octopus.squash(u, t < -0.76 ? CGFloat(-0.16 * exp(-(t + 1) * 9)) : t < -0.42 ? CGFloat(0.14 * aim + 0.02 * sin(t * 60)) : t < 0.1 ? CGFloat(-0.16 * exp(-(t + 0.42) * 7)) : CGFloat(0.05 * sin(t * 26)))
        let mouth = s.shift(home, 0, 43)
        for (i, n) in shots.enumerated() {
            let goal = blots.points[i], k = Ease.clamp((t + 0.42 - Double(i) * 0.025) / 0.4); n.isHidden = k <= 0 || k >= 1 || t >= 0
            let way = Arc(a: mouth, b: s.shift(mouth, (goal.x - mouth.x) * 0.3 / u, 240), c: s.shift(goal, 0, 170), d: goal); n.position = way.at(k); n.zRotation = way.angle(k) + .pi; n.setScale(u * CGFloat(Ease.mix(0.5, 1.7, k)))
        }
        if t > 0.9, blots.isEmpty { isOver = true }
    }
}

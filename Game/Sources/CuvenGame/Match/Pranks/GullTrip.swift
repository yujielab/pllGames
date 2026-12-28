import CuvenCore
import SpriteKit

/// I send Nabs over: he jumps out of my float, flies to the rival's shop and comes back with a patty, or with an old boot.
final class GullTrip: Caper {
    let kind = Prank.gull, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, start: CGPoint
    private let bird = Sprite.gullHover[0].node(z: 3), hand = Sprite.swat[0].node(z: 5)
    private var air: Beat, tail: Beat?, ending = Ending.suffered, last = CGPoint.zero

    init(_ s: Scenery, from p: CGPoint) {
        self.s = s; start = p; air = Beat(-s.flight)
        node.addChild(bird); node.addChild(hand); hand.isHidden = true
        s.fx.pop(.gull, at: p); s.play("throw", x: p.x)
    }
    func strike() {}
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)); last = bird.position }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        if let t = tail, t.now >= 0 { if t.hits(0) { last = bird.position }; ending == .suffered ? home(t) : beaten(t) } else { fly() }
        if air.now > 8, tail == nil { isOver = true }
    }
    private func fly() {
        let u = s.unit, t = air.now + s.flight, goal = s.shift(s.shop, 0, 70), right = goal.x > start.x
        if t < 0.42 {                                                                         // out of the glass, wings wide: here I am
            let k = Ease.clamp(t / 0.3)
            bird.play(Sprite.gullHover, t, fps: 10); bird.position = s.shift(start, 0, CGFloat(Ease.back(k, 2.2)) * 110); bird.squash(u * CGFloat(Ease.mix(0.2, 0.62, Ease.back(k, 3))), CGFloat(-0.2 * exp(-t * 9) * cos(t * 30)), flipped: right); return
        }
        if air.now < 0 {
            let p = Ease.clamp((t - 0.42) / (s.flight - 0.42)), a = s.shift(start, 0, 110)
            let way = Arc(a: a, b: s.shift(a, right ? -90 : 90, 120), c: s.shift(goal, right ? -260 : 260, 260), d: goal)
            bird.position = way.at(Ease.inOut(p) * 0.5 + p * 0.5); bird.play(Sprite.gullFly, t, fps: 12); bird.squash(u * CGFloat(Ease.mix(0.62, Double(Scenery.far) * 1.05, p)), 0, flipped: right); bird.zRotation = CGFloat(sin(p * .pi)) * (right ? 0.25 : -0.25)
            if air.hits(-s.flight + 0.5) { s.play("gull_call_0", x: start.x, volume: 0.8) }
            return
        }
        bird.play(Sprite.gullHover, t, fps: 10); bird.position = s.shift(goal, CGFloat(sin(t * 2.4)) * 22, CGFloat(sin(t * 6)) * 6); bird.squash(u * Scenery.far * 1.05, 0, flipped: cos(t * 2.4) > 0); bird.zRotation = 0
    }
    /// He has got one: past me with a grin, and gone.
    private func home(_ t: Beat) {
        let u = s.unit, down = s.shift(s.shop, 0, 30), left = start.x < s.table.window.width / 2, far = Double(Scenery.far)
        if t.hits(0) { s.play("gull_steal", x: s.shop.x, volume: 0.6) }
        if t.now < 0.14 { bird.position = CGPoint(x: Ease.mix(last.x, down.x, t.now / 0.14), y: Ease.mix(last.y, down.y, t.now / 0.14)); return }
        if t.hits(0.14) { s.fx.burst(.crumbs(.patty), at: down, power: 0.5); s.fx.burst(.dust, at: down, power: 0.35) }
        let p = Ease.clamp((t.now - 0.3) / 1.7), end = CGPoint(x: left ? -190 * u : s.table.window.width + 190 * u, y: s.edge + 170 * u)
        let way = Arc(a: down, b: s.shift(down, left ? 200 : -200, 170), c: s.shift(end, left ? 520 : -520, 260), d: end)
        bird.position = way.at(Ease.inOut(p) * 0.3 + p * 0.7); bird.play(Sprite.gullGrab, t.now, fps: 10)
        bird.squash(u * CGFloat(Ease.mix(far, 1.05, pow(p, 1.4))), CGFloat(0.2 * exp(-(t.now - 0.14) * 8) * cos(t.now * 30)), flipped: !left); bird.zRotation = CGFloat(sin(t.now * 8)) * 0.08
        if t.hits(0.9) { s.play("gull_call_1", x: bird.position.x, volume: 0.8) }
        if p >= 1 { isOver = true }
    }
    /// They have swatted him: he brings home an old boot.
    private func beaten(_ t: Beat) {
        let u = s.unit, k = u * Scenery.far, left = start.x < s.table.window.width / 2, far = Double(Scenery.far)
        hand.isHidden = t.now > 0.34; hand.position = last; hand.setScale(k); hand.show(Sprite.swat[t.now < 0.08 ? 0 : t.now < 0.22 ? 1 : 2])
        if t.hits(0.08) { s.play("gull_swat", x: last.x, volume: 0.6); s.fx.burst(.feathers, at: last, power: 0.6); s.fx.burst(.stars, at: last, power: 0.5) }
        if t.now < 0.08 { return }
        if t.now < 0.6 { bird.show(.gullFlat); bird.position = CGPoint(x: last.x, y: Ease.mix(last.y, s.shop.y, Ease.into(Ease.clamp((t.now - 0.08) / 0.12)))); bird.squash(k, CGFloat(0.2 * exp(-t.now * 8))); return }
        let p = Ease.clamp((t.now - 0.6) / 2), a = s.shop, end = CGPoint(x: left ? -190 * u : s.table.window.width + 190 * u, y: s.edge + 110 * u)
        let way = Arc(a: a, b: s.shift(a, left ? 120 : -120, 120), c: s.shift(end, left ? 460 : -460, 210), d: end)
        bird.position = way.at(p); bird.position.y += CGFloat(sin(t.now * 7)) * 9 * u; bird.play(Sprite.gullSulk, t.now, fps: 7); bird.squash(u * CGFloat(Ease.mix(far, 0.95, pow(p, 1.4))), 0, flipped: !left)
        if t.hits(1.1) { s.play("gull_call_0", x: bird.position.x, volume: 0.6, rate: 0.8) }
        if t.hits(1.3) || t.hits(1.9) { s.fx.burst(.water, at: s.shift(bird.position, 0, -90), power: 0.4) }
        if p >= 1 { isOver = true }
    }
}

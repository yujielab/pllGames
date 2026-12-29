import SpriteKit

/// One of the two on the pier, Cuven or the gull. It runs on the spot by itself; the scripts tell it where to go, when to jump and when to turn round.
/// Units: art units, origin of `node` = the point on the ground between the feet.
final class Runner {
    let node = SKNode()
    /// The figure in its usual mood and in the other one: Cuven frightened, the gull cross. The trail is what stays behind on the ground.
    private let usual: [Sprite], upset: [Sprite], wake: [Sprite]
    private let body: SKSpriteNode, trail: SKSpriteNode, shadow: SKSpriteNode, stars = Sprite.stars[0].node(scale: 1.25, z: 2)
    private var phase: Double, shown = -1, wind = 1.0
    /// Pictures per second; 0 = holds its pose.
    var speed = 11.0
    /// Longer and lower (+) or shorter and higher (-); lean forwards (-) or backwards (+) in radians.
    var stretch = Spring(0, frequency: 3.2, damping: 0.34), lean = Spring(0, frequency: 2.4, damping: 0.5)
    /// Somebody else throws it through the air: no shadow, no dust.
    var isThrown = false
    var isUpset = false { didSet { if isUpset != oldValue { shown = -1; fright = 0 } } }
    /// Seconds that a fright lasts, seconds that stars circle over the head.
    private var fright = 0.0, daze = 0.0
    /// Where it wants to look: 1 = to the right, -1 = to the left. `side` = where the picture looks at this moment.
    private(set) var facing = 1.0
    private var side = 1.0, turning: Double?
    private var way: (from: Double, to: Double, clock: Double, time: Double, curve: @Sendable (Double) -> Double)?
    /// Height above the planks, speed upwards, and how hard the ground pulls in this jump.
    private(set) var height = 0.0
    private var rise = 0.0, pull = 0.0
    /// Middle of the ring of stars above the feet, and where the feet stand.
    private let crown: CGPoint, ground: Double

    init(_ usual: [Sprite], upset: [Sprite], wake: [Sprite], phase: Double, shadow s: CGFloat, crown: CGPoint, ground: Double) {
        self.usual = usual; self.upset = upset; self.wake = wake; self.phase = phase; self.crown = crown; self.ground = ground; node.position.y = ground
        body = usual[0].node(z: 1); trail = wake[0].node(); shadow = Sprite.titleShadow.node(at: CGPoint(x: 10, y: -4), scale: s); stars.isHidden = true
        [shadow, trail, body, stars].forEach { node.addChild($0) }
    }
    var x: Double { get { node.position.x } set { node.position.x = newValue; way = nil } }

    func go(to x: Double, _ time: Double, _ curve: @escaping @Sendable (Double) -> Double = Ease.inOut) { way = (node.position.x, x, 0, max(0.01, time), curve) }
    /// Jumps so high and is down again after this time. In the air it simply gets another push.
    func jump(_ h: Double, _ time: Double) { rise = 4 * h / time; pull = 8 * h / (time * time); stretch.velocity -= 2 }
    /// Turns round: goes down on its knees and comes up looking the other way. Nobody ever sees the paper from its edge.
    func face(_ d: Double) { guard d != facing else { return }; facing = d; turning = 0 }
    /// The other mood for a moment.
    func startle(_ s: Double) { isUpset = true; fright = s }
    /// Staggers from one leg to the other while stars circle over the head.
    func dazed(_ s: Double) { speed = 0; isUpset = true; daze = s }
    /// Stands there as if nothing had happened, looking to the right.
    func reset(at x: Double, speed s: Double) {
        self.x = x; speed = s; facing = 1; side = 1; turning = nil; height = 0; rise = 0; pull = 0; daze = 0; isUpset = false
        stretch.jump(to: 0); lean.jump(to: 0); node.isHidden = false
        isThrown = false; node.removeAllActions(); node.setScale(1); node.position.y = ground
    }

    func update(_ dt: Double) {
        phase += dt * speed; let i = daze > 0 ? (Int(daze * 5) % 2 == 0 ? 1 : 3) : Int(phase) % usual.count
        if fright > 0 { fright -= dt; if fright <= 0 { isUpset = false } }
        if i != shown { shown = i; body.show((isUpset ? upset : usual)[i]); trail.show(wake[i]) }
        if var w = way { w.clock += dt; let t = min(1, w.clock / w.time); node.position.x = Ease.mix(w.from, w.to, w.curve(t)); way = t < 1 ? w : nil }
        if pull > 0 { rise -= pull * dt; height += rise * dt; if height <= 0, rise < 0 { height = 0; rise = 0; pull = 0; stretch.velocity += 4 } }
        var crouch = 0.0
        if var t = turning { t += dt / 0.2; if t >= 0.5 { side = facing }; crouch = sin(.pi * min(1, t)); if t < 1 { turning = t } else { turning = nil; stretch.velocity -= 1.5 } }
        stretch.step(dt); lean.step(dt)
        let s = max(-0.3, min(0.4, stretch.value))
        body.xScale = side * (1 + s) * (1 + 0.14 * crouch); body.yScale = (1 - s * 0.6) * (1 - 0.3 * crouch); body.zRotation = lean.value * side; body.position.y = height
        let far = Ease.clamp(height / 420); shadow.alpha = 1 - 0.6 * far; shadow.xScale = shadow.yScale * (1 - 0.4 * far) * (1 + s); shadow.isHidden = isThrown
        // Dust is only kicked up by feet that run on the ground, and never by somebody who is turning round.
        wind += ((speed > 6 && height < 60 && turning == nil && !isThrown ? 1 : 0) - wind) * min(1, dt * 14)
        trail.isHidden = wind < 0.03; trail.alpha = wind; trail.xScale = side * (0.7 + 0.3 * wind); trail.yScale = 0.7 + 0.3 * wind
        if daze > 0 { daze -= dt; lean.goal = daze > 0 ? 0.1 * sin(daze * 9) : 0 }; stars.isHidden = daze <= 0
        if daze > 0 { stars.show(Sprite.stars[Int(phase + daze * 12) % Sprite.stars.count]); stars.setScale(1.25 * min(1, daze * 6)); stars.position = CGPoint(x: crown.x * side, y: crown.y * body.yScale + height) }
    }
}

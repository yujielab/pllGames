import SpriteKit

/// One of the two on the pier, Cuven or the gull. It runs on the spot by itself; the scripts tell it where to go, when to jump and when to turn round.
/// Units: art units, origin of `node` = the point on the ground between the feet.
final class Runner {
    let node = SKNode()
    private let body: SKSpriteNode, shadow: SKSpriteNode, frames: [Sprite]
    private var phase: Double, shown = -1
    /// Pictures per second; 0 = holds its pose.
    var speed = 11.0
    /// Longer and lower (+) or shorter and higher (-); lean forwards (-) or backwards (+) in radians.
    var stretch = Spring(0, frequency: 3.2, damping: 0.34), lean = Spring(0, frequency: 2.4, damping: 0.5)
    /// Where it wants to look: 1 = to the right, -1 = to the left. `side` = where the picture looks at this moment.
    private(set) var facing = 1.0
    private var side = 1.0, turning: Double?
    private var way: (from: Double, to: Double, clock: Double, time: Double, curve: @Sendable (Double) -> Double)?
    private var leap: (height: Double, clock: Double, time: Double)?
    private(set) var height = 0.0

    init(_ frames: [Sprite], phase: Double, shadow s: CGFloat) {
        self.frames = frames; self.phase = phase; body = frames[0].node(z: 1); shadow = Sprite.titleShadow.node(at: CGPoint(x: 10, y: -4), scale: s)
        node.addChild(shadow); node.addChild(body)
    }
    var x: Double { get { node.position.x } set { node.position.x = newValue; way = nil } }

    func go(to x: Double, _ time: Double, _ curve: @escaping @Sendable (Double) -> Double = Ease.inOut) { way = (node.position.x, x, 0, max(0.01, time), curve) }
    func jump(_ height: Double, _ time: Double) { leap = (height, 0, time); stretch.velocity -= 2 }
    /// Turns round: goes down on its knees and comes up looking the other way. Nobody ever sees the paper from its edge.
    func face(_ d: Double) { guard d != facing else { return }; facing = d; turning = 0 }
    /// Stands there as if nothing had happened, looking to the right.
    func reset(at x: Double, speed s: Double) { self.x = x; speed = s; facing = 1; side = 1; turning = nil; leap = nil; height = 0; stretch.jump(to: 0); lean.jump(to: 0); node.isHidden = false }

    func update(_ dt: Double) {
        phase += dt * speed; let i = Int(phase) % frames.count
        if i != shown { shown = i; body.show(frames[i]) }
        if var w = way { w.clock += dt; let t = min(1, w.clock / w.time); node.position.x = Ease.mix(w.from, w.to, w.curve(t)); way = t < 1 ? w : nil }
        if var l = leap { l.clock += dt; let t = l.clock / l.time; if t >= 1 { leap = nil; height = 0; stretch.velocity += 4 } else { height = 4 * l.height * t * (1 - t); leap = l } }
        var crouch = 0.0
        if var t = turning { t += dt / 0.2; if t >= 0.5 { side = facing }; crouch = sin(.pi * min(1, t)); if t < 1 { turning = t } else { turning = nil; stretch.velocity -= 1.5 } }
        stretch.step(dt); lean.step(dt)
        let s = max(-0.3, min(0.4, stretch.value))
        body.xScale = side * (1 + s) * (1 + 0.14 * crouch); body.yScale = (1 - s * 0.6) * (1 - 0.3 * crouch); body.zRotation = lean.value * side; body.position.y = height
        let far = Ease.clamp(height / 420); shadow.alpha = 1 - 0.6 * far; shadow.xScale = shadow.yScale * (1 - 0.4 * far) * (1 + s)
    }
}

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
    /// 1 = looks to the right, -1 = to the left.
    private(set) var facing = 1.0
    private var turn = Spring(1, frequency: 3.4, damping: 0.6)
    private var way: (from: Double, to: Double, clock: Double, time: Double, curve: @Sendable (Double) -> Double)?
    private var leap: (height: Double, clock: Double, time: Double)?
    private(set) var height = 0.0

    init(_ frames: [Sprite], phase: Double, shadow s: CGFloat) {
        self.frames = frames; self.phase = phase; body = frames[0].node(z: 1); shadow = Sprite.titleShadow.node(at: CGPoint(x: 10, y: -4), scale: s)
        node.addChild(shadow); node.addChild(body)
    }
    var x: Double { get { node.position.x } set { node.position.x = newValue; way = nil } }
    /// Where it will be when the present dash is over.
    var goal: Double { way?.to ?? x }

    func go(to x: Double, _ time: Double, _ curve: @escaping @Sendable (Double) -> Double = Ease.inOut) { way = (node.position.x, x, 0, max(0.01, time), curve) }
    func jump(_ height: Double, _ time: Double) { leap = (height, 0, time); stretch.velocity -= 2 }
    /// Turns round on the spot, through a thin moment like a playing card.
    func face(_ d: Double) { facing = d; turn.goal = d }
    var tint: (SKColor, CGFloat) = (Palette.ink, 0) { didSet { body.color = tint.0; body.colorBlendFactor = tint.1 } }

    func update(_ dt: Double) {
        phase += dt * speed; let i = Int(phase) % frames.count
        if i != shown { shown = i; body.show(frames[i]) }
        if var w = way { w.clock += dt; let t = min(1, w.clock / w.time); node.position.x = Ease.mix(w.from, w.to, w.curve(t)); way = t < 1 ? w : nil }
        if var l = leap { l.clock += dt; let t = l.clock / l.time; if t >= 1 { leap = nil; height = 0; stretch.velocity += 4 } else { height = 4 * l.height * t * (1 - t); leap = l } }
        stretch.step(dt); lean.step(dt); turn.step(dt)
        let s = max(-0.3, min(0.4, stretch.value)), t = abs(turn.value) < 0.15 ? 0.15 * (turn.value < 0 ? -1 : 1) : turn.value
        body.xScale = t * (1 + s); body.yScale = 1 - s * 0.6; body.zRotation = lean.value * facing; body.position.y = height
        let far = Ease.clamp(height / 420); shadow.alpha = 1 - 0.6 * far; shadow.xScale = shadow.yScale * (1 - 0.4 * far) * (1 + s)
    }
}

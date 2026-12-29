import SpriteKit

/// Things that are thrown: high arc, longer along the way when fast, spin, and a shadow on the ground.
final class Flights {
    private final class Flight {
        /// `way` turns into the direction of flight and stretches; `turn` turns the picture back and spins it.
        let way = SKNode(), turn = SKNode(), shadow = Sprite.gullShadow.node(), load: SKNode
        var from = CGPoint.zero, to = CGPoint.zero, height: CGFloat = 0, time = 0.5, age = 0.0, turns: CGFloat = 0, shrink: CGFloat = 1, isCalm = false, then: (@MainActor () -> Void)?
        init(_ n: SKNode) { load = n; turn.addChild(n); way.addChild(turn) }
    }
    private var flights: [Flight] = []
    private let layer: SKNode
    init(_ n: SKNode) { layer = n }

    func start(_ n: SKNode, from a: CGPoint, to b: CGPoint, height: CGFloat, duration: Double, turns: CGFloat, shrink: CGFloat, unit: CGFloat, calm: Bool, then: (@MainActor () -> Void)?) {
        n.removeFromParent(); n.position = .zero
        let f = Flight(n); f.from = a; f.to = b; f.height = height; f.time = max(0.05, duration); f.turns = turns; f.shrink = shrink; f.isCalm = calm; f.then = then
        f.shadow.setScale(max(0.15, n.calculateAccumulatedFrame().width / 300)); f.shadow.zPosition = 40; f.way.zPosition = 41; f.shadow.isHidden = calm
        layer.addChild(f.shadow); layer.addChild(f.way); flights.append(f); place(f)
    }
    func update(_ dt: Double) {
        for f in flights { f.age += dt; place(f) }
        let landed = flights.filter { $0.age >= $0.time }; flights.removeAll { $0.age >= $0.time }
        for f in landed { f.way.removeFromParent(); f.shadow.removeFromParent(); f.load.removeFromParent(); f.then?() }
    }
    /// The window has changed: whatever is in the air has landed, where it belongs now.
    func land() { for f in flights { f.age = f.time } }
    func clear() { flights.forEach { $0.way.removeFromParent(); $0.shadow.removeFromParent(); $0.load.removeFromParent() }; flights = [] }

    private func place(_ f: Flight) {
        let t = CGFloat(Ease.clamp(f.age / f.time)), dx = f.to.x - f.from.x, dy = f.to.y - f.from.y, size = 1 + (f.shrink - 1) * t
        guard !f.isCalm else { f.way.position = t < 0.5 ? f.from : f.to; f.way.alpha = abs(2 * t - 1); f.way.setScale(size); return }
        f.way.position = CGPoint(x: f.from.x + dx * t, y: f.from.y + dy * t + 4 * f.height * t * (1 - t))
        let vx = dx / CGFloat(f.time), vy = (dy + 4 * f.height * (1 - 2 * t)) / CGFloat(f.time), a = atan2(vy, vx), long = 1 + min(0.28, hypot(vx, vy) / 5200)
        f.way.zRotation = a; f.way.xScale = size * long; f.way.yScale = size / long; f.turn.zRotation = -a + f.turns * 2 * .pi * t
        f.shadow.position = CGPoint(x: f.from.x + dx * t, y: f.from.y + dy * t); f.shadow.alpha = 0.5 - 0.35 * 4 * t * (1 - t)
    }
}

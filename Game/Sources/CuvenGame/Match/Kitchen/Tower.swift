import CuvenCore
import SpriteKit

/// The stack on the bun. It bends sideways and gives way like a chain of springs: whatever lands on top runs down through all floors and comes back up.
/// Units: art units of the burger, y up, origin = where the bun touches the board.
final class Tower {
    /// Width of a bun. Offsets of the rules are percent of it.
    static let width = 268.0

    final class Floor {
        let food: Food?, height: Double, offset: Double, sprite: SKSpriteNode
        /// Its black outline, a child of the picture. It lies below the pictures of ALL floors: so only the outline of the whole burger is black.
        fileprivate let edge: SKSpriteNode?
        /// -1 = the picture is turned over: a line of sauce that was drawn from the left.
        let side: CGFloat
        /// How far its upper side is away from its place at rest, and how fast it moves.
        fileprivate(set) var x = 0.0, y = 0.0, vx = 0.0, vy = 0.0
        fileprivate var ax = 0.0, ay = 0.0, rest = 0.0
        /// It belongs to the stack already, but it is still in the air.
        fileprivate(set) var isComing = false
        /// It does not belong on this burger: a red cross springs up at its edge.
        var isWrong = false { didSet { if isWrong, cross.parent == nil { sprite.addChild(cross); sign = Spring(0, frequency: 3.6, damping: 0.4) } } }
        fileprivate var tilt: Double, sign = Spring(0)
        /// Cheese melts, yolk trembles.
        fileprivate let life: LayerLife?
        /// Where it lay in the moment in which the burger flew off.
        fileprivate var start = (at: CGPoint.zero, turn: CGFloat(0))
        fileprivate let cross = Sprite.crossTag.node(z: 0.95)

        init(_ s: Sprite, _ food: Food?, edge e: Sprite?, height: Double, offset: Double = 0, side: CGFloat = 1, guest: Surprises.Guest? = nil) {
            self.food = food; self.height = height; self.offset = offset; self.side = side; sprite = s.node(); edge = e?.node(); if let edge { sprite.addChild(edge) }
            tilt = -0.17 * Ease.ramp(abs(offset), 9, 34) * (offset < 0 ? -1 : 1); life = LayerLife(food, sprite, edge, guest: guest)
        }
        /// It leaves the burger: whether it was right does not matter any more.
        func unmark() { cross.removeFromParent() }
    }
    let node = SKNode()
    private(set) var floors: [Floor] = []
    /// The yolk of an egg has just been squashed: height of the place in the stack.
    var bursts: (Double) -> Void = { _ in }
    /// Upper side of the stack as it is seen now, and when everything is still.
    private(set) var top = 0.0, height = 0.0
    /// How far the upper side has been bent sideways.
    var bend: Double { floors.last { !$0.isComing }.map { $0.x + $0.rest } ?? 0 }
    private var lean = Spring(0, frequency: 1.6, damping: 0.55), time = 0.0

    /// An empty lower half of a bun.
    init() { put(Floor(.layerBunBottom, nil, edge: .layerBunBottomEdge, height: 36)) }

    /// The next layer is a tenth of a second away.
    func warn() { floors.last { !$0.isComing }?.life?.duck() }

    // MARK: Building

    /// It begins exactly where it came down; the springs take it to where the bent stack wants it.
    /// `power` 1 = a slice of something light. `push` = sideways. `x` = how far from its place in a straight stack it came down.
    func put(_ f: Floor, power: Double = 0, push: Double = 0, x: Double = 0) {
        floors.forEach { $0.isComing = false; $0.sprite.isHidden = false }
        f.x = floors.isEmpty ? 0 : x - lean.value; f.sprite.zPosition = CGFloat(floors.count) * 0.1; f.edge?.zPosition = -f.sprite.zPosition - 0.3; floors.append(f); node.addChild(f.sprite); measure(); hit(power, push: push)
    }
    /// Counts from now on, but is seen only when `land` is called.
    func expect(_ f: Floor) { put(f); f.isComing = true; f.sprite.isHidden = true; measure() }
    func land(_ f: Floor, power: Double, push: Double = 0) {
        guard f.isComing else { return }
        f.isComing = false; f.sprite.isHidden = false; measure(); hit(power, push: push)
    }
    /// The top floor leaves; its picture is handed over.
    func pop() -> Floor? {
        guard floors.count > 1 else { return nil }
        let f = floors.removeLast(); measure(); hit(-0.45); return f
    }
    /// Something hits the stack from above; below 0 = something has been pulled off.
    func hit(_ power: Double, push: Double = 0) {
        guard let f = floors.last(where: { !$0.isComing }) else { return }
        f.vy -= 640 * power; f.vx += push
        for g in floors { g.vx += push * 0.25 }
    }
    /// Everything is thrown sideways or upwards at once, for example when the board stops.
    func shove(x: Double = 0, y: Double = 0) { for (i, f) in floors.enumerated() { let k = Double(i + 1) / Double(floors.count); f.vx += x * k; f.vy += y * k } }
    private func measure() { height = floors.reduce(0) { $0 + ($1.isComing ? 0 : $1.height) } }

    // MARK: Every frame

    /// `rock` = angle of the counter while it sways.
    func update(_ dt: Double, rock: Double, calm: Bool) {
        time += dt
        let crooked = floors.dropFirst().filter { !$0.isComing }.map(\.offset)
        lean.goal = crooked.isEmpty ? 0 : max(-11, min(11, crooked.reduce(0, +) / Double(crooked.count) * 0.7)); lean.step(dt)
        for (i, f) in floors.enumerated() { f.rest = lean.value * pow(Double(i) / Double(max(1, floors.count - 1)), 1.3) }
        var left = calm ? 0 : min(dt, 0.1)
        while left > 0 { let h = min(left, 1 / 240); move(h, wind: -rock * 5200); left -= h }
        draw(dt, calm)
    }
    /// One small step of the chain. Thick floors are softer than thin ones; sideways all of them are alike.
    private func move(_ h: Double, wind: Double) {
        let bend = 4200.0, rub = 7.0, air = 2.0, press = 130_000.0
        for (i, f) in floors.enumerated() where !f.isComing {
            let low = i > 0 ? floors[i - 1] : nil, high = i + 1 < floors.count && !floors[i + 1].isComing ? floors[i + 1] : nil
            let foot = i == 0 ? 6.0 : 1, k = press / max(9, f.height)
            f.ax = foot * bend * ((low?.x ?? 0) - f.x) + rub * foot * ((low?.vx ?? 0) - f.vx) - air * f.vx + wind * Double(i) / Double(floors.count)
            f.ay = k * ((low?.y ?? 0) - f.y) + rub * ((low?.vy ?? 0) - f.vy) - air * f.vy
            if let t = high { f.ax += bend * (t.x - f.x) + rub * (t.vx - f.vx); f.ay += press / max(9, t.height) * (t.y - f.y) + rub * (t.vy - f.vy) }
        }
        for f in floors where !f.isComing { f.vx += f.ax * h; f.vy += f.ay * h; f.x += f.vx * h; f.y += f.vy * h }
    }
    private func draw(_ dt: Double, _ calm: Bool) {
        var y = 0.0
        for (i, f) in floors.enumerated() where !f.isComing {
            if f.isWrong { mark(f, i, dt, calm) }
            let low = i > 0 ? floors[i - 1] : nil, q = max(0.5, min(1.45, 1 + (f.y - (low?.y ?? 0)) / f.height))
            // thin things cannot be squeezed much: their picture shows only a part of what the spring does
            let seen = 1 + (q - 1) * min(1, f.height / 24), slope = (f.x + f.rest - (low.map { $0.x + $0.rest } ?? 0)) / max(16, f.height)
            f.sprite.position = CGPoint(x: f.offset / 100 * Self.width + f.x + f.rest, y: y)
            if let l = f.life {
                if l.update(dt, speed: f.vy, isCovered: i + 1 < floors.count && !floors[i + 1].isComing, isWarm: low?.food == .patty, calm: calm) { bursts(y) }
            }
            f.sprite.yScale = seen * (f.life?.stretch ?? 1); f.sprite.xScale = (1 + (1 - seen) * 0.5) * f.side
            f.sprite.zRotation = -slope * 0.7 + f.tilt + (f.isWrong ? wrongness(i, calm) : 0)
            y += f.height * q
        }
        top = y
    }
    /// The burger flies off: from here on `scatter` moves the floors.
    func loosen() { for f in floors { f.start = (f.sprite.position, f.sprite.zRotation) } }
    /// In the air it comes apart. `k` = how far, 0 = all layers lie together.
    func scatter(_ k: Double) {
        let middle = Double(floors.count - 1) / 2
        for (i, f) in floors.enumerated() {
            let side = i % 2 == 0 ? 1.0 : -1.0, far = Double(i) - middle
            f.sprite.position = CGPoint(x: f.start.at.x + side * (46 + 14 * Double(i % 3)) * k, y: f.start.at.y + far * 34 * k); f.sprite.zRotation = f.start.turn + side * (0.5 + 0.2 * Double(i % 3)) * k
        }
    }
    /// The crosses of two neighbours sit at different ends, so that they never cover each other.
    private func mark(_ f: Floor, _ i: Int, _ dt: Double, _ calm: Bool) {
        f.sign.goal = 1; f.sign.step(dt); f.cross.setScale(calm ? 1 : max(0.05, f.sign.value)); f.cross.alpha = calm ? min(1, f.sign.value) : 1
        f.cross.position = CGPoint(x: (i % 2 == 0 ? -112 : 112) * f.side, y: max(8, f.height * 0.5))
    }
    /// What does not belong here sits askew and shivers every now and then.
    private func wrongness(_ i: Int, _ calm: Bool) -> Double {
        let beat = (time + Double(i) * 0.7).truncatingRemainder(dividingBy: 1.9), side = i % 2 == 0 ? 1.0 : -1.0
        return side * 0.075 + (calm || beat > 0.4 ? 0 : sin(beat * 52) * 0.035 * (1 - beat / 0.4))
    }
}

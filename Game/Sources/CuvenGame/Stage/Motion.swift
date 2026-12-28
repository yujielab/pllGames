import SpriteKit

/// Curves of the house. Everything that starts or stops by itself uses one of these, never a straight line.
public nonisolated enum Ease {
    public static func out(_ t: Double) -> Double { 1 - pow(1 - t, 3) }
    public static func inOut(_ t: Double) -> Double { t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2 }
    public static func into(_ t: Double) -> Double { t * t * t }
    /// Runs a little past the goal and comes back.
    public static func back(_ t: Double, _ s: Double = 1.7) -> Double { let u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u }
    /// Draws back before it goes.
    public static func windUp(_ t: Double, _ s: Double = 1.7) -> Double { (s + 1) * t * t * t - s * t * t }
    public static func bounce(_ t: Double) -> Double {
        var t = t
        if t < 1 / 2.75 { return 7.5625 * t * t }
        if t < 2 / 2.75 { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75 }
        if t < 2.5 / 2.75 { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375 }
        t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375
    }
    public static func elastic(_ t: Double) -> Double { t <= 0 ? 0 : t >= 1 ? 1 : pow(2, -10 * t) * sin((t * 10 - 0.75) * 2 * .pi / 3) + 1 }
    public static func mix(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b - a) * t }
    public static func clamp(_ t: Double) -> Double { max(0, min(1, t)) }
    /// 0 before a, 1 after b, straight in between.
    public static func ramp(_ x: Double, _ a: Double, _ b: Double) -> Double { clamp((x - a) / (b - a)) }
}

public extension SKAction {
    /// For curves that stay between 0 and 1. SpriteKit cuts everything else off: whatever runs past its goal or draws back (`Ease.back`, `elastic`, `windUp`)
    /// takes one of the actions with `curve:` below, else it is stiff on the phone.
    func eased(_ f: @escaping @Sendable (Double) -> Double) -> SKAction { timingFunction = { Float(f(Double($0))) }; return self }

    /// Moves something from where it is at the start; the progress may leave 0 ... 1. `begin` reads the start and returns what is done with the progress.
    static func tween(_ duration: Double, _ curve: @escaping @Sendable (Double) -> Double, _ begin: @escaping @MainActor (SKNode) -> @MainActor (SKNode, CGFloat) -> Void) -> SKAction {
        let memory = TweenMemory()
        return .customAction(withDuration: duration) { node, t in
            MainActor.assumeIsolated {
                let id = ObjectIdentifier(node), isNew = memory.runs[id].map { t < $0.last } ?? true
                let step = isNew ? begin(node) : memory.runs[id]!.step
                memory.runs[id] = t >= duration ? nil : (t, step)
                step(node, CGFloat(t >= duration ? 1 : curve(Double(t) / duration)))
            }
        }
    }
    static func scale(to s: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { scaleX(to: s, y: s, duration: duration, curve: curve) }
    static func scaleX(to x: CGFloat, y: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction {
        tween(duration, curve) { let a = $0.xScale, b = $0.yScale; return { $0.xScale = a + (x - a) * $1; $0.yScale = b + (y - b) * $1 } }
    }
    static func scaleX(to x: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.xScale; return { $0.xScale = a + (x - a) * $1 } } }
    static func scaleY(to y: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.yScale; return { $0.yScale = a + (y - a) * $1 } } }
    static func move(to p: CGPoint, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction {
        tween(duration, curve) { let a = $0.position; return { $0.position = CGPoint(x: a.x + (p.x - a.x) * $1, y: a.y + (p.y - a.y) * $1) } }
    }
    static func moveBy(x: CGFloat, y: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction {
        tween(duration, curve) { let a = $0.position; return { $0.position = CGPoint(x: a.x + x * $1, y: a.y + y * $1) } }
    }
    static func moveTo(x: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.position.x; return { $0.position.x = a + (x - a) * $1 } } }
    static func moveTo(y: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.position.y; return { $0.position.y = a + (y - a) * $1 } } }
    static func rotate(toAngle z: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.zRotation; return { $0.zRotation = a + (z - a) * $1 } } }
    static func rotate(byAngle z: CGFloat, duration: Double, curve: @escaping @Sendable (Double) -> Double) -> SKAction { tween(duration, curve) { let a = $0.zRotation; return { $0.zRotation = a + z * $1 } } }

    /// Cartoon pop: from nothing, past its size, back.
    static func pop(to s: CGFloat = 1, duration: Double = 0.32) -> SKAction { SKAction.scale(to: s, duration: duration) { Ease.back($0, 2.4) } }
    /// Squash on landing: flat and wide, then tall, then still. The node keeps its base scale.
    static func squash(_ base: CGFloat = 1, amount: CGFloat = 0.22) -> SKAction {
        .sequence([
            .scaleX(to: base * (1 + amount), y: base * (1 - amount), duration: 0.06),
            SKAction.scaleX(to: base * (1 - amount * 0.45), y: base * (1 + amount * 0.45), duration: 0.09).eased(Ease.inOut),
            SKAction.scaleX(to: base, y: base, duration: 0.24) { Ease.back($0, 2.2) },
        ])
    }
    static func wiggle(_ angle: CGFloat = 0.12, times: Int = 3, duration: Double = 0.36) -> SKAction {
        let d = duration / Double(times * 2 + 1)
        return .sequence([.rotate(byAngle: angle, duration: d / 2)] + (0 ..< times).flatMap { _ in [SKAction.rotate(byAngle: -2 * angle, duration: d), SKAction.rotate(byAngle: 2 * angle, duration: d)] } + [.rotate(byAngle: -angle, duration: d / 2)])
    }
}

/// Where the runs of one action have begun, by node.
@MainActor private final class TweenMemory { var runs: [ObjectIdentifier: (last: CGFloat, step: @MainActor (SKNode, CGFloat) -> Void)] = [:]; nonisolated init() {} }

/// A value on a spring. Ask it for a goal at any time; call `step` once per frame.
public nonisolated struct Spring: Sendable {
    public var value: Double, goal: Double, velocity = 0.0
    /// Swings per second, and how much of the swing is lost (1 = none left, no overshoot).
    public var frequency: Double, damping: Double
    public init(_ value: Double, frequency: Double = 3, damping: Double = 0.6) { self.value = value; goal = value; self.frequency = frequency; self.damping = damping }
    @discardableResult public mutating func step(_ dt: Double) -> Double {
        let w = 2 * Double.pi * frequency; var left = min(dt, 0.1)
        while left > 0 { let h = min(left, 1 / 240); velocity += (w * w * (goal - value) - 2 * damping * w * velocity) * h; value += velocity * h; left -= h }
        return value
    }
    public mutating func jump(to v: Double) { value = v; goal = v; velocity = 0 }
    public var settled: Bool { abs(value - goal) < 0.001 && abs(velocity) < 0.001 }
}

/// Something that falls onto a floor, bounces and lies still. Heights in any unit, speeds in units per second.
public nonisolated struct Faller: Sendable {
    public var height: Double, speed = 0.0
    /// `bounce` = the part of the speed that is left after a hit.
    public var gravity: Double, bounce: Double
    public init(_ height: Double = 0, gravity: Double = 2400, bounce: Double = 0.35) { self.height = height; self.gravity = gravity; self.bounce = bounce }
    public var isDown: Bool { height <= 0 && speed == 0 }
    /// True in the frame in which it hits the floor.
    @discardableResult public mutating func step(_ dt: Double) -> Bool {
        guard !isDown else { return false }
        speed -= gravity * dt; height += speed * dt
        guard height <= 0 else { return false }
        height = 0; speed = -speed * bounce; if speed < gravity * 0.03 { speed = 0 }
        return true
    }
}

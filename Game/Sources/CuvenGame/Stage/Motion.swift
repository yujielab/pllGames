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
    func eased(_ f: @escaping @Sendable (Double) -> Double) -> SKAction { timingFunction = { Float(f(Double($0))) }; return self }
    /// Cartoon pop: from nothing, past its size, back.
    static func pop(to s: CGFloat = 1, duration: Double = 0.32) -> SKAction { SKAction.scale(to: s, duration: duration).eased { Ease.back($0, 2.4) } }
    /// Squash on landing: flat and wide, then tall, then still. The node keeps its base scale.
    static func squash(_ base: CGFloat = 1, amount: CGFloat = 0.22) -> SKAction {
        .sequence([
            .scaleX(to: base * (1 + amount), y: base * (1 - amount), duration: 0.06),
            SKAction.scaleX(to: base * (1 - amount * 0.45), y: base * (1 + amount * 0.45), duration: 0.09).eased(Ease.inOut),
            SKAction.scaleX(to: base, y: base, duration: 0.24).eased { Ease.back($0, 2.2) },
        ])
    }
    static func wiggle(_ angle: CGFloat = 0.12, times: Int = 3, duration: Double = 0.36) -> SKAction {
        let d = duration / Double(times * 2 + 1)
        return .sequence([.rotate(byAngle: angle, duration: d / 2)] + (0 ..< times).flatMap { _ in [SKAction.rotate(byAngle: -2 * angle, duration: d), SKAction.rotate(byAngle: 2 * angle, duration: d)] } + [.rotate(byAngle: -angle, duration: d / 2)])
    }
}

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

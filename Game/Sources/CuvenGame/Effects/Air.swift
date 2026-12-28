import SpriteKit

/// A small thing in the air: one picture or a short row of pictures, with speed, weight and a short life. Points and seconds.
struct Bit {
    var frames: [Sprite]
    /// Pictures per second. The row runs once unless it loops; a loop begins anywhere, so that two of a kind are never in step.
    var fps = 0.0, loops = false
    var at = CGPoint.zero, speed = CGVector.zero
    /// Pull downwards, and the part of the speed that the air takes away per second.
    var gravity: CGFloat = 0, drag: CGFloat = 0
    var angle: CGFloat = 0, spin: CGFloat = 0
    /// Scale at birth and at the end.
    var size: CGFloat = 1, end: CGFloat?
    var width: CGFloat = 1
    var life = 0.5, delay = 0.0
    /// Seconds in which it appears and goes.
    var fadeIn = 0.0, fadeOut = 0.12
    var alpha: CGFloat = 1
    /// Points per second of swinging sideways, like a feather or a leaf of paper; it turns and rocks with it.
    var sway: CGFloat = 0
    /// Turns over on its way, like a coin: turns per second.
    var tumble: CGFloat = 0
    /// Gets longer in the direction in which it flies: 0 = never.
    var stretch: CGFloat = 0
    var color: SKColor?
    /// Lies down here when it falls.
    var floor: CGFloat?
    var z: CGFloat = 0
}

/// Keeps all bits in the air. The nodes are used again and again; when too many are flying, the oldest ones make room.
final class Air {
    static let most = 80
    private final class Slot { let node = SKSpriteNode(texture: nil, size: .zero); var bit = Bit(frames: []), age = 0.0, number = 0, frame = -1, isFree = true, phase: CGFloat = 0 }
    private var slots: [Slot] = [], born = 0
    private let back: SKNode, front: SKNode
    init(back: SKNode, front: SKNode) { self.back = back; self.front = front }
    var count: Int { slots.count { !$0.isFree } }

    func add(_ b: Bit, front isFront: Bool) {
        guard !b.frames.isEmpty else { return }
        let s: Slot
        if let free = slots.first(where: \.isFree) { s = free } else if slots.count < Self.most { s = Slot(); slots.append(s) } else { s = slots.min { $0.number < $1.number }! }
        born += 1; s.number = born; s.bit = b; s.age = -b.delay; s.frame = -1; s.isFree = false; s.phase = .random(in: 0 ..< 2 * .pi)
        let layer = isFront ? front : back
        if s.node.parent !== layer { s.node.removeFromParent(); layer.addChild(s.node) }
        s.node.zPosition = b.z; s.node.isHidden = true
        s.node.color = b.color ?? .white; s.node.colorBlendFactor = b.color == nil ? 0 : 1
    }
    func clear() { for s in slots { s.isFree = true; s.node.isHidden = true } }

    func update(_ dt: Double) { for s in slots where !s.isFree { step(s, dt) } }

    private func step(_ s: Slot, _ dt: Double) {
        s.age += dt
        guard s.age >= 0 else { return }
        guard s.age < s.bit.life else { s.isFree = true; s.node.isHidden = true; return }
        let n = s.node, t = s.age / s.bit.life, d = CGFloat(dt)
        let f = s.bit.fps > 0 ? s.bit.loops ? Int(s.age * s.bit.fps + Double(s.phase) * 7) % s.bit.frames.count : min(s.bit.frames.count - 1, Int(s.age * s.bit.fps)) : 0
        if f != s.frame { s.frame = f; n.show(s.bit.frames[f]) }
        s.bit.speed.dy -= s.bit.gravity * d
        let keep = CGFloat(exp(-Double(s.bit.drag) * dt)); s.bit.speed.dx *= keep; s.bit.speed.dy *= keep
        var swing: CGFloat = 0
        if s.bit.sway > 0 { swing = CGFloat(sin(s.age * 5 + Double(s.phase))); s.bit.at.x += swing * s.bit.sway * d }
        s.bit.at.x += s.bit.speed.dx * d; s.bit.at.y += s.bit.speed.dy * d; s.bit.angle += s.bit.spin * d
        if let floor = s.bit.floor, s.bit.at.y < floor, s.bit.speed.dy < 0 { s.bit.at.y = floor; s.bit.speed = CGVector(dx: s.bit.speed.dx * 0.4, dy: abs(s.bit.speed.dy) < 60 ? 0 : -s.bit.speed.dy * 0.35); s.bit.spin *= 0.3 }
        n.position = s.bit.at
        let size = s.bit.size + ((s.bit.end ?? s.bit.size) - s.bit.size) * CGFloat(Ease.out(t))
        let v = hypot(s.bit.speed.dx, s.bit.speed.dy), long = 1 + min(0.8, s.bit.stretch * v / 1000)
        n.zRotation = s.bit.stretch > 0 ? atan2(s.bit.speed.dy, s.bit.speed.dx) + s.bit.angle : s.bit.angle + swing * (s.bit.sway > 0 ? 0.5 : 0)
        n.xScale = size * s.bit.width * long; n.yScale = size / long * (s.bit.tumble > 0 ? CGFloat(cos(s.age * Double(s.bit.tumble) * 2 * .pi + Double(s.phase))) : 1)
        n.alpha = s.bit.alpha * CGFloat(min(s.bit.fadeIn > 0 ? Ease.clamp(s.age / s.bit.fadeIn) : 1, s.bit.fadeOut > 0 ? Ease.clamp((s.bit.life - s.age) / s.bit.fadeOut) : 1))
        n.isHidden = false
    }
}

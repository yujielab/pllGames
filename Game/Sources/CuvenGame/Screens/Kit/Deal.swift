import SpriteKit

/// How a card is dealt onto the paper of a sheet: it comes down large and tilted, gives way for a moment where it hits, and lies still.
/// The owner applies `size`, `tilt` and `alpha` to its node; the two springs may be pushed later as well, for a hop under the finger.
struct Deal {
    static let time = 0.22
    var size = Spring(1, frequency: 4, damping: 0.4), tilt = Spring(0, frequency: 2.6, damping: 0.3)
    private(set) var alpha = 0.0
    /// Seconds until it lies on the paper, and the side to which it is tilted.
    private var left: Double, side: Double
    var isDown: Bool { left <= 0 }

    init(after s: Double, number: Int) { left = s + Self.time; side = number % 2 == 0 ? 1 : -1 }
    /// True in the frame in which it touches the paper.
    mutating func step(_ dt: Double, calm: Bool) -> Bool {
        guard left > 0 else { size.step(dt); tilt.step(dt); return false }
        left -= dt; let t = Ease.clamp(1 - left / Self.time); alpha = Ease.clamp(t * (calm ? 1 : 3))
        guard !calm else { return left <= 0 }
        size.jump(to: Ease.mix(1.6, 1, Ease.into(t))); tilt.jump(to: 0.2 * side * (1 - t)); tilt.goal = 0
        if left <= 0 { size.velocity = -3; tilt.velocity = -1.1 * side }
        return left <= 0
    }
    /// A hop towards the player.
    mutating func hop() { size.velocity = 1.8; tilt.velocity = .random(in: 0.8 ... 1.3) * (Bool.random() ? 1 : -1) }
    func apply(to n: SKNode) { n.alpha = alpha; n.setScale(size.value); n.zRotation = tilt.value }
}

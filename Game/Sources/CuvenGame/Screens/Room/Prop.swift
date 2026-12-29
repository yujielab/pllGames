import SpriteKit

/// Something on a screen that flies to its place on a spring and waits outside the window while it is not needed.
/// It leans into the curve while it moves, like a board on a string. Positions are points, y up.
final class Prop {
    let node: SKNode
    /// Its place, and the place outside where it waits.
    var home = CGPoint.zero, outside = CGPoint.zero
    var scale: CGFloat = 1 { didSet { size.goal = scale } }
    /// Resting angle.
    var tilt: CGFloat = 0
    private(set) var isIn = false
    private var x: Spring, y: Spring, size: Spring, wait = 0.0, isPlaced = false

    init(_ n: SKNode, frequency: Double = 2.4, damping: Double = 0.55) {
        node = n; x = Spring(0, frequency: frequency, damping: damping); y = x; size = Spring(1, frequency: 3, damping: 0.6); n.isHidden = true
    }
    /// Comes in or goes out after a moment.
    func show(_ on: Bool, after: Double = 0) {
        guard on != isIn else { return }
        if on, node.isHidden { isPlaced = false }
        isIn = on; wait = after
    }
    /// Puts it at once where it belongs, for a new window.
    func settle() { let p = isIn ? home : outside; x.jump(to: p.x); y.jump(to: p.y); size.jump(to: scale); isPlaced = true; apply(false) }
    /// A push, in points per second.
    func kick(_ dx: Double, _ dy: Double) { x.velocity += dx; y.velocity += dy }

    func step(_ dt: Double, calm: Bool = false) {
        // as long as nobody sees it, it stands exactly at its waiting place, also when that has moved with the window
        if !isPlaced || !isIn && node.isHidden { let p = outside; x.jump(to: p.x); y.jump(to: p.y); size.jump(to: scale); node.alpha = calm ? 0 : 1; isPlaced = true }
        if wait > 0 { wait -= dt } else { let p = isIn ? home : outside; x.goal = p.x; y.goal = p.y }
        if calm {
            // no flights: it fades in where it belongs
            let on = isIn && wait <= 0; x.jump(to: home.x); y.jump(to: home.y); size.jump(to: scale); node.alpha = max(0, min(1, node.alpha + (on ? dt : -dt) * 5))
        } else { x.step(dt); y.step(dt); size.step(dt) }
        apply(calm)
    }
    private func apply(_ calm: Bool) {
        node.position = CGPoint(x: x.value, y: y.value); node.setScale(size.value); node.zRotation = tilt - (calm ? 0 : max(-0.2, min(0.2, x.velocity * 0.00016)))
        node.isHidden = calm ? node.alpha <= 0.01 : !isIn && wait <= 0 && hypot(x.value - outside.x, y.value - outside.y) < 4
    }
}

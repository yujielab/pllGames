import SpriteKit

/// My own hand on the glass: a white glove that presses a tea towel on the ink. As long as nobody rubs, it shows how it is done;
/// then it goes along with the finger, and soap bubbles rise behind it.
final class Wiper {
    let node = SKNode()
    private let s: Scenery, glove = Sprite.wipe[0].node()
    private var x = Spring(0, frequency: 7, damping: 0.75), y = Spring(0, frequency: 7, damping: 0.75), size = Spring(0, frequency: 3.6, damping: 0.5), lean = Spring(0, frequency: 4, damping: 0.5)
    /// Seconds since a finger has rubbed, since it began to show the way, and since everything is clean.
    private var idle = 9.0, show = -0.45, done: Beat?
    /// Points to the left (below 0) or right since the last turn, and points of way since the last bubbles.
    private var turn: CGFloat = 0, way: CGFloat = 0, isLeft = false, isNew = false

    init(_ s: Scenery) { self.s = s; node.addChild(glove); node.zPosition = 20; node.isHidden = true }

    /// Another window: it is at once where it has to be, and at `p` when nobody tells it a place any more.
    func layout(_ p: CGPoint) { x.jump(to: p.x); y.jump(to: p.y); isNew = true }
    /// A finger rubs from a to b.
    func rub(_ a: CGPoint, _ b: CGPoint) {
        if size.value < 0.3 { x.jump(to: a.x); y.jump(to: a.y); size.jump(to: 0.5) }
        idle = 0; x.goal = b.x; y.goal = b.y
        let dx = b.x - a.x; turn = dx * turn < 0 ? dx : turn + dx; if abs(turn) > 8 { isLeft = turn < 0 }
        way += hypot(dx, b.y - a.y); if way > 60 * s.unit { way = 0; s.fx.burst(.suds, at: CGPoint(x: b.x, y: b.y + 30 * s.unit), power: 1.1, inFront: true) }
    }
    /// The last blot has gone: a turn of the wrist, and off it goes.
    func finish() { if size.value > 0.3 { done = Beat(0); s.fx.burst(.suds, at: node.position, power: 1.6, inFront: true); s.fx.burst(.gleam, at: node.position, power: 1.4, inFront: true) } }

    /// `hint` = the blot where it shows the way, nil when there is nothing to wipe off.
    func update(_ dt: Double, hint: CGPoint?) {
        idle += dt; done?.step(dt)
        let isRubbing = idle < 0.35, shows = hint != nil && idle > 1.6
        show = shows ? show + dt : idle > 5 ? show : -0.3
        // it shows the way for a second and a half, and again after a while: it must not be in the way of the one who cooks on
        let round = show.truncatingRemainder(dividingBy: 4.2), isShowing = shows && show >= 0 && round < 1.7
        if let p = hint, isShowing {
            if size.value < 0.05 { x.jump(to: p.x + 40 * s.unit); y.jump(to: p.y - 90 * s.unit) }
            let swing = s.isCalm ? 0 : sin(round * 9); x.goal = p.x + swing * 85 * s.unit; y.goal = p.y + (s.isCalm ? 0 : cos(round * 18) * 10 * s.unit)
            isLeft = s.isCalm ? Int(show * 2) % 2 == 0 : cos(round * 9) < 0
        }
        size.goal = done.map { $0.now < 0.4 ? 1.12 : 0 } ?? (isRubbing || isShowing ? 1 : 0); if isNew { isNew = false; x.jump(to: x.goal); y.jump(to: y.goal) }; size.step(dt); x.step(dt); y.step(dt)
        lean.goal = done != nil ? 0.5 : max(-0.35, min(0.35, -x.velocity / 2600)); lean.step(dt)
        let k = max(0, size.value); node.isHidden = k < 0.03; guard !node.isHidden else { return }
        glove.show(Sprite.wipe[isLeft ? 1 : 0]); node.position = CGPoint(x: x.value, y: y.value); node.zRotation = CGFloat(lean.value * s.swing)
        node.setScale(s.unit * 0.92 * CGFloat(s.isCalm ? 1 : k)); node.alpha = s.isCalm ? CGFloat(Ease.clamp(k)) : 1
    }
}

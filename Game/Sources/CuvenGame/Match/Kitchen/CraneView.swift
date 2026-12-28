import CuvenCore
import SpriteKit

/// Trolley on its rail, rope, hook and what hangs in it. The load is always exactly where the rules say; the rope follows.
final class CraneView {
    /// The rail lies behind the bell, the rest in front of the burger.
    let rail = Slices(.rail, base: CGSize(width: 700, height: 40), caps: 70), node = SKNode()
    private let trolley = Sprite.trolley.node(z: 3), rope = Sprite.rope.node(z: 1), hook = Sprite.hook.node(z: 2), load = Sprite.loadLettuce.node(z: 2.1), front = Sprite.hookFront.node(z: 2.2)
    private var tilt = Spring(0, frequency: 2.4, damping: 0.18), height = Spring(-120, frequency: 3.2, damping: 0.55), x = Spring(0, frequency: 3, damping: 0.4)
    private var plan: KitchenPlan?, food: Food?, fallen = 0.0, from = CGPoint.zero
    /// Position of the load in window points.
    private(set) var point = CGPoint.zero

    init() { for n in [rope, trolley, hook, load, front] { node.addChild(n) } }
    func layout(_ p: KitchenPlan) {
        plan = p; node.position = p.crane.at; node.setScale(p.crane.unit)
        rail.position = CGPoint(x: (p.rail.lowerBound + p.rail.upperBound) / 2, y: p.crane.at.y); rail.setScale(p.crane.unit)
        rail.resize(width: (p.rail.upperBound - p.rail.lowerBound) / p.crane.unit)
    }
    /// A crate was pressed: the food jumps from there onto the hook.
    func pick(_ f: Food, from p: CGPoint) { food = f; from = p }

    func update(_ dt: Double, _ k: Kitchen, top: Double) {
        guard let plan else { return }
        let u = plan.crane.unit, burger = plan.board.unit
        let limit = Double(plan.board.at.y + CGFloat(top + 34) * burger - plan.crane.at.y) / Double(u) + 180      // the platform stays above the stack
        height.goal = min(-78, max(limit, -210)); height.step(dt)
        let w = BurgerView.width * Double(burger / u); var want = 0.0, trolleyX = 0.0
        if let l = k.load, l.stage != .falling {
            let t = Ease.clamp(l.age / (Double(k.rules.crane.carry) / 1000))
            want = l.offset / 100 * w
            if l.stage == .carrying { let away = Double(from.x - plan.crane.at.x) / Double(u) * 0.35 * (1 - Ease.out(t)); want = want * t + away; trolleyX = away }
            x.value = want; x.velocity = 0
        } else { x.goal = 0; x.step(dt); want = x.value }
        let ring = height.value, reach = -ring - 60 + 152
        tilt.goal = asin(max(-0.8, min(0.8, (want - trolleyX) / reach))); tilt.step(dt)
        let a = tilt.goal * 0.8 + tilt.value * 0.2, rx = want - 152 * sin(a), ry = ring + 152 * (1 - cos(a)) * 0.5
        hook.position = CGPoint(x: rx, y: ry); hook.zRotation = a; front.position = hook.position; front.zRotation = a
        trolley.position.x = trolleyX
        let dx = rx - trolleyX, dy = ry + 60, len = hypot(dx, dy)
        rope.position = CGPoint(x: trolleyX, y: -60); rope.yScale = max(0.02, len / 200); rope.zRotation = atan2(dx, -dy)
        place(k, a, w)
        point = CGPoint(x: node.position.x + load.position.x * u, y: node.position.y + load.position.y * u)
    }
    private func place(_ k: Kitchen, _ a: Double, _ w: Double) {
        guard let l = k.load else { load.isHidden = true; return }
        load.isHidden = false; load.show(l.food.load())
        let hang = CGPoint(x: hook.position.x + 152 * sin(a), y: hook.position.y - 152 * cos(a))
        guard let plan else { return }
        let u = Double(plan.crane.unit)
        if l.stage == .falling {
            let goal = Double(plan.board.at.y - plan.crane.at.y) / u + stack * Double(plan.board.unit) / u, f = l.fall * l.fall
            load.zPosition = 6; load.position = CGPoint(x: l.offset / 100 * w, y: Ease.mix(start, goal, f)); load.zRotation = 0
            load.setScale(Ease.mix(1, 1.19 * Double(plan.board.unit) / u, f)); return
        }
        load.zPosition = 2.1; load.position = hang; load.zRotation = a; load.setScale(1); start = Double(hang.y)
        if l.stage == .carrying {
            let t = Ease.clamp(l.age / 0.16), p = CGPoint(x: Double(from.x - plan.crane.at.x) / u, y: Double(from.y - plan.crane.at.y) / u)
            load.position = CGPoint(x: Ease.mix(Double(p.x), Double(hang.x), t), y: Ease.mix(Double(p.y), Double(hang.y), t) + 120 * 4 * t * (1 - t) * 0.5); load.setScale(0.5 + 0.5 * t)
        }
    }
    private var start = 0.0
    /// Height of the stack under the load, art units of the burger.
    var stack = 0.0
}

import CuvenCore
import SpriteKit

/// Six crates and three bottles. A crate gives way under the finger and its food jumps; it stays pressed until the finger lets go.
/// A bottle that hangs on the crane is missing here until it comes back.
final class Larder {
    let node = SKNode()
    private struct Item { let node: SKSpriteNode, seed: Double, floor: CGFloat; var give = Spring(0, frequency: 5.2, damping: 0.24), lean = Spring(0, frequency: 5.5, damping: 0.16), isDown = false, age = 9.0, unit: CGFloat = 1, home = CGPoint.zero, isAway = false }
    private var items: [Food: Item] = [:], time = 0.0
    let shelf = Sprite.shelf.node(z: 9)
    private let back = Sprite.shelfBack.node(z: 7), glow = Sprite.glowSun.node(z: 0)
    private var shine = Spring(0, frequency: 2, damping: 0.8), sinceJump = 9.0
    /// The crate or bottle that the lesson wants the player to see: it shines and hops. `help` only shines, for a cook with two ducks or more.
    var hint: Food? { didSet { if hint != oldValue { nextHop = 0; light() } } }
    var help: Food? { didSet { if help != oldValue, hint == nil { light() } } }
    private var lit: Food? { hint ?? help }
    private var hop = Faller(gravity: 1500, bounce: 0.3), nextHop = 0.0
    /// A crate that breathes light twice: it could be used now, but nobody has to.
    private var breath: (food: Food, age: Double)?

    init() {
        for (i, f) in Food.crates.enumerated() { let z = CGFloat(i / 3) * 3 + (i > 5 ? 2 : 1), n = f.crate.calm.node(z: z); node.addChild(n); items[f] = Item(node: n, seed: Double(i) * 1.7, floor: z) }
        glow.isHidden = true; for n in [back, shelf, glow] { node.addChild(n) }
    }
    func layout(_ p: KitchenPlan) {
        for (i, f) in Food.crates.enumerated() { items[f]?.home = p.crates[i].at; items[f]?.unit = p.crates[i].unit }
        shelf.show(p.isShelfLow ? .shelfLow : .shelf); shelf.position = p.shelf.at; shelf.setScale(p.shelf.unit); back.position = CGPoint(x: p.shelf.at.x, y: p.shelf.at.y + 2); back.setScale(p.shelf.unit)
        if let f = lit { place(glow, at: f) }
    }
    private func light() { if let f = lit { place(glow, at: f); shine.value = 0 } }
    func cast(_ s: KitchenShades) {
        for f in Food.crates.prefix(6) { if let i = items[f] { s.add(f.crate.calm, of: i.node) } }
        s.add(.shelf, of: shelf)
    }
    /// The light stands behind all crates: only its rays look out between them.
    private func place(_ g: SKSpriteNode, at f: Food) { if let i = items[f] { g.position = CGPoint(x: i.home.x, y: i.home.y + 62 * i.unit); g.zPosition = f.isSauce ? i.floor - 0.6 : 0.2 } }

    func breathe(_ f: Food) { breath = (f, 0); place(glow, at: f) }

    /// Where the food leaves the crate; for a bottle its middle. Window points.
    func mouth(_ f: Food) -> CGPoint { items[f].map { CGPoint(x: $0.home.x, y: $0.home.y + (f.isSauce ? 58 : 84) * $0.unit) } ?? .zero }
    func press(_ f: Food, _ on: Bool) {
        guard items[f]?.isDown != on else { return }
        items[f]?.isDown = on; if on { items[f]?.age = 0; items[f]?.give.velocity = 34; nudge(f, 1.2) } else { items[f]?.give.velocity = -16 }
    }
    /// The neighbours feel it.
    private func nudge(_ f: Food, _ power: Double) {
        guard let me = Food.crates.firstIndex(of: f) else { return }
        for (i, g) in Food.crates.enumerated() where i != me && i / 3 == me / 3 && abs(i - me) == 1 { items[g]?.lean.velocity += (i > me ? -1 : 1) * power }
    }
    /// It does not work right now.
    func shake(_ f: Food) { let isRight = (items[f]?.lean.value ?? 0) > 0; items[f]?.lean.velocity = isRight ? -8 : 8 }
    /// The bottle has gone to the crane, or is back on its shelf.
    func take(_ f: Food) { if f.isSauce { items[f]?.isAway = true } }
    func putBack(_ f: Food) { items[f]?.isAway = false; items[f]?.give.velocity = 22; items[f]?.lean.velocity = 3; nudge(f, 1) }
    func burp(_ f: Food) { items[f]?.give.velocity = 30; items[f]?.lean.velocity = 2 }
    func isAway(_ f: Food) -> Bool { items[f]?.isAway ?? false }

    /// The counter has come to a stop: the crates hop, one after the other from left to right, the upper ones higher.
    func jump() { sinceJump = 0 }
    func update(_ dt: Double, calm: Bool, in u: Unrest) {
        time += dt; beckon(dt, calm); let before = sinceJump; sinceJump += dt
        for (n, f) in Food.crates.enumerated() {
            guard var i = items[f] else { continue }
            let turn = 0.03 * Double(n % 3) + 0.02 * Double(2 - n / 3); if before <= turn, sinceJump > turn { i.give.velocity -= 30 - 6 * Double(n / 3); i.lean.velocity += n % 2 == 0 ? 3 : -3 }
            i.age += dt; i.give.goal = i.isDown ? 0.75 : 0; i.give.step(dt); i.lean.step(dt)
            i.node.show(i.age < 0.13 ? f.crate.hit : f.crate.calm); i.node.isHidden = i.isAway
            let g = calm ? i.give.goal : i.give.value
            let j = u.jelly(i.seed); i.node.yScale = i.unit * (1 - 0.1 * g) * (1 + j); i.node.xScale = i.unit * (1 + 0.065 * g) * (1 - 0.7 * j); i.node.zPosition = i.floor + (f == hint ? 0.7 : 0)
            i.node.position = CGPoint(x: i.home.x, y: i.home.y + (f == hint ? CGFloat(hop.height) * i.unit : 0)); i.node.zRotation = calm ? 0 : i.lean.value * 0.035 + u.loose(i.seed) * 0.8
            items[f] = i
        }
        let beat = calm ? 0 : sin(time * 7); shine.goal = lit == nil ? 0 : 1; shine.step(dt)
        glow.isHidden = shine.value < 0.02; glow.alpha = min(1, shine.value) * (0.85 + 0.15 * beat); glow.setScale((items[lit ?? breath?.food ?? .lettuce]?.unit ?? 1) * (0.7 + 0.35 * shine.value + 0.04 * beat)); glow.zRotation = calm ? 0 : -time * 0.14
        guard let b = breath else { return }
        let long = 0.75, a = pow(sin(.pi * b.age / long), 2); breath = b.age + dt < 2 * long && lit == nil ? (b.food, b.age + dt) : nil
        if lit == nil { glow.isHidden = false; glow.alpha = 0.85 * a; glow.setScale((items[b.food]?.unit ?? 1) * (0.9 + 0.18 * a)) }
    }
    /// The wanted crate jumps up every now and then, two small hops and a rest.
    private func beckon(_ dt: Double, _ calm: Bool) {
        if hop.step(dt), let h = hint { items[h]?.give.velocity += 9 }
        guard let h = hint, !calm, items[h]?.isDown == false else { return }
        nextHop -= dt; if nextHop <= 0 { hop.speed = 230; items[h]?.lean.velocity += 3; nextHop = 1.1 }
    }
}

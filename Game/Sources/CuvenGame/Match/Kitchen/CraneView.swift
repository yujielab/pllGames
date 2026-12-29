import CuvenCore
import SpriteKit

/// Trolley on its rail, rope, hook and what hangs in it. A load is always exactly where the rules say; rope, trolley and hook follow it.
/// Units: art units of the crane, y up, origin = the rail above the middle of the burger.
final class CraneView {
    /// The rail lies behind the bell, the rest in front of it.
    let rail = Slices(.rail, base: CGSize(width: 700, height: 40), caps: 70), node = SKNode()
    private let dizzy = DizzyStars(), ducks: DuckPerch
    private let rope = RopeLine(), wheels = [-34, 34].map { Sprite.spokes.node(at: CGPoint(x: $0, y: 22), z: 0.1) }, crank = Sprite.crank[0].node(at: CGPoint(x: 0, y: -33), z: 0.2), trolley = Sprite.trolley.node(z: 3), hook = Sprite.hook.node(z: 2), load = Sprite.loadLettuce.node(z: 2.1), front = Sprite.hookFront.node(z: 2.2)
    /// Trolley, height of the platform, the free hook, tilt of the hook against its rope, tilt of the trolley.
    private var car = Spring(0, frequency: 5.5, damping: 0.62), low = Spring(-300, frequency: 3.4, damping: 0.62), free = Spring(0, frequency: 1.2, damping: 0.1), lag = Spring(0, frequency: 3.2, damping: 0.28), nod = Spring(0, frequency: 5, damping: 0.3)
    private var at = CGPoint(x: 0, y: -300), speed = CGVector.zero, time = 0.0, plan: KitchenPlan?, isMoved = false
    /// Where the food was taken from, where the hook was then, and whether the food has reached it.
    private var from = CGPoint.zero, start = CGPoint.zero, isCaught = false, held: Food?
    var cue: (Cue) -> Void = { _ in }
    enum Cue { case caught, opens, beat(Int, isRight: Bool) }
    /// On which side of the middle the load hangs that a finger holds, and how often it has passed the middle.
    private var swing = (side: 0.0, count: 0)

    /// Below the ring of the hook lies the platform; the rope leaves the trolley here.
    private static let platform = 152.0, exit = -60.0
    /// The ring never comes nearer to the rail than this. Above a finished burger it is pulled up behind the trolley and its ropes are drawn flat, so that the little flag has room.
    private var shortest = -80.0, tight = Spring(1, frequency: 3, damping: 0.6)
    /// Share of the way over which the hook runs to meet the food, and part of the carrying time after which it has it.
    private static let reach = 0.42, meets = 0.46

    init() { ducks = DuckPerch(on: node, driver: trolley); for n in [rope.node, trolley, hook, load, front, dizzy.node] { node.addChild(n) }; for n in wheels + [crank] { trolley.addChild(n) }; rope.node.zPosition = 1; load.isHidden = true }
    func layout(_ p: KitchenPlan) {
        isMoved = plan != nil; plan = p; node.position = p.crane.at; node.setScale(p.crane.unit)
        rail.position = CGPoint(x: (p.rail.lowerBound + p.rail.upperBound) / 2, y: p.crane.at.y); rail.setScale(p.crane.unit)
        rail.resize(width: (p.rail.upperBound - p.rail.lowerBound) / p.crane.unit); ducks.layout(p)
    }

    /// It hangs free in front of the wood: its shadow falls further away.
    func cast(_ s: KitchenShades) { s.add(.trolley, of: trolley, onlyBig: true); s.add(.hook, of: hook, far: 2.2) }

    // MARK: What others need to know

    /// What hangs here.
    var food: Food? { held }
    /// The egg on the hook has two yolks.
    var isTwin = false
    /// The match is over: nothing hangs here any more.
    var isShut = false
    /// The food on the hook as it is seen now, for the fall.
    var grip: BurgerView.Grip { BurgerView.Grip(at: point, scale: node.xScale, angle: load.zRotation, picture: isTwin ? .loadEggTwo : nil) }
    /// The platform, in window points.
    var point: CGPoint { CGPoint(x: node.position.x + at.x * node.xScale, y: node.position.y + at.y * node.yScale) }

    private func picture(_ f: Food) -> Sprite { isTwin && f == .egg ? .loadEggTwo : f.load }

    // MARK: Things that happen

    /// A crate was pressed: the food jumps from there, the hook runs to meet it.
    func pick(_ f: Food, from p: CGPoint) { held = f; from = local(p); start = at; isCaught = false; if car.velocity == 0 { nod.velocity = from.x > 0 ? -3 : 3 } }
    /// The load is taken off without falling. Its picture and place are handed over.
    func drop() -> (node: SKSpriteNode, at: CGPoint)? {
        guard let f = held else { return nil }
        let n = picture(f).node(scale: node.xScale); n.zRotation = load.zRotation; let p = CGPoint(x: node.position.x + load.position.x * node.xScale, y: node.position.y + load.position.y * node.yScale)
        letGo(); return (n, p)
    }
    /// The counter has come to a stop: the hook flies up a little further.
    func jump() { low.velocity += 520; free.velocity += 130; nod.velocity += 2 }
    func cheer() { ducks.cheer() }
    /// The lucky ducks that help me.
    func update(_ dt: Double, ducks n: Int, isAfraid: Bool, calm: Bool, rock: Double) { ducks.update(dt, count: n, car: car.value, isAfraid: isAfraid, calm: calm, rock: rock) }
    /// The hook is lighter now and springs up.
    private func letGo() { held = nil; free.value = Double(at.x); free.velocity = max(-900, min(900, Double(speed.dx))); low.velocity += 620; lag.velocity += speed.dx >= 0 ? 6 : -6; nod.velocity += 2 }
    private func local(_ p: CGPoint) -> CGPoint { CGPoint(x: (p.x - node.position.x) / node.xScale, y: (p.y - node.position.y) / node.yScale) }

    // MARK: Every frame

    /// `top` = middle of the stack's upper side and `width` = its drawn width, window points.
    func update(_ dt: Double, _ k: Kitchen, top: CGPoint, width: CGFloat, calm: Bool, rock: Double) {
        guard let plan else { return }
        time += dt
        let bun = Double(width / node.xScale), stack = Double(local(top).y), l = isShut ? nil : k.load.flatMap { $0.stage == .falling ? nil : $0 }
        shortest = k.isComplete ? 30 : -80; tight.goal = k.isComplete ? 0.76 : 1; tight.step(dt); let most = shortest - Self.platform * tight.value
        low.goal = min(most, max(stack + (k.isComplete ? 150 : l?.food.isSauce == true ? 104 : 92), -430)) - (k.isStunned ? 14 : 0)
        if isMoved { isMoved = false; low.jump(to: low.goal) }                     // the rail hangs at another height above the board
        low.step(dt); if low.value > most + 12, low.velocity > 0 { low.velocity = 0 }
        if l == nil, held != nil { letGo(); if k.load != nil, !isShut { cue(.opens) } }
        let old = at
        if let l { carry(l, k, bun, plan, dt) } else {
            free.goal = calm ? 0 : 5 * sin(time * 0.83) + 3 * sin(time * 1.9) + rock * 700; free.damping = calm ? 0.5 : 0.1; free.step(dt); car.goal = 0; at = hang(free.value)
        }
        car.step(dt); nod.goal = max(-0.12, min(0.12, -car.velocity * 0.00016)); nod.step(dt)
        if dt > 0 { speed = CGVector(dx: Double(at.x - old.x) / dt, dy: Double(at.y - old.y) / dt) }
        lag.goal = calm ? 0 : max(-0.3, min(0.3, -Double(speed.dx) * 0.00042)) + (k.isStunned ? 0.3 : 0); lag.step(dt)
        draw(l, k, calm); dizzy.node.position.x = car.value; dizzy.update(dt, isOn: k.isStunned, long: Double(k.rules.pranks.fish.stun) / 1000, calm: calm); beat(k.load, k.isStunned)
    }
    private func beat(_ l: Kitchen.Load?, _ isStunned: Bool) {
        guard let l, l.stage == .hanging, !l.isReleased, !l.food.isSauce, !isStunned, l.offset != 0 else { swing = (0, 0); return }
        let now = l.offset > 0 ? 1.0 : -1.0; defer { swing.side = now }
        if swing.side == -now { cue(.beat(swing.count, isRight: now > 0)); swing.count += 1 }
    }
    /// What hangs there is right, it only has to wait for the beef: the hook wags like a tail.
    func wag() { lag.velocity += 11; low.velocity += 260; nod.velocity += 3 }
    /// The point below the trolley that a pendulum reaches when it is this far out.
    private func hang(_ x: Double) -> CGPoint {
        let long = Self.exit - low.value, s = max(-0.85, min(0.85, (x - car.value) / long)); return CGPoint(x: x, y: Self.exit - long * (1 - s * s).squareRoot())
    }
    private func carry(_ l: Kitchen.Load, _ k: Kitchen, _ bun: Double, _ plan: KitchenPlan, _ dt: Double) {
        let isBottle = l.food.isSauce, goal = isBottle ? SauceLine.x(l.amount, side: plan.side) * bun : l.offset / 100 * bun
        let long = Double(k.rules.crane.carry) / 1000, t = l.age / long
        if l.stage == .carrying, t < 1 {
            let meet = CGPoint(x: Double(from.x) * Self.reach, y: low.value + 16)
            if t < Self.meets { let e = Ease.inOut(t / Self.meets); at = CGPoint(x: Ease.mix(start.x, meet.x, e), y: Ease.mix(start.y, meet.y, e)); car.goal = meet.x * 0.9 }
            else {
                if !isCaught { isCaught = true; lag.velocity += from.x > 0 ? 5 : -5; low.velocity -= 170; cue(.caught) }
                car.goal = isBottle ? goal : 0
                let u = (t - Self.meets) / (1 - Self.meets), e = u * u * (3 - 2 * u), end = hang(goal); at = CGPoint(x: Ease.mix(meet.x, end.x, e), y: Ease.mix(meet.y, end.y, e))
            }
        } else {
            // a bottle takes the trolley along; so does a load that waits for the beef where it was let go
            if !isCaught { isCaught = true; cue(.caught) }
            car.goal = isBottle || l.isReleased ? goal : 0; at = hang(goal)
            if l.waitsForBeef { at.y += 7 * sin(time * 11) }
        }
    }

    private func draw(_ l: Kitchen.Load?, _ k: Kitchen, _ calm: Bool) {
        let long = max(60, Self.exit - Double(at.y)), straight = asin(max(-0.7, min(0.7, (Double(at.x) - car.value) / hypot(long, Double(at.x) - car.value))))
        let a = straight + lag.value * 0.5 + lag.goal * 0.5, high = Self.platform * tight.value, ring = CGPoint(x: Double(at.x) - high * sin(a), y: min(Double(at.y) + high * cos(a), shortest + 14))
        trolley.position.x = car.value; trolley.zRotation = calm ? 0 : nod.value
        for n in [hook, front] { n.position = ring; n.zRotation = a; n.yScale = tight.value }
        wind(hypot(Double(ring.x) - car.value, Double(ring.y) - Self.exit))
        rope.hang(from: CGPoint(x: car.value + 60 * sin(trolley.zRotation), y: Self.exit), to: ring, bow: calm ? 0 : max(-14, min(14, Double(speed.dx) * 0.014)))
        guard let l else { load.isHidden = true; return }
        load.isHidden = false; load.show(picture(l.food)); load.zRotation = a; load.setScale(1); load.position = CGPoint(x: ring.x + high * sin(a), y: ring.y - high * cos(a)); load.zPosition = 2.1
        let t = l.age / (Double(k.rules.crane.carry) / 1000) / Self.meets
        if l.stage == .carrying, t < 1 { fly(l.food, t, calm) }
        if l.stage == .squeezing, !calm { let s = 0.09 * sin(l.amount * 34); load.xScale = 1 - 0.09 + s; load.yScale = 1.05 - s * 0.6 }
    }
    /// The wheels roll along the rail and the crank turns with the rope that comes off the drum. The crank is drawn for every eighth of a turn, so that its light stays where it is.
    private func wind(_ rope: Double) {
        for w in wheels { w.zRotation = -car.value / 19.5 }
        let turn = rope / 17, i = Int((turn / (.pi / 4)).rounded()); crank.show(Sprite.crank[((-i % 8) + 8) % 8]); crank.zRotation = turn - Double(i) * .pi / 4
    }
    /// From the crate into the hook: up in an arc, bottles turn over on their way.
    private func fly(_ f: Food, _ t: Double, _ calm: Bool) {
        let meet = CGPoint(x: Double(from.x) * Self.reach, y: low.value + 16), up = 90 + 0.12 * abs(Double(from.x))
        load.zPosition = 6
        load.position = CGPoint(x: Ease.mix(from.x, meet.x, t), y: Ease.mix(from.y, meet.y, t) + (calm ? 0 : 4 * up * t * (1 - t)))
        let s = Ease.mix(f.isSauce ? 0.9 : 0.55, 1, Ease.out(t)), long = calm ? 0 : 0.2 * (1 - t); load.xScale = s * (1 - long * 0.5); load.yScale = s * (1 + long)
        load.zRotation = f.isSauce ? .pi * (1 - Ease.inOut(t)) : calm ? 0 : (from.x > 0 ? -0.5 : 0.5) * sin(.pi * t)
    }
}

/// The path of a nozzle over the burger while the bottle is squeezed: it begins at the end that is nearer to the shelf.
enum SauceLine {
    /// In widths of a bun from the middle.
    static func x(_ amount: Double, side: CGFloat) -> Double { Double(side) * (0.354 - 0.708 * amount) }
}

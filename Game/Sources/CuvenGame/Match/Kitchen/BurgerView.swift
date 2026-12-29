import CuvenCore
import SpriteKit

/// The board with the burger that grows on it: what falls from the crane, the line of sauce, the lid, and the change to a new board.
final class BurgerView {
    let node = SKNode()
    var cue: (Cue) -> Void = { _ in }
    enum Cue { case lid, fliesOff(SKNode, CGPoint), board, yolk(CGPoint) }
    /// How something is seen on the hook in the moment it is let go: window points, points per art unit.
    struct Grip { var at = CGPoint.zero, scale: CGFloat = 1, angle: CGFloat = 0 }

    private let stand = SKNode(), board = Sprite.board.node(), line = Sprite.layerKetchup.node(z: 3), stream = Sprite.squirtKetchup[0].node(z: 3.5), falling = Sprite.layerLettuce.node(z: 3), lid = Sprite.bunTurn[0].node(z: 4), gleam = Sprite.spark[0].node(z: 0.5)
    private var tower = Tower(), old: (tower: Tower, size: Double, late: (lid: SKSpriteNode, y: CGFloat)?, mess: Double)?
    /// The burger in the air: how long, and how much it comes apart on its way.
    private var flyer: (tower: Tower, age: Double, mess: Double)?
    /// The finished burger dances until the bell is rung: seconds since the lid fell, and its hops.
    private var pride = 0.0, hop = Faller(gravity: 2600, bounce: 0.2), kick = Spring(0, frequency: 4, damping: 0.3)
    private var side: CGFloat = 1, unit: CGFloat = 1, home = CGPoint.zero, box = 240.0, room = 300.0
    private var size = Spring(1, frequency: 2.2, damping: 0.9), dip = Spring(0, frequency: 5, damping: 0.3), phase = Phase.away, toss: Double?, grip: Grip?, calm = false
    /// The stream of sauce: from the nozzle to the burger, `flow` = how much of the way it fills. And the light behind a neat landing.
    private var jet = (food: Food.ketchup, nozzle: CGPoint.zero, foot: CGPoint.zero, flow: 0.0, age: 0.0), shine = (age: 9.0, power: 1.0)

    /// Where the board is: not there yet, on its place, leaving after the bell, coming. Seconds.
    private enum Phase { case away, here, goes(Double), comes(Double) }
    /// Seconds after the bell in which the burger ducks and in which the empty board has gone; seconds a new board needs.
    static let duck = 0.08
    private static let gone = 0.22, comes = 0.22

    init() {
        node.addChild(stand); stand.addChild(board); stand.addChild(tower.node); tower.node.zPosition = 1; line.isHidden = true; stand.addChild(line); gleam.isHidden = true; stand.addChild(gleam)
        for n in [stream, falling, lid] { n.isHidden = true; node.addChild(n) }; listen()
    }
    private func listen() { tower.bursts = { [unowned self] y in cue(.yolk(CGPoint(x: home.x, y: home.y + (stand.position.y + (y + 14) * size.value) * unit))) } }
    func layout(_ p: KitchenPlan) { home = p.board.at; unit = p.board.unit; side = p.side; box = p.burgerRoom; room = p.hookRoom; node.position = home; node.setScale(unit) }

    // MARK: What others need to know

    /// Upper side of the stack and its drawn width, in window points.
    var top: CGPoint { CGPoint(x: home.x, y: home.y + (stand.position.y + tower.top * size.value) * unit) }
    /// Where things come to lie, when everything is still.
    var goal: CGPoint { CGPoint(x: home.x, y: home.y + tower.height * size.value * unit) }
    var width: CGFloat { Tower.width * size.value * unit }
    /// Where the stream of sauce hits it.
    var tip: CGPoint { CGPoint(x: home.x + jet.foot.x * unit, y: home.y + jet.foot.y * unit) }
    var scale: CGFloat { unit * size.value }
    /// Layers that are shown, without bun and lid.
    var count: Int { tower.floors.count - 1 - (isClosed ? 1 : 0) }
    /// The lid lies on it.
    var isClosed: Bool { tower.floors.count > 1 && tower.floors.last?.food == nil }

    // MARK: Things that happen

    /// The patty that has just been counted is still flying.
    func expect(_ k: Kitchen) { sync(k, flying: true) }
    func land() { if let f = tower.floors.last(where: { $0.isComing }) { tower.land(f, power: 1.15); dip.velocity -= 90 } }
    /// The bun wobbles because there is nothing to take.
    func shudder() { tower.hit(0.35, push: 160) }
    /// A finger has come down on it.
    func poke() { tower.hit(0.4) }
    /// A crooked or wobbly landing throws the tower to that side.
    func stagger(_ offset: Double, _ how: Kitchen.Landing) { tower.hit(0, push: offset * (how == .crooked ? 16 : how == .wobbly ? 13 : 5)) }
    /// A neat landing shines from behind the burger, so that nothing covers the contact.
    func gleam(_ power: Double) { shine = (0, power) }
    func mark(wrong i: Int) { if tower.floors.indices.contains(i + 1) { tower.floors[i + 1].isWrong = true } }

    /// The top layer leaves (and the lid before it). Its picture and place are handed over.
    func pop() -> (node: SKSpriteNode, at: CGPoint, food: Food)? {
        guard let f = tower.pop(), let food = f.food else { return nil }
        let (n, at) = free(f); return (n, at, food)
    }
    /// Nothing is complete any more: the lid jumps off.
    func open() -> (node: SKSpriteNode, at: CGPoint)? {
        toss = nil; lid.isHidden = true
        guard isClosed, let f = tower.pop() else { return nil }
        return free(f)
    }
    /// The picture of a floor as a thing of its own, as large as it was in the stack.
    private func free(_ f: Tower.Floor) -> (node: SKSpriteNode, at: CGPoint) {
        let at = stand.convert(f.sprite.position, from: tower.node), n = f.sprite; n.removeFromParent(); f.unmark(); n.isHidden = false; n.xScale = scale * f.side; n.yScale = scale
        return (n, CGPoint(x: home.x + at.x * unit, y: home.y + at.y * unit))
    }
    /// The bell has rung: the burger ducks, then it leaves; a new board comes up. `mess` 0...1 = how badly it was built.
    func serve(_ layers: [Kitchen.Layer], mess: Double) {
        for l in layers.dropFirst(count) { tower.put(floor(l)) }
        if let f = tower.floors.last, f.isComing { tower.land(f, power: 1) }
        // rung before it was complete: the lid claps down while it ducks
        var late: (SKSpriteNode, CGFloat)?; if !isClosed { close(); tower.update(0, rock: 0, calm: calm); late = tower.floors.last.map { ($0.sprite, $0.sprite.position.y) } }
        old = (tower, size.value, late, mess); toss = nil; pride = 0; hop.height = 0; hop.speed = 0; for n in [lid, falling, line] { n.isHidden = true }; grip = nil
        tower = Tower(); listen(); tower.node.zPosition = 1; tower.node.isHidden = true; stand.addChild(tower.node); phase = .goes(0)
    }
    /// The first board of a match.
    func begin() { if case .away = phase { phase = .comes(0) } }

    // MARK: Every frame

    func update(_ dt: Double, _ k: Kitchen, grip g: Grip, calm: Bool, rock: Double) {
        self.calm = calm; sync(k, flying: false)
        fall(k.load, g); squeeze(dt, k.load, g)
        shut(dt, k); change(dt); glow(dt); dance(dt, calm)
        let high = tower.height + (isClosed ? 0 : 92)
        size.goal = min(1, box / max(1, high), isClosed ? 1 : room / max(1, tower.height)); size.step(dt)
        tower.node.setScale(size.value); tower.update(dt, rock: rock, calm: calm)
        dip.step(dt); kick.step(dt); board.zRotation = calm ? 0 : rock * 0.6 + kick.value * 0.1; tower.node.zRotation = calm ? 0 : rock * 0.4; tower.node.position.y = calm ? 0 : hop.height
        if let f = flyer {
            let t = (f.age + dt) / 0.34; f.tower.scatter(sin(.pi * min(1, t)) * (0.12 + f.mess) * (calm ? 0 : 1)); flyer = t < 1 ? (f.tower, f.age + dt, f.mess) : nil
        }
    }
    /// The burger is finished and proud of it: it hops twice, then the bell nods twice, until somebody rings.
    private func dance(_ dt: Double, _ calm: Bool) {
        guard isClosed, case .here = phase else { pride = 0; return }
        let beat = 1.15, old = pride.truncatingRemainder(dividingBy: beat), now = old + dt; pride += dt
        func at(_ t: Double) -> Bool { old < t && now >= t }
        if at(0.58) { tower.hit(0.45) }; if at(0.66) { hop.speed = 250 }; if at(0.87) { hop.speed = 190 }
        if hop.step(dt) { tower.hit(0.5) }
    }
    private func floor(_ l: Kitchen.Layer) -> Tower.Floor {
        let f = Tower.Floor(l.food.isSauce ? l.food.line(max(0.1, l.amount)) ?? l.food.layer() : l.food.layer(l.beef?.look), l.food, height: l.food.height(l.beef?.look), offset: l.offset, side: l.food.isSauce ? side : 1)
        f.isWrong = !l.isRight; return f
    }
    /// Brings the tower to what the kitchen says. Whoever takes something away has said so before; what is still missing here simply goes.
    private func sync(_ k: Kitchen, flying: Bool) {
        while count > k.layers.count { _ = tower.pop()?.sprite.removeFromParent() }
        while count < k.layers.count {
            let l = k.layers[count], f = floor(l)
            if flying, l.food == .patty { tower.expect(f) } else if l.food.isSauce { tower.put(f, power: 0.12, x: tower.bend) } else { tower.put(f, power: 0.55 + l.food.height() / 40, push: l.offset * 3); dip.velocity -= 60 }
            falling.isHidden = true; line.isHidden = true
        }
    }
    /// From the hook down onto the stack: the same thing that will lie there, so nothing is exchanged at the moment of contact.
    private func fall(_ load: Kitchen.Load?, _ g: Grip) {
        guard let l = load, l.stage == .falling else { grip = nil; falling.isHidden = true; return }
        let start = grip ?? g; if grip == nil { grip = g }
        let t = l.fall, d = t * t, x0 = Double(start.at.x - home.x) / Double(unit), y0 = Double(start.at.y - home.y) / Double(unit)
        let x1 = l.offset / 100 * Tower.width * size.value, y1 = Double(stand.position.y) + tower.top * size.value, s0 = Double(start.scale / unit) * 0.84
        let list = l.food.falls; falling.show(calm ? list[5] : list[min(5, Int(t * 6))]); falling.isHidden = false
        falling.position = CGPoint(x: Ease.mix(x0, x1, Ease.out(min(1, t * 1.6))), y: Ease.mix(y0, y1, d)); falling.zRotation = start.angle * (1 - t)
        let s = Ease.mix(s0, Double(size.value), t), long = calm ? 0 : 0.14 * t; falling.xScale = s * (1 - long * 0.5); falling.yScale = s * (1 + long)
    }
    /// The line of sauce grows under the nozzle. The stream shoots down, writhes, hides the end of the line, and drops onto it at last.
    private func squeeze(_ dt: Double, _ load: Kitchen.Load?, _ g: Grip) {
        line.isHidden = true; jet.age += dt
        if let l = load, l.stage == .squeezing {
            let x = tower.bend * size.value, y = tower.top * size.value, s = Double(g.scale / unit) * 47, a = Double(g.angle)
            if let p = l.food.line(l.amount) { line.isHidden = false; line.show(p); line.position = CGPoint(x: x, y: y); line.xScale = size.value * side; line.yScale = size.value }
            jet.food = l.food; jet.foot = CGPoint(x: x + SauceLine.x(l.amount, side: side) * Tower.width * size.value, y: Double(stand.position.y) + y)
            jet.nozzle = CGPoint(x: Double((g.at.x - home.x) / unit) + s * sin(a), y: Double((g.at.y - home.y) / unit) - s * cos(a)); jet.flow = min(1, jet.flow + dt / 0.05)
            pour(from: jet.nozzle, to: between(jet.nozzle, jet.foot, jet.flow))
        } else { jet.flow = max(0, jet.flow - dt / 0.08); pour(from: between(jet.foot, jet.nozzle, jet.flow), to: jet.foot) }
    }
    private func between(_ a: CGPoint, _ b: CGPoint, _ k: Double) -> CGPoint { CGPoint(x: Ease.mix(a.x, b.x, k), y: Ease.mix(a.y, b.y, k)) }
    private func pour(from a: CGPoint, to b: CGPoint) {
        stream.isHidden = jet.flow <= 0; guard jet.flow > 0 else { return }
        stream.show(jet.food.stream[calm ? 0 : Int(jet.age * 14) % 2]); stream.position = b; stream.zRotation = -atan2(a.x - b.x, a.y - b.y)
        stream.xScale = size.value * (calm ? 1 : 1 + 0.12 * sin(jet.age * 40)); stream.yScale = max(0.1, hypot(a.x - b.x, a.y - b.y) / 62)
    }
    private func glow(_ dt: Double) {
        shine.age += dt; let t = shine.age / 0.34; gleam.isHidden = t >= 1; guard t < 1 else { return }
        gleam.show(Sprite.spark[min(3, Int(t * 4))]); gleam.position = CGPoint(x: 0, y: tower.top * size.value); gleam.setScale(size.value * shine.power * (calm ? 1.2 : 1 + 0.3 * Ease.out(t))); gleam.alpha = 1 - Ease.ramp(t, 0.75, 1)
    }
    /// The upper half of the bun is tossed up from the cook's side, turns over and drops on top.
    private func shut(_ dt: Double, _ k: Kitchen) {
        guard case .here = phase, k.isComplete, !isClosed, !tower.floors.contains(where: \.isComing) else { return }
        let t = (toss ?? -0.06) + dt, long = 0.4; toss = t
        guard t < long else { lid.isHidden = true; toss = nil; close(); tower.hit(1.3); dip.velocity -= 130; cue(.lid); return }
        lid.isHidden = t < 0; guard t >= 0 else { return }
        let p = t / long, deep = Double(home.y / unit) + 170, goal = Double(stand.position.y) + tower.top * size.value + 40, d = goal + deep
        lid.show(Sprite.bunTurn[calm ? 0 : Int(p * 12) % 12]); lid.setScale(calm ? size.value : Ease.mix(1.35, size.value, p)); lid.alpha = calm ? p : 1
        lid.position = calm ? CGPoint(x: 0, y: goal + 20 * (1 - p)) : CGPoint(x: -120 * Double(side) * (1 - p), y: -deep + d * p + 3 * d * p * (1 - p))
    }
    private func close() {
        let last = tower.floors.last { !$0.isComing }
        tower.put(Tower.Floor(.layerBunTop, nil, height: 92, offset: (last?.offset ?? 0) * 0.35))
    }
    /// One board leaves, the next one comes.
    private func change(_ dt: Double) {
        let deep = Double(home.y / unit) + 130; var y = 0.0
        switch phase {
        case .away: y = -deep
        case .here: break
        case .goes(let t):
            y = t < Self.duck ? -6 * t / Self.duck : calm ? 0 : -deep * Ease.into(Ease.ramp(t, 0.12, Self.gone)); duck(t)
            phase = t + dt < Self.gone ? .goes(t + dt) : .comes(0)
        case .comes(let t):
            let k = Ease.clamp(t / Self.comes); tower.node.isHidden = false
            y = calm ? 0 : -deep * (1 - Ease.back(k, 1.1)); stand.alpha = calm ? k : 1; phase = .comes(t + dt)
            if k >= 1 { phase = .here; tower.shove(y: -260); cue(.board) }
        }
        stand.position.y = y + (calm ? 0 : dip.value)
    }
    /// The served burger ducks under the bell, then it is handed over for its flight.
    private func duck(_ t: Double) {
        guard let o = old else { return }
        let k = Ease.out(min(1, t / Self.duck)); if let l = o.late { l.lid.position.y = l.y + (calm ? 0 : 150 * pow(1 - min(1, t / Self.duck), 2)) }
        if !calm { o.tower.node.xScale = o.size * (1 + 0.16 * k); o.tower.node.yScale = o.size * (1 - 0.3 * k) }
        guard t >= Self.duck else { return }
        old = nil; let s = unit * o.size, half = 0.5 * o.tower.height * s, carrier = SKNode()
        o.tower.loosen(); flyer = (o.tower, 0, o.mess); kick.velocity += side * 30
        o.tower.node.removeFromParent(); o.tower.node.setScale(s); o.tower.node.position = CGPoint(x: 0, y: -half); carrier.addChild(o.tower.node)
        dip.velocity += 420; cue(.fliesOff(carrier, CGPoint(x: home.x, y: home.y + half)))
    }
}

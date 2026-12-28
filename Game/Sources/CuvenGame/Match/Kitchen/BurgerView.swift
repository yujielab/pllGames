import CuvenCore
import SpriteKit

/// The board with the burger that grows on it: what falls from the crane, the line of sauce, the lid, and the change to a new board.
final class BurgerView {
    let node = SKNode()
    var cue: (Cue) -> Void = { _ in }
    enum Cue { case lid, fliesOff(SKNode, CGPoint), board }
    /// How something is seen on the hook in the moment it is let go: window points, points per art unit.
    struct Grip { var at = CGPoint.zero, scale: CGFloat = 1, angle: CGFloat = 0 }

    private let stand = SKNode(), board = Sprite.board.node(), line = Sprite.layerKetchup.node(z: 3), falling = Sprite.layerLettuce.node(z: 3), lid = Sprite.bunTurn[0].node(z: 4)
    private var tower = Tower(), old: (tower: Tower, size: Double)?
    private var side: CGFloat = 1, unit: CGFloat = 1, home = CGPoint.zero, box = 240.0, room = 300.0
    private var size = Spring(1, frequency: 2.2, damping: 0.9), dip = Spring(0, frequency: 5, damping: 0.3), phase = Phase.away, toss: Double?, grip: Grip?, calm = false

    /// Where the board is: not there yet, on its place, leaving after the bell, coming. Seconds.
    private enum Phase { case away, here, goes(Double), comes(Double) }
    /// Seconds after the bell in which the burger ducks and in which the empty board has gone; seconds a new board needs.
    static let duck = 0.08
    private static let gone = 0.22, comes = 0.22

    init() {
        node.addChild(stand); stand.addChild(board); stand.addChild(tower.node); tower.node.zPosition = 1; line.isHidden = true; stand.addChild(line)
        for n in [falling, lid] { n.isHidden = true; node.addChild(n) }
    }
    func layout(_ p: KitchenPlan) { home = p.board.at; unit = p.board.unit; side = p.side; box = p.burgerRoom; room = p.hookRoom; node.position = home; node.setScale(unit) }

    // MARK: What others need to know

    /// Upper side of the stack and its drawn width, in window points.
    var top: CGPoint { CGPoint(x: home.x, y: home.y + (stand.position.y + tower.top * size.value) * unit) }
    /// Where things come to lie, when everything is still.
    var goal: CGPoint { CGPoint(x: home.x, y: home.y + tower.height * size.value * unit) }
    var width: CGFloat { Tower.width * size.value * unit }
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
    /// A crooked or wobbly landing throws the tower to that side.
    func stagger(_ offset: Double, _ how: Kitchen.Landing) { tower.hit(0, push: offset * (how == .crooked ? 16 : how == .wobbly ? 13 : 5)) }
    func mark(wrong i: Int) { if tower.floors.indices.contains(i + 1) { tower.floors[i + 1].isWrong = true } }

    /// The top layer leaves (and the lid before it). Its picture and place are handed over.
    func pop() -> (node: SKSpriteNode, at: CGPoint, food: Food)? {
        guard let f = tower.pop(), let food = f.food else { return nil }
        let at = stand.convert(f.sprite.position, from: tower.node)
        f.sprite.removeFromParent(); f.sprite.isHidden = false
        return (f.sprite, CGPoint(x: home.x + at.x * unit, y: home.y + at.y * unit), food)
    }
    /// Nothing is complete any more: the lid jumps off.
    func open() -> (node: SKSpriteNode, at: CGPoint)? {
        toss = nil; lid.isHidden = true
        guard isClosed, let f = tower.pop() else { return nil }
        let at = stand.convert(f.sprite.position, from: tower.node); f.sprite.removeFromParent()
        return (f.sprite, CGPoint(x: home.x + at.x * unit, y: home.y + at.y * unit))
    }
    /// The bell has rung: the burger ducks, then it leaves; a new board comes up.
    func serve(_ layers: [Kitchen.Layer]) {
        for l in layers.dropFirst(count) { tower.put(floor(l)) }
        if let f = tower.floors.last, f.isComing { tower.land(f, power: 1) }
        if !isClosed { close() }
        old = (tower, size.value); toss = nil; for n in [lid, falling, line] { n.isHidden = true }; grip = nil
        tower = Tower(); tower.node.zPosition = 1; tower.node.isHidden = true; stand.addChild(tower.node); phase = .goes(0)
    }
    /// The first board of a match.
    func begin() { if case .away = phase { phase = .comes(0) } }

    // MARK: Every frame

    func update(_ dt: Double, _ k: Kitchen, grip g: Grip, calm: Bool, rock: Double) {
        self.calm = calm; sync(k, flying: false)
        fall(k.load, g); squeeze(k.load)
        shut(dt, k); change(dt)
        let high = tower.height + (isClosed ? 0 : 92)
        size.goal = min(1, box / max(1, high), isClosed ? 1 : room / max(1, tower.height)); size.step(dt)
        tower.node.setScale(size.value); tower.update(dt, rock: rock, calm: calm)
        dip.step(dt); board.zRotation = calm ? 0 : rock * 0.6; tower.node.zRotation = calm ? 0 : rock * 0.4
    }
    private func floor(_ l: Kitchen.Layer) -> Tower.Floor {
        let f = Tower.Floor(l.food.layer(l.beef?.look), l.food, height: l.food.height(l.beef?.look), offset: l.offset, amount: l.amount, fromRight: side > 0)
        f.isWrong = !l.isRight; return f
    }
    /// Brings the tower to what the kitchen says. Whoever takes something away has said so before; what is still missing here simply goes.
    private func sync(_ k: Kitchen, flying: Bool) {
        while count > k.layers.count { _ = tower.pop()?.sprite.removeFromParent() }
        while count < k.layers.count {
            let l = k.layers[count], f = floor(l)
            if flying, l.food == .patty { tower.expect(f) } else { tower.put(f, power: l.food.isSauce ? 0.12 : 0.55 + l.food.height() / 40, push: l.offset * 3); dip.velocity -= 60 }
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
    /// The line of sauce grows under the nozzle.
    private func squeeze(_ load: Kitchen.Load?) {
        guard let l = load, l.stage == .squeezing else { line.isHidden = true; return }
        line.isHidden = false; line.show(l.food.layer(), part: (l.amount * 32).rounded(.up) / 32, fromRight: side > 0)
        line.position = CGPoint(x: 0, y: tower.top * size.value); line.setScale(size.value)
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
        let k = Ease.out(min(1, t / Self.duck)); o.tower.node.xScale = o.size * (1 + 0.16 * k); o.tower.node.yScale = o.size * (1 - 0.3 * k)
        guard t >= Self.duck else { return }
        old = nil; let s = unit * o.size, half = 0.5 * o.tower.height * s, carrier = SKNode()
        o.tower.node.removeFromParent(); o.tower.node.setScale(s); o.tower.node.position = CGPoint(x: 0, y: -half); carrier.addChild(o.tower.node)
        dip.velocity += 420; cue(.fliesOff(carrier, CGPoint(x: home.x, y: home.y + half)))
    }
}

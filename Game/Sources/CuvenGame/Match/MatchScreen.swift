import CuvenCore
import SpriteKit

/// The match. (Sandbox version: my kitchen works, everything else is driven by debug commands. The interaction designer builds the real one.)
public final class MatchScreen: Screen {
    var table: Table!
    private var world: World!, kitchen: KitchenView!, hud: Hud!, pranks: PrankView!, director: Director!
    private let rig = CameraRig()
    private var orders: [Order] = [], held: [Int: Food] = [:], count = 4
    public override var music: String? { "music_match" }

    public override func build() {
        let me = flow.profile.chef, rival = Chef.allCases.first { $0 != me }!
        table = Table(services: services, window: window, layout: Self.measure(window, mirrored: flow.profile.isLeftHanded), me: me, rival: rival)
        world = World(table); kitchen = KitchenView(table); hud = Hud(table); pranks = PrankView(table); director = Director(table, rig: rig, counter: kitchen.node)
        table.parts = [world, kitchen, pranks, hud, director]
        rig.add(world.node, depth: 0.5)
        for (i, n) in [rig.node, kitchen.node, table.fx.back, pranks.node, hud.node, table.fx.front, director.node].enumerated() { n.zPosition = CGFloat(i) * 100; addChild(n) }
        var dice = Dice(seed: 7); orders = Referee.orders(&dice)
    }
    static func measure(_ w: Window, mirrored: Bool) -> MatchLayout { MatchLayout(width: w.width, height: w.height, top: w.safe.top, left: w.safe.left, bottom: w.safe.bottom, right: w.safe.right, mirrored: mirrored) }
    public override func layout() {
        table.window = window; table.layout = Self.measure(window, mirrored: flow.profile.isLeftHanded)
        table.fx.unit = CGFloat(table.layout.burger.w / 268); table.fx.layout(window); table.parts.forEach { $0.layout() }
    }
    public override func appeared() { say(.opening); begin() }
    private func begin() { table.kitchen.warmUp(); next() }
    private func next() { let o = orders[(table.number - 1) % orders.count]; table.next = orders[table.number % orders.count]; table.kitchen.begin(o); say(.order(o, golden: false)) }
    private func say(_ m: Moment) { table.parts.forEach { $0.moment(m) } }

    public override func update(_ dt: Double) {
        table.clock += dt; if table.clock > 0 { table.left = max(0, table.left - dt) }
        let c = Int((-table.clock).rounded(.up)); if c < count, c >= 0, c <= 3 { count = c; say(.count(c)) }
        table.kitchen.step(dt); for e in table.kitchen.events { say(.kitchen(e)) }; table.kitchen.events = []
        table.defence?.step(dt, fingersDown: held.count)
        table.parts.forEach { $0.update(dt) }; rig.update(dt); table.fx.update(dt)
    }
    public override func touch(_ f: Finger) {
        let l = table.layout, x = Double(f.point.x), y = Double(window.height - f.point.y)
        if f.phase == .down {
            if let i = l.spots.firstIndex(where: { $0.contains(x, y) }) { if let r = table.kitchen.tap(spot: i) { say(.refused(r, .spot(i))) } }
            else if let i = l.crates.firstIndex(where: { $0.contains(x, y) }) { let c = Food.crates[i]; if let r = table.kitchen.hold(c) { say(.refused(r, .crate(c))) } else { held[f.id] = c; kitchen.press(c, true) } }
            else if l.bell.contains(x, y) {
                switch table.kitchen.ring() {
                case .served(let s): table.serves.me += 1; table.tide = min(1, table.tide + 0.08); say(.served(s)); say(.pushed(by: .me, quality: s.quality, amount: 0.08, golden: false)); table.number += 1; next()
                case .missing(let r): say(.missing(row: r))
                case .refused(let r): say(.refused(r, .bell))
                case .empty: break
                }
            } else if l.burger.contains(x, y) { table.kitchen.undo() }
        } else if f.isOver, let c = held.removeValue(forKey: f.id) { table.kitchen.release(c); kitchen.press(c, false) }
    }
    private func arrive(_ k: Prank, in seconds: Double) {
        table.defence = Defence(Wire.Flight(p: 1, k: k.rawValue + 1, from: 1, hit: Int((table.clock + seconds) * 1000), leg: 0), matchTime: table.clock)
    }
    /// What a prank does to my kitchen when I have not stopped it.
    private func harm(_ k: Prank) {
        let r = table.kitchen.rules.pranks
        switch k {
        case .gull: table.loot = table.kitchen.loot(); if let l = table.loot { table.kitchen.steal(l) }
        case .ink: break
        case .wave: table.kitchen.rock(for: Double(r.wave.rocks) / 1000)
        case .fish: table.kitchen.stun(for: Double(r.fish.stun) / 1000)
        }
    }
    /// tide 0.5 · left 25 · chefs 1 2 · moment <name> [values], for pictures and tests.
    func debug(_ w: [String]) {
        func number(_ i: Int) -> Double { w.count > i ? Double(w[i]) ?? 0 : 0 }
        func side(_ i: Int) -> Side { w.count > i && w[i] == "rival" ? .rival : .me }
        switch w.first {
        case "tide": table.tide = number(1)
        case "left": table.left = number(1); table.clock = 180 - number(1)
        case "chefs": table.me = Chef(wire: Int(number(1))); table.rival = Chef(wire: Int(number(2)))
        case "floats": table.floats = [Float2(Prank(rawValue: Int(number(1))) ?? .gull, fill: number(2), isFull: number(2) >= 1), Float2(Prank(rawValue: Int(number(3))) ?? .ink, fill: number(4), isFull: number(4) >= 1)]
        case "parcels": table.parcels = Int(number(1))
        case "moment":
            let kind = w.count > 2 ? Prank.allCases.first { "\($0)" == w[2] } ?? .gull : .gull
            switch w.count > 1 ? w[1] : "" {
            case "opening": say(.opening)
            case "count": say(.count(Int(number(2))))
            case "push": table.tide = max(-1, min(1, table.tide + (side(2) == .me ? 0.12 : -0.12))); say(.pushed(by: side(2), quality: 92, amount: 0.12, golden: false))
            case "lead": say(.lead(side(2)))
            case "golden": let o = Order("BCLTh")!; table.golden = (o, true); say(.goldenCalls(o))
            case "goldenwon": table.golden = nil; say(.goldenWon(side(2)))
            case "hightide": table.left = 30; say(.highTide)
            case "seconds": say(.seconds(Int(number(2))))
            case "full": say(.floatFull(slot: 0, kind))
            case "send": say(.thrown(kind, by: .me, slot: 0, leg: 0))
            case "incoming": arrive(kind, in: 1.8); say(.thrown(kind, by: .rival, slot: nil, leg: Int(number(3))))
            case "strikes": arrive(kind, in: 0); say(.strikes(kind))
            case "countered": table.defence = nil; say(.countered(kind, by: side(3)))
            case "suffered": table.defence = nil; if side(3) == .me { harm(kind) }; say(.suffered(kind, by: side(3)))
            case "away": table.isRivalAway = true; say(.away(side(2), true))
            case "back": table.isRivalAway = false; say(.away(side(2), false))
            case "ko": table.tide = side(2) == .me ? 1 : -1; say(.knockOut(winner: side(2)))
            case "time": say(.timeUp(winner: w.count > 2 ? side(2) : nil))
            default: break
            }
        default: break
        }
    }
}

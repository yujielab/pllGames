import CuvenCore
import SpriteKit

/// Everything that stands on my counter: griddle with flags, warm tray, board with the burger, crane, crates, bottles, bell.
/// It shows the state of `table.kitchen` in every frame; the events only add what has no state: bounces, flights, sounds.
public final class KitchenView: MatchPart {
    public let node = SKNode()
    /// Seconds from the bell until my burger falls into the water behind the counter. The bay lets the swell begin at that moment.
    public static let toWater = 0.42
    /// The same at the end of the match, when the wave takes what lies on both boards.
    public static let toMouth = 0.45
    /// The crate, bottle, place on the griddle or bell that the lesson or the life ring wants the player to look at.
    public var hint: Place? {
        didSet {
            if case .crate(let f)? = hint { larder.hint = f } else { larder.hint = nil }
            for (i, s) in griddle.spots.enumerated() { s.isWanted = hint == .spot(i) }
            if hint == .bell { bell.call() }
        }
    }
    let table: Table, voice: KitchenVoice, griddle = GriddleView(), burger = BurgerView(), tray: WarmTray
    private let crane = CraneView(), larder = Larder(), bell = BellView(), parcels = ParcelPile(), shades = KitchenShades()
    private(set) var plan: KitchenPlan
    var chain = Chain(), surprises = Surprises()
    private var unrest = Unrest(), reminder = Reminder()
    /// How old the load was when it was let go: on its first pass over the burger, or later.
    private var isQuick = false
    /// Patties that are being thrown off the iron, by place.
    var tosses: [Int: (beef: Kitchen.Beef, toTray: Bool, hurry: Bool)] = [:]
    /// At the start the director lifts the whole counter into the picture: its height in the last frame, whether it was out of sight, and whether it has come to rest. The first board waits for that.
    private var lift = (y: CGFloat(-9999), wasLow: false, isUp: false), hasOrder = false
    /// The patty that flies to the burger right now, and how many burgers I have served: a late landing must not touch the next one.
    var flying: SKNode?, burgers = 0
    private var isParked = false, isDizzy = false
    /// Superb burgers in a row: the bell rings higher, the next melody begins higher, and from the third on the flames are blue.
    private var superbs = 0, grade = Grade.good
    /// The clock has run out: the fires are out, and nothing here asks for a finger any more.
    private var isOver = false { didSet { voice.set(isOver: isOver); griddle.isOut = isOver } }

    public init(_ t: Table) {
        table = t; voice = KitchenVoice(t); plan = KitchenPlan(t.layout, t.window); tray = WarmTray(room: t.kitchen.rules.griddle.tray)
        for (n, z) in [(shades.node, 1.0), (crane.rail as SKNode, 4), (griddle.node, 8), (tray.node, 30), (parcels.node, 32), (larder.node, 34), (bell.node, 48), (burger.aside.node, 50), (crane.node, 53), (burger.node, 60)] { n.zPosition = CGFloat(z); node.addChild(n) }
        griddle.cast(shades); tray.cast(shades); larder.cast(shades); bell.cast(shades); burger.cast(shades); parcels.cast(shades); crane.cast(shades)
        for (i, s) in griddle.spots.enumerated() { s.cue = { [unowned self] in cook(i, $0) } }
        crane.cue = { [unowned self] in hang($0) }
        burger.cue = { [unowned self] in finish($0) }
    }
    public func layout() {
        plan = KitchenPlan(table.layout, table.window)
        griddle.layout(plan); tray.layout(plan); larder.layout(plan); bell.layout(plan); parcels.layout(plan); burger.layout(plan); crane.layout(plan); shades.layout(plan, isBig: table.layout.isRegular); shades.show(plan.isShelfLow ? .shelfLow : .shelf, for: larder.shelf)
    }

    // MARK: Every frame

    public func update(_ dt: Double) {
        let k = table.kitchen, calm = table.isCalm
        arrive(); unrest.update(dt, isRocking: k.isRocking, isStunned: k.isStunned, depth: -table.tide, calm: calm); let u = unrest; if isDizzy != k.isStunned { isDizzy.toggle(); isDizzy ? voice.play("jelly", 0.8, at: .board) : wake() }
        griddle.update(dt, k, calm: calm, rock: u.rock(0)); tray.update(dt, k.tray, calm: calm, rock: u.loose(1.1))
        burger.update(dt, k, grip: crane.grip, isQuiet: griddle.isCalling, calm: calm, rock: u.rock(2.3)); crane.update(dt, k, top: burger.top, width: burger.width, calm: calm, rock: u.rock(3))
        crane.update(dt, ducks: lift.isUp ? table.ducks.me : 0, isAfraid: table.defence != nil, calm: calm, rock: u.rock(3.6))
        let isQuiet = hint == nil && table.help == nil && table.defence == nil && table.clock > 1 && !isOver && !k.isStunned && !griddle.isCalling
        chain.update(dt); surprises.update(dt); for i in reminder.places(dt, k, next: table.next, left: table.left, isFree: isQuiet) { griddle.spots[i].breathe() }
        if let l = k.load, l.stage == .falling { isQuick = l.age < 0.86 }
        larder.update(dt, calm: calm, in: u)
        bell.update(dt, isReady: k.isComplete && !isOver || hint == .bell, isQuiet: griddle.isCalling && hint != .bell, calm: calm, rock: u.loose(4.2))
        parcels.update(dt, table.parcels, calm: calm, rock: u.loose(5))
        u.stretch(griddle.node, plan.griddle, foot: 245, 0.3); u.stretch(tray.node, plan.tray, foot: 40, 1.4); u.stretch(bell.node, plan.bell, foot: 190, 2.2); u.stretch(parcels.node, plan.parcels, foot: 0, 3.1); u.stretch(burger.node, plan.board, foot: 40, 4)
        shades.update(dt, in: node, isGolden: table.golden != nil, isHighTide: table.isHighTide); voice.update(dt, k)
    }
    /// The stars are gone: the iron, which has held its breath, is heard again.
    private func wake() { if table.kitchen.spots.contains(where: { $0 != nil }) { voice.play("sizzle_start", 0.9, at: .spot(0)); griddle.jump(0.4) } }
    /// The counter has stopped: everything loose on it jumps, one thing after the other.
    private func arrive() {
        let y = node.position.y; defer { lift.y = y; if y < -100 { lift.wasLow = true } }
        if !lift.isUp, y > -30, y <= lift.y {
            lift.isUp = true
            if lift.wasLow { griddle.jump(); tray.jump(); larder.jump(); bell.jump(); crane.jump(); voice.play("pick_2", 0.8, rate: 0.55, at: .board); voice.play("bell_dull", 0.2, at: .bell); voice.feel(.soft) }
        }
        if lift.isUp, hasOrder { burger.begin() }
    }

    // MARK: Moments

    public func moment(_ m: Moment) {
        switch m {
        case .kitchen(let e): event(e)
        case .touch(let p, let on): touch(p, on)
        case .refused(let r, let p): refuse(r, p)
        case .missing: bell.refuse(); voice.play("bell_dull", at: .bell); voice.feel(.wrong); table.fx.note(table.say(Say.Match.again), at: over(plan.bell.at, 60, plan.bell.unit), hold: 2)
        case .served(let s): serve(s)
        case .parked: isParked = true; parcels.expect()
        case .posted: post()
        case .order(_, let isGolden): hasOrder = true; if isGolden, burger.isHere, !burger.isGold { park() } else if !isGolden, burger.aside.isWaiting { takeBack() } else { gild(isGolden) }
        case .goldenWon(.rival): gild(false)
        case .highTide: griddle.isHigh = true
        case .poked(.tray): tray.poke(); voice.play("plate", 0.35, rate: 1.5, at: .tray); voice.feel(.tap)
        case .opening: isOver = false; griddle.isHigh = false
        case .zero, .timeUp, .knockOut: isOver = true
        case .lastBite(.me, let layers): bite(layers)
        default: break
        }
    }
    private func event(_ e: Kitchen.Event) {
        switch e {
        case .star(let i, let side): call(i, side)
        case .smoking(let i): voice.flare(at: .spot(i))
        case .burnt(let i): voice.play("burn", at: .spot(i)); table.fx.burst(.smoke, at: table.point(.spot(i))); voice.feel(.flaw)
        case .lifted(let i, let b, let toTray): lift(i, b, toTray)
        case .hopped(let b): hop(b)
        case .picked(let f): crane.isTwin = f == .egg && surprises.roll(20, table); crane.pick(f, from: larder.mouth(f)); larder.take(f); voice.play(oneOf: 3, "pick", at: .crate(f)); voice.feel(.tap)
        case .landed(let i, let f, let how, let offset):
            if f == .egg, crane.isTwin { burger.guest = .twins } else if f == .lettuce, surprises.roll(100, table) { burger.guest = .caterpillar }
            if f != .patty { landed(i, f, how, offset) }
        case .sauced(let i, let f, let amount): sauced(i, f, isFull: amount >= 1)
        case .wrong(let i, _): burger.mark(wrong: i); voice.climb(.wrong, at: .board); chain.stop(); voice.play("ui_error", 0.9, rate: 0.75, at: .board); voice.feel(.wrong)
        case .waitsForBeef: waits()
        case .undone(let f): undone(f)
        case .binned(let b): bin(b)
        case .stolen(let l): robbed(l)
        case .slipped(let f): slipped(f)
        default: break
        }
    }
    /// The patty is ready. On the patient griddle of a beginner it says so again and again: from the second time on more and more softly, so that it invites and does not nag.
    /// Two phones on one table ring at different pitches: nobody turns his meat because of the other's ting.
    private func call(_ i: Int, _ side: Int) {
        let n = griddle.spots[i].call(), isSpoiled = griddle.spots[i].isSpoiled
        voice.play(side == 1 ? "cue_flip" : "cue_done", max(0.25, pow(0.7, Double(n))) * (isSpoiled ? 0.45 : 1), rate: table.pitch, vary: 0.01, at: .spot(i)); if n == 0 { voice.feel(isSpoiled ? .soft : .star) }
    }
    private func touch(_ p: Place, _ on: Bool) {
        switch p {
        case .crate(let f):
            larder.press(f, on)
            // the crane is still busy: this one is next
            if on, table.kitchen.waiting?.food == f { voice.play("hold", 0.6, at: p) }
        case .spot(let i): reminder.touch(); if on, table.kitchen.spots[i] == nil { voice.play("pick_2", 0.3, rate: 1.35, at: p) }
        case .bell: bell.press(on)
        case .burgerTop: if on { burger.poke(); voice.play("drop_soft", 0.25, rate: 1.6, at: p) }
        default: break
        }
    }

    // MARK: Crane and burger

    /// What the crane says in the frame in which it happens. Letting go is answered at once and always in the same way.
    private func hang(_ c: CraneView.Cue) {
        switch c {
        case .caught: voice.play("pick_1", 0.35, rate: 0.7, at: .hook)
        case .opens: voice.play("pick_0", 0.22, rate: 1.9, vary: 0, at: .hook); voice.feel(.release)
        case .beat(let n, let isRight): voice.tick(n, isRight: isRight)
        }
    }
    /// How good the layer at this height is.
    private func mark(_ i: Int) -> Kitchen.Mark { let k = table.kitchen; return k.layers.count > i ? k.mark(k.layers[i]) : .wrong }
    private func landed(_ i: Int, _ f: Food, _ how: Kitchen.Landing, _ offset: Double) {
        let m = mark(i); burger.stagger(offset, how); if m == .wrong { return voice.play(f.thud, at: .board) }
        voice.landing(f, how, m); drum()
        // on the first pass over the burger it is a feat
        if m == .gold { burger.gleam(1 + 0.03 * Double(max(0, voice.rung))); if isQuick { table.fx.burst(.stars, at: burger.goal, power: 0.6) } } else if how == .crooked { table.fx.burst(.crumbs(f), at: burger.goal) }
    }
    /// The layers that have waited for the beef come down one after the other.
    private func drum() {
        guard let d = chain.land() else { return }
        voice.play("fill_\(d)", 0.75, vary: 0, at: .board); burger.bounce(0.7 + 0.4 * Double(d))
    }
    /// The layer that lies on the beef hangs ready before the beef comes: clever. The hook wags its tail, and the note says what is missing.
    private func waits() {
        crane.wag(); voice.play("pick_2", 0.4, rate: 1.4, at: .hook); table.fx.note(table.say(Say.Match.beef), at: over(crane.point, 118, plan.crane.unit))
    }
    /// The bottle has done its work and goes back to the shelf.
    private func sauced(_ i: Int, _ f: Food, isFull: Bool) {
        let m = mark(i); voice.play("drop_soft", 0.6, rate: 1.3, at: .board); if m != .wrong { voice.climb(m, at: .board); isFull ? voice.feel(.sauceFull) : voice.feel(mark: m); drum() }; if m == .gold { burger.gleam(1) }
        guard let (n, at) = crane.drop() else { return larder.putBack(f) }
        table.fx.burst(.drops(f), at: burger.tip, power: 0.5); back(f, n, from: at); guard m == .gold, !table.isCalm, surprises.roll(20, table) else { return }
        // the bottle stands on its shelf again, and burps
        node.run(.sequence([.wait(forDuration: 0.62), .call { [weak self] in
            guard let self, !larder.isAway(f) else { return }
            larder.burp(f); voice.play("burp_0", 0.35, rate: 1.9, at: .crate(f)); table.fx.burst(.drops(f), at: over(larder.mouth(f), 30, plan.crates[0].unit), power: 0.25)
        }]))
    }
    /// Something goes back to where it came from.
    private func back(_ f: Food, _ n: SKSpriteNode, from: CGPoint) {
        let to = larder.mouth(f), goal = f.isSauce ? plan.crates[0].unit * 0.93 / max(0.01, abs(n.yScale)) : 0.5
        table.fx.fly(n, from: from, to: to, height: 130 * plan.board.unit, duration: 0.32, turns: (to.x > from.x ? -1 : 1) * (f.isSauce ? 0.5 : 1), shrink: goal) { [weak self] in
            guard let self else { return }
            if f.isSauce { larder.putBack(f); voice.play("pick_0", 0.5, rate: 0.8, at: .crate(f)) } else { larder.press(f, true); larder.press(f, false); voice.play(f.thud, 0.5, rate: 1.2, at: .crate(f)) }
        }
    }
    /// The player has taken something off again: from the hook, or the top layer.
    private func undone(_ f: Food) {
        voice.play("undo", at: .board); chain.stop()
        if table.kitchen.load == nil, crane.food == f, let (n, at) = crane.drop() { return back(f, n, from: at) }
        guard burger.count > table.kitchen.layers.count else { return }
        lidOff(); guard let top = burger.pop() else { return }
        if f == .patty { putAside(top.node, top.at) } else { back(f, top.node, from: top.at) }
    }
    /// A patty goes back to the tray; when that is full it is lost.
    private func putAside(_ n: SKSpriteNode, _ at: CGPoint) {
        guard table.kitchen.tray.count > tray.count else { return away(n, at) }
        tray.expect()
        table.fx.fly(n, from: at, to: CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + (tray.top + 10) * plan.tray.unit), height: 120 * plan.board.unit, duration: 0.3, turns: plan.side, shrink: plan.tray.unit * tray.size / burger.scale) { [weak self] in self?.tray.land(); self?.voice.play("drop_meat", 0.7, at: .tray) }
    }
    /// Over the edge of the counter and out of the picture.
    private func away(_ n: SKNode, _ at: CGPoint) {
        table.fx.fly(n, from: at, to: CGPoint(x: at.x - 170 * plan.side * plan.board.unit, y: -90 * plan.board.unit), height: 260 * plan.board.unit, duration: 0.5, turns: plan.side, shrink: 1.2)
    }
    /// A ruined patty leaves the tray the same way.
    private func bin(_ b: Kitchen.Beef) {
        tray.pull(); voice.play("undo", at: .tray); voice.feel(.tap); away(Food.patty.loose(b.look, scale: plan.tray.unit * tray.size), CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + 14 * plan.tray.unit))
    }
    private func lidOff() { if let (n, at) = burger.open() { away(n, at) } }
    /// The gull has it in his claws in this very picture.
    private func robbed(_ l: Kitchen.Loot) {
        switch l {
        case .spot(let i): griddle.spots[i].rob()
        case .tray: tray.rob()
        case .layer: lidOff(); _ = burger.pop()
        }
    }
    /// The big wave tears this off the hook or off the burger.
    private func slipped(_ f: Food) {
        voice.play("slip", at: .board); voice.climb(.wrong, at: .board); chain.stop()
        if burger.count > table.kitchen.layers.count { lidOff(); if let top = burger.pop() { away(top.node, top.at) } }
        else if let (n, at) = crane.drop() { if f.isSauce { back(f, n, from: at) } else { away(n, at) } }
    }
    private func serve(_ s: Kitchen.Served) {
        table.fx.hushNotes(); burgers += 1; flying?.isHidden = true; flying = nil; tosses = [:]; chain.stop()
        grade = s.grade; superbs = s.grade == .superb ? superbs + 1 : 0; voice.begin(streak: superbs); if s.grade != .oops, table.ducks.me > 0 { crane.cheer(); voice.play(oneOf: 2, "duck", 0.35, at: .hook) }
        if superbs > 1 { voice.play("streak_\(min(3, superbs - 2))", 0.8, vary: 0, at: .bell) }
        if superbs == 3 { voice.play("flame", at: .spot(0)) }; griddle.isBlue = superbs > 2
        bell.ring(); voice.play("bell", rate: pow(2, [0, 0, 3, 5, 7, 10][min(5, superbs)] / 12), vary: 0.004, at: .bell); voice.feel(.bell)
        burger.serve(s.layers, mess: min(1, Double(s.neatness + s.mistakes) / 40)); burger.isGold = false        // the board that comes next is of wood, even while a finger still lies on the bell
    }
    /// The clock has run out: my burger jumps into the mouth of the wave as it is, by itself. What hung on the hook falls beside the board, the patties stay on the cold iron. No word, no mark: nobody knows yet what it was good for.
    private func bite(_ layers: [Kitchen.Layer]) {
        isOver = true; burgers += 1; flying?.isHidden = true; flying = nil; tosses = tosses.filter(\.value.toTray); chain.stop(); crane.isShut = true
        if let (n, at) = crane.drop() {
            table.fx.fly(n, from: at, to: CGPoint(x: at.x - 110 * plan.side * plan.board.unit, y: -90 * plan.board.unit), height: 60 * plan.board.unit, duration: 0.5, turns: 0.3 * plan.side, shrink: 1.1)
        }
        burger.serve(layers, mess: 0.15, isLast: true)
    }
    /// The golden order is here, for both of us at the same moment: what I had begun slides aside, waits in sight and comes back afterwards. What hung on the hook goes home.
    private func park() {
        burgers += 1; flying?.isHidden = true; flying = nil; tosses = tosses.filter(\.value.toTray); chain.stop()
        if table.kitchen.load == nil, let f = crane.food, let (n, at) = crane.drop() { back(f, n, from: at) }
        burger.stepAside(table.kitchen.parked?.layers ?? []); burger.isGold = true; voice.play("plate", 0.6, rate: 0.7, at: .board); if burger.aside.isWaiting { slide() }
    }
    private func takeBack() { burger.takeBack(); slide() }
    /// Paper on wood.
    private func slide() { voice.play("ui_whoosh", 0.3, rate: 1.15, at: .board) }
    /// The next board is a golden one, or the other one was faster and mine turns into wood again.
    private func gild(_ on: Bool) {
        guard burger.isGold != on else { return }
        burger.isGold = on; if burger.isHere { voice.play("bell_dull", 0.6, rate: 1.4, at: .board) }
    }
    private func shimmer() { voice.play("rung_8", 0.5, vary: 0, at: .board); voice.feel(.gold); table.fx.burst(.gleam, at: over(plan.board.at, 20, plan.board.unit)) }
    /// The line is back: the last parcel flies to the guests.
    private func post() {
        let n = Sprite.parcel.node(scale: plan.parcels.unit); voice.play("throw", 0.6, at: .bell); parcels.nudge()
        table.fx.fly(n, from: parcels.last, to: table.point(.bigWave), height: 160 * plan.board.unit, duration: Self.toWater, turns: 1, shrink: 0.6)
    }
    func over(_ p: CGPoint, _ high: CGFloat, _ unit: CGFloat) -> CGPoint { CGPoint(x: p.x, y: p.y + high * unit) }
    private func finish(_ c: BurgerView.Cue) {
        switch c {
        case .lid: burger.hasParasol = surprises.roll(20, table); voice.chord(); voice.play("drop_soft", at: .board); voice.feel(.lid); burger.gleam(1.3); bell.call(); table.fx.burst(.bun, at: burger.top, power: 0.7); table.fx.burst(.gleam, at: over(point(.board) ?? .zero, 80, burger.scale))
        case .pin: voice.play("pick_1", 0.55, rate: 1.7, at: .board); voice.feel(.tick)
        case .fliesOff(let n, let from):
            let isParcel = isParked, to = isParcel ? parcels.next : table.point(.bigWave); isParked = false
            let s = isOver ? (turns: 1, high: 300, rate: 1.05) : Self.style(isParcel ? .good : grade); voice.play("throw", 0.6, rate: s.rate, at: .board); table.fx.burst(s.turns == 0 ? .puff : .dust, at: point(.board) ?? .zero, power: 0.8)
            table.fx.fly(n, from: from, to: to, height: s.high * plan.board.unit, duration: (isOver ? Self.toMouth : Self.toWater) - BurgerView.duck, turns: s.turns, shrink: isParcel ? 0.35 : 0.45) { [weak self] in
                guard let self, isParcel else { return }
                parcels.land(); voice.play("plate", 0.6, rate: 0.85, at: .bell); voice.feel(.soft)
            }
        case .board: voice.play("plate", 0.7, at: .board); if burger.isGold { shimmer() }
        case .aside: voice.play("drop_soft", 0.45, rate: 1.3, at: .board)
        case .home: voice.play("drop_soft", 0.7, at: .board); voice.feel(.soft)
        case .yolk(let p): voice.play("drop_wet", 0.6, rate: 1.25, at: .board); table.fx.burst(.drops(.egg), at: p, power: 0.7, inFront: true)
        }
    }

    /// How a burger flies tells how good it was, before anybody says it: two turns, one, a tired half, or like a stone.
    private static func style(_ g: Grade) -> (turns: CGFloat, high: CGFloat, rate: Double) {
        switch g { case .superb: (2, 225, 1.15); case .good: (1, 210, 1); case .fair: (0.5, 168, 0.92); case .oops: (0, 150, 0.8) }
    }

    // MARK: What does not work

    private func refuse(_ r: Kitchen.Refusal, _ p: Place) {
        switch p {
        case .spot(let i): griddle.spots[i].refuse()
        case .crate(let f): larder.shake(f)
        case .bell: bell.refuse()
        case .board, .burgerTop: burger.shudder()
        default: break
        }
        switch r {
        case .notYet: table.fx.note(table.say(Say.Match.notyet), at: over(table.point(p), 58, plan.griddle.unit)); knock(p)
        case .noRoom: tray.shake(); table.fx.note(table.say(Say.Match.noroom), at: over(plan.tray.at, 90, plan.tray.unit)); knock(p)
        case .tooHigh: bell.call(); bell.refuse(); voice.play("bell_dull", 0.5, rate: 1.2, at: .bell); voice.feel(.wrong)
        case .stunned: table.fx.burst(.stars, at: table.point(p), power: 0.5); voice.play("ui_error", 0.4, rate: 0.8, at: p)
        case .busy, .nothing: voice.play("pick_2", 0.3, rate: 0.75, at: p)
        }
    }
    private func knock(_ p: Place) { voice.play("ui_error", at: p); voice.feel(.wrong) }

    // MARK: For the others

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .spot(let i): return node.convert(griddle.spots[i].node.position, from: griddle.node)
        case .tray: return plan.tray.at
        case .board: return plan.board.at
        case .burgerTop: return burger.goal
        case .hook: return crane.point
        case .crate(let f): return larder.mouth(f)
        case .bell: return CGPoint(x: plan.bell.at.x, y: plan.bell.at.y - 62 * plan.bell.unit)
        default: return nil
        }
    }
    /// A finger rests on a crate or a bottle: it stays pressed.
    public func press(_ f: Food?, _ on: Bool) { if let f { larder.press(f, on) } }
}

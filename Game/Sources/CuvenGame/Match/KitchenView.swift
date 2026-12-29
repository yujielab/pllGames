import CuvenCore
import SpriteKit

/// Everything that stands on my counter: griddle with flags, warm tray, board with the burger, crane, crates, bottles, bell.
/// It shows the state of `table.kitchen` in every frame; the events only add what has no state: bounces, flights, sounds.
public final class KitchenView: MatchPart {
    public let node = SKNode()
    /// Seconds from the bell until my burger falls into the water behind the counter. The bay lets the swell begin at that moment.
    public static let toWater = 0.42
    /// The crate, bottle, place on the griddle or bell that the lesson or the life ring wants the player to look at.
    public var hint: Place? {
        didSet {
            if case .crate(let f)? = hint { larder.hint = f } else { larder.hint = nil }
            for (i, s) in griddle.spots.enumerated() { s.isWanted = hint == .spot(i) }
            if hint == .bell { bell.call() }
        }
    }
    private let table: Table, voice: KitchenVoice
    private let griddle = GriddleView(), burger = BurgerView(), crane = CraneView(), larder = Larder(), bell = BellView(), parcels = ParcelPile(), tray: WarmTray
    private var plan: KitchenPlan, time = 0.0, swell = Spring(0, frequency: 1.4, damping: 0.9), haze = Spring(0, frequency: 3, damping: 1)
    /// Patties that are being thrown off the iron, by place.
    private var tosses: [Int: (beef: Kitchen.Beef, toTray: Bool, hurry: Bool)] = [:]
    /// At the start the director lifts the whole counter into the picture: its height in the last frame, whether it was out of sight, and whether it has come to rest. The first board waits for that.
    private var lift = (y: CGFloat(-9999), wasLow: false, isUp: false), hasOrder = false
    /// The patty that flies to the burger right now, and how many burgers I have served: a late landing must not touch the next one.
    private var flying: SKNode?, burgers = 0, isParked = false, grade: Grade?
    /// Superb burgers in a row: the bell rings higher, the word grows, and from the third on the flames are blue.
    private var superbs = 0

    public init(_ t: Table) {
        table = t; voice = KitchenVoice(t); plan = KitchenPlan(t.layout, t.window); tray = WarmTray(room: t.kitchen.rules.griddle.tray)
        for (n, z) in [(crane.rail as SKNode, 4.0), (griddle.node, 8), (tray.node, 30), (parcels.node, 32), (larder.node, 34), (bell.node, 48), (crane.node, 53), (burger.node, 60)] { n.zPosition = CGFloat(z); node.addChild(n) }
        for (i, s) in griddle.spots.enumerated() { s.cue = { [unowned self] in cook(i, $0) } }
        crane.cue = { [unowned self] _ in voice.play("pick_1", 0.35, rate: 0.7, at: .hook) }
        burger.cue = { [unowned self] in finish($0) }
    }
    public func layout() {
        plan = KitchenPlan(table.layout, table.window)
        griddle.layout(plan); tray.layout(plan); larder.layout(plan); bell.layout(plan); parcels.layout(plan); burger.layout(plan); crane.layout(plan)
    }

    // MARK: Every frame

    public func update(_ dt: Double) {
        let k = table.kitchen, calm = table.isCalm
        arrive(); time += dt; swell.goal = k.isRocking ? 1 : 0; swell.step(dt); haze.goal = k.isStunned ? 1 : 0; haze.step(dt)
        griddle.update(dt, k, haze: haze.value, calm: calm, rock: rock(0)); tray.update(dt, k.tray, calm: calm, rock: rock(1.1))
        burger.update(dt, k, grip: crane.grip, calm: calm, rock: rock(2.3)); crane.update(dt, k, top: burger.top, width: burger.width, calm: calm, rock: rock(3))
        larder.update(dt, haze: haze.value, calm: calm) { self.rock($0) }; bell.update(dt, isReady: k.isComplete || hint == .bell, haze: haze.value, calm: calm, rock: rock(4.2))
        parcels.update(dt, table.parcels, calm: calm, rock: rock(5))
        voice.update(dt, k)
    }
    /// The counter has stopped: everything loose on it jumps, one thing after the other.
    private func arrive() {
        let y = node.position.y; defer { lift.y = y; if y < -100 { lift.wasLow = true } }
        if !lift.isUp, y > -30, y <= lift.y {
            lift.isUp = true
            if lift.wasLow { griddle.jump(); tray.jump(); larder.jump(); bell.jump(); crane.jump(); voice.play("pick_2", 0.8, rate: 0.55, at: .board); voice.play("bell_dull", 0.2, at: .bell); voice.feel(.soft) }
        }
        if lift.isUp, hasOrder { burger.begin() }
    }
    /// How far a thing leans while the big wave rocks the counter. Every thing has its own beat.
    private func rock(_ seed: Double) -> Double { swell.value < 0.01 || table.isCalm ? 0 : swell.value * 0.045 * sin(time * 5.4 + seed) }

    // MARK: Moments

    public func moment(_ m: Moment) {
        switch m {
        case .kitchen(let e): event(e)
        case .touch(let p, let on): touch(p, on)
        case .refused(let r, let p): refuse(r, p)
        case .missing: bell.refuse(); voice.play("bell_dull", at: .bell); voice.feel(.warning); table.fx.note(table.say(Say.Match.again), at: over(plan.bell.at, 60, plan.bell.unit), hold: 2)
        case .served(let s): serve(s)
        case .parked: isParked = true; parcels.expect()
        case .posted: post()
        case .order: hasOrder = true
        case .poked(.tray): tray.poke(); voice.play("plate", 0.35, rate: 1.5, at: .tray); voice.feel(.tap)
        case .opening: voice.set(isOver: false); griddle.isOut = false
        case .timeUp, .knockOut: voice.set(isOver: true); griddle.isOut = true
        default: break
        }
    }
    private func event(_ e: Kitchen.Event) {
        switch e {
        case .pressed, .smoking, .cleared: break
        case .star(let i, let side): griddle.spots[i].call(); voice.play(side == 1 ? "cue_flip" : "cue_done", vary: 0.01, at: .spot(i))
        case .burnt(let i): voice.play("burn", at: .spot(i)); table.fx.burst(.smoke, at: table.point(.spot(i))); voice.feel(.warning)
        case .flipped: break
        case .lifted(let i, let b, let toTray): lift(i, b, toTray)
        case .hopped(let b): hop(b)
        case .picked(let f): crane.pick(f, from: larder.mouth(f)); larder.take(f); voice.play(oneOf: 3, "pick", at: .crate(f)); voice.feel(.tap)
        case .landed(let i, let f, let how, let offset): if f != .patty { landed(i, f, how, offset) }
        case .sauced(_, let f, let amount): voice.play("drop_soft", 0.6, rate: 1.3, at: .board); home(f, amount)
        case .wrong(let i, _): burger.mark(wrong: i); voice.breakStreak(); voice.play("ui_error", 0.9, rate: 0.75, at: .board); voice.feel(.warning)
        case .waitsForBeef: table.fx.note(table.say(Say.Match.beef), at: over(crane.point, 118, plan.crane.unit))
        case .complete: voice.feel(.success)
        case .undone(let f): undone(f)
        case .stolen(let l): robbed(l)
        case .slipped(let f): slipped(f)
        }
    }
    private func touch(_ p: Place, _ on: Bool) {
        switch p {
        case .crate(let f):
            larder.press(f, on)
            // the crane is still busy: this one is next
            if on, table.kitchen.waiting?.food == f { voice.play("hold", 0.6, at: p) }
        case .spot(let i): if on, table.kitchen.spots[i] == nil { voice.play("pick_2", 0.3, rate: 1.35, at: p) }
        case .bell: bell.press(on)
        case .burgerTop: if on { burger.poke(); voice.play("drop_soft", 0.25, rate: 1.6, at: p) }
        default: break
        }
    }

    // MARK: Griddle and tray

    /// The hand has touched, smashed, slapped: sound, shake and fat in the frame of contact.
    private func cook(_ i: Int, _ c: GriddleSpot.Cue) {
        let p = Place.spot(i), at = point(p) ?? .zero
        switch c {
        case .drop: voice.play("drop_meat", 0.5, rate: 1.15, at: p); voice.feel(.tap)
        case .press: voice.play(oneOf: 2, "press", at: p)
        case .smash: griddle.jolt(i, 1); voice.play("sizzle_start", 0.9, at: p); voice.feel(.thud); table.fx.burst(.grease, at: at)
        case .scrape: voice.play(oneOf: 2, "flip", at: p); voice.feel(.tap)
        case .slap:
            // flipped right on the star
            if table.kitchen.spots[i]?.firstLoss == 0 { griddle.spots[i].flag.cheer(); voice.play(oneOf: 3, "ting", 0.7, at: p) }
            griddle.jolt(i, 0.7); voice.play("sizzle_start", 0.8, rate: 1.1, at: p); voice.feel(.soft); table.fx.burst(.grease, at: at); table.fx.burst(.steam, at: at, power: 0.8)
        case .toss: toss(i)
        case .ash: voice.play("puff", 0.4, rate: 1.4, at: p); table.fx.burst(.dust, at: at, power: 0.7)
        }
    }
    private func lift(_ i: Int, _ b: Kitchen.Beef, _ toTray: Bool) {
        let k = table.kitchen, hurry = k.load.map { $0.stage == .falling || $0.stage == .squeezing } ?? false
        tosses[i] = (b, toTray, hurry); griddle.spots[i].toss(b); if toTray { tray.expect() } else { burger.expect(k) }
    }
    private func toss(_ i: Int) {
        guard let t = tosses.removeValue(forKey: i), let from = point(.spot(i)) else { return }
        let start = plan.griddle.unit * 0.72
        if t.toTray {
            let n = flyer(t.beef, 0.28, start), to = CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + (tray.top + 10) * plan.tray.unit)
            table.fx.fly(n, from: from, to: to, height: 150 * plan.griddle.unit, duration: 0.28, shrink: plan.tray.unit * WarmTray.size / start) { [weak self] in self?.tray.land(); self?.voice.play("drop_meat", 0.8, at: .tray); self?.voice.feel(.soft) }
        } else { throwOnBurger(flyer(t.beef, t.hurry ? 0.1 : 0.25, start), from: from, scale: start, long: t.hurry ? 0.1 : 0.25) }
    }
    /// A finished patty in the air, rocking like a leaf.
    private func flyer(_ b: Kitchen.Beef, _ long: Double, _ scale: CGFloat) -> SKSpriteNode {
        guard b.look == .good, !table.isCalm else { return Food.patty.layer(b.look).node(scale: scale) }
        let n = Sprite.fallPatty[0].node(scale: scale); n.run(.frames(Sprite.fallPatty, fps: 6 / long)); return n
    }
    private func throwOnBurger(_ n: SKNode, from: CGPoint, scale: CGFloat, long: Double) {
        let number = burgers; flying = n
        table.fx.fly(n, from: from, to: burger.goal, height: 190 * plan.board.unit, duration: long, shrink: burger.scale / scale) { [weak self] in
            guard let self, number == burgers else { return }
            flying = nil; burger.land(); voice.play("drop_meat", at: .board); voice.play("land_0", 0.5, vary: 0, at: .board); voice.feel(.soft); if !table.kitchen.isComplete { table.fx.burst(.steam, at: burger.top, power: 0.8) }
        }
    }
    /// A patty that has waited on the tray jumps onto the burger by itself.
    private func hop(_ b: Kitchen.Beef) {
        let k = table.kitchen, hurry = k.load.map { $0.stage == .falling || $0.stage == .squeezing } ?? false, scale = plan.tray.unit * WarmTray.size, long = hurry ? 0.16 : 0.28
        tray.pull(); burger.expect(k); voice.play(oneOf: 2, "flip", 0.45, rate: 1.5, at: .tray)
        throwOnBurger(flyer(b, long, scale), from: CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + 14 * plan.tray.unit), scale: scale, long: long)
    }

    // MARK: Burger

    private func landed(_ i: Int, _ f: Food, _ how: Kitchen.Landing, _ offset: Double) {
        let isRight = table.kitchen.layers.count > i && table.kitchen.layers[i].isRight
        burger.stagger(offset, how); if isRight { voice.landing(f, how) } else { voice.play(f.thud, at: .board); return }
        if how == .neat { burger.gleam(1 + 0.05 * Double(min(5, voice.streak))); if voice.streak > 2 { table.fx.burst(.stars, at: burger.goal, power: 0.6) } } else if how == .crooked { table.fx.burst(.crumbs(f), at: burger.goal) }
    }
    /// The bottle has done its work and goes back to the shelf.
    private func home(_ f: Food, _ amount: Double) {
        guard let (n, at) = crane.drop() else { return larder.putBack(f) }
        table.fx.burst(.drops(f), at: burger.tip, power: 0.5); back(f, n, from: at)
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
        voice.play("undo", at: .board); voice.breakStreak()
        if burger.count > table.kitchen.layers.count {
            lidOff(); guard let top = burger.pop() else { return }
            if f == .patty { putAside(top.node, top.at) } else { back(f, top.node, from: top.at) }
        } else if let (n, at) = crane.drop() { back(f, n, from: at) }
    }
    /// A patty goes back to the tray; when that is full it is lost.
    private func putAside(_ n: SKSpriteNode, _ at: CGPoint) {
        guard table.kitchen.tray.count > tray.count else { return away(n, at) }
        tray.expect()
        table.fx.fly(n, from: at, to: CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + (tray.top + 10) * plan.tray.unit), height: 120 * plan.board.unit, duration: 0.3, turns: plan.side, shrink: plan.tray.unit * WarmTray.size / burger.scale) { [weak self] in self?.tray.land(); self?.voice.play("drop_meat", 0.7, at: .tray) }
    }
    /// Over the edge of the counter and out of the picture.
    private func away(_ n: SKNode, _ at: CGPoint) {
        table.fx.fly(n, from: at, to: CGPoint(x: at.x - 170 * plan.side * plan.board.unit, y: -90 * plan.board.unit), height: 260 * plan.board.unit, duration: 0.5, turns: plan.side, shrink: 1.2)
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
        voice.play("slip", at: .board); voice.breakStreak()
        if burger.count > table.kitchen.layers.count { lidOff(); if let top = burger.pop() { away(top.node, top.at) } }
        else if let (n, at) = crane.drop() { if f.isSauce { back(f, n, from: at) } else { away(n, at) } }
    }
    private func serve(_ s: Kitchen.Served) {
        burgers += 1; flying?.isHidden = true; flying = nil; tosses = [:]; voice.breakStreak()
        superbs = s.grade == .superb ? superbs + 1 : 0; grade = s.grade
        if superbs > 1 { voice.play("streak_\(min(3, superbs - 2))", 0.8, vary: 0, at: .bell) }
        if superbs == 3 { voice.play("flame", at: .spot(0)) }; griddle.isBlue = superbs > 2
        bell.ring(); voice.play("bell", rate: pow(2, [0, 0, 2, 4, 5, 7][min(5, superbs)] / 12), vary: 0.004, at: .bell); voice.feel(.success)
        burger.serve(s.layers, mess: min(1, Double(s.neatness + s.mistakes) / 40))
    }
    /// What a superb burger is called, the first, second, third, and every one after that without a worse one in between.
    private static let praises = [Say.Match.superb, Phrase("绝了！", "Amazing!"), Phrase("香哭了！", "Mouth-watering!"), Phrase("鲜掉眉毛！", "Legendary!")]
    /// What the guests say, in the moment the burger falls into the water. The word hangs on the rope and leaves the new board free.
    private func praise() {
        guard let g = grade else { return }
        grade = nil
        let (word, look): (Phrase, Effects.Shout) = switch g { case .superb: (Self.praises[min(3, max(0, superbs - 1))], .great); case .good: (Say.Match.good, .good); case .fair: (Say.Match.fair, .good); case .oops: (Say.Match.oops, .bad) }
        table.fx.shout(table.say(word), at: over(plan.crane.at, -150, plan.crane.unit), look, hold: 0.7)
    }
    /// The line is back: the last parcel flies to the guests.
    private func post() {
        let n = Sprite.parcel.node(scale: plan.parcels.unit); voice.play("throw", 0.6, at: .bell); parcels.nudge()
        table.fx.fly(n, from: parcels.last, to: table.point(.bigWave), height: 160 * plan.board.unit, duration: Self.toWater, turns: 1, shrink: 0.6)
    }
    private func over(_ p: CGPoint, _ high: CGFloat, _ unit: CGFloat) -> CGPoint { CGPoint(x: p.x, y: p.y + high * unit) }
    private func finish(_ c: BurgerView.Cue) {
        switch c {
        case .lid: voice.play("land_4", 0.8, vary: 0, at: .board); voice.play("drop_soft", at: .board); voice.feel(.soft); burger.gleam(1.3); bell.call(); table.fx.burst(.bun, at: burger.top, power: 0.7); table.fx.burst(.gleam, at: over(point(.board) ?? .zero, 80, burger.scale))
        case .fliesOff(let n, let from):
            let isParcel = isParked, to = isParcel ? parcels.next : table.point(.bigWave); isParked = false
            voice.play("throw", 0.6, at: .board); table.fx.burst(.dust, at: point(.board) ?? .zero, power: 0.8)
            table.fx.fly(n, from: from, to: to, height: 210 * plan.board.unit, duration: Self.toWater - BurgerView.duck, turns: 1, shrink: isParcel ? 0.35 : 0.45) { [weak self] in
                guard let self, isParcel else { return }
                parcels.land(); voice.play("plate", 0.6, rate: 0.85, at: .bell); voice.feel(.soft)
            }
        case .board: voice.play("plate", 0.7, at: .board); praise()
        case .yolk(let p): voice.play("drop_wet", 0.6, rate: 1.25, at: .board); table.fx.burst(.drops(.egg), at: p, power: 0.7, inFront: true)
        }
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
        case .tooHigh: bell.call(); bell.refuse(); voice.play("bell_dull", 0.5, rate: 1.2, at: .bell); voice.feel(.warning)
        case .stunned: table.fx.burst(.stars, at: table.point(p), power: 0.5); voice.play("ui_error", 0.4, rate: 0.8, at: p)
        case .busy, .nothing: voice.play("pick_2", 0.3, rate: 0.75, at: p)
        }
    }
    private func knock(_ p: Place) { voice.play("ui_error", 0.7, at: p); voice.feel(.warning) }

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

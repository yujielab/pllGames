import CuvenCore
import SpriteKit

/// The match. Fingers become kitchen actions here, and whatever happens is told to all parts, once and in the right order.
/// Orders, water and pranks come from the `Course`.
public final class MatchScreen: Screen {
    private(set) var table: Table!
    let course: any Course
    private(set) var kitchen: KitchenView!, pranks: PrankView!, laughs: LastLaughs!
    private(set) lazy var hands = Hands(self)
    private var world: World!, hud: Hud!, director: Director!
    private let rig = CameraRig()
    /// The prank on my side has been answered; ink may still be on the glass.
    private var isAnswered = false, isLaid = false
    /// The red cross over a layer that has been sent home.
    private weak var cross: SKNode?
    /// Between the layers of the parts: over the boards but under the pranks, and over everything that belongs to the match.
    static let overBoards: CGFloat = 599, overAll: CGFloat = 899

    init(_ c: any Course) { course = c; super.init(); c.match = self }
    public required init?(coder aDecoder: NSCoder) { nil }

    // MARK: Building

    public override func build() {
        let me = flow.cook
        table = Table(services: services, window: window, layout: Self.measure(window, mirrored: flow.profile.isLeftHanded), me: me, rival: Chef.allCases.first { $0 != me } ?? .keel)
        table.tell = { [weak self] in self?.say($0) }; course.build()
        world = World(table); kitchen = KitchenView(table); hud = Hud(table); pranks = PrankView(table); laughs = LastLaughs(table); director = Director(table, rig: rig, counter: kitchen.node)
        table.parts = [world, kitchen, pranks, hud, director, laughs]
        world.mount(on: rig)
        for (i, n) in [rig.node, pranks.behind, laughs.behind, kitchen.node, table.fx.back, hud.node, pranks.node, laughs.node, table.fx.front, director.node].enumerated() { n.zPosition = CGFloat(i) * 100; addChild(n) }
    }
    static func measure(_ w: Window, mirrored: Bool) -> MatchLayout { MatchLayout(width: w.width, height: w.height, top: w.safe.top, left: w.safe.left, bottom: w.safe.bottom, right: w.safe.right, mirrored: mirrored) }
    public override func layout() {
        table.window = window; table.layout = Self.measure(window, mirrored: flow.profile.isLeftHanded)
        table.fx.unit = CGFloat(table.layout.burger.w / 268); table.fx.layout(window); cross?.removeFromParent()
        table.parts.forEach { $0.layout() }; hands.layout(); course.layout()
        // whoever asks the camera where something is seen must not hear of the old window
        if isLaid { world.update(0); director.update(0); rig.update(0) }; isLaid = true
    }
    public override func appeared() { say(.opening); course.opened() }
    /// The parts know the table and the table knows the parts: without this cut none of them would ever be freed.
    public override func disappeared() { table.fx.clear(); table.parts = []; for l in ["sizzle_loop", "crane_loop", "squirt"] { services.loop(l, volume: 0, rate: 1) } }
    public override func active(_ on: Bool) { course.active(on) }
    public override func back() -> Bool { course.openMenu(); return true }
    public override func room(_ e: RoomClient.Event) { course.room(e) }

    // MARK: Time

    public override func update(_ real: Double) {
        let dt = table.isPaused ? 0 : real
        table.hasNews = hud.hasNews || table.fx.shouts.hasNews; course.update(dt)
        hands.isOpen = course.isRunning
        if course.isRunning { table.kitchen.step(min(dt, table.clock)); if table.kitchen.isRingDue { ring() } }                        // rung in the last moment of the stars
        hands.update(dt); defend(dt); flush(); table.spot.update(CGFloat(dt))
        table.parts.forEach { $0.update(dt) }; rig.update(dt); table.fx.update(dt)
    }

    // MARK: What happens

    func say(_ m: Moment) {
        switch m {
        case .thrown(let k, _, _, leg: 0) where !(course is RoomCourse): table.flown[k, default: 0] += 1                       // a room gives every flight its number
        case .opening: table.isOver = false
        case .zero, .timeUp, .knockOut: table.isOver = true
        case .goldenSoon, .goldenCalls, .highTide: (course as? RoomCourse)?.hints?.yields()
        default: break
        }
        table.parts.forEach { $0.moment(m) }
    }
    /// Tells what the kitchen has done since the last call. Runs right after every touch, so that the answer is in the next picture.
    func flush() {
        while !table.kitchen.events.isEmpty {
            let list = table.kitchen.events; table.kitchen.events = []
            for e in list { if case .waitsForBeef = e, sendBack() { continue }; say(.kitchen(e)); course.kitchen(e) }
        }
    }
    /// The meat is due, and what hangs on the hook is not the layer that follows it: it goes home at once, with the cross. Only the right one waits for the meat.
    private func sendBack() -> Bool {
        let k = table.kitchen, at = table.point(.hook)
        guard let f = k.load?.food, f != Chain.above(k), table.kitchen.undo() == nil else { return false }
        say(.kitchen(.wrong(layer: k.layers.count, food: f)))
        let cross = Sprite.markWrong.node(scale: 1.5 * table.fx.unit, z: 40); cross.position = at; table.fx.front.addChild(cross); self.cross = cross
        cross.run(.sequence([.pop(duration: 0.25), .wait(forDuration: 0.5), .fadeOut(withDuration: 0.15), .removeFromParent()]))
        return true
    }
    func ring() {
        let r = table.kitchen.ring(); flush()
        switch r {
        case .served(let s): table.count(s.quality, of: .me); say(.served(s)); course.served(s)
        case .missing(let row): say(.missing(row: row))
        case .empty: say(.refused(.nothing, .bell))
        case .refused(.busy) where table.kitchen.isStunned || table.kitchen.isRingComing: break     // it rings by itself when the stars are gone or the last patty has come
        case .refused(let why): say(.refused(why, .bell))
        }
    }
    func throwFloat(_ i: Int) {
        guard table.floats[i].isFull else { return }                                  // has rattled already when the finger came down
        if let why = course.send(i) { say(.refused(why, .float(i))) }
    }
    /// Not a control. Perhaps it is something that can be tickled, and in any case a little dust, water or cloud flies up, so that nobody thinks the glass is dead.
    func nothing(at p: CGPoint) {
        if let thing = thing(at: p) { if thing == .tray, table.kitchen.toss() { return flush() }; say(.poked(thing)); if thing == .rivalChef { course.tease() } }
        let l = table.layout, y = Double(window.height - p.y), isOnWood = y >= l.counterTop, isWet = !isOnWood && y > l.rival.maxY - l.rival.h * 0.12
        table.fx.burst(isOnWood ? .dust : isWet ? .water : .puff, at: p, power: 0.35, inFront: true)
        services.play(isOnWood ? "tock" : isWet ? "drop_wet" : "puff", volume: isOnWood ? 0.6 : 0.25, rate: isOnWood ? 0.7 : 1.4, pan: 0)
    }
    private func thing(at p: CGPoint) -> Place? {
        let l = table.layout, x = Double(p.x), y = Double(window.height - p.y), wave = table.point(.bigWave)
        if hypot(p.x - wave.x, p.y - wave.y) < CGFloat(l.rival.w) * 0.4 { return .bigWave }
        if l.clock.contains(x, y) { return .clock }
        for s in [Side.me, .rival] { let q = table.point(.porthole(s)); if hypot(p.x - q.x, p.y - q.y) < CGFloat(l.bar.h) * 0.6 { return .porthole(s) } }
        return [(Place.ticket, l.ticket), (.nextTicket, l.nextTicket), (.tray, l.tray), (.rivalChef, l.rival)].first { $0.1.contains(x, y) }?.0
    }

    // MARK: Pranks on my side

    /// A prank is on its way to me.
    func face(_ d: Defence) { table.defence = d; isAnswered = false; say(.thrown(d.kind, by: .rival, slot: nil, leg: d.flight.leg)); if d.age >= 0 { say(.strikes(d.kind)); course.strikes() } }
    private func defend(_ dt: Double) {
        guard let before = table.defence?.age else { return }
        table.defence?.step(dt, fingersDown: hands.holding)
        if before < 0, let d = table.defence, d.age >= 0 { say(.strikes(d.kind)); course.strikes() }
        judge()
    }
    /// A finger has come down on the gull or the fish. Too early, and it dodges with a sound of scorn.
    func hit() {
        let was = table.defence?.isStartled ?? false; table.defence?.swat(); table.defence?.flick()
        if let d = table.defence, d.isStartled { services.play(d.kind == .fish ? "slip" : "gull_call_1", volume: was ? 0.4 : 0.8, rate: 1.25, pan: 0); services.feel(.soft) }
        judge()
    }
    func rub(from a: CGPoint, to b: CGPoint) { let d = pranks.rub(from: a, to: b); table.defence?.rub(d); judge() }
    /// As soon as it is clear whether a prank has got me: the damage first, then everybody hears of it.
    private func judge() {
        guard let d = table.defence else { return }
        if let o = d.outcome, !isAnswered {
            isAnswered = true; table.deal(d.flight)
            if o == .countered { hands.beat(d.kind); say(.countered(d.kind, by: .me)) } else {
                if case .stolen(let l) = table.kitchen.suffer(d.kind, guarded: table.guarded) { table.loot = l } else { table.loot = nil }
                say(.suffered(d.kind, by: .me)); flush()
            }
            course.answered(d)
        }
        if table.defence?.flight == d.flight, d.isOver { table.defence = nil }
    }

    // MARK: Fingers

    public override func touch(_ f: Finger) { if f.phase == .down { course.touched() }; hands.touch(f) }
    func openMenu() { course.openMenu() }

    // MARK: Other things

    /// The friend has come while I play the computer: a moment later both are in the room.
    func friendCame() {
        let here = services.say(Say.Room.here)
        table.fx.shout(here, at: table.point(.middle), .golden, hold: 1.3); services.play("ui_join", volume: 1, rate: 1, pan: 0); services.feel(.success); services.announce(here)
    }
    public override func command(_ words: [String]) { debug(words) }
    /// The drawn words of the other language stay on the disk.
    public override var pictures: [String] {
        ["bay", "bay_far", "sea_high", "food", "hud", "kitchen", "pranks", "spin", "fx", "lesson", "faces", "burger", "animals", "title_gags", "gull", "splash", "gullet", "words", services.language == .zh ? "wordszh" : "wordsen"] + (course.cooks + [flow.cook]).map { "\($0)" }
    }
}

import CuvenCore
import SpriteKit

/// The last act of a match: the wave swallows the shop that has gone under, or gives its verdict when the time is up. Nothing else can happen to it then.
final class WaveFinale {
    /// Everything it has to know about the window: the place it comes from, the way it looks when it rolls to the rival, the middle of the window. Units from the sill. `isCalm` = nothing leaps or grows, one picture gives way to the next.
    /// `roof` = lower edge of the bar.
    struct Set { var home: CGPoint, scale: Double, toRival: Double, lens: CGPoint, roof: Double, isCalm: Bool }

    private(set) var isOn = false
    /// Where the body stands, how large it is and how much of it can be seen.
    private(set) var at = CGPoint.zero, scale = 1.0, seen = 1.0
    /// The same as the window allows it: there one sees it.
    var seat = (at: CGPoint.zero, scale: 1.0)
    /// Something sticks out of its shut mouth.
    private(set) var isPlugged = false
    let maw = WaveMaw(), wash = WaveWash()
    /// What it has to respect: nothing while it bites or falls, only the edges of the window, or everything that hangs at the top as well. The bar hangs there until the water has fallen, so even its leap stays below it.
    enum Limit { case none, window, all }
    private(set) var limit = Limit.none
    private let body: Gulper, acting: WaveActing, breath: WaveBreath
    private var steps: [(at: Double, run: () -> Void)] = [], time = 0.0, look: CGPoint?, frame = 0.0, isSeen = true, isCalm = false
    private var home = CGPoint.zero, size = 1.0, toRival = 1.0
    /// Seconds since it has begun to chew what lay on the two boards, and whether it still looks about without a plan because the room has not answered.
    private var chewing: Double?, isWeighing = false, isOpen = false
    /// Nothing moves, not even the water in its barrel.
    private var isStill = false
    /// At whom it looks while it weighs the two of them, nil = at nobody.
    private(set) var suspect: Side?
    /// A swell that is still on its way: it follows it with its eyes while it chews.
    var watched: CGPoint?
    /// A move from one place to another, straight or in a high arc.
    private var from = (at: CGPoint.zero, scale: 1.0), to = (at: CGPoint.zero, scale: 1.0), gone = 0.0, lasts = 0.01, arc = 0.0
    private var rush: (from: (CGPoint, Double), to: (CGPoint, Double), age: Double)?

    init(_ b: Gulper, _ a: WaveActing, _ c: WaveBreath) { body = b; acting = a; breath = c }

    // MARK: Swallowed

    /// Seconds from the call until the mouth is shut round his shop or round us, and until whatever does not taste good comes out again.
    static let bite = (rival: 1.15, me: 1.15), belch = 2.0
    /// `p` = middle of the sill of his shop, or the place behind my rope from which it comes at me. `isRaw` = it has taken the cook for a burger, because of what he wears on his head.
    func devour(_ loser: Side, at p: CGPoint, scale k: Double, isRaw: Bool, set s: Set, closed: @escaping () -> Void, burp: @escaping () -> Void) {
        begin(s); if loser == .rival { himself(p, k, s, closed) } else { me(p, k, s, closed) }
        let way = s.toRival, t = Self.belch
        for i in 0 ... 3 { step(t - 0.55 + 0.115 * Double(i)) { [unowned self] in show(.pat(i % 2), i % 2 == 0 ? 1.03 : 0.93, 1); if i % 2 == 1 { acting.play("jelly", 0.35) } } }
        if isRaw {
            // it wants to swallow, and stops
            for (d, i) in [(-0.12, 0), (0.0, 1), (0.1, 0), (0.2, 1), (0.3, 0)] { step(t + d) { [unowned self] in show(.bleh(i), 1.1, 1); body.tremble = 0.7 } }
            step(t - 0.12) { [unowned self] in acting.play("bleh") }
            step(t) { [unowned self] in isPlugged = false; burp(); acting.says(Say.Curtain.underdone) }
        } else {
            step(t - 0.1) { [unowned self] in show(.full, 0.8, 1.06); body.tremble = 1; acting.play("burp_big_1") }
            step(t) { [unowned self] in isPlugged = false; breath.blow(size: 1.6, isGolden: false, side: way); body.shift.velocity = loser == .me ? 0 : 520; burp() }
            for i in 0 ... 7 { step(t + 0.085 * Double(i)) { [unowned self] in show(.burp(i), i == 0 ? 0.8 : i % 2 == 0 ? 1.05 : 0.97, 1); body.lean.goal = 0.06; body.shift.goal = loser == .me ? 0 : 24 } }
        }
        step(t + 0.7) { [unowned self] in body.tremble = 0; body.lean.goal = 0; body.shift.goal = 0; show(isRaw ? .bleh(1) : .bliss, 0.84, 1) }
        step(t + 0.95) { [unowned self] in show(.pardon, 1.05, 1) }
        step(t + 2.1) { [unowned self] in rests() }
    }
    private func himself(_ p: CGPoint, _ k: Double, _ s: Set, _ closed: @escaping () -> Void) {
        let foot = { (size: Double) in CGPoint(x: p.x - s.toRival * 36 * size, y: p.y - 78) }
        // it has seen something large: it licks its lip and is gone below the water
        step(0) { [unowned self] in body.turn(to: s.toRival); feels(.eager, at: CGPoint(x: 0, y: 120)) }
        step(0.05) { [unowned self] in body.face.licks(); acting.play("slurp", 0.6) }
        step(0.25) { [unowned self] in show(.gulp, 0.8, 0.7); glide(to: CGPoint(x: at.x, y: at.y - 420), scale: scale, in: 0.15) }
        // and there it is again, all round the shop. It has him, and it waits: nothing moves but one drop
        step(0.4) { [unowned self] in isSeen = false; maw.mood = .eager; maw.gaze = CGPoint(x: 0.05, y: -0.95); maw.rise(at: p, scale: k, isCalm: isCalm); acting.play("ui_whoosh", 0.7, rate: 0.7) }
        step(0.85) { [unowned self] in breath.drools(at: CGPoint(x: p.x - 60 * k, y: p.y + 250 * k)) }
        step(Self.bite.rival) { [unowned self] in maw.hide(); breath.dries(); isSeen = true; put(foot(1.85), 1.85 * k); show(.gulp, 0.62, 0.92); isPlugged = true; closed(); acting.play("chomp") }
        step(1.27) { [unowned self] in glide(to: foot(1.3), scale: 1.3 * k, in: 0.14); show(.full, 1.12, 1); body.sendDown() }
    }
    private func me(_ p: CGPoint, _ k: Double, _ s: Set, _ closed: @escaping () -> Void) {
        let head = CGPoint(x: p.x, y: p.y + 78 * k)
        step(0) { [unowned self] in body.turn(to: -s.toRival); glide(to: p, scale: 1.25 * k, in: 0.26); feels(.eager, at: nil) }
        step(0.05) { [unowned self] in body.face.licks(); acting.play("slurp", 0.6) }
        step(0.3) { [unowned self] in show(.gulp, 0.8, 0.7); glide(to: CGPoint(x: at.x, y: at.y - 420), scale: scale, in: 0.1) }
        // the mouth opens for the one who is looking at it, until there is nothing else in the picture
        step(0.4) { [unowned self] in isSeen = false; maw.mood = .eager; maw.gaze = CGPoint(x: 0.04, y: -0.12); maw.rise(at: head, scale: 0.8 * k, isCalm: isCalm); acting.play("ui_whoosh", 0.7, rate: 0.7) }
        step(0.62) { [unowned self] in rushes(from: head, scale: 0.8 * k, set: s) }
        step(Self.bite.me) { [unowned self] in rush = nil; maw.hide(); isSeen = true; limit = .window; body.face(s.toRival); put(s.home, s.scale); show(.swallow, 1, 1); closed(); acting.play("chomp") }
        step(1.3) { [unowned self] in show(.full, 1.08, 1) }
    }
    /// The open mouth comes at the glass until there is nothing else in the picture.
    private func rushes(from p: CGPoint, scale k: Double, set s: Set) {
        maw.gape(); if isCalm { return }
        rush = ((p, k), (CGPoint(x: s.lens.x, y: s.lens.y - 100 * Self.near), Self.near), 0)
    }
    /// So large the great mouth is when it has reached the glass.
    private static let near = 4.32

    // MARK: The verdict

    /// Where his face is, and in which second after the last bell both burgers are in its mouth.
    static let him = CGPoint(x: 0, y: 118), gulp = 0.45
    /// The least time from the answer of the room until the water falls; the silence and the leap at its end.
    static let weighs = 1.65
    private static let quiet = 0.25, leap = 0.25
    /// On the loser's own phone it does not leap at anybody else: so long before the water falls it turns its face to the glass, and its open mouth comes at him.
    private static let comes = 0.48

    /// The last bell: whatever lies on the two boards flies into its mouth, finished or not. It takes both in one gulp and chews with round cheeks, and while it chews it looks from one to the other, until `judge` comes.
    func weighs(_ s: Set) {
        begin(s); limit = .all; isOpen = true; isWeighing = true; show(.gape, 0.9, 1.05)
        step(0.14) { [unowned self] in show(.open, 1.12, 1.03); acting.play("slurp", 0.35) }
        step(Self.gulp) { [unowned self] in show(.gulp, 0.62, 0.92); acting.play("gulp_2") }
        for t in [Self.gulp, 1.05, 1.5] { step(t) { [unowned self] in acting.feel(.heart) } }
        step(Self.gulp + 0.1) { [unowned self] in body.face.mood = .eager; show(.munch(0), 1.24, 1) }
        step(Self.gulp + 0.25) { [unowned self] in chewing = 0; if suspect == nil { looks(at: .rival) } }
    }
    /// It snaps by itself in this moment. It still takes what was rung before the last bell.
    var isAtGulp: Bool { abs(time - Self.gulp) <= 0.12 }
    var isTaking: Bool { isWeighing && time < 1.2 }
    /// A burger that was rung before the last bell comes down. It is counted, but it gets no burp any more.
    func gulps() { guard !isAtGulp else { return }; acting.play("gulp_1", 0.6); if chewing != nil, !isCalm { body.stretch.velocity = -3 } }

    /// The room knows who has won. `after` seconds from now the water falls. It has looked at the first one of `looks`, now it looks at the last one, swallows, is silent, and leaps at `drop` without another look. nil = nobody has won: it swells and bursts over both.
    /// Returns the seconds until the water falls.
    func judge(_ looks: [Side], after: Double, drop: CGPoint?, scale k: Double, set s: Set, falls: @escaping () -> Void) -> Double {
        if !isOn { weighs(s) }
        let isMine = drop != nil && looks[0] == .me, lands = max(time, Self.gulp) + max(Self.weighs, after), done = lands - (isMine ? Self.comes + 0.16 : Self.leap + Self.quiet); isOpen = false
        for (who, t, joy) in [(looks[0], max(time, Self.gulp + 0.25), 1.05), (looks[looks.count - 1], lands - 1.08, 1.3)] { step(t) { [unowned self] in self.looks(at: who); body.face.delight = joy } }
        // down it goes. Then nothing moves, nothing is heard, and it looks at nobody any more
        step(done - 0.1) { [unowned self] in chewing = nil; suspect = nil; show(.swallow, 1.2, 1); acting.play("gulp_0", 0.5) }
        step(done) { [unowned self] in feels(.squints, at: nil); body.face.delight = 1; body.stretch.jump(to: 1); body.lean.jump(to: 0); isStill = true }
        guard let drop else {
            step(done + 0.12) { [unowned self] in show(.full, 0.78, 1.12); if !isCalm { body.tremble = 1 } }
            step(lands) { [unowned self] in body.tremble = 0; show(.hic, 1.2, 1); if !isCalm { body.hop.velocity = 500 }; for w in [-1.0, 1] { breath.blow(size: 1.3, isGolden: false, side: w, isMore: w > 0) }; acting.play("burp_big_0"); falls(); glide(to: home, scale: 0.7 * size, in: 0.3) }
            step(lands + 0.5) { [unowned self] in show(.pardon, 0.9, 1) }
            step(lands + 1.6) { [unowned self] in rests() }
            return lands - time
        }
        if isMine { turnsOnMe(lands, s, falls); return lands - time }
        step(done + Self.quiet) { [unowned self] in isStill = false; body.turn(to: drop.x > at.x ? 1 : -1); show(.open, 0.76, 1.1); body.lean.goal = -0.22; glide(to: drop, scale: k, in: Self.leap, arc: 170) }
        step(lands) { [unowned self] in limit = .none; body.lean.goal = 0; show(.gulp, 0.6, 0.92); falls() }
        step(lands + 0.3) { [unowned self] in limit = .window; show(.bliss, 1.1, 1); glide(to: home, scale: 0.85 * size, in: 0.45) }
        step(lands + 1.2) { [unowned self] in rests() }
        return lands - time
    }
    /// I have lost. It ducks, and the great mouth of the knock-out stands in its place, turned to me. It opens, it comes, and then there is water. Behind the water the wave is at home again.
    private func turnsOnMe(_ lands: Double, _ s: Set, _ falls: @escaping () -> Void) {
        let t = lands - Self.comes
        step(t) { [unowned self] in isStill = false; if !isCalm { show(.gulp, 0.75, 0.6) } }
        step(t + 0.06) { [unowned self] in
            // from its lower lip to its brows it is 695 units tall, and the bar still hangs there
            let k = min(0.62 * seat.scale, (s.roof - 10 - seat.at.y) / 695), p = CGPoint(x: seat.at.x, y: seat.at.y + 135 * k); isSeen = false; maw.mood = .eager; maw.gaze = CGPoint(x: 0.04, y: -0.12); acting.play("ui_whoosh", 0.7, rate: 0.7)
            maw.rise(at: p, scale: k, isCalm: isCalm, from: 0.6); step(t + 0.17) { [unowned self] in rushes(from: p, scale: k, set: s) }
        }
        step(lands) { [unowned self] in limit = .none; if !isCalm { wash.start() }; falls() }
        step(lands + 0.2) { [unowned self] in rush = nil; maw.hide(); isSeen = true; limit = .window; body.face(toRival); put(home, 0.85 * size); show(.bliss, 1.1, 1) }
        step(lands + 1.2) { [unowned self] in rests() }
    }
    /// At him over there, or straight out of the picture at the player, and then it comes a little closer.
    private func looks(at who: Side) {
        let isMe = who == .me; suspect = who; look = isMe ? nil : Self.him; if !isMe { body.turn(to: toRival) }
        guard !isCalm else { return }
        body.lean.goal = isMe ? 0 : -0.06; glide(to: CGPoint(x: home.x + (isMe ? 0 : 14 * toRival), y: home.y - (isMe ? 16 : 0)), scale: size * (isMe ? 1.16 : 1.04), in: 0.2)
    }
    /// One bite after the other, left and right. As long as the room has not answered it looks at the other one every half second.
    private func chews(_ dt: Double) {
        guard let c = chewing else { return }
        let bite = isCalm ? 0.26 : 0.13, i = Int((c + dt) / bite); chewing = c + dt
        if c == 0 || i != Int(c / bite) { show(.munch(i), i % 2 == 0 ? 0.94 : 1.06, 1); if i % 3 == 0 { acting.play("chew", 0.7) } }
        if isOpen, Int((c + dt) / 0.5) != Int(c / 0.5) { looks(at: suspect == .rival ? .me : .rival) }
    }

    // MARK: Tools

    private func begin(_ s: Set) { acting.stops(); steps = []; time = 0; isOn = true; limit = .none; isSeen = true; seen = 1; isPlugged = false; isStill = false; isWeighing = false; chewing = nil; suspect = nil; body.tremble = 0; isCalm = s.isCalm; home = s.home; size = s.scale; toRival = s.toRival; put(home, size) }
    private func step(_ t: Double, _ run: @escaping () -> Void) { steps.append((t, run)) }
    private func show(_ p: Gulper.Pose, _ jump: Double, _ goal: Double) { body.show(p); if isCalm { return }; body.stretch.value = jump; body.stretch.velocity = 0; body.stretch.goal = goal }
    private func feels(_ m: WaveFace.Mood, at p: CGPoint?) { body.show(.rolls); body.face.mood = m; look = p }
    /// Content, it rolls on, and now and then it looks at the player.
    private func rests() { isStill = false; body.stretch.goal = 1; feels(.joyful, at: nil); body.face.tongue = 0 }
    private func put(_ p: CGPoint, _ s: Double) { from = (p, s); to = (p, s); at = p; scale = s; gone = 1; lasts = 0.01 }
    private func glide(to p: CGPoint, scale s: Double, in seconds: Double, arc a: Double = 0) { if isCalm { seen = 0; put(p, s); return }; from = (at, scale); to = (p, s); gone = 0; lasts = seconds; arc = a }

    func update(_ dt: Double) {
        if isCalm { body.tremble = 0; body.lean.goal = 0; body.shift.goal = 0; body.shift.velocity = 0; body.hop.velocity = 0 }
        time += dt; chews(dt); let due = steps.filter { $0.at <= time }; steps.removeAll { $0.at <= time }; for d in due { d.run() }
        seen = Ease.clamp(seen + (isSeen ? 1 : -1) * dt / (isCalm ? 0.22 : 0.001))                            // after the steps: in the frame of the bite it is there at once
        gone += dt; let u = Ease.clamp(gone / lasts), e = arc > 0 ? u : Ease.inOut(u)
        at = CGPoint(x: Ease.mix(from.at.x, to.at.x, e), y: Ease.mix(from.at.y, to.at.y, e) + 4 * arc * u * (1 - u)); scale = Ease.mix(from.scale, to.scale, e); if u >= 1 { arc = 0 }
        if var r = rush { r.age += dt; rush = r; let v = Ease.into(Ease.clamp(r.age / 0.26)); maw.move(to: CGPoint(x: Ease.mix(r.from.0.x, r.to.0.x, v), y: Ease.mix(r.from.0.y, r.to.0.y, v)), scale: Ease.mix(r.from.1, r.to.1, v)) }
        maw.update(dt); if !isStill { frame += dt * 9 }; if body.pose == .rolls { body.roll(to: Int(frame) % 6) }
        let eyes = CGPoint(x: at.x - 18 * body.heading * scale, y: at.y + 225 * scale), p = (chewing == nil ? nil : watched) ?? look ?? CGPoint(x: eyes.x + 8, y: eyes.y - 26)
        body.face.gaze = CGPoint(x: (p.x - eyes.x) / (230 * scale), y: (p.y - eyes.y) / (230 * scale))
    }
}

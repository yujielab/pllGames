import CuvenCore
import SpriteKit

/// What the big wave does with a burger: sees it coming, opens wide, gulps, chews until the room has answered, and burps at the shop that gets the swell.
/// The better the burger, the bigger the burp; a bad one comes straight back.
final class WaveActing {
    /// One drawing of an act: how long it is held and what happens in the frame in which it appears.
    private struct Cel {
        let pose: Gulper.Pose, time: Double
        /// Height of the body: the jump in this frame, then where it swings to. 1 = as drawn.
        var jump: Double?, stretch = 1.0
        /// Leaning (+ = back, radians) and units pushed back, where they swing to.
        var lean = 0.0, shift = 0.0, tremble = 0.0
        var run: (() -> Void)?
    }
    /// What a burger gets as an answer. `size` = the push, 0 ... 1 of the way to a shop. `isLate` = a superb one is held in the mouth a little longer, whatever it gets. `isTooGood` = the fourth superb one in a row.
    struct Burp { let side: Double, act: WaveRation.Act, size: Double, isGolden: Bool, isLate: Bool, isTooGood: Bool; var age = 0.0; let release: () -> Void }
    /// free = it rolls. waits = the mouth is open for a burger. eats, chews = it is in. burps = the answer. after = the face it makes then.
    private enum Part { case free, waits, eats, chews, burps, after }

    weak var table: Table?
    /// The way it looks when it rolls to the rival.
    var toRival = 1.0
    let body: Gulper, breath: WaveBreath
    private var part = Part.free, reel: [Cel] = [], left = 0.0, queue: [Burp] = [], pending: (() -> Void)?, isBad = false, chewed = 0.0, bites = 0, meals = 0
    var isFree: Bool { part == .free }
    /// It has room for a new thing: nothing is lost when it is interrupted.
    var isIdle: Bool { part == .free || part == .after }
    /// It waits for a burger and opens its mouth by itself. It burps: a burger that comes now is swallowed behind that.
    var isReady: Bool { part == .waits }
    var isBurping: Bool { part == .burps }
    /// Seconds since the last burger.
    private(set) var hunger = 0.0
    /// The burp that leaves the mouth right now is the great one.
    private(set) var isLoud = false
    private var isCalm: Bool { table?.isCalm ?? false }

    init(_ b: Gulper, _ a: WaveBreath) { body = b; breath = a }

    private static let megaWord = Phrase("嗝——！", "BUUURP!")
    private static let blehWord = Phrase("呸！", "BLEH!")
    /// The burp leaves the mouth: how strong it is, 0 ... 1.
    var heaves: ((Double) -> Void)?
    /// It is done and rolls on, with this face for so many seconds.
    var settled: ((WaveFace.Mood, Double) -> Void)?

    // MARK: What it is told

    func expect(in seconds: Double) {
        guard isIdle || part == .chews else { return }
        let early = max(0, seconds - 0.32)
        body.face.mood = .eager; body.face.delight = meals == 0 ? 1.5 : 1.25                                       // the first one of the match is adored
        body.face.licks()
        start(.waits, [Cel(pose: .rolls, time: early, stretch: 0.93), Cel(pose: .gape, time: min(seconds, 0.16), jump: 0.9, stretch: 1.05, lean: 0.03, shift: 14), Cel(pose: .open, time: max(0.9, seconds), jump: 1.12, stretch: 1.03, lean: 0.045, shift: 20, run: { [weak self] in self?.play("slurp", 0.35) })].filter { $0.time > 0 })
    }
    func swallow(_ quality: Int, golden: Bool, by s: Side) {
        feel(.gulp, strength: s == .me ? 1 : 0.4); isBad = Referee.grade(quality) == .oops; hunger = 0; chewed = 0; bites = 0; meals += 1
        guard part != .burps else { return play("gulp_\(Int.random(in: 0 ... 2))") }                      // it falls into the open mouth
        play("gulp_\(Int.random(in: 0 ... 2))")
        let gulp = Cel(pose: .gulp, time: 0.1, jump: 0.62, stretch: 0.92, lean: -0.03, shift: -10)
        if isBad { play("bleh"); start(.eats, [gulp]); return }
        start(.eats, [gulp, Cel(pose: .swallow, time: queue.isEmpty ? 0.15 : 0.11, jump: 1.24, stretch: 1.04, run: { [weak self] in self?.body.sendDown() })])
    }
    func burp(_ b: Burp) {
        queue.append(b)
        if isIdle || part == .chews { answer() }
    }
    /// The match is over: what was on its way leaves at once, nothing new begins.
    func stops() { finish(); let rest = queue; queue = []; for b in rest { b.release() }; reel = []; left = 0; part = .free; body.lean.goal = 0; body.shift.goal = 0; body.face.delight = 1 }
    /// A word in the free sky over its head, at the end of a match.
    func says(_ p: Phrase) { word(p, from: (-20, 200)) }
    /// A small hiccup without any consequence: it has been poked too often.
    func hiccup() { guard isIdle else { return }; hic(small: true, before: {}); part = .after }
    /// A face for a while, when it has nothing else to do.
    func pull(_ p: Gulper.Pose, for s: Double, jump: Double? = nil) { guard isIdle else { return }; start(.after, [Cel(pose: p, time: s, jump: jump)]) }

    // MARK: The reel

    private func start(_ p: Part, _ list: [Cel]) { part = p; reel = list; left = 0 }
    func update(_ dt: Double) {
        hunger += dt; for i in queue.indices { queue[i].age += dt }
        left -= dt
        while left <= 0 {
            if reel.isEmpty { if !next() { break } else { continue } }
            let c = reel.removeFirst(); left += c.time; if left < c.time - 0.1 { left = c.time }             // after a pause it does not hurry through the drawings
            body.show(c.pose); body.stretch.goal = isCalm ? 1 : c.stretch; body.lean.goal = isCalm ? 0 : c.lean; body.shift.goal = isCalm ? 0 : c.shift; body.tremble = isCalm ? 0 : c.tremble
            if let j = c.jump, !isCalm { body.stretch.value = j; body.stretch.velocity = 0 }
            c.run?()
        }
        // it is still busy with the last one: it hurries
        if part == .burps, let q = queue.first, q.age > 0.6 { finish(); answer() } else if part == .after, !queue.isEmpty { answer() }
    }
    /// What comes when the reel is empty. False = nothing, it rolls.
    private func next() -> Bool {
        switch part {
        case .free: left = 0; return false
        case .waits: isBad = false; start(.after, [Cel(pose: .chew(0), time: 0.2, jump: 0.8), Cel(pose: .rolls, time: 0)])                // nothing came
        case .eats, .chews:
            if !queue.isEmpty { answer(); return true }
            part = .chews; chewed += 0.13; bites += 1
            if isBad { reel = [Cel(pose: .bleh(bites), time: 0.1, jump: bites == 1 ? 1.14 : nil, tremble: 0.6)]; chewed += 0.02 } else {
                if bites % 3 == 1 { play("chew", 0.8) }
                reel = [Cel(pose: .chew(bites), time: 0.13, jump: bites % 2 == 0 ? 0.95 : 1.05)]
            }
            if chewed > 1.6 { start(.after, [Cel(pose: isBad ? .bleh(0) : .bliss, time: 0.7), Cel(pose: .rolls, time: 0)]) }
        case .burps, .after:
            if !queue.isEmpty { answer(); return true }
            part = .free; body.show(.rolls); body.stretch.goal = 1; body.lean.goal = 0; body.shift.goal = 0; body.tremble = 0; left = 0; return false
        }
        return true
    }
    /// Whatever has not left the mouth yet leaves it now: nothing gets lost.
    private func finish() { pending?(); pending = nil }

    // MARK: The answer

    private func answer() {
        guard !queue.isEmpty else { return }
        finish(); let b = queue.removeFirst(); var list: [Cel] = []
        pending = b.release; isLoud = b.act == .full
        if b.side != body.heading { if isCalm { body.face(b.side) } else { list.append(Cel(pose: b.act == .bleh ? .bleh(0) : .chew(1), time: Gulper.turnTime, run: { [weak self] in self?.body.turn(to: b.side) })) } }
        switch b.act {
        case .full: list += loud(b)
        case .short: list += short(b)
        case .hiccup: hic(small: false, before: { [weak self] in self?.finish(); self?.heaves?(0.35) }); reel = list + reel; part = .burps; return
        case .bleh: list += spit()
        case .none: finish(); start(.after, [Cel(pose: .rolls, time: 0)]); return
        }
        start(.burps, list)
    }
    /// It swells, the whole game holds its breath with it, and then the whole bay hears it.
    private func loud(_ b: Burp) -> [Cel] {
        let go = { [weak self] in guard let self else { return }; finish(); heaves?(1); breath.blow(size: 1.05 + 0.6 * b.size, isGolden: b.isGolden, side: b.side); letters(Self.megaWord); body.shift.velocity = isCalm ? 0 : 620 }
        return [
            Cel(pose: .full, time: 0.15, jump: 0.72, stretch: 1.06, run: { [weak self] in guard let self else { return }; table?.services.hush(0.31); feel(.bigBurp, strength: b.side == toRival ? 0.6 : 1) }), Cel(pose: .full, time: 0.06, stretch: 1.1, tremble: 1),
            Cel(pose: .full, time: 0.1, stretch: 1.12, tremble: 1, run: { [weak self] in self?.play("burp_big_\(Int.random(in: 0 ... 2))") }),
            Cel(pose: .burp(0), time: 0.09, jump: 0.8, stretch: 1.02, lean: 0.07, shift: 30, tremble: 1, run: go),
        ] + (1 ... 9).map { Cel(pose: .burp($0), time: 0.085, jump: $0 % 2 == 0 ? 1.05 : 0.97, lean: 0.07 - 0.006 * Double($0), shift: 30, tremble: 0.6) }
            + [Cel(pose: .bliss, time: 0.2, jump: 0.84), Cel(pose: .pardon, time: 0.95, jump: 1.05), Cel(pose: .rolls, time: 0, run: { [weak self] in b.isTooGood ? self?.browsFall() : self?.settle(.sly) })]
    }
    /// In passing: a small burp, a small ring, a moment of joy.
    private func short(_ b: Burp) -> [Cel] {
        let go = { [weak self] in guard let self else { return }; finish(); heaves?(0.45 + b.size); breath.blow(size: 0.5 + 0.8 * b.size, isGolden: b.isGolden, side: b.side); feel(.burp, strength: (0.5 + b.size) * (b.side == toRival ? 1 : 0.4)); body.shift.velocity = isCalm ? 0 : 330 }
        return [
            Cel(pose: .full, time: b.isLate ? 0.29 : 0.13, jump: 0.8, stretch: 1.02, tremble: 0.5, run: { [weak self] in self?.play("burp_\(Int.random(in: 0 ... 2))") }),
            Cel(pose: .burp(0), time: 0.09, jump: 0.86, lean: 0.05, shift: 18, run: go),
        ] + (1 ... 3).map { Cel(pose: .burp($0), time: 0.085, jump: $0 % 2 == 0 ? 1.03 : 0.98, lean: 0.04, shift: 18) }
            + [Cel(pose: .bliss, time: meals < 2 ? 1 : 0.34, jump: 0.86), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.joyful, for: 0.8) })]
    }
    /// The sixth superb burger in a row: its brows fall off, lie on its lip like a moustache, and a hop throws them up again. They sit crooked for three seconds.
    private func browsFall() {
        body.face.losesBrows(); body.face.delight = 1; settled?(.startled, 1.3); play("pop", 0.6)
        start(.after, [Cel(pose: .rolls, time: WaveFace.thrown), Cel(pose: .rolls, time: 0.3, run: { [weak self] in guard let self else { return }; play("jelly", 0.5); if !isCalm { body.hop.velocity = 560 } }), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.joyful, for: 2.6) })])
    }
    /// Everything jumps up, one bubble leaves, and it does not know what that was.
    private func hic(small: Bool, before go: @escaping () -> Void) {
        play("hic_\(Int.random(in: 0 ... 1))", small ? 0.6 : 1)
        if !isCalm { body.hop.velocity = small ? 420 : 760 }
        breath.bubble()
        start(.burps, [Cel(pose: .hic, time: 0.4, jump: isCalm ? nil : small ? 1.12 : 1.26, run: go), Cel(pose: .chew(0), time: 0.1, jump: 0.86), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.startled) })])
    }
    /// Its tongue flaps, then the burger flies back to where it came from.
    private func spit() -> [Cel] {
        let done = bites, flaps = max(1, 4 - done)
        return (0 ..< flaps).map { Cel(pose: .bleh($0 + done), time: 0.1, jump: $0 + done == 0 ? 1.14 : nil, stretch: 1, lean: 0.05, tremble: 0.6) }
            + [Cel(pose: .burp(1), time: 0.18, jump: 0.8, lean: -0.09, shift: -26, run: { [weak self] in guard let self else { return }; finish(); word(Self.blehWord, from: breath.side == toRival ? (-385, -60) : (40, 40)) }),
               Cel(pose: .bleh(1), time: 0.12, jump: 1.06, tremble: 1), Cel(pose: .bleh(0), time: 0.45, tremble: 0.7), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.cross) })]
    }
    private func settle(_ m: WaveFace.Mood, for s: Double = 1.3) { part = .free; body.face.delight = 1; settled?(m, s) }

    // MARK: Voice

    func play(_ s: String, _ v: Double = 1, rate: Double = 1) { table?.services.play(s, volume: v, rate: rate * .random(in: 0.97 ... 1.03), pan: 0.25) }
    func feel(_ h: Haptic, strength: Double = 1) { table?.services.feel(h, strength: strength) }
    /// Drops of water, at a place of the bay.
    func sprays(at p: CGPoint) { if let t = table, let from = breath.node.parent { t.fx.burst(.water, at: t.fx.front.convert(p, from: from), power: 1.2, inFront: true) } }
    /// The great burp has letters: foam that rides on it and bursts on the wall that it hits.
    private func letters(_ p: Phrase) {
        guard let t = table, let from = breath.node.parent else { return }
        let w = t.window, big = t.layout.isRegular, a = t.fx.front.convert(breath.mouth(ahead: 40, up: 10), from: from), b = t.fx.front.convert(breath.mouth(ahead: 330, up: 30), from: from)
        // on a phone smaller, and nowhere so high that it covers the two portraits
        let size: CGFloat = big ? 96 : 76, top = w.height - t.layout.bar.y - (big ? 102 : 73) - 0.62 * max(24, size * t.fx.unit)
        t.fx.foam(t.say(p), from: CGPoint(x: a.x, y: min(a.y, top)), to: CGPoint(x: min(max(b.x, w.safe.left + 20), w.width - w.safe.right - 20), y: min(b.y, top)), size: size)
    }
    /// A word on the side that is away from his shop, the other side belongs to the face of the cook: over its own back when it spits at him, above its tongue when it spits at us.
    /// `corner` = the lower corner of the room it may use, ahead of the mouth and above it.
    private func word(_ p: Phrase, from corner: (ahead: CGFloat, up: CGFloat)) {
        guard let t = table else { return }
        t.fx.shout(t.say(p), .bad, hold: 0.7) { [weak self] in
            guard let self, let t = table, let from = breath.node.parent else { return nil }
            let w = t.window, near = t.fx.front.convert(breath.mouth(ahead: corner.ahead, up: corner.up), from: from), top = w.height - max(w.safe.top, t.fx.ceiling) - 4
            let left = toRival > 0 ? w.safe.left + 4 : min(near.x, w.width - w.safe.right - 134), right = toRival > 0 ? max(near.x, w.safe.left + 134) : w.width - w.safe.right - 4
            let room = CGRect(x: left, y: min(near.y, top - 50), width: right - left, height: max(50, top - near.y))
            return (CGPoint(x: toRival > 0 ? right : left, y: room.midY), [room])
        }
    }
}

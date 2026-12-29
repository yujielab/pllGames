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
    private struct Burp { let side: Double, grade: Grade, isGolden: Bool; var age = 0.0; let release: () -> Void }
    /// free = it rolls. waits = the mouth is open for a burger. eats, chews = it is in. burps = the answer. after = the face it makes then.
    private enum Part { case free, waits, eats, chews, burps, after }

    weak var table: Table?
    let body: Gulper, breath: WaveBreath
    private var part = Part.free, reel: [Cel] = [], left = 0.0, queue: [Burp] = [], pending: (() -> Void)?, grade = Grade.good, chewed = 0.0, bites = 0
    var isFree: Bool { part == .free }
    /// It has room for a new thing: nothing is lost when it is interrupted.
    var isIdle: Bool { part == .free || part == .after }
    /// Seconds since the last burger.
    private(set) var hunger = 0.0
    private var isCalm: Bool { table?.isCalm ?? false }

    init(_ b: Gulper, _ a: WaveBreath) { body = b; breath = a }

    private static let megaWord = Phrase("嗝——！", "BUUURP!")
    private static let burpWord = Phrase("嗝！", "BURP!")
    private static let hicWord = Phrase("嗝…", "hic")
    private static let blehWord = Phrase("呸！", "BLEH!")
    /// The burp leaves the mouth: how strong it is, 0 ... 1.
    var heaves: ((Double) -> Void)?
    /// It is done and rolls on, with this face.
    var settled: ((WaveFace.Mood) -> Void)?

    // MARK: What it is told

    func expect(in seconds: Double) {
        guard isIdle || part == .chews else { return }
        let early = max(0, seconds - 0.32)
        body.face.mood = .eager; body.face.delight = 1.25
        body.face.licks()
        start(.waits, [Cel(pose: .rolls, time: early, stretch: 0.93), Cel(pose: .gape, time: min(seconds, 0.16), jump: 0.9, stretch: 1.05, lean: 0.03, shift: 14), Cel(pose: .open, time: max(0.9, seconds), jump: 1.12, stretch: 1.03, lean: 0.045, shift: 20, run: { [weak self] in self?.play("slurp", 0.35) })].filter { $0.time > 0 })
    }
    func swallow(_ quality: Int, golden: Bool) {
        grade = Referee.grade(quality); hunger = 0; chewed = 0; bites = 0
        guard part != .burps else { return play("gulp_\(Int.random(in: 0 ... 2))") }                      // it falls into the open mouth
        play("gulp_\(Int.random(in: 0 ... 2))")
        let gulp = Cel(pose: .gulp, time: 0.1, jump: 0.62, stretch: 0.92, lean: -0.03, shift: -10)
        if grade == .oops { play("bleh"); start(.eats, [gulp]); return }
        start(.eats, [gulp, Cel(pose: .swallow, time: queue.isEmpty ? 0.15 : 0.11, jump: 1.24, stretch: 1.04, run: { [weak self] in self?.body.sendDown() })])
    }
    func burp(to side: Double, quality: Int, golden: Bool, release: @escaping () -> Void) {
        queue.append(Burp(side: side, grade: Referee.grade(quality), isGolden: golden, release: release))
        if isIdle || part == .chews { answer() }
    }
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
        case .waits: grade = .good; start(.after, [Cel(pose: .chew(0), time: 0.2, jump: 0.8), Cel(pose: .rolls, time: 0)])                // nothing came
        case .eats, .chews:
            if !queue.isEmpty { answer(); return true }
            part = .chews; chewed += 0.13; bites += 1
            if grade == .oops { reel = [Cel(pose: .bleh(bites), time: 0.1, jump: bites == 1 ? 1.14 : nil, tremble: 0.6)]; chewed += 0.02 } else {
                if bites % 3 == 1 { play("chew", 0.8) }
                reel = [Cel(pose: .chew(bites), time: 0.13, jump: bites % 2 == 0 ? 0.95 : 1.05)]
            }
            if chewed > 1.6 { start(.after, [Cel(pose: grade == .oops ? .bleh(0) : .bliss, time: 0.7), Cel(pose: .rolls, time: 0)]) }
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
        pending = b.release
        if b.side != body.heading { if isCalm { body.face(b.side) } else { list.append(Cel(pose: b.grade == .oops ? .bleh(0) : .chew(1), time: Gulper.turnTime, run: { [weak self] in self?.body.turn(to: b.side) })) } }
        switch b.grade {
        case .superb: list += loud(b)
        case .good: list += short(b)
        case .fair: hic(small: false, before: { [weak self] in self?.finish(); self?.heaves?(0.4); self?.word(Self.hicWord, .tide) }); reel = list + reel; part = .burps; return
        case .oops: list += spit()
        }
        start(.burps, list)
    }
    /// It swells, it holds, and then the whole bay hears it.
    private func loud(_ b: Burp) -> [Cel] {
        let go = { [weak self] in guard let self else { return }; finish(); heaves?(1); breath.blow(size: 1.25, isGolden: b.isGolden, side: b.side); word(Self.megaWord, b.isGolden ? .golden : .tide); body.shift.velocity = isCalm ? 0 : 620 }
        return [
            Cel(pose: .full, time: 0.15, jump: 0.72, stretch: 1.06), Cel(pose: .full, time: 0.06, stretch: 1.1, tremble: 1),
            Cel(pose: .full, time: 0.1, stretch: 1.12, tremble: 1, run: { [weak self] in self?.play("burp_big_\(Int.random(in: 0 ... 1))") }),
            Cel(pose: .burp(0), time: 0.09, jump: 0.8, stretch: 1.02, lean: 0.07, shift: 30, tremble: 1, run: go),
        ] + (1 ... 9).map { Cel(pose: .burp($0), time: 0.085, jump: $0 % 2 == 0 ? 1.05 : 0.97, lean: 0.07 - 0.006 * Double($0), shift: 30, tremble: 0.6) }
            + [Cel(pose: .bliss, time: 0.2, jump: 0.84), Cel(pose: .pardon, time: 0.95, jump: 1.05), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.sly) })]
    }
    private func short(_ b: Burp) -> [Cel] {
        let go = { [weak self] in guard let self else { return }; finish(); heaves?(0.75); breath.blow(size: 0.8, isGolden: b.isGolden, side: b.side); word(Self.burpWord, .tide); body.shift.velocity = isCalm ? 0 : 330 }
        return [
            Cel(pose: .full, time: 0.13, jump: 0.8, stretch: 1.02, tremble: 0.5, run: { [weak self] in self?.play("burp_\(Int.random(in: 0 ... 2))") }),
            Cel(pose: .burp(0), time: 0.09, jump: 0.86, lean: 0.05, shift: 18, run: go),
        ] + (1 ... 4).map { Cel(pose: .burp($0), time: 0.085, jump: $0 % 2 == 0 ? 1.03 : 0.98, lean: 0.04, shift: 18) }
            + [Cel(pose: .bliss, time: 0.7, jump: 0.86), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.joyful) })]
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
            + [Cel(pose: .burp(1), time: 0.18, jump: 0.8, lean: -0.09, shift: -26, run: { [weak self] in self?.finish(); self?.word(Self.blehWord, .bad) }),
               Cel(pose: .bleh(1), time: 0.12, jump: 1.06, tremble: 1), Cel(pose: .bleh(0), time: 0.45, tremble: 0.7), Cel(pose: .rolls, time: 0, run: { [weak self] in self?.settle(.cross) })]
    }
    private func settle(_ m: WaveFace.Mood) { part = .free; body.face.delight = 1; settled?(m) }

    // MARK: Voice

    func play(_ s: String, _ v: Double = 1) { table?.services.play(s, volume: v, rate: .random(in: 0.97 ... 1.03), pan: 0.25) }
    /// A word of foam in front of the mouth.
    private func word(_ p: Phrase, _ look: Effects.Shout) {
        guard let t = table, let from = breath.node.parent else { return }
        t.fx.shout(t.say(p), at: t.fx.front.convert(breath.mouth(ahead: 150, up: 130), from: from), look, hold: 0.7)
    }
}

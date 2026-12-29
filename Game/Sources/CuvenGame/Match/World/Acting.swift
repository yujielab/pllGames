import CuvenCore

/// One moment of a number: the rival's cook shows this face for so many seconds.
struct Grimace {
    let face: BayCook.Mood, seconds: Double
    /// How far he leans towards the big wave, below zero = away from it.
    var lean = 0.0
    /// What one hears of him: which of his voices, how loud and how fast.
    var says: (voice: Int, volume: Double, rate: Double)?
    init(_ f: BayCook.Mood, _ s: Double, lean l: Double = 0, says v: (voice: Int, volume: Double, rate: Double)? = nil) { face = f; seconds = s; lean = l; says = v }
}

/// What he plays when something happens to him, or when something of his has happened to me: a short list of faces. The higher the rank, the more it hurts.
struct Number {
    let rank: Int, beats: [Grimace]

    // MARK: 5, it hurts

    /// First it hurts, then he deals with it in his own way.
    static func struck(by p: Prank) -> Number {
        switch p {
        case .gull: Number(rank: 5, beats: [Grimace(.hurts, 0.6), Grimace(.robbed, 2), Grimace(.fumes, 0.9)])
        case .ink: Number(rank: 5, beats: [Grimace(.hurts, 0.7), Grimace(.stares, 2.2)])
        case .wave: Number(rank: 5, beats: [Grimace(.hurts, 0.5), Grimace(.drips, 1.8), Grimace(.starts, 0.3)])
        case .fish: Number(rank: 5, beats: [Grimace(.slapped, 0.5), Grimace(.stares, 1.2)])
        }
    }
    /// The ring of a burp: he hangs flat in the wind, and then he blinks once. When it has cost him the lead or a golden order he shakes his fist.
    static func blown(isSore s: Bool) -> Number { Number(rank: 5, beats: [Grimace(.blown, 0.6), Grimace(.looks, 0.15), Grimace(.blinks, 0.16), s ? Grimace(.fumes, 0.9, says: (3, 0.6, 0.9)) : Grimace(.looks, 0.2)]) }
    /// His own burger comes back into his face.
    static let sentBack = Number(rank: 5, beats: [Grimace(.hurts, 0.9), Grimace(.starts, 0.4)])
    static let flooded = Number(rank: 5, beats: [Grimace(.hurts, 0.4)])

    // MARK: 4, he has lost a round

    /// I have caught what he had sent. He cannot believe it, and then he is angry.
    static let beaten = Number(rank: 4, beats: [Grimace(.hangs, 0.7), Grimace(.fumes, 0.6, says: (3, 0.6, 0.8))])

    // MARK: 3, he sees it coming

    /// One of my pranks is on its way. He looks at it, thinks nothing of it, tosses his patty, and then he knows. Who has met it before is not fooled twice.
    static func sees(_ p: Prank, isKnown: Bool) -> Number {
        let (look, toss) = p == .ink ? (0.18, 0.22) : p == .wave ? (0.25, 0.3) : (0.2, 0.3), fear = Grimace(.fears, 2.6, says: (3, 0.35, 1.1))
        return Number(rank: 3, beats: isKnown ? [fear] : [Grimace(.looks, look, lean: p == .wave ? -0.08 : 0.08), Grimace(.tosses, toss), fear])
    }
    /// When he looks up, in seconds from the end of its flight.
    static func sight(of p: Prank) -> Double { p == .ink ? -0.7 : p == .wave ? -0.65 : 0.05 }
    /// The big wave has my burger in its mouth and turns to him. The patty stays in the ladle.
    static let braces = Number(rank: 3, beats: [Grimace(.looks, 1.1, lean: 0.06)])
    static let startled = Number(rank: 3, beats: [Grimace(.starts, 0.45), Grimace(.blinks, 0.13)])

    // MARK: 2, he is glad

    static let laughs = Number(rank: 2, beats: [Grimace(.gloats, 2, says: (1, 1, 1))])
    static let escapes = Number(rank: 2, beats: [Grimace(.cheers, 0.9)])
    /// His burger has hit my pier. When it brings him the lead he shows off.
    static func cheers(isGolden g: Bool, leads: Bool) -> Number { Number(rank: 2, beats: [Grimace(leads ? .gloats : .cheers, leads ? 1.6 : g ? 1.3 : 0.6, says: (1, g || leads ? 0.9 : 0.6, 1))]) }

    // MARK: 1, he does something

    /// He rings, throws, leans over his sill and looks after it.
    static func serves(throwsAfter t: Double) -> Number { Number(rank: 1, beats: [Grimace(.serves, t), Grimace(.looks, 1.3, lean: 0.08)]) }
    /// Two fingers in the mouth: he calls one of his animals.
    static let calls = Number(rank: 1, beats: [Grimace(.whistles, 0.35)])
    static let teases = Number(rank: 1, beats: [Grimace(.teases, Table.tease, says: (0, 1, 1))])
    static let praises = Number(rank: 1, beats: [Grimace(.cheers, 1)])
    /// A golden order: he wants it too.
    static let wants = Number(rank: 1, beats: [Grimace(.starts, 0.4)])
}

/// The rival's cook is an actor. In a match something happens to him every four seconds: the rank decides what may interrupt what. More pain cuts in at once. Everything else waits until one has seen his present face, but not for long, for a laugh that comes too late is none.
final class Acting {
    private let cook: BayCook
    private var now: Number?, next = 0, left = 0.0, stood = 9.0, late: (number: Number, left: Double)?, isOver = false
    /// One hears him.
    final var says: (Int, Double, Double) -> Void = { _, _, _ in }
    /// How long a face must stand before one has seen it, and how long another one waits for that.
    private static let seen = 0.35, patience = 0.6

    init(_ c: BayCook) { cook = c }
    /// He plays something. As long as he does not, he cooks.
    var isOn: Bool { now != nil }

    func play(_ n: Number) {
        guard !isOver else { return }
        if let p = now, n.rank <= p.rank, stood < Self.seen { late = (n, Self.patience) } else { start(n) }
    }
    /// The match is over: from now on the last scene tells him what to do.
    func close() { isOver = true; now = nil; late = nil }

    func update(_ dt: Double) {
        stood += dt; left -= dt
        if let l = late { if stood >= Self.seen { start(l.number) } else { late = l.left > dt ? (l.number, l.left - dt) : nil } }
        if now != nil, left <= 0 { turn() }
    }
    private func start(_ n: Number) { now = n; next = 0; late = nil; turn() }
    private func turn() {
        guard let n = now, next < n.beats.count else { now = nil; return }
        let b = n.beats[next]; next += 1; left = b.seconds; stood = 0; cook.feel(b.face, for: b.seconds + 0.02, lean: b.lean); if let s = b.says { says(s.voice, s.volume, s.rate) }
    }
}

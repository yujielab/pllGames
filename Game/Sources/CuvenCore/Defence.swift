/// What the player does against a prank that has arrived. One value per prank, fed with time and fingers; the views draw it.
/// Gull: tap him. Ink: rub it off. Wave: put any finger down and keep it there. Fish: touch it and it flies back.
/// Whoever hears of a prank too late, because the line was slow, still gets the whole window.
public struct Defence: Sendable {
    public enum Outcome: Sendable, Equatable { case countered, hit }
    public let kind: Prank, flight: Wire.Flight
    /// Seconds since the impact, negative while it is still flying towards us.
    public internal(set) var age: Double
    /// 0...1: how far the counter-move has got (ink rubbed off, seconds held).
    public internal(set) var progress = 0.0
    /// Set once. The ink may still be rubbed off after it has hit.
    public internal(set) var outcome: Outcome?
    /// Seconds after the impact in which the counter-move works, for the wave: has to begin. A fish gives less time with every leg.
    public let window: Double
    private let rules: Rules.Pranks
    /// How long a finger has been down, and how many of the fingers were there before the wave set off: those do not count.
    private var held = 0.0, resting: Int?

    /// `ease` = the player's own share of the usual time in percent, see `Referee.ease`.
    public init(_ flight: Wire.Flight, matchTime: Double, rules: Rules = .standard, ease: Int = 100) {
        let k = Prank(rawValue: max(0, min(Prank.allCases.count, flight.k) - 1)) ?? .gull, r = rules.pranks
        kind = k; self.flight = flight; self.rules = r
        age = min(0, matchTime - Double(flight.hit) / 1000)
        window = Double(k.window(leg: flight.leg, rules) * ease) / 100_000
    }

    /// 0...1: how much of the window is gone.
    public var urgency: Double { max(0, min(1, age / window)) }
    /// 0...1: how much of the glass is covered. Rubbed ink is gone for good, the rest dries in its last second.
    public var ink: Double {
        guard kind == .ink, age >= 0 else { return 0 }
        return max(0, 1 - progress) * max(0, min(1, Double(rules.ink.stays) / 1000 - age))
    }
    /// The answer is known and nothing is left to look at or to rub: the prank can be put away.
    public var isOver: Bool { outcome != nil && (kind != .ink || ink <= 0) }

    /// `fingersDown` = fingers on the glass during this step, no matter where.
    public mutating func step(_ dt: Double, fingersDown: Int) {
        age += dt
        if kind == .wave, outcome == nil { hold(dt, fingersDown) }
        if outcome == nil, age >= window, held == 0 { outcome = .hit }
    }
    /// The wave: a finger that comes down in time holds on for a moment. Fingers that have been resting since before the wave set off do not count.
    private mutating func hold(_ dt: Double, _ fingers: Int) {
        let old = min(resting ?? fingers, fingers), need = Double(rules.wave.hold) / 1000
        resting = old
        held = fingers <= old ? 0 : held > 0 || age - dt < window ? held + dt : 0
        progress = min(1, held / need)
        if held >= need, age >= 0 { outcome = .countered }
    }
    /// The gull was touched.
    public mutating func swat() { touch(.gull) }
    /// The fish was touched or flicked. Speed makes no difference: a slow child sends it back as well as a fast adult.
    public mutating func flick(speed: Double = 0) { touch(.fish) }
    /// A finger rubbed over the ink, distance in parts of the window's height.
    public mutating func rub(_ distance: Double) {
        guard kind == .ink, age >= 0, distance > 0 else { return }
        progress = min(1, progress + distance * 1000 / Double(rules.ink.wipe))
        if progress >= 1, outcome == nil { outcome = .countered }
    }
    private mutating func touch(_ k: Prank) { if kind == k, age >= 0, outcome == nil { progress = 1; outcome = .countered } }
}

extension Prank {
    /// Milliseconds to counter it. `leg` = how often a fish has been thrown back.
    public func window(leg: Int = 0, _ r: Rules = .standard) -> Int {
        let p = r.pranks
        return switch self {
        case .gull: p.gull.window
        case .ink: p.ink.window
        case .wave: p.wave.window
        case .fish: max(p.fish.shortest, p.fish.window - p.fish.faster * leg)
        }
    }
}

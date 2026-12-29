#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// Never twice the same: once in a while a thing on my counter does what nobody has seen it do before. It is found, not announced: no word, no sign, and it changes neither a mark nor a point.
/// The dice are thrown on my own phone only.
struct Surprises {
    /// How a patty is turned over.
    enum Flip { case plain, twice, onEdge }
    /// What a layer brings along: an egg with two yolks, somebody who lives in the lettuce.
    enum Guest { case twins, caterpillar }
    /// Seconds since the last one.
    private var since = 99.0

    mutating func update(_ dt: Double) { since += dt }
    /// Once in `n` times, but never two within twenty seconds, and none in the last ten.
    mutating func roll(_ n: Int, _ t: Table) -> Bool {
        guard since > 20, t.left > 10, Int.random(in: 0 ..< n) == 0 else { return false }
        since = 0; return true
    }
    mutating func flip(_ t: Table) -> Flip { t.isCalm ? .plain : roll(100, t) ? .onEdge : roll(20, t) ? .twice : .plain }
}

#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// The numbers of `rules/rules.json`. The file is copied into `Rules.generated.swift` by `rules/embed.mjs`; a test compares the two.
public struct Rules: Codable, Sendable, Equatable {
    /// `curtain` = from "both ready" until the countdown begins. Before `knockoutFrom` the water stops at `door`. `firstServe`, `serveGap` = faster than
    /// any hands can be. `settle` = how long the result waits after the final bell for a phone with a slow line.
    public struct Match: Codable, Sendable, Equatable { public var length, curtain, countdown, highTide, knockoutFrom, door, firstServe, serveGap, settle: Int }
    /// The first `beefSecond` orders have their patty in second place, so that both hands have work at once. From the high tide on new orders have only `rushSize` layers.
    public struct Orders: Codable, Sendable, Equatable { public var count: Int, sizes: [Int], repeatFrom, beefSecond, rushSize: Int, toppings, sauces: String, saucePercent, twoPattiesFrom: Int }
    public struct Griddle: Codable, Sendable, Equatable { public var spots, press, side, perfect, good, rest, dark, burnt, flip, tray: Int }
    public struct Crane: Codable, Sendable, Equatable { public var carry, reach, decay, period, fall, fine, wobbly, sauce, undo: Int }
    /// A layer lies `neatFree` percent of the bun beside the middle for nothing, from `neatZero` on it is worth nothing. One that costs more than `flaw` points is a flaw.
    public struct Quality: Codable, Sendable, Equatable { public var donenessLoss, neatLoss, neatFree, neatZero, mistake, flaw, ringAgain: Int }
    /// `grades` = least quality, percent of the push, percent of a prank float. No burger pushes further than `most`.
    public struct Push: Codable, Sendable, Equatable { public var perLayer, highTide, golden, leaderLoses, most: Int, grades: [[Int]] }
    /// Called between `from` and `to`, announced `notice` ms before.
    public struct Golden: Codable, Sendable, Equatable { public var from, to, notice, size, patties, minimum, hold: Int }
    public struct Pranks: Codable, Sendable, Equatable {
        public struct Gull: Codable, Sendable, Equatable { public var window: Int }
        public struct Ink: Codable, Sendable, Equatable { public var window, stays, wipe: Int }
        public struct Wave: Codable, Sendable, Equatable { public var window, hold, rocks: Int }
        /// Every leg gives `faster` less time to touch it, down to `shortest`. The first flight back takes `back`, every further one `sooner` less, down to `least`.
        public struct Fish: Codable, Sendable, Equatable { public var window, faster, shortest, legs, stun, back, sooner, least: Int }
        /// Percent. Every player has his own share of the usual time to counter a prank, see `Referee.ease`.
        public struct Ease: Codable, Sendable, Equatable { public var start, countered, hit, least, most: Int }
        /// `last` = no impact in the last ms of the match. `answer` = whoever says nothing for so long after the impact was hit.
        /// `seen` = everybody sees a prank coming for so long at least, even if the message was late. `crash` = a prank that still has so long to go can be met in the air.
        /// `shortest` = no window is shorter than that, whatever the own share is. `early` = a touch so little before the impact still counts;
        /// an earlier one startles gull and fish for `startled`.
        public var kinds: [String], start, flight, gap, last, answer, seen, crash, shortest, early, startled: Int, ease: Ease, gull: Gull, ink: Ink, wave: Wave, fish: Fish
    }
    /// Rubber ducks for the weaker one of two friends: 0...3 of them. Every list has one entry for each number. Percent, except `star` = ms.
    /// `push` = how far his burgers push, `against` = how far the burgers of the other one push against him, `floats` = more for his pranks with every burger,
    /// `star` = so much longer is a side perfect, `swing` = of his hook. From `hints` ducks on the crate he needs next lights up.
    /// The room offers one, two or three of them to whoever has lost when all burgers of the winner together were worth `offer` percent of his own,
    /// and he went under `early` ms before the end or has lost before.
    public struct Ducks: Codable, Sendable, Equatable {
        public var push, against, floats, star, swing: [Int], hints: Int, offer: [Int], early: Int
        /// The number of ducks comes from outside, so it may be anything.
        static func pick(_ list: [Int], _ n: Int) -> Int { list[max(0, min(list.count - 1, n))] }
    }
    /// From when on something about a match is worth a headline, see `Story`.
    public struct Story: Codable, Sendable, Equatable { public var blitz, rally, crash, nabs, comeback, last, streak, gold, learner, close: Int }
    public var version: Int, match: Match, orders: Orders, griddle: Griddle, crane: Crane, quality: Quality, push: Push, golden: Golden, pranks: Pranks, ducks: Ducks, story: Story

    public static let standard: Rules = {
        do { return try JSONDecoder().decode(Rules.self, from: Data(rulesText.utf8)) } catch { fatalError("rules.json does not fit Rules: \(error)") }
    }()
    /// The rules for the kitchen of somebody with ducks. What the referee needs is the same for both.
    public func with(ducks n: Int) -> Rules {
        var r = self
        r.griddle.perfect += Ducks.pick(ducks.star, n); r.crane.reach = crane.reach * Ducks.pick(ducks.swing, n) / 100
        return r
    }
    public var withLifeRing: Rules { with(ducks: 3) }
}

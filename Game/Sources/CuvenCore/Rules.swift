#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// The numbers of `rules/rules.json`. The file is copied into `Rules.generated.swift` by `rules/embed.mjs`; a test compares the two.
public struct Rules: Codable, Sendable, Equatable {
    /// `curtain` = from "both ready" until the countdown begins. Before `knockoutFrom` the water stops at `door`. `firstServe`, `serveGap` = faster than
    /// any hands can be. `brink` = so long a shop stands in deep water before it goes under; until then a burger still saves it.
    /// `settle` = how long the result waits after the final bell for a phone with a slow line.
    public struct Match: Codable, Sendable, Equatable { public var length, curtain, countdown, highTide, knockoutFrom, door, brink, firstServe, serveGap, settle: Int }
    /// The first `beefLast` orders have their patty on top of everything, so that there is time to read them; the next ones until `beefSecond` have it in second place,
    /// so that both hands have work at once. From the high tide on new orders have only `rushSize` layers.
    public struct Orders: Codable, Sendable, Equatable { public var count: Int, sizes: [Int], repeatFrom, beefLast, beefSecond, rushSize: Int, toppings, sauces: String, saucePercent, twoPattiesFrom: Int }
    /// A side is done after `side`. So long before and after the star it costs nothing to take it off (`perfect`), then `loss` points with every second.
    /// `warm` = the patties that lie on the griddle already at the opening bell, by the time that is left until their star.
    public struct Griddle: Codable, Sendable, Equatable { public var spots, press, side: Int, warm: [Int], perfect, loss, good, rest, dark, burnt, flip, tray: Int }
    public struct Crane: Codable, Sendable, Equatable { public var carry, reach, decay, period, fall, fine, wobbly, sauce, undo: Int }
    /// A layer lies `neatFree` percent of the bun beside the middle for nothing, from `neatZero` on it is worth nothing. One that costs more than `flaw` points is a flaw.
    /// An unfinished burger needs a second ring, from `ringGap` to `ringAgain` after the first.
    public struct Quality: Codable, Sendable, Equatable { public var donenessLoss, neatLoss, neatFree, neatZero, mistake, flaw, ringGap, ringAgain: Int }
    /// `grades` = least quality, percent of the push, percent of a prank float. No burger pushes further than `most`, the one that wins the golden order
    /// not further than `goldenMost`.
    public struct Push: Codable, Sendable, Equatable { public var perLayer, highTide, golden, leaderLoses, most, goldenMost: Int, grades: [[Int]] }
    /// Called between `from` and `to`, announced `notice` ms before.
    public struct Golden: Codable, Sendable, Equatable { public var from, to, notice, size, patties, minimum, hold: Int }
    public struct Pranks: Codable, Sendable, Equatable {
        public struct Gull: Codable, Sendable, Equatable { public var window: Int }
        /// `blots` lie on the glass, and each of them goes as a whole.
        public struct Ink: Codable, Sendable, Equatable { public var window, stays, wipe, blots: Int }
        /// A finger holds on for `hold`, and whoever lets go less than `grace` before the wave breaks has held on.
        public struct Wave: Codable, Sendable, Equatable { public var window, hold, grace, rocks: Int }
        /// Every leg gives `faster` less time to touch it, down to `shortest`. The first flight back takes `back`, every further one `sooner` less, down to `least`.
        public struct Fish: Codable, Sendable, Equatable { public var window, faster, shortest, legs, stun, back, sooner, least: Int }
        /// Percent. Every player has his own share of the usual time to counter a prank, see `Referee.ease`.
        public struct Ease: Codable, Sendable, Equatable { public var start, countered, hit, least, most: Int }
        /// `start` = what the floats hold at the bell, see `Referee.floats`. `gap` = at least so long after the last impact the next prank arrives; for a fish that comes back it is `apart`. `last` = no impact in the last ms of the match. `answer` = whoever says nothing for so long after the impact was hit.
        /// `seen` = everybody sees a prank coming for so long at least, even if the message was late. `crash` = a prank that still has so long to go can be met in the air.
        /// `shortest` = no window is shorter than that, whatever the own share is. `early` = a touch so little before the impact still counts;
        /// an earlier one startles gull and fish for `startled`.
        public var kinds: [String], start: [Int], flight, gap, apart, last, answer, seen, crash, shortest, early, startled: Int, ease: Ease, gull: Gull, ink: Ink, wave: Wave, fish: Fish
    }
    /// Rubber ducks for the weaker one of two friends: 0...3 of them. Every list has one entry for each number. Percent, except `star` = ms.
    /// `push` = how far his burgers push, `against` = how far the burgers of the other one push against him, `floats` = more for his pranks with every burger,
    /// `star` = so much longer is a side perfect, `swing` = of his hook. From `hints` ducks on the crate he needs next lights up.
    /// The room offers one, two or three of them to whoever has lost when all burgers of the winner together were worth `offer` percent of his own,
    /// and the third one only when he has lost `third` times in a row with two of them.
    public struct Ducks: Codable, Sendable, Equatable {
        public var push, against, floats, star, swing: [Int], hints: Int, offer: [Int], third: Int
        /// The number of ducks comes from outside, so it may be anything.
        static func pick(_ list: [Int], _ n: Int) -> Int { list[max(0, min(list.count - 1, n))] }
    }
    /// From when on something about a match is worth a headline, see `Story`; the headlines of the last `memory` matches do not come again.
    /// The lead changes hands only when the water is `lead` thousandths on the other side.
    public struct Story: Codable, Sendable, Equatable { public var blitz, comeback, nabs, crash, last, rally, rallyAgain, streak, close, gold, learner, atlast, level, turns, lead, memory: Int }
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
}

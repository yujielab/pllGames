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
    public struct Crane: Codable, Sendable, Equatable { public var carry, reach, decay, period, fall, neat, fine, wobbly, sauce, undo: Int }
    public struct Quality: Codable, Sendable, Equatable { public var donenessLoss, neatLoss, neatFree, neatZero, mistake, ringAgain: Int }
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
        /// `shortest` = no window is shorter than that, whatever the own share is. `early` = a touch so little before the impact still counts;
        /// an earlier one startles gull and fish for `startled`.
        public var kinds: [String], start, flight, gap, last, answer, shortest, early, startled: Int, ease: Ease, gull: Gull, ink: Ink, wave: Wave, fish: Fish
    }
    /// Percent of the usual numbers.
    public struct LifeRing: Codable, Sendable, Equatable { public var perfect, good, reach, window: Int }
    public var version: Int, match: Match, orders: Orders, griddle: Griddle, crane: Crane, quality: Quality, push: Push, golden: Golden, pranks: Pranks, lifeRing: LifeRing

    public static let standard: Rules = {
        do { return try JSONDecoder().decode(Rules.self, from: Data(rulesText.utf8)) } catch { fatalError("rules.json does not fit Rules: \(error)") }
    }()
    /// The rules for the kitchen of a player who wears the life ring: the hook hangs still, the star is wider, pranks give more time.
    public var withLifeRing: Rules {
        var r = self; let l = lifeRing
        r.griddle.perfect = griddle.perfect * l.perfect / 100; r.griddle.good = griddle.good * l.good / 100; r.crane.reach = crane.reach * l.reach / 100
        r.pranks.gull.window = pranks.gull.window * l.window / 100; r.pranks.ink.window = pranks.ink.window * l.window / 100
        r.pranks.wave.window = pranks.wave.window * l.window / 100
        r.pranks.fish.window = pranks.fish.window * l.window / 100; r.pranks.fish.shortest = pranks.fish.shortest * l.window / 100
        return r
    }
}

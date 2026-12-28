#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// The numbers of `rules/rules.json`. The file is copied into `Rules.generated.swift` by `rules/embed.mjs`; a test compares the two.
public struct Rules: Codable, Sendable, Equatable {
    public struct Match: Codable, Sendable, Equatable { public var length, countdown, highTide, knockoutFrom, door: Int }
    public struct Orders: Codable, Sendable, Equatable { public var count: Int, sizes: [Int], repeatFrom: Int, toppings, sauces: String, saucePercent, twoPattiesFrom: Int }
    public struct Griddle: Codable, Sendable, Equatable { public var spots, press, side, perfect, good, rest, dark, burnt, flip, tray: Int }
    public struct Crane: Codable, Sendable, Equatable { public var carry, reach, decay, period, fall, neat, fine, wobbly, sauce, undo: Int }
    public struct Quality: Codable, Sendable, Equatable { public var donenessLoss, neatLoss, neatFree, neatZero, mistake, ringAgain: Int }
    public struct Push: Codable, Sendable, Equatable { public var perLayer, highTide, golden, leaderLoses: Int, grades: [[Int]] }
    public struct Golden: Codable, Sendable, Equatable { public var from, to, size, minimum, hold: Int }
    public struct Pranks: Codable, Sendable, Equatable {
        public struct Gull: Codable, Sendable, Equatable { public var window: Int }
        public struct Ink: Codable, Sendable, Equatable { public var window, stays, wipe: Int }
        public struct Wave: Codable, Sendable, Equatable { public var window, hold, rocks: Int }
        public struct Fish: Codable, Sendable, Equatable { public var window, faster, shortest, legs, stun: Int }
        public var kinds: [String], start, flight, gap, last: Int, gull: Gull, ink: Ink, wave: Wave, fish: Fish
    }
    public var version: Int, match: Match, orders: Orders, griddle: Griddle, crane: Crane, quality: Quality, push: Push, golden: Golden, pranks: Pranks

    public static let standard: Rules = {
        do { return try JSONDecoder().decode(Rules.self, from: Data(rulesText.utf8)) } catch { fatalError("rules.json does not fit Rules: \(error)") }
    }()
}

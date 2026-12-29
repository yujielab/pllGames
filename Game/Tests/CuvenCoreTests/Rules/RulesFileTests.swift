import Foundation
import Testing
@testable import CuvenCore

/// The app and the server play by the same file, and the file makes sense.
@Suite struct RulesFileTests {
    @Test func theCopyInTheAppIsUpToDate() throws {
        let file = try Data(contentsOf: TextTests.game.deletingLastPathComponent().appendingPathComponent("rules/rules.json"))
        #expect(try JSONDecoder().decode(Rules.self, from: file) == .standard, "run: node rules/embed.mjs")
        // Nothing in the file that the code does not know, and nothing in the code that is not in the file.
        var known = try JSONSerialization.jsonObject(with: file) as? [String: Any] ?? [:]
        #expect(known.removeValue(forKey: "about") != nil)                     // only a remark for people who read the file
        let used = try JSONSerialization.jsonObject(with: JSONEncoder().encode(Rules.standard)) as? NSDictionary
        #expect(known as NSDictionary == used)
    }
    @Test func theNumbersFitTogether() {
        let r = Rules.standard
        #expect(r.griddle.perfect < r.griddle.good && r.griddle.good < r.griddle.side && r.griddle.perfect < r.griddle.dark && r.griddle.rest + r.griddle.perfect < r.griddle.burnt)
        #expect(r.quality.neatFree < r.crane.fine && r.crane.fine < r.crane.wobbly && r.crane.wobbly < r.crane.reach)
        #expect(r.match.knockoutFrom < r.match.highTide && r.match.highTide < r.match.length && r.golden.to < r.match.highTide && r.golden.from > r.golden.notice)
        #expect(r.orders.count < Referee.golden && r.orders.repeatFrom < r.orders.sizes.count && r.orders.rushSize >= 3 && r.orders.sizes.allSatisfy { $0 >= 3 })
        #expect(r.orders.sizes.prefix(r.orders.beefLast).allSatisfy { $0 < r.orders.twoPattiesFrom } && r.griddle.warm.allSatisfy { $0 < r.griddle.side } && r.quality.ringGap < r.quality.ringAgain)
        #expect(r.push.grades.map { $0[0] } == r.push.grades.map { $0[0] }.sorted(by: >) && r.push.grades.last?[0] == 0 && r.push.leaderLoses < 100)
        #expect(r.pranks.kinds.count == Prank.allCases.count && r.pranks.answer > r.pranks.ink.window * r.pranks.ease.most / 100)
        // No window becomes impossible, and a fish that comes back is in the air longer than the startled one stays away.
        #expect(r.pranks.shortest >= 400 && r.pranks.fish.least >= r.pranks.startled && r.pranks.early < r.pranks.shortest)
        // A whole counter-move, even of the slowest player, is over before the next prank may arrive.
        for k in Prank.allCases { #expect(k.window(leg: 0, r) * r.pranks.ease.most / 100 + r.pranks.wave.hold < r.pranks.gap) }
    }
}

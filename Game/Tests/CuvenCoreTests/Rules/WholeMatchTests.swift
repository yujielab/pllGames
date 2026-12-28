import Testing
@testable import CuvenCore

/// More than a thousand matches from the opening bell to the result. Nothing impossible may ever happen in them, and the numbers of `rules.json` have to
/// make fair and exciting matches of them. Statistics need many matches, so they run only in release mode (some seconds):
/// `swift test -c release -Xswiftc -enable-testing --filter WholeMatchTests`
@Suite struct WholeMatchTests {
    #if DEBUG
    private static let isQuick = false
    #else
    private static let isQuick = true
    #endif
    private static let people: [CookSkill] = [.child, .novice, .typical, .expert]
    /// How often `a` wins against `b` has to lie within these limits.
    private func expect(_ a: CookSkill, against b: CookSkill, wins limits: ClosedRange<Double>, in n: Int = 200, sourceLocation: SourceLocation = #_sourceLocation) async {
        let wins = await Series(n, a, b).wins; #expect(limits.contains(wins), sourceLocation: sourceLocation)
    }

    // MARK: Nothing impossible

    @Test func everyMatchEndsAndTheWinnerIsWhereTheWaterIsNot() async {
        let n = Self.isQuick ? 40 : 1
        for a in Self.people {
            #expect(await Series(n, a, a).faults.isEmpty)
            for s in PracticeNetwork.Skill.allCases { #expect(await Series(n, a, .practice(s), from: 500).faults.isEmpty) }
        }
        for t in Trickster.Trick.allCases { #expect(await Series(n, { _ in Trickster(t, seat: 0) }, { ComputerCook(.typical, seat: 1, seed: $0) }).faults.isEmpty) }
    }

    // MARK: Fair and open until the end

    @Test(.enabled(if: isQuick), arguments: people) func matchesBetweenEqualsStayOpen(skill: CookSkill) async {
        let s = await Series(200, skill, skill)
        #expect(0.38 ... 0.62 ~= s.wins)                                       // neither side of the bay is better
        #expect(s.share { $0.result?.why == .tide } < 0.15)                    // most matches are decided by the last bell
        #expect(s.leaderWins(after: 60) < 0.75 && s.leaderWins(after: 150) < 0.75 && s.leaderWins(after: 170) < 0.88)
        #expect(s.leaderWins(after: 150) > 0.45)                               // but it is better to be ahead
    }
    /// The better one wins, and somebody who is a little better wins a little more often.
    @Test(.enabled(if: isQuick)) func skillDecides() async {
        for (weak, strong) in zip(Self.people, Self.people.dropFirst()) { await expect(weak, against: strong, wins: 0 ... 0.15, in: 100) }
        var quicker = CookSkill.typical; quicker.read *= 0.95; quicker.think *= 0.95; quicker.reach *= 0.95
        await expect(quicker, against: .typical, wins: 0.5 ... 0.85)
    }

    // MARK: Practice

    @Test(.enabled(if: isQuick)) func everyStrengthHasItsPlayers() async {
        await expect(.child, against: .practice(.easy), wins: 0.62 ... 0.9)
        await expect(.novice, against: .practice(.normal), wins: 0.27 ... 0.55)
        await expect(.typical, against: .practice(.hard), wins: 0.14 ... 0.42)
        await expect(.child, against: .practice(.hard), wins: 0 ... 0.05); await expect(.expert, against: .practice(.hard), wins: 0.75 ... 1)
    }

    // MARK: Cooking well is what wins

    /// More burgers or better ones: both ways lead to the goal. Only whoever does not wait for the hook at all gets nowhere.
    @Test(.enabled(if: isQuick)) func careIsWorthAsMuchAsHaste() async {
        await expect(CookSkill.typical.waiting(for: 1), against: .typical, wins: 0.38 ... 0.63, in: 300)
        await expect(CookSkill.expert.waiting(for: 2), against: .expert, wins: 0.41 ... 0.66, in: 300)
        for p in Self.people { await expect(p.waiting(for: 0), against: p, wins: 0 ... 0.15, in: 60) }
    }
    @Test(.enabled(if: isQuick)) func theTopGradeIsAnAchievement() async {
        for p in Self.people { let s = await Series(60, p, p); #expect(0.15 ... 0.7 ~= s.grade(.superb) && s.grade(.fair) + s.grade(.oops) < 0.25) }
    }
    @Test(.enabled(if: isQuick), arguments: Trickster.Trick.allCases) func noTrickBeatsHonestCooking(trick: Trickster.Trick) async {
        let s = await Series(100, { _ in Trickster(trick, seat: 0) }, { _ in Trickster(.none, seat: 1) })
        if trick == .none { #expect(0.33 ... 0.67 ~= s.wins) } else { #expect(s.wins < 0.1) }
    }

    // MARK: Pranks

    /// After a few matches the sea knows everybody: pranks work against experts and children alike, and nobody is helpless.
    @Test(.enabled(if: isQuick), arguments: people) func everybodyCountersAboutHalfOfThePranks(skill: CookSkill) async {
        let evenings = await withTaskGroup(of: [WholeMatch].self) { group in
            for e in 0 ..< UInt32(20) {
                group.addTask {
                    var ease = [Rules.standard.pranks.ease.start, Rules.standard.pranks.ease.start], all: [WholeMatch] = []
                    for m in 0 ..< UInt32(6) {
                        var cooks = [ComputerCook(skill, seat: 0, seed: e * 31 + m), ComputerCook(skill, seat: 1, seed: e * 57 + m + 9)]
                        for s in 0 ... 1 { cooks[s].ease = ease[s] }
                        let w = WholeMatch(cooks[0], cooks[1], seed: e * 1009 + m); all.append(w); ease = w.players.map { ($0 as? ComputerCook)?.ease ?? 0 }
                    }
                    return all
                }
            }
            var all: [[WholeMatch]] = []; for await e in group { all.append(e) }; return all
        }
        func countered(_ kinds: [Prank], _ matches: [WholeMatch]) -> Double {
            Double(kinds.flatMap { k in matches.map { $0.countered[k.rawValue] } }.reduce(0, +)) / Double(kinds.flatMap { k in matches.map { $0.arrived[k.rawValue] } }.reduce(0, +))
        }
        let first = evenings.map { $0[0] }, later = evenings.flatMap { $0.dropFirst(3) }
        #expect(0.45 ... 0.97 ~= countered([.gull, .ink, .wave], first) && 0.45 ... 0.75 ~= countered([.gull, .ink, .wave], later))
        for k in Prank.allCases { #expect(0.25 ... 0.95 ~= countered([k], later), "\(k)") }
    }
}

/// What a match is remembered for. The room notes a handful of numbers while it runs, and at the end they make the headline of the result:
/// the rarest thing that is true, the same on both phones. `Server/src/story.ts` is the same code, `rules/vectors.json` proves it.
/// All times are ms since the opening bell. Lists with two entries belong to seat 0 and seat 1.
struct Story: Sendable, Equatable {
    /// Of the qualities of all burgers, and how many of them had no flaw at all: every tick on the ticket was gold.
    private(set) var sum = [0, 0]
    private var golds = [0, 0]
    /// How far each of them was behind at his worst moment.
    private var behind = [0, 0]
    /// Superb burgers in a row, right now and at most.
    private var run = [0, 0], runs = [0, 0]
    /// When the last burger was rung, how the water stood before it, and when somebody had taken the lead last until then.
    private var rang = -1, stood = 0, since = 0
    /// When somebody took the lead last. And who had a clear lead last, and how often that went over to the other one.
    private var turned = 0, ahead = -1, turns = 0
    /// When the water reached a shop: nil = it has not, or it was driven back once more.
    private(set) var fell: Int?
    /// What the golden order gave to whoever turned the match with it, and how often the gull got somebody.
    private var gold = [0, 0], robbed = [0, 0]
    /// How often the most stubborn fish was thrown back, and pranks that met in the air.
    private var legs = 0, crashes = 0

    /// A burger was counted. `before`, `after` = the tide, `gold` = its push if it won the golden order, else 0.
    mutating func burger(_ seat: Int, quality q: Int, at: Int, before: Int, after: Int, gold push: Int, _ r: Rules = .standard) {
        sum[seat] += q; if q >= r.story.gold { golds[seat] += 1 }
        run[seat] = q >= r.push.grades[0][0] ? run[seat] + 1 : 0; runs[seat] = max(runs[seat], run[seat])
        if before.signum() * after.signum() < 0, (after > 0) == (seat == 0) { gold[seat] += push }
        behind = [max(behind[0], -after), max(behind[1], after)]
        // Burgers that were rung at the same moment, like the last bites of both, count together: which of them is heard of first says nothing.
        if at != rang { rang = at; stood = before; since = turned }
        turned = after == 0 || after.signum() == stood.signum() ? since : at
        let leader = abs(after) < r.story.lead ? ahead : after > 0 ? 0 : 1
        if ahead != -1, leader != ahead { turns += 1 }
        ahead = leader
        fell = abs(after) < Referee.full ? nil : fell ?? at
    }
    /// A prank was thrown, or a fish was thrown back for the `leg`-th time.
    mutating func thrown(leg: Int) { legs = max(legs, leg) }
    /// A prank of this kind is over: `r` 1 = countered, 0 = it got its victim, 2 = it met another one in the air. A crash is told once, not for each of the two.
    mutating func over(_ kind: Int, victim: Int, _ r: Int) {
        if r == 2 { crashes += 1 }
        if r == 0, kind == Prank.gull.wire { robbed[victim] += 1 }
    }

    /// All headlines that are true, the best first. `wins`, `row` = matches won, and defeats in a row, both before this match. The last line may always be told again.
    func lines(winner: Int, _ why: Wire.Why, tide: Int, serves: [Int], length: Int, wins: [Int], row: [Int], _ r: Rules = .standard) -> [Wire.Head] {
        let x = r.story, far = abs(tide), left = length - turned, isWon = winner != -1, w = max(0, winner), l = 1 - w
        if isWon, left == 0 { return [Wire.Head(k: "last", n: 1, s: w)] }            // the last bite has turned it, and nobody talks about anything else
        /// Whoever has more of it; if both have the same, the winner.
        func most(_ p: [Int]) -> Int { p[0] > p[1] || p[0] == p[1] && winner != 1 ? 0 : 1 }
        func line(_ isTrue: Bool, _ k: String, _ n: Int? = nil, _ s: Int? = nil) -> Wire.Head? { isTrue ? Wire.Head(k: k, n: n, s: s) : nil }
        // Burgers without a flaw: those of the winner, or those of somebody who is still learning and has little else to be proud of.
        let proud = !isWon ? most(golds) : golds[w] == 0 && sum[l] < x.learner * serves[l] ? l : w
        let chef = most(runs), victim = most(robbed), fall = why == .tide ? fell ?? .max : .max, all: [Wire.Head?] = [
            line(isWon && fall < x.blitz, "blitz", fall / 1000, w),
            line(isWon && behind[w] >= x.comeback, "comeback", nil, w),
            line(robbed[victim] >= x.nabs, "nabs", robbed[victim], victim),
            line(crashes >= x.crash, "crash", crashes),
            line(isWon && left <= x.last, "last", (left + 999) / 1000, w),
            line(legs >= x.rally, "rally", legs + 1),
            line(runs[chef] >= x.streak, "streak", runs[chef], chef),
            line(isWon && far <= x.close, "close"),
            line(isWon && far < gold[w], "golden", nil, w),
            line(golds[proud] > 0, "gold", golds[proud], proud),
            line(isWon && row[w] >= x.atlast, "atlast", row[w], w),
            line(isWon && wins[w] + 1 == wins[l] && wins[l] >= x.level, "level", wins[l]),
            line(turns >= x.turns, "turns", turns),
            line(legs >= x.rallyAgain, "rally", legs + 1),
            line(true, "total", serves[0] + serves[1])
        ]
        return all.compactMap(\.self)
    }

    /// How many ducks the room offers to the loser: the more the winner's burgers were better, the more.
    func ducks(for loser: Int, _ r: Rules = .standard) -> Int { r.ducks.offer.filter { 100 * sum[1 - loser] >= $0 * max(1, sum[loser]) }.count }
}

// The old way to ask, only until the practice referee keeps the headlines of the evening too.
extension Story {
    func head(winner: Int, _ why: Wire.Why, tide: Int, serves: [Int], length: Int, _ r: Rules = .standard) -> Wire.Head? {
        why == .tide || why == .time ? lines(winner: winner, why, tide: tide, serves: serves, length: length, wins: [0, 0], row: [0, 0], r).first : nil
    }
}
extension Evening {
    mutating func won(_ w: Int, _ why: Wire.Why, _ story: Story, length: Int, until: Int, _ dice: inout Dice, _ r: Rules = .standard) -> [Int] { won(w, why, story, until: until, &dice, r) }
}

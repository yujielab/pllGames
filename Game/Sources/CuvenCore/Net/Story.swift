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
    /// When somebody took the lead last, and when the water reached a shop: nil = it has not, or it was driven back once more.
    private var turned = 0
    private(set) var fell: Int?
    /// What the golden order gave to whoever won it, and how often the gull got somebody.
    private var gold = [0, 0], robbed = [0, 0]
    /// How often the most stubborn fish was thrown back, and pranks that met in the air.
    private var legs = 0, crashes = 0

    /// A burger was counted. `before`, `after` = the tide, `gold` = its push if it won the golden order, else 0.
    mutating func burger(_ seat: Int, quality q: Int, at: Int, before: Int, after: Int, gold push: Int, _ r: Rules = .standard) {
        sum[seat] += q; gold[seat] += push; if q >= r.story.gold { golds[seat] += 1 }
        run[seat] = q >= r.push.grades[0][0] ? run[seat] + 1 : 0; runs[seat] = max(runs[seat], run[seat])
        behind = [max(behind[0], -after), max(behind[1], after)]
        if after != 0, after.signum() != before.signum() { turned = at }
        fell = abs(after) < Referee.full ? nil : fell ?? at
    }
    /// A prank was thrown, or a fish was thrown back for the `leg`-th time.
    mutating func thrown(leg: Int) { legs = max(legs, leg) }
    /// A prank of this kind is over: `r` 1 = countered, 0 = it got its victim, 2 = it met another one in the air. A crash is told once, not for each of the two.
    mutating func over(_ kind: Int, victim: Int, _ r: Int) {
        if r == 2 { crashes += 1 }
        if r == 0, kind == Prank.gull.wire { robbed[victim] += 1 }
    }

    /// The headline: the first line that is true, the rarest ones first. Nothing for a match that does not count or that somebody has given up.
    func head(winner w: Int, _ why: Wire.Why, tide: Int, serves: [Int], length: Int, _ r: Rules = .standard) -> Wire.Head? {
        guard why == .tide || why == .time else { return nil }
        /// Whoever has more of it; if both have the same, the winner.
        func most(_ p: [Int]) -> Int { p[0] > p[1] || p[0] == p[1] && w != 1 ? 0 : 1 }
        let x = r.story, far = abs(tide), left = length - turned, isWon = w != -1, chef = most(runs), victim = most(robbed)
        if isWon, why == .tide, let fell, fell < x.blitz { return Wire.Head(k: "blitz", n: fell / 1000, s: w) }
        if legs >= x.rally { return Wire.Head(k: "rally", n: legs + 1) }
        if crashes >= x.crash { return Wire.Head(k: "crash") }
        if robbed[victim] >= x.nabs { return Wire.Head(k: "nabs", n: robbed[victim], s: victim) }
        if isWon, far < gold[w] { return Wire.Head(k: "golden", s: w) }
        if isWon, behind[w] >= x.comeback { return Wire.Head(k: "comeback", s: w) }
        if isWon, left <= x.last { return Wire.Head(k: "last", n: max(1, (left + 999) / 1000), s: w) }
        if runs[chef] >= x.streak { return Wire.Head(k: "streak", n: runs[chef], s: chef) }
        // Burgers without a flaw: those of the winner, or those of somebody who is still learning and has little else to be proud of.
        let proud = !isWon ? most(golds) : golds[w] == 0 && sum[1 - w] < x.learner * serves[1 - w] ? 1 - w : w
        if golds[proud] > 0 { return Wire.Head(k: "gold", n: golds[proud], s: proud) }
        if isWon, far <= x.close { return Wire.Head(k: "close") }
        return Wire.Head(k: "total", n: serves[0] + serves[1])
    }

    /// How many ducks the room offers to the loser: the more the winner's burgers were better, the more. Only if he was run over, or if it was not his first defeat in a row.
    func ducks(for loser: Int, _ why: Wire.Why, row: Int, length: Int, _ r: Rules = .standard) -> Int {
        let isEarly = why == .tide && (fell ?? .max) <= length - r.ducks.early
        return isEarly || row >= 2 ? r.ducks.offer.filter { 100 * sum[1 - loser] >= $0 * max(1, sum[loser]) }.count : 0
    }
}

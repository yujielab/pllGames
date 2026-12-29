@testable import CuvenCore

/// One whole match between two players, decided by the referee of the practice.
/// While it runs everything is checked that must be true in every match; `faults` says what was not.
struct WholeMatch: Sendable {
    private(set) var result: Wire.Result?, faults: [String] = []
    /// Seconds from the opening bell to the result.
    private(set) var seconds = 0.0
    /// All burgers of both seats together, by quality and by grade, and how far the water stood after so many seconds (plus = good for seat 0).
    private(set) var quality = [0, 0], grades = [[0, 0, 0, 0], [0, 0, 0, 0]], tideAt: [Int: Int] = [:]
    /// Burgers of each seat without a single flaw, and how far each of them was behind at his worst moment.
    private(set) var golds = [0, 0], behind = [0, 0]
    /// Pranks of each kind that arrived, how many of them were countered, and how many met one of the other side in the air.
    private(set) var arrived = [0, 0, 0, 0], countered = [0, 0, 0, 0], crashed = 0
    /// Both players as they are after the match.
    private(set) var players: [any MatchPlayer]

    private static let marks = [60, 150, 170]

    init(_ a: any MatchPlayer, _ b: any MatchPlayer, seed: UInt32, ducks: [Int] = [0, 0], rules: Rules = .standard) {
        var referee = PracticeReferee(seed: seed, rules: rules)
        for s in 0 ... 1 { referee.enter(s, chef: s, ducks: ducks[s]) }
        self.init(a, b, &referee)
    }
    /// The next match of an evening: the referee remembers the ones before it.
    init(_ a: any MatchPlayer, _ b: any MatchPlayer, _ referee: inout PracticeReferee) {
        let r = referee.rules
        var poses = [Wire.Pose(), Wire.Pose()], water = 0, flying: [Int: Wire.Flight] = [:], serves = [0, 0], step = referee.now / 20
        players = [a, b]
        for s in 0 ... 1 { referee.hear(.ready(match: referee.match, on: true), from: s) }
        guard referee.phase == .play, let first = referee.game else { faults = ["the match did not begin"]; return }
        for s in 0 ... 1 { players[s].prepare(match: referee.match, first, ducks: referee.seats[s]?.aid ?? 0) }
        referee.mail = []; let last = step + 20_000
        while referee.phase == .play, step < last {
            step += 1; referee.advance(to: step * 20)
            guard let t = referee.matchTime, t >= 0 else { continue }
            for s in step % 2 == 0 ? [0, 1] : [1, 0] {                          // neither seat is always the first
                guard let g = referee.game else { break }
                for u in players[s].live(until: Double(t) / 1000, g, other: poses[1 - s]) { referee.hear(u, from: s) }
                poses[s] = Wire.Pose(a: 0, b: players[s].kitchen.layers.count, g: players[s].kitchen.spots.count { $0 != nil })
            }
            let mail = referee.mail; referee.mail = []
            for m in mail where m.to != 1 {
                switch m.message {
                case .tide(let w):
                    grades[w.seat][Referee.grade(w.q, r).rawValue] += 1; serves[w.seat] += 1; quality[w.seat] += w.q
                    if w.q == 100 { golds[w.seat] += 1 }; behind = [max(behind[0], -w.tide), max(behind[1], w.tide)]
                    water = Referee.tide(water, seat: w.seat, push: w.push, at: t, r)
                    check(max(-Referee.full, min(Referee.full, water)) == w.tide, "tide \(w.tide), the pushes say \(water)")
                    check(0 ... (w.gold == 1 ? r.push.goldenMost : r.push.most) ~= w.push && (w.q >= 50) == (w.push > 0), "quality \(w.q) pushes \(w.push)")
                    check(abs(water) < Referee.full || t >= r.match.knockoutFrom, "somebody went under after \(t) ms")
                    check(w.serves == serves && w.fill.allSatisfy { $0.allSatisfy { 0 ... 100 ~= $0 } }, "serves \(w.serves), floats \(w.fill)")
                case .prank(let f, _, let fill):
                    check(f.hit > t && f.hit <= r.match.length - r.pranks.last + r.pranks.flight, "prank at \(f.hit) ms"); flying[f.p] = f
                    check(fill.allSatisfy { $0.allSatisfy { 0 ... 100 ~= $0 } }, "floats \(fill)")
                case .out(let o):
                    guard let f = flying.removeValue(forKey: o.p) else { check(false, "prank \(o.p) was over already"); continue }
                    if o.r == 2 { crashed += 1; check(f.leg == 0, "a fish that was thrown back has crashed") } else {
                        check(f.hit <= r.match.length - r.pranks.last, "impact at \(f.hit) ms")
                        if f.leg == 0 { arrived[f.k - 1] += 1; countered[f.k - 1] += o.r }
                    }
                default: break
                }
            }
            if let g = referee.game, let mark = Self.marks.first(where: { tideAt[$0] == nil && t >= $0 * 1000 }) { tideAt[mark] = g.tide }
        }
        guard let end = referee.game?.res else { faults.append("it never ended"); return }
        result = end; seconds = Double(referee.now - first.at) / 1000
        check(end.w == (end.tide > 0 ? 0 : end.tide < 0 ? 1 : -1), "winner \(end.w) with tide \(end.tide)")
        check(end.why == (abs(end.tide) == Referee.full && seconds < Double(r.match.length) / 1000 ? .tide : .time) && end.tide == max(-Referee.full, min(Referee.full, water)), "\(end.why) with tide \(end.tide)")
        check(end.serves == serves && seconds <= Double(r.match.length + r.match.settle) / 1000, "serves \(end.serves) after \(seconds) s")
    }
    private mutating func check(_ isTrue: Bool, _ fault: String) { if !isTrue { faults.append(fault) } }
}

/// Many matches of the same two players, played on all cores.
struct Series: Sendable {
    let matches: [WholeMatch]
    init(_ n: Int, from seed: UInt32 = 1, ducks: [Int] = [0, 0], rules: Rules = .standard, _ a: @escaping @Sendable (UInt32) -> any MatchPlayer, _ b: @escaping @Sendable (UInt32) -> any MatchPlayer) async {
        matches = await withTaskGroup(of: WholeMatch.self) { group in
            for i in 0 ..< UInt32(n) { let s = seed + i; group.addTask { WholeMatch(a(s &* 97 &+ 5), b(s &* 131 &+ 11), seed: s &* 2654435761 &+ 17, ducks: ducks, rules: rules) } }
            var all: [WholeMatch] = []; for await m in group { all.append(m) }; return all
        }
    }
    init(_ n: Int, _ a: CookSkill, _ b: CookSkill, from seed: UInt32 = 1, ducks: [Int] = [0, 0]) async {
        await self.init(n, from: seed, ducks: ducks, { ComputerCook(a, seat: 0, seed: $0) }, { ComputerCook(b, seat: 1, seed: $0) })
    }
    private func share(of list: [WholeMatch], _ isTrue: (WholeMatch) -> Bool) -> Double { Double(list.count(where: isTrue)) / Double(max(1, list.count)) }
    func share(_ isTrue: (WholeMatch) -> Bool) -> Double { share(of: matches, isTrue) }
    /// How often seat 0 wins, a draw counts half.
    var wins: Double { share { $0.result?.w == 0 } + share { $0.result?.w == -1 } / 2 }
    /// How often the one who is ahead after so many seconds wins in the end.
    func leaderWins(after seconds: Int) -> Double {
        share(of: matches.filter { ($0.tideAt[seconds] ?? 0) != 0 }) { $0.result?.w == (($0.tideAt[seconds] ?? 0) > 0 ? 0 : 1) }
    }
    /// Share of the burgers of seat 0 with this grade.
    func grade(_ g: Grade) -> Double { Double(matches.map { $0.grades[0][g.rawValue] }.reduce(0, +)) / Double(max(1, matches.map { $0.grades[0].reduce(0, +) }.reduce(0, +))) }
    var faults: Set<String> { Set(matches.flatMap(\.faults)) }
}

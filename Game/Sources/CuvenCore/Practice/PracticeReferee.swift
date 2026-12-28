/// The referee of a practice match. He decides like the room on the server (`Server/src/match.ts`) and speaks the same messages,
/// but both players are in this phone, so nobody gets lost. Times are whole milliseconds on his own clock, which starts at 0.
/// Seat 0 = the person, seat 1 = the computer.
struct PracticeReferee {
    static let code = "100000"
    let rules: Rules
    private(set) var now = 0
    private(set) var phase = Wire.Phase.lobby, match = 0, game: Wire.Game?
    private(set) var seats: [Wire.Player?] = [nil, nil]
    /// What he has to say, `to` nil = to both. Emptied by whoever carries the messages.
    var mail: [(to: Int?, message: Wire.Down)] = []
    private var dice: Dice
    /// The last action of each seat that was counted.
    private var counted = [0, 0]
    // The running match
    private var deck: [Prank] = [], dealt = [2, 2], lastImpact: [Int?] = [nil, nil], lastServe: [Int?] = [nil, nil], pranks = 0
    private var claims: [(seat: Int, at: Int, quality: Int)] = [], hasTriedGold = [false, false], isDone = [false, false]
    private var goldDue: Int?, fullDue: Int?

    init(seed: UInt32, rules: Rules = .standard) { dice = Dice(seed: seed); self.rules = rules }

    /// Milliseconds since the opening bell, negative before it, nil without a match.
    var matchTime: Int? { phase == .play ? game.map { now - $0.at } : nil }
    func room(for seat: Int) -> Wire.Room { Wire.Room(code: Self.code, you: seat, ph: phase, m: match, now: now, until: 0, n: counted[seat], seats: seats, g: game) }

    // MARK: Coming, going, starting

    mutating func enter(_ seat: Int, chef: Int, aid: Bool) { seats[seat] = Wire.Player(ch: chef, on: true, rdy: false, aid: aid ? 1 : 0); tellRoom() }
    private mutating func start() {
        for s in 0 ... 1 { seats[s]?.rdy = false }
        let m = rules.match, start = rules.pranks.start
        deck = Referee.deck(&dice, count: 48, rules); dealt = [2, 2]; lastImpact = [nil, nil]; lastServe = [nil, nil]; pranks = 0
        claims = []; hasTriedGold = [false, false]; isDone = [false, false]; goldDue = nil; fullDue = nil
        let orders = Referee.orders(&dice, rules).map(\.text), g = rules.golden
        let gold = Wire.Gold(at: g.from + dice.pick(g.to - g.from + 1), o: Referee.order(size: g.size, &dice, rules).text, w: -1), kinds = [deck[0].wire, deck[1].wire]
        match += 1; phase = .play
        game = Wire.Game(at: now + m.curtain + m.countdown, dur: m.length, high: m.highTide, orders: orders, gold: gold, tide: 0, serves: [0, 0], best: [0, 0], landed: [0, 0], next: [0, 0],
                         hand: [kinds, kinds], fill: [[start, 0], [start, 0]], air: [], res: nil)
    }
    private mutating func finish(winner: Int, _ why: Wire.Why, gone: Int? = nil) {
        guard var g = game else { return }
        g.tide = cut(g.tide); g.air = []; g.res = Wire.Result(w: winner, why: why, tide: g.tide, serves: g.serves, best: g.best, landed: g.landed, gone: gone)
        game = g; phase = .result; tellRoom()
    }

    // MARK: What the players say

    mutating func hear(_ u: Wire.Up, from seat: Int) {
        switch u {
        case .ping(let c): mail.append((seat, .pong(c: c, s: now)))
        case .pose(let c, let act, let layers, let patties): mail.append((seat, .pong(c: c, s: now))); mail.append((1 - seat, .pose(Wire.Pose(a: act, b: layers, g: patties))))
        case .pick(let chef, let aid): guard phase != .play else { return }; seats[seat]?.ch = chef; seats[seat]?.aid = aid ? 1 : 0; seats[seat]?.rdy = false; tellRoom()
        case .ready(_, let on):
            guard phase != .play else { return }
            seats[seat]?.rdy = on; if seats.allSatisfy({ $0?.rdy == true }) { start() }; tellRoom()
        case .bye: if phase == .play { finish(winner: 1 - seat, .left, gone: seat) }; seats[seat] = nil; tellRoom()
        case .serve(let n, let m, let order, let quality, let at): count(seat, n, m) { $0.serve(seat, order, quality, at) }
        case .prank(let n, let m, let token): count(seat, n, m) { $0.throwPrank(seat, token) }
        case .parry(let n, let m, let prank, let countered): count(seat, n, m) { $0.answer(seat, prank, countered) }
        case .done(let n, let m): count(seat, n, m) { $0.finalBell(seat) }
        }
    }
    /// Each action counts exactly once. `action` returns why it does not count, or nil; what it has to tell goes out after the confirmation.
    private mutating func count(_ seat: Int, _ n: Int, _ m: Int, _ action: (inout Self) -> String?) {
        guard n > counted[seat] else { return mail.append((seat, .ack(n: counted[seat], no: nil))) }
        let before = mail.count, no = m != match ? "old" : phase != .play ? "late" : action(&self)
        counted[seat] = n; mail.insert((seat, .ack(n: n, no: no)), at: before)
    }
    private func cut(_ tide: Int) -> Int { max(-Referee.full, min(Referee.full, tide)) }
    private mutating func tellRoom() { for s in 0 ... 1 where seats[s] != nil { mail.append((s, .room(room(for: s)))) } }

    // MARK: Burgers

    private mutating func serve(_ seat: Int, _ order: Int, _ quality: Int, _ claimed: Int) -> String? {
        guard var g = game else { return "old" }
        let at = min(claimed, now - g.at), isGolden = order == Referee.golden
        if claimed > g.dur { return "late" }
        if at < rules.match.firstServe || lastServe[seat].map({ at < $0 + rules.match.serveGap }) ?? false { return "fast" }
        if isGolden ? at < g.gold.at || hasTriedGold[seat] : order != g.next[seat] || order >= g.orders.count { return "order" }
        lastServe[seat] = at; g.serves[seat] += 1; g.best[seat] = max(g.best[seat], quality)
        g.fill[seat] = Referee.earn(g.fill[seat], percent: Referee.fill(quality, rules))
        if isGolden { hasTriedGold[seat] = true } else { g.next[seat] += 1 }
        game = g
        if isGolden, quality >= rules.golden.minimum, g.gold.w == -1 {                    // wait a moment: the other one may have been faster on a slower line
            claims.append((seat, at, quality)); goldDue = goldDue ?? now + rules.golden.hold
            if claims.count == 2 { decideGold() }
        } else { push(seat, order, quality, at, golden: false) }
        return nil
    }
    private mutating func push(_ seat: Int, _ order: Int, _ quality: Int, _ at: Int, golden: Bool) {
        guard var g = game else { return }
        let size = order == Referee.golden ? g.gold.o.count : g.orders[order].count, before = g.tide
        let p = Referee.push(size: size, quality: quality, lead: seat == 0 ? before : -before, highTide: at >= g.high, golden: golden, rules)
        g.tide = Referee.tide(before, seat: seat, push: p, at: at, rules); if golden { g.gold.w = seat }
        game = g
        fullDue = abs(g.tide) < Referee.full ? nil : fullDue ?? now + rules.golden.hold
        mail.append((nil, .tide(Wire.Tide(seat: seat, o: order, q: quality, push: p, gold: golden ? 1 : 0, tide: cut(g.tide), serves: g.serves, best: g.best, next: g.next, hand: g.hand, fill: g.fill))))
    }
    private mutating func decideGold() {
        let coin = dice.pick(2), c = claims.sorted { ($0.at, -$0.quality, $0.seat ^ coin) < ($1.at, -$1.quality, $1.seat ^ coin) }
        claims = []; goldDue = nil
        for (i, x) in c.enumerated() { push(x.seat, Referee.golden, x.quality, x.at, golden: i == 0) }
    }

    // MARK: Pranks

    private mutating func throwPrank(_ seat: Int, _ i: Int) -> String? {
        guard var g = game, g.fill[seat].indices.contains(i), g.fill[seat][i] >= 100 else { return "none" }
        let kind = g.hand[seat][i]
        guard let hit = Referee.impact(at: now - g.at, last: lastImpact[1 - seat], rules) else { return "late" }
        g.hand[seat][i] = deck[dealt[seat] % deck.count].wire; g.fill[seat][i] = 0; dealt[seat] += 1; game = g
        launch(kind, from: seat, hit: hit, leg: 0); return nil
    }
    private mutating func launch(_ kind: Int, from seat: Int, hit: Int, leg: Int) {
        pranks += 1; lastImpact[1 - seat] = max(lastImpact[1 - seat] ?? hit, hit)
        let f = Wire.Flight(p: pranks, k: kind, from: seat, hit: hit, leg: leg)
        game?.air.append(f); if let g = game { mail.append((nil, .prank(f, hand: g.hand, fill: g.fill))) }
    }
    private mutating func answer(_ seat: Int, _ p: Int, _ countered: Bool) -> String? {
        guard let f = game?.air.first(where: { $0.p == p && $0.from != seat }) else { return "none" }
        land(f, countered: countered)
        if countered, f.k == Prank.fish.wire, f.leg < rules.pranks.fish.legs - 1, let t = matchTime, let hit = Referee.impact(at: t, last: nil, leg: f.leg + 1, rules) { launch(f.k, from: seat, hit: hit, leg: f.leg + 1) }
        return nil
    }
    private mutating func land(_ f: Wire.Flight, countered: Bool) {
        game?.air.removeAll { $0.p == f.p }; if !countered { game?.landed[f.from] += 1 }
        if let g = game { mail.append((nil, .out(Wire.Out(p: f.p, r: countered ? 1 : 0, landed: g.landed)))) }
    }

    // MARK: Course of time

    private mutating func finalBell(_ seat: Int) -> String? {
        guard let g = game, now - g.at >= g.dur - 500 else { return "order" }
        isDone[seat] = true; return nil
    }
    /// Works off everything that becomes due until `time`, the oldest first.
    mutating func advance(to time: Int) {
        while phase == .play, let g = game {
            let isOver = isDone == [true, true], end = isOver ? now : g.at + g.dur + rules.match.settle
            let silent = g.air.min { $0.hit < $1.hit }, given = silent.map { g.at + $0.hit + rules.pranks.answer } ?? .max
            let due = min(goldDue ?? .max, fullDue ?? .max, given, end)
            guard due <= time else { break }
            now = max(now, due)
            if due == goldDue { decideGold() }
            else if due == fullDue { if goldDue != nil { decideGold() }; if fullDue != nil, let t = game?.tide { finish(winner: t > 0 ? 0 : 1, .tide) } }        // the golden burger may still turn the tide
            else if due == given, let silent { land(silent, countered: false) }
            else { if goldDue != nil { decideGold() }; let t = game?.tide ?? 0; finish(winner: t > 0 ? 0 : t < 0 ? 1 : -1, abs(t) >= Referee.full ? .tide : .time) }
        }
        now = max(now, time)
    }
}

extension Prank {
    /// Number on the wire.
    var wire: Int { rawValue + 1 }
}

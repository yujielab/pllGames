/// The referee of a practice match. He decides like the room on the server (`Server/src/match.ts`, `room.ts`) and speaks the same messages,
/// but both players are in this phone, so nobody gets lost and no message is ever late.
/// Times are whole milliseconds on his own clock, which starts at 0. Seat 0 = the person, seat 1 = the computer.
struct PracticeReferee {
    static let code = "100000"
    /// So many milliseconds the winner has to choose what the loser gets on his head, as in the room on the server.
    private static let choice = 18_000
    /// A poke is number 3 of the faces. Two within so many milliseconds, and they have bumped their heads.
    private static let poke = 3, atOnce = 350
    let rules: Rules
    private(set) var now = 0
    private(set) var phase = Wire.Phase.lobby, match = 0
    var game: Wire.Game?
    private(set) var seats: [Wire.Player?] = [nil, nil]
    /// What he has to say, `to` nil = to both. Emptied by whoever carries the messages.
    var mail: [(to: Int?, message: Wire.Down)] = []
    private var dice: Dice
    /// The last action of each seat that was counted, when it has made a face last, and when it has poked the other one last.
    private var counted = [0, 0], teasedAt = [-1000, -1000], pokedAt = [-1000, -1000]
    /// What goes on from match to match, and what this match will be remembered for.
    private var evening = Evening(), story = Story()

    // The match that is running
    private var deck: [Prank] = [], dealt = [0, 0], pranks = 0
    /// When a seat has rung last, and every impact that was planned for it. `first` = the number of the prank, or with which a fish that comes back was thrown.
    private var rang: [Int?] = [nil, nil], impacts: [[(first: Int, hit: Int)]] = [[], []], firsts: [Int: Int] = [:]
    /// Golden burgers between which he has not decided yet.
    private var claims: [(seat: Int, at: Int, quality: Int)] = [], hasTriedGold = [false, false]
    /// When he decides about them, and when a shop that is under water has lost: a moment later, because the other bell may have been first.
    private var goldDue: Int?, fullDue: Int?
    private var isDone = [false, false]

    init(seed: UInt32, rules: Rules = .standard) { dice = Dice(seed: seed); self.rules = rules }

    /// Milliseconds since the opening bell, negative before it, nil without a match.
    var matchTime: Int? { phase == .play ? game.map { now - $0.at } : nil }
    func room(for seat: Int) -> Wire.Room {
        var g = game; if let t = g?.tide { g?.tide = Self.cut(t) }
        return Wire.Room(code: Self.code, you: seat, ph: phase, m: match, now: now, until: 0, n: counted[seat], seats: seats, wins: evening.wins, pile: evening.pile, offer: evening.offer, g: g)
    }
    /// The water stops at the shops for everybody who looks at it.
    private static func cut(_ tide: Int) -> Int { max(-Referee.full, min(Referee.full, tide)) }

    // MARK: Coming, going, starting

    /// Somebody takes a seat, or comes back to his own: then nothing is forgotten.
    mutating func enter(_ seat: Int, chef: Int, ducks: Int = 0) {
        if seats[seat] == nil { seats[seat] = Wire.Player(ch: chef, on: true, rdy: false, aid: ducks); counted[seat] = 0 }
        tellRoom()
    }
    private mutating func tellRoom() { for s in 0 ... 1 where seats[s] != nil { mail.append((s, .room(room(for: s)))) } }

    private mutating func start() {
        let m = rules.match, gold = rules.golden
        let orders = Referee.orders(&dice, rules).map(\.text), best = Referee.goldenOrder(&dice, rules).text
        let call = gold.from + dice.pick(gold.to - gold.from + 1)
        deck = Referee.deck(&dice, rules); dealt = [2, 2]; pranks = 0
        rang = [nil, nil]; impacts = [[], []]; firsts = [:]; claims = []; hasTriedGold = [false, false]; goldDue = nil; fullDue = nil; isDone = [false, false]
        for s in 0 ... 1 { seats[s]?.rdy = false }
        evening.choose(-1, &dice); story = Story()                           // whoever wants to go on at once leaves the choice to the gull
        match += 1; phase = .play
        let hands = [0, 1].map { s in [0, 1].map { Referee.dealt(deck, $0, seat: s).wire } }
        game = Wire.Game(at: now + m.curtain + m.countdown, dur: m.length, high: m.highTide, orders: orders, gold: Wire.Gold(at: call, o: best, w: -1), tide: 0,
                         serves: [0, 0], best: [0, 0], landed: [0, 0], next: [0, 0], hand: hands, fill: Referee.floats(first: 0, rules), air: [], res: nil)
    }
    private mutating func finish(winner: Int, _ why: Wire.Why, gone: Int? = nil) {
        guard var g = game, phase == .play else { return }
        let tide = Self.cut(g.tide), head = evening.head(story, winner: winner, why, tide: tide, serves: g.serves, length: g.dur, rules)
        g.air = []; g.res = Wire.Result(w: winner, why: why, tide: tide, serves: g.serves, best: g.best, landed: g.landed, gone: gone, head: head)
        if winner >= 0 { _ = evening.won(winner, why, story, until: now + Self.choice, &dice, rules) } else { evening.undecided() }        // the ducks it offers stay away, see `pick`
        game = g; phase = .result; tellRoom()
    }

    // MARK: What the players say

    mutating func hear(_ u: Wire.Up, from seat: Int) {
        switch u {
        case .ping(let c): mail.append((seat, .pong(c: c, s: now)))
        case .pose(let c, let act, let layers, let patties):
            mail.append((seat, .pong(c: c, s: now))); mail.append((1 - seat, .pose(Wire.Pose(a: act, b: layers, g: patties))))
        case .pick(let chef, _):                                               // nobody needs ducks against the computer, it adapts by itself
            guard phase != .play else { return }
            seats[seat]?.ch = chef; seats[seat]?.rdy = false; tellRoom()
        case .ready(_, let on):
            guard phase != .play else { return }
            seats[seat]?.rdy = on; if seats.allSatisfy({ $0?.rdy == true }) { start() }; tellRoom()
        case .bye: giveUp(seat); seats[seat] = nil; tellRoom()
        case .quit(let n, let m): count(seat, n, m) { r in r.isDecided ? "late" : r.giveUp(seat) }
        case .serve(let n, let m, let order, let quality, let at): count(seat, n, m) { $0.serve(seat, order, quality, at) }
        case .prank(let n, let m, let float): count(seat, n, m) { $0.throwPrank(seat, float) }
        case .parry(let n, let m, let prank, let countered): count(seat, n, m) { $0.answer(seat, prank, countered) }
        case .done(let n, let m): count(seat, n, m) { $0.finalBell(seat) }
        case .hat(let m, let i):
            guard m == match, phase == .result, evening.offer?.by == seat else { return }
            evening.choose(i, &dice); tellRoom()
        case .tease(let k):
            guard phase != .play, now - teasedAt[seat] >= 500 else { return }
            teasedAt[seat] = now
            if k == Self.poke, now - pokedAt[1 - seat] <= Self.atOnce {
                pokedAt = [-1000, -1000]; mail.append((nil, .tease(Wire.bump)))
            } else {
                if k == Self.poke { pokedAt[seat] = now }
                mail.append((1 - seat, .tease(k)))
            }
        }
    }
    /// Only the last bells are still being counted.
    private var isDecided: Bool { fullDue != nil || (matchTime ?? 0) >= rules.match.length }
    /// The other one has won. Before the opening bell nobody has.
    @discardableResult private mutating func giveUp(_ seat: Int) -> String? {
        let hasBegun = (matchTime ?? -1) >= 0; finish(winner: hasBegun ? 1 - seat : -1, hasBegun ? .left : .away, gone: seat); return nil
    }
    /// Each action counts exactly once. `action` returns why it does not count, or nil; what it has to tell goes out after the confirmation.
    private mutating func count(_ seat: Int, _ n: Int, _ m: Int, _ action: (inout Self) -> String?) {
        guard n > counted[seat] else { return mail.append((seat, .ack(n: counted[seat], no: nil))) }
        let before = mail.count, no = m != match ? "old" : phase != .play ? "late" : action(&self)
        counted[seat] = n; mail.insert((seat, .ack(n: n, no: no)), at: before)
    }

    // MARK: Burgers

    private mutating func serve(_ seat: Int, _ place: Int, _ claimed: Int, _ rung: Int) -> String? {
        guard let g = game else { return "old" }
        let isGolden = place == Referee.golden, at = min(rung, now - g.at), begun = rang[seat] ?? 0, m = rules.match
        if at < 0 { return "fast" }
        if rung > g.dur { return "late" }
        if isGolden ? hasTriedGold[seat] || at < g.gold.at : place != g.next[seat] { return "order" }
        // Quicker than anybody can cook: it counts as served, but there is nothing between the two halves of the bun.
        let quality = at < m.firstServe || rang[seat].map({ at < $0 + m.serveGap }) ?? false ? 0 : claimed
        rang[seat] = at
        guard isGolden else {
            let order = Order(g.orders[place % g.orders.count]).map { Referee.ticket($0, begunAt: begun, rules) }
            game?.next[seat] = min(Referee.golden - 1, place + 1)
            burger(seat, place, size: order?.size ?? 0, quality, at, golden: false); return nil
        }
        hasTriedGold[seat] = true
        guard quality >= rules.golden.minimum, g.gold.w == -1 else { burger(seat, place, size: g.gold.o.count, quality, at, golden: false); return nil }
        claims.append((seat, at, quality)); goldDue = goldDue ?? now + rules.golden.hold
        if claims.count == 2 { decideGold() }
        return nil
    }
    private mutating func decideGold() {
        let first = 1 - match % 2                                            // of two that are equal in everything, as in the room on the server
        let c = claims.sorted { ($0.at, -$0.quality, $0.seat ^ first) < ($1.at, -$1.quality, $1.seat ^ first) }
        claims = []; goldDue = nil; game?.gold.w = c.first?.seat ?? -1
        for (i, x) in c.enumerated() { burger(x.seat, Referee.golden, size: game?.gold.o.count ?? 0, x.quality, x.at, golden: i == 0) }
    }
    /// A burger counts: water, numbers, prank floats.
    private mutating func burger(_ seat: Int, _ place: Int, size: Int, _ quality: Int, _ at: Int, golden: Bool) {
        guard var g = game else { return }
        let before = g.tide
        let ducks = [seat, 1 - seat].map { seats[$0]?.aid ?? 0 }
        let by = Referee.push(size: size, quality: quality, lead: seat == 0 ? g.tide : -g.tide, highTide: at >= g.high, golden: golden, ducks: ducks, rules)
        g.tide = Referee.tide(g.tide, seat: seat, push: by, at: at, rules)
        g.serves[seat] += 1; g.best[seat] = max(g.best[seat], quality); g.fill[seat] = Referee.earn(g.fill[seat], percent: Referee.fill(quality, ducks: ducks[0], rules))
        story.burger(seat, quality: quality, at: at, before: before, after: g.tide, gold: golden ? by : 0, rules)
        game = g; fullDue = abs(g.tide) < Referee.full ? nil : fullDue ?? now + rules.match.brink
        mail.append((nil, .tide(Wire.Tide(seat: seat, o: place, q: quality, push: by, gold: golden ? 1 : 0, tide: Self.cut(g.tide),
                                          serves: g.serves, best: g.best, next: g.next, hand: g.hand, fill: g.fill))))
    }

    // MARK: Pranks

    private mutating func throwPrank(_ seat: Int, _ i: Int) -> String? {
        guard let g = game, now >= g.at, 0 ... 1 ~= i, g.fill[seat][i] >= 100 else { return "none" }
        let kind = g.hand[seat][i], met = Referee.crash(at: now - g.at, g.air, seat: seat, rules)
        if met != nil { add(kind, from: seat, hit: now - g.at + rules.pranks.flight, leg: 0) } else if !launch(kind, from: seat, leg: 0) { return "late" }
        game?.hand[seat][i] = Referee.dealt(deck, dealt[seat], seat: seat).wire; game?.fill[seat][i] = 0; dealt[seat] += 1
        tellFlight()
        if let met, let mine = game?.air.last { land(met, .crashed); land(mine, .crashed); story.over(met.k, victim: seat, End.crashed.rawValue) }        // told once, not for each of the two
        return nil
    }
    /// False = it would arrive too late. `first` = with which number a fish that comes back was thrown.
    private mutating func launch(_ kind: Int, from seat: Int, leg: Int, first: Int? = nil) -> Bool {
        let last = impacts[1 - seat].filter { $0.first != first }.map(\.hit).max()
        guard let g = game, let hit = Referee.impact(at: now - g.at, last: last, leg: leg, rules) else { return false }
        add(kind, from: seat, hit: hit, leg: leg); firsts[pranks] = first ?? pranks; impacts[1 - seat].append((first ?? pranks, hit)); return true
    }
    private mutating func add(_ kind: Int, from seat: Int, hit: Int, leg: Int) { pranks += 1; story.thrown(leg: leg); game?.air.append(Wire.Flight(p: pranks, k: kind, from: seat, hit: hit, leg: leg)) }
    private mutating func tellFlight() { if let g = game, let f = g.air.last { mail.append((nil, .prank(f, hand: g.hand, fill: g.fill))) } }
    private mutating func answer(_ seat: Int, _ p: Int, _ countered: Bool) -> String? {
        guard let f = game?.air.first(where: { $0.p == p && $0.from != seat }) else { return "none" }
        land(f, countered ? .countered : .hit)
        if countered, f.k == Prank.fish.wire, f.leg + 1 < rules.pranks.fish.legs, launch(f.k, from: seat, leg: f.leg + 1, first: firsts[f.p]) { tellFlight() }
        return nil
    }
    private enum End: Int { case hit, countered, crashed }                     // the number is `Wire.Out.r`
    private mutating func land(_ f: Wire.Flight, _ end: End) {
        if end != .crashed { story.over(f.k, victim: 1 - f.from, end.rawValue) }
        game?.air.removeAll { $0.p == f.p }; if end == .hit { game?.landed[f.from] += 1 }
        if let g = game { mail.append((nil, .out(Wire.Out(p: f.p, r: end.rawValue, landed: g.landed)))) }
    }

    // MARK: Course of time

    private mutating func finalBell(_ seat: Int) -> String? {
        guard let g = game, now - g.at >= g.dur - 500 else { return "fast" }
        isDone[seat] = true; if isDone == [true, true] { settle() }
        return nil
    }
    private mutating func settle() {
        if goldDue != nil { decideGold() }
        guard let g = game else { return }
        finish(winner: g.tide > 0 ? 0 : g.tide < 0 ? 1 : -1, abs(g.tide) >= Referee.full && now < g.at + g.dur ? .tide : .time)            // after the whistle nobody is swallowed any more
    }
    /// Works off everything that becomes due until `time`, the oldest first.
    mutating func advance(to time: Int) {
        while phase == .play, let g = game {
            let silent = g.air.min { $0.hit < $1.hit }, given = silent.map { g.at + $0.hit + rules.pranks.answer } ?? .max
            let end = g.at + g.dur + rules.match.settle, due = min(goldDue ?? .max, fullDue ?? .max, given, end)
            guard due <= time else { break }
            now = max(now, due)
            if due == goldDue { decideGold() }
            else if due == fullDue { if goldDue != nil { decideGold() }; if fullDue != nil { settle() } }       // the golden burger may still turn the tide
            else if due == given, let silent { land(silent, .hit) }
            else { settle() }
        }
        now = max(now, time)
        if phase == .result, let o = evening.offer, now >= o.until { evening.choose(-1, &dice); tellRoom() }
    }
}

extension Prank {
    /// Number on the wire.
    var wire: Int { rawValue + 1 }
}

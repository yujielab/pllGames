/// The parts of the rules that the server and the practice referee both need. `Server/src/rules.ts` is the same code in TypeScript,
/// `rules/vectors.json` holds examples that both must reproduce.
public enum Seat: Int, Codable, Sendable {
    case host = 0, guest = 1
    public var other: Seat { self == .host ? .guest : .host }
}

public enum Grade: Int, Sendable, CaseIterable { case superb, good, fair, oops }

/// The four pranks. Raw value + 1 = number on the wire.
public enum Prank: Int, CaseIterable, Codable, Sendable { case gull, ink, wave, fish }

/// Pure functions, whole numbers only: times in ms since the opening bell, the tide in thousandths of the way to a shop.
public enum Referee {
    public static let full = 1000
    /// One bite to go: one more burger from `seat`, if it is perfect, and the other shop is under water. `since` = when he has rung last, `ducks` = of both seats.
    public static func isOneBiteToGo(for seat: Int, _ g: Wire.Game, at t: Int, since: Int = 0, ducks: [Int] = [0, 0], _ r: Rules = .standard) -> Bool {
        guard r.match.knockoutFrom ..< g.dur ~= t, g.res == nil, !g.orders.isEmpty, let o = Order(g.orders[g.next[seat] % g.orders.count]) else { return false }
        let isGolden = t >= g.gold.at && g.gold.w < 0, lead = seat == 0 ? g.tide : -g.tide
        let size = isGolden ? g.gold.o.count : ticket(o, begunAt: since, r).size
        return lead + push(size: size, quality: 100, lead: lead, highTide: t >= g.high, golden: isGolden, ducks: [ducks[seat], ducks[1 - seat]], r) >= full
    }
    /// The floats of both at the bell. Seat `first` begins: one of his is half full, the other player has a little in both.
    public static func floats(first: Int, _ r: Rules = .standard) -> [[Int]] {
        (0 ... 1).map { $0 == first ? [r.pranks.start[0], 0] : [r.pranks.start[1], r.pranks.start[1]] }
    }
    public static let golden = 100

    // MARK: Dealing

    /// The guests' orders, the same for both shops.
    public static func orders(_ dice: inout Dice, _ r: Rules = .standard) -> [Order] {
        (0 ..< r.orders.count).map { i in
            let s = r.orders.sizes, n = i < s.count ? s[i] : s[r.orders.repeatFrom + (i - s.count) % (s.count - r.orders.repeatFrom)]
            let two = n >= r.orders.twoPattiesFrom, row = i < r.orders.beefLast && !two ? n - 1 : i < r.orders.beefSecond ? 1 : nil
            return order(size: n, patties: two ? 2 : 1, beefAt: row, &dice, r)
        }
    }
    public static func goldenOrder(_ dice: inout Dice, _ r: Rules = .standard) -> Order { order(size: r.golden.size, patties: r.golden.patties, beefAt: nil, &dice, r) }
    /// One patty, or two with one layer between them and one above, at most one sauce, toppings without repetition. `beefAt` = the row of the patty,
    /// nil = anywhere but on top of everything.
    static func order(size n: Int, patties: Int, beefAt: Int?, _ dice: inout Dice, _ r: Rules) -> Order {
        var rest: [Food] = [], pool = Array(r.orders.toppings)
        if dice.pick(100) < r.orders.saucePercent { let s = Array(r.orders.sauces); rest.append(Food(code: s[dice.pick(s.count)])!) }
        while rest.count < n - patties { rest.append(Food(code: pool.remove(at: dice.pick(pool.count)))!) }
        for i in stride(from: rest.count - 1, to: 0, by: -1) { rest.swapAt(i, dice.pick(i + 1)) }
        let any = dice.pick(rest.count - patties + 1), first = beefAt ?? any
        rest.insert(.patty, at: first)
        if patties == 2 { rest.insert(.patty, at: first + 2) }
        return Order(rest)
    }
    /// What lies on the board of somebody who begins this order at `at`. In the high tide everything must go fast: only the first layers are left, with one patty.
    public static func ticket(_ o: Order, begunAt at: Int, _ r: Rules = .standard) -> Order {
        let n = r.orders.rushSize
        guard at >= r.match.highTide, o.size > n else { return o }
        var layers = Array(o.layers.filter { $0 != .patty }.prefix(n - 1))
        layers.insert(.patty, at: min(o.layers.firstIndex(of: .patty) ?? 0, n - 2))
        return Order(layers)
    }
    /// The kinds of pranks in the order in which they are dealt: every kind once before any kind comes again. See `dealt` for who gets what.
    public static func deck(_ dice: inout Dice, count: Int = 24, _ r: Rules = .standard) -> [Prank] {
        var out: [Prank] = []
        while out.count < count { var bag = Prank.allCases; for i in stride(from: bag.count - 1, to: 0, by: -1) { bag.swapAt(i, dice.pick(i + 1)) }; out += bag }
        return Array(out.prefix(count))
    }
    /// The prank a seat gets as its `i`th one, counted from 0. Both get the same four in every round, but the guest is two ahead, so that they never hold the same animals.
    public static func dealt(_ deck: [Prank], _ i: Int, seat: Int) -> Prank { let j = i % deck.count; return deck[j - j % 4 + (j + 2 * seat) % 4] }

    // MARK: A burger is served

    public static func grade(_ quality: Int, _ r: Rules = .standard) -> Grade { Grade(rawValue: r.push.grades.firstIndex { quality >= $0[0] } ?? 3)! }
    /// How much of a prank float a burger fills, in percent. `ducks` = how many the cook wears.
    public static func fill(_ quality: Int, ducks: Int = 0, _ r: Rules = .standard) -> Int {
        let f = r.push.grades[grade(quality, r).rawValue][2]
        return f == 0 ? 0 : f + Rules.Ducks.pick(r.ducks.floats, ducks)
    }
    /// How far one burger pushes the water. `size` = layers of its ticket, `lead` = own lead before it (negative when behind): the one who is ahead pushes less.
    /// `ducks` = how many the cook wears and how many the other one.
    public static func push(size: Int, quality: Int, lead: Int, highTide: Bool, golden: Bool, ducks: [Int] = [0, 0], _ r: Rules = .standard) -> Int {
        let g = r.push.grades[grade(quality, r).rawValue][1], m = max(highTide ? r.push.highTide : 100, golden ? r.push.golden : 100)
        let l = max(-full, min(full, lead)), d = (Rules.Ducks.pick(r.ducks.push, ducks[0]) * Rules.Ducks.pick(r.ducks.against, ducks[1]) + 50) / 100
        // 64 bits: the browser preview counts with 32
        let p = Int((Int64(r.push.perLayer * size * g) * Int64(m * (100 * full - r.push.leaderLoses * l)) * Int64(d) + 50_000_000_000) / 100_000_000_000)
        return min(golden ? r.push.goldenMost : r.push.most, p)
    }
    /// The tide after a burger that was served at `at`. In the first part of the match it stops at the doorstep: nobody goes under that early.
    /// Later it may go beyond `full`, so that two burgers at the same moment both count, whichever is heard of first.
    public static func tide(_ tide: Int, seat: Int, push: Int, at: Int, _ r: Rules = .standard) -> Int {
        let t = tide + (seat == 0 ? push : -push)
        return at < r.match.knockoutFrom ? max(-r.match.door, min(r.match.door, t)) : t
    }

    // MARK: Pranks

    /// The two floats of a player, 0...100 percent each, after a burger. It fills the one that is filling already, else the first that is not full;
    /// the rest flows into the other one.
    public static func earn(_ floats: [Int], percent: Int) -> [Int] {
        var f = floats, rest = percent
        for i in floats[1] % 100 > floats[0] % 100 ? [1, 0] : [0, 1] { let part = min(rest, 100 - f[i]); f[i] += part; rest -= part }
        return f
    }
    /// How long a prank is in the air. A fish that is thrown back flies faster every time.
    public static func flight(leg: Int, _ r: Rules = .standard) -> Int { leg == 0 ? r.pranks.flight : max(r.pranks.fish.least, r.pranks.fish.back - r.pranks.fish.sooner * (leg - 1)) }
    /// When a prank that is thrown at `now` arrives; nil = there is no time left for it. `last` = the last impact planned for the same victim;
    /// for a fish that comes back (`leg` > 0) its own flights do not count, it only leaves the victim time to breathe after the others.
    public static func impact(at now: Int, last: Int?, leg: Int = 0, _ r: Rules = .standard) -> Int? {
        let gap = leg == 0 ? r.pranks.gap : r.pranks.apart, hit = max(now + flight(leg: leg, r), (last ?? -gap) + gap)
        return hit > r.match.length - r.pranks.last ? nil : hit
    }
    /// Two pranks can meet: whoever throws one at `now` hits the one that is flying towards him, and both fall into the sea. It must have set off already and
    /// must not be here yet. So a full float is a shield as well. A fish that comes back is too quick for that.
    public static func crash(at now: Int, _ air: [Wire.Flight], seat: Int, _ r: Rules = .standard) -> Wire.Flight? {
        air.first { $0.from != seat && $0.leg == 0 && $0.hit - r.pranks.flight <= now && $0.hit - now >= r.pranks.crash }
    }
    /// The sea learns how quick a player is: his share of the usual time for a counter-move, in percent. It shrinks a little with every prank he counters
    /// and grows with every hit, so that a child and an adult both send back about half of them. His phone keeps it from match to match, starting with
    /// `ease.start`. The fish follows it but does not change it: its rally ends with a hit for one of the two anyway.
    public static func ease(_ percent: Int, after o: Defence.Outcome, of k: Prank, _ r: Rules = .standard) -> Int {
        let e = r.pranks.ease
        guard k != .fish else { return percent }
        return max(e.least, min(e.most, (percent * (o == .countered ? e.countered : e.hit) + 50) / 100))
    }
}

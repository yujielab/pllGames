/// The parts of the rules that the server and the practice referee both need. `Server/src/rules.ts` is the same code in TypeScript,
/// `rules/vectors.json` holds examples that both must reproduce.
public enum Seat: Int, Codable, Sendable {
    case host = 0, guest = 1
    public var other: Seat { self == .host ? .guest : .host }
}

public enum Grade: Int, Sendable, CaseIterable { case superb, good, fair, oops }

/// The four pranks. Raw value + 1 = number on the wire.
public enum Prank: Int, CaseIterable, Codable, Sendable { case gull, ink, wave, fish }

public enum Referee {
    public static let full = 1000
    public static let golden = 100

    /// The guests' orders, the same for both shops.
    public static func orders(_ dice: inout Dice, _ r: Rules = .standard) -> [Order] {
        (0 ..< r.orders.count).map { i in
            let s = r.orders.sizes, n = i < s.count ? s[i] : s[r.orders.repeatFrom + (i - s.count) % (s.count - r.orders.repeatFrom)]
            return order(size: n, &dice, r)
        }
    }
    /// One patty (two in big ones), at most one sauce, toppings without repetition, the patty never on top of everything.
    public static func order(size n: Int, _ dice: inout Dice, _ r: Rules = .standard) -> Order {
        let patties = n >= r.orders.twoPattiesFrom ? 2 : 1
        var rest: [Food] = [], pool = Array(r.orders.toppings)
        if dice.pick(100) < r.orders.saucePercent { let s = Array(r.orders.sauces); rest.append(Food(code: s[dice.pick(s.count)])!) }
        while rest.count < n - patties { rest.append(Food(code: pool.remove(at: dice.pick(pool.count)))!) }
        for i in stride(from: rest.count - 1, to: 0, by: -1) { rest.swapAt(i, dice.pick(i + 1)) }
        rest.insert(.patty, at: dice.pick(rest.count))
        if patties == 2 { let first = rest.firstIndex(of: .patty)!; rest.insert(.patty, at: min(rest.count, first + 2)) }
        return Order(rest)
    }
    /// Prank tokens in the order in which they are earned, the same for both: every kind once before any kind comes again.
    public static func deck(_ dice: inout Dice, count: Int = 24, _ r: Rules = .standard) -> [Prank] {
        var out: [Prank] = []
        while out.count < count { var bag = Prank.allCases; for i in stride(from: bag.count - 1, to: 0, by: -1) { bag.swapAt(i, dice.pick(i + 1)) }; out += bag }
        return Array(out.prefix(count))
    }
    public static func grade(_ quality: Int, _ r: Rules = .standard) -> Grade { Grade(rawValue: r.push.grades.firstIndex { quality >= $0[0] } ?? 3)! }
    /// How much of a prank token a burger fills, in percent.
    public static func fill(_ quality: Int, _ r: Rules = .standard) -> Int { r.push.grades[grade(quality, r).rawValue][2] }
    /// How far one burger pushes the water, in thousandths. `lead` = own lead before it (negative when behind): the one who is ahead pushes less.
    public static func push(size: Int, quality: Int, lead: Int, highTide: Bool, golden: Bool, _ r: Rules = .standard) -> Int {
        let g = r.push.grades[grade(quality, r).rawValue][1], m = max(highTide ? r.push.highTide : 100, golden ? r.push.golden : 100)
        let l = max(-full, min(full, lead))
        return Int((Int64(r.push.perLayer * size * g) * Int64(m * (100 * full - r.push.leaderLoses * l)) + 500_000_000) / 1_000_000_000)   // 64 bits: the browser preview counts with 32
    }
}

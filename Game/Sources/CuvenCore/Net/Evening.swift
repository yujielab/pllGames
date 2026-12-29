/// What two friends carry from one match to the next: the score, the lucky ducks for the weaker one, the pile of toppings on the loser's head, and what the last ribbons said.
/// `Server/src/evening.ts` is the same code, `rules/vectors.json` proves it. Lists with two entries belong to seat 0 and seat 1.
struct Evening: Sendable, Equatable {
    /// Matches won since these two have been playing with each other, defeats in a row, those of them with two ducks or more, and how many ducks each of them may take.
    private(set) var wins = [0, 0], row = [0, 0], sunk = [0, 0], pond = [0, 0]
    /// Who begins the next match with a float that is half full, and what the last ribbons said.
    private(set) var first: Int, heads: [String] = []
    /// `lidded` = who wore the last lid.
    private(set) var pile: Wire.Pile?, offer: Wire.Offer?, lidded: Int?
    static let lid: Character = "^"

    /// The guest begins the first match.
    init(guest: Int = 1) { first = guest }

    /// The headline of a match: the best line that is true and was not on one of the last ribbons. Nothing for a match that does not count or that somebody has given up.
    /// Ask before `won`: the score and the defeats are those before this match.
    mutating func head(_ story: Story, winner w: Int, _ why: Wire.Why, tide: Int, serves: [Int], length: Int, _ r: Rules = .standard) -> Wire.Head? {
        guard why == .tide || why == .time else { return nil }
        let all = story.lines(winner: w, why, tide: tide, serves: serves, length: length, wins: wins, row: row, r)
        guard let h = all.first(where: { !heads.contains($0.k) }) ?? all.last else { return nil }
        heads = Array((heads + [h.k]).suffix(r.story.memory))
        return h
    }
    /// Somebody has won. `ducks` = how many both wear; returns how many they wear from now on. `until` = when the time to choose is over.
    /// Giving up costs the point and nothing else: nobody is there to be teased or helped.
    mutating func won(_ w: Int, _ why: Wire.Why, ducks: [Int] = [0, 0], _ story: Story, until: Int, _ dice: inout Dice, _ r: Rules = .standard) -> [Int] {
        let l = 1 - w, most = r.ducks.push.count - 1, wore = ducks[l]
        wins[w] += 1; first = l
        if why == .left { return ducks }
        row[w] = 0; sunk[w] = 0; row[l] += 1; sunk[l] = wore >= most - 1 ? sunk[l] + 1 : 0
        // Whoever has lost with ducks may take one more, but the last one only if he has gone under with one less again and again.
        let more = wore == 0 || wore == most - 1 && sunk[l] < r.ducks.third ? wore : min(most, wore + 1)
        pond[l] = max(pond[l], story.ducks(for: l, r), more)
        pond[w] = max(0, pond[w] - 1)
        grow(winner: w, until: until, &dice, r)
        return [min(ducks[0], pond[0]), min(ducks[1], pond[1])]
    }
    /// Nobody has won, so nothing changes but who begins.
    mutating func undecided() { first = 1 - first }
    /// The pile gets one more layer and goes to the loser. The winner chooses which, until the lid closes it: then the loser is a burger for one whole match,
    /// and after that the gull carries it off and a new one begins. The lid never falls twice in a row on the same head: then it lands on the gull.
    private mutating func grow(winner w: Int, until: Int, _ dice: inout Dice, _ r: Rules) {
        if pile?.of.last == Self.lid { pile = nil }
        let of = pile?.of ?? "", l = 1 - w
        guard of.count < 2 else {
            if lidded == l { pile = Wire.Pile(seat: Wire.Pile.gull, of: String(Self.lid)); lidded = nil } else { pile = Wire.Pile(seat: l, of: of + String(Self.lid)); lidded = l }
            return
        }
        var left = r.orders.toppings.filter { !of.contains($0) }.map(String.init), three = ""
        for _ in 0 ..< 3 { three += left.remove(at: dice.pick(left.count)) }
        offer = Wire.Offer(by: w, of: three, until: until)
    }
    /// Bonk. `i` = which of the three, -1 = the gull chooses.
    mutating func choose(_ i: Int, _ dice: inout Dice) {
        guard let o = offer else { return }
        let three = o.of.map(String.init), n = i < 0 ? dice.pick(three.count) : min(i, three.count - 1)
        pile = Wire.Pile(seat: 1 - o.by, of: (pile?.of ?? "") + three[n]); offer = nil
    }
    /// Somebody else sits here now, so a new evening begins, and he begins it. Only what the other one may take from the pond is left to him.
    mutating func newcomer(_ seat: Int) { var p = pond; p[seat] = 0; self = Evening(guest: seat); pond = p }
}

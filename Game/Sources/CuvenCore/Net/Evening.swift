/// What two friends carry from one match to the next: the score, the lucky ducks for the weaker one, and the pile of toppings on the loser's head.
/// `Server/src/evening.ts` is the same code, `rules/vectors.json` proves it. Lists with two entries belong to seat 0 and seat 1.
struct Evening: Sendable, Equatable {
    /// Matches won since these two have been playing with each other, defeats in a row, and how many ducks each of them may take.
    private(set) var wins = [0, 0], row = [0, 0], pond = [0, 0]
    private(set) var pile: Wire.Pile?, offer: Wire.Offer?
    static let lid: Character = "^"

    /// Somebody has won. `ducks` = how many both wear; returns how many they wear from now on. `until` = when the time to choose is over.
    /// Giving up costs the point and nothing else: nobody is there to be teased or helped.
    mutating func won(_ w: Int, _ why: Wire.Why, ducks: [Int] = [0, 0], _ story: Story, length: Int, until: Int, _ dice: inout Dice, _ r: Rules = .standard) -> [Int] {
        let l = 1 - w, most = r.ducks.push.count - 1
        wins[w] += 1
        if why == .left { return ducks }
        row[w] = 0; row[l] += 1
        pond[l] = max(pond[l], story.ducks(for: l, why, row: row[l], length: length, r), ducks[l] > 0 ? min(most, ducks[l] + 1) : 0)
        pond[w] = max(0, pond[w] - 1)
        grow(winner: w, until: until, &dice, r)
        return [min(ducks[0], pond[0]), min(ducks[1], pond[1])]
    }
    /// The pile gets one more layer and goes to the loser. The winner chooses which, until the lid closes it: then the loser is a burger for one whole match,
    /// and after that the gull carries it off and a new one begins.
    private mutating func grow(winner w: Int, until: Int, _ dice: inout Dice, _ r: Rules) {
        if pile?.of.last == Self.lid { pile = nil }
        let of = pile?.of ?? ""
        guard of.count < 2 else { pile = Wire.Pile(seat: 1 - w, of: of + String(Self.lid)); return }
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
    /// Somebody else sits here now, so a new evening begins. Only what the other one may take from the pond is left to him.
    mutating func newcomer(_ seat: Int) { var p = pond; p[seat] = 0; self = Evening(); pond = p }
}

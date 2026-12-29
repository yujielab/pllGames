/// Which face comes next, and how often a finger may poke. Faces come in a fixed order, so that everybody finds all three.
struct Teasing {
    /// Numbers on the wire: 0...2 are the faces of `DuelMood.teases`. The headbutt is sent by the room alone, when both have poked at nearly the same moment, so that both phones see the same.
    static let poke = 3, headbutt = 4, hop = 6
    private var turn = -1, sinceFace = 9.0, sincePoke = 9.0, rows = [(count: 0, left: 0.0), (count: 0, left: 0.0)]
    mutating func step(_ dt: Double) { sinceFace += dt; sincePoke += dt; for i in rows.indices { rows[i].left -= dt; if rows[i].left <= 0 { rows[i].count = 0 } } }
    /// How often this player has poked in a row, the new one included: the third time within two seconds is too much. Then it starts anew.
    mutating func row(of s: Side) -> Int { let i = s == .me ? 0 : 1; if rows[i].count == 0 { rows[i].left = 2 }; rows[i].count += 1; defer { if rows[i].count >= 3 { rows[i] = (0, 0) } }; return rows[i].count }
    /// The next face I make, nil while the last one is still on.
    mutating func face() -> Int? {
        guard sinceFace > 0.55 else { return nil }
        sinceFace = 0; turn = (turn + 1) % DuelMood.teases.count; return turn
    }
    /// True = my finger may poke again.
    mutating func pokes() -> Bool { guard sincePoke > 0.5 else { return false }; sincePoke = 0; return true }
}

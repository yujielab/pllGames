import CuvenCore
import SpriteKit

/// Everything that is heard and felt from my kitchen. Sounds come from the side where the thing is; repeated ones vary a little in pitch and choice.
final class KitchenVoice {
    private let table: Table
    private var sizzle = 0.0, hum = 0.0, jet = 0.0, last: [String: Int] = [:], isOver = false, sinceNote = 1.0, sinceFlare = 1.0
    /// One burger is one melody: everything that has been done perfectly, with either thumb, sounds one rung higher than the last. A good one repeats its rung softly, a flaw goes one down,
    /// a slip begins again from the bottom. The bell is the last note; after superb burgers in a row the next melody begins higher (`ground`).
    private(set) var rung = -1
    private var ground = -1
    init(_ t: Table) { table = t }

    /// `vary` = how far the pitch may be off; then the loudness differs a little, too.
    func play(_ s: String, _ volume: Double = 1, rate: Double = 1, vary: Double = 0.05, at p: Place? = nil) {
        let x = p.map { Double(table.point($0).x / max(1, table.window.width)) - 0.5 } ?? 0
        table.services.play(s, volume: volume * (vary == 0 ? 1 : .random(in: 0.86 ... 1)), rate: rate * .random(in: 1 - vary ... 1 + vary), pan: max(-0.6, min(0.6, x * 1.1)))
    }
    /// One of several takes, never the same one twice in a row.
    func play(oneOf n: Int, _ s: String, _ volume: Double = 1, rate: Double = 1, at p: Place? = nil) {
        var i = Int.random(in: 0 ..< n); if i == last[s] { i = (i + 1) % n }
        last[s] = i; play("\(s)_\(i)", volume, rate: rate, at: p)
    }
    func feel(_ h: Haptic) { table.services.feel(h) }

    func climb(_ m: Kitchen.Mark, at p: Place) {
        switch m {
        case .gold: rung = min(9, rung + 1)
        case .good: break
        case .flaw: rung = max(ground, rung - 1); return
        case .wrong: ground = -1; rung = -1; return
        }
        guard sinceNote > 0.09 else { return }
        sinceNote = 0; play("rung_\(max(0, rung))", m == .gold ? 0.6 : 0.42, vary: 0, at: p)
        // hardly anybody gets up here: a second voice, and the burger sparkles
        if m == .gold, rung == 9 { play("rung_4", 0.4, vary: 0, at: p); table.fx.burst(.gleam, at: table.point(.burgerTop)) }
    }
    /// The next burger. `streak` = superb ones in a row.
    func begin(streak: Int) { ground = min(3, streak) - 1; rung = ground }
    /// The hook passes the middle while a finger holds it, for the `n`th time: dry wood, and a tick in the thumb. The eyes can stay with the griddle. Where nothing can tick in a thumb the ear has to do it alone.
    func tick(_ n: Int, isRight: Bool) {
        if sinceNote > 0.06 { play("tock", [0.42, 0.34, 0.25, 0.2][min(3, n)] * (table.services.canVibrate ? 1 : 1.4), rate: isRight ? 1.06 : 1, vary: 0, at: .hook) }; feel(.beat)
    }
    /// What the hand feels of something it has done.
    func feel(mark m: Kitchen.Mark) { switch m { case .gold: feel(.gold); case .good: feel(.good); case .flaw: feel(.flaw); case .wrong: feel(.wrong) } }
    /// Something has come down on the burger. The note lies under its thud.
    func landing(_ f: Food, _ how: Kitchen.Landing, _ m: Kitchen.Mark) {
        play(f.thud, m == .gold ? 0.8 : 1, at: .board); climb(how == .crooked ? .wrong : m, at: .board)
        switch how {
        case .neat, .fine: feel(mark: m)
        case .wobbly: play("wobble", 0.9, at: .board); feel(mark: m)
        case .crooked: play("slip", rate: 1.15, at: .board); feel(mark: .wrong)
        }
    }
    /// The star is over and the cloth of this place catches fire: a small flame, far below the ting of the star. What catches fire together is heard once.
    func flare(at p: Place) { guard sinceFlare > 0.5 else { return }; sinceFlare = 0; play("flame", 0.25, rate: 1.2, at: p) }
    /// Not a thumb but the burger itself is ready: the ladder answers two rungs above where it stands.
    func chord(_ volume: Double = 0.5) { play("rung_\(min(9, max(0, rung) + 2))", volume, vary: 0, at: .board) }

    /// The endless sounds: fat on the iron, louder with every patty, the winch of the crane, and the bottle for as long as it is squeezed.
    func update(_ dt: Double, _ k: Kitchen) {
        sinceNote += dt; sinceFlare += dt
        let n = isOver || k.isStunned ? 0 : k.spots.count { $0.map { $0.stage != .charcoal } ?? false }, l = isOver ? nil : k.load?.stage
        fade("sizzle_loop", &sizzle, to: n == 0 ? 0 : 0.35 + 0.15 * Double(n), dt, over: k.isStunned ? 0.08 : 0.35)
        if l == .squeezing { table.services.hold(.sauce, strength: k.load?.amount ?? 0) } else if jet >= 1 { table.services.release() }
        fade("crane_loop", &hum, to: l == .carrying || l == .hanging ? 0.7 : 0, dt, over: 0.12); fade("squirt", &jet, to: l == .squeezing ? 1 : 0, dt, over: 0.04)
    }
    private func fade(_ s: String, _ now: inout Double, to goal: Double, _ dt: Double, over long: Double) {
        guard now != goal else { return }
        let step = dt / long, next = now < goal ? min(goal, now + step) : max(goal, now - step)
        now = next; table.services.loop(s, volume: next, rate: 1)
    }
    /// The match begins or is over: the endless sounds fade away.
    func set(isOver on: Bool) { isOver = on; if !on { begin(streak: 0) } }
}

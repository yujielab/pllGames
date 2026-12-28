import CuvenCore
import SpriteKit

/// Everything that is heard and felt from my kitchen. Sounds come from the side where the thing is; repeated ones vary a little in pitch and choice.
final class KitchenVoice {
    private let table: Table
    private var sizzle = 0.0, hum = 0.0, jet = 0.0, last: [String: Int] = [:], isOver = false
    /// Neat landings in a row.
    private(set) var streak = 0
    init(_ t: Table) { table = t }

    /// `vary` = how far the pitch may be off.
    func play(_ s: String, _ volume: Double = 1, rate: Double = 1, vary: Double = 0.05, at p: Place? = nil) {
        let x = p.map { Double(table.point($0).x / max(1, table.window.width)) - 0.5 } ?? 0
        table.services.play(s, volume: volume, rate: rate * .random(in: 1 - vary ... 1 + vary), pan: max(-0.6, min(0.6, x * 1.1)))
    }
    /// One of several takes, never the same one twice in a row.
    func play(oneOf n: Int, _ s: String, _ volume: Double = 1, rate: Double = 1, at p: Place? = nil) {
        var i = Int.random(in: 0 ..< n); if i == last[s] { i = (i + 1) % n }
        last[s] = i; play("\(s)_\(i)", volume, rate: rate, at: p)
    }
    func feel(_ h: Haptic) { table.services.feel(h) }

    /// Something has come down on the burger. Every neat one in a row sounds a step higher.
    func landing(_ f: Food, _ how: Kitchen.Landing) {
        play(f.thud, how == .neat ? 0.8 : 1, at: .board)
        switch how {
        case .neat: play("land_\(min(4, streak))", 0.8, vary: 0, at: .board); streak += 1; feel(.tap)
        case .fine: streak = 0; feel(.soft)
        case .wobbly: streak = 0; play("wobble", 0.9, at: .board); feel(.soft)
        case .crooked: streak = 0; play("slip", rate: 1.15, at: .board); feel(.warning)
        }
    }
    func breakStreak() { streak = 0 }

    /// The endless sounds: fat on the iron, louder with every patty, the winch of the crane, and the bottle for as long as it is squeezed.
    func update(_ dt: Double, _ k: Kitchen) {
        let n = isOver ? 0 : k.spots.count { $0.map { $0.stage != .charcoal } ?? false }, l = isOver ? nil : k.load?.stage
        fade("sizzle_loop", &sizzle, to: n == 0 ? 0 : 0.35 + 0.15 * Double(n), dt, over: 0.35)
        fade("crane_loop", &hum, to: l == .carrying || l == .hanging ? 0.7 : 0, dt, over: 0.12); fade("squirt", &jet, to: l == .squeezing ? 1 : 0, dt, over: 0.04)
    }
    private func fade(_ s: String, _ now: inout Double, to goal: Double, _ dt: Double, over long: Double) {
        guard now != goal else { return }
        let step = dt / long, next = now < goal ? min(goal, now + step) : max(goal, now - step)
        now = next; table.services.loop(s, volume: next, rate: 1)
    }
    /// The match begins or is over: the endless sounds fade away.
    func set(isOver on: Bool) { isOver = on }
}

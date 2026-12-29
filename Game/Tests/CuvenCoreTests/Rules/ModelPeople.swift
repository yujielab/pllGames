@testable import CuvenCore

/// Somebody who plays a match without a screen.
protocol MatchPlayer: Sendable {
    var kitchen: Kitchen { get }
    mutating func prepare(match m: Int, _ g: Wire.Game, ducks n: Int)
    /// Lives on until `t` seconds after the bell and returns what the referee has to know.
    mutating func live(until t: Double, _ g: Wire.Game, other: Wire.Pose) -> [Wire.Up]
}
extension ComputerCook: MatchPlayer {}

/// People of different skill, played by the computer. The numbers lie between two design studies (reaction, reading and aiming times) and a robot with real
/// fingers on the glass; they are guesses until real people have played.
extension CookSkill {
    /// About eight years old, plays with one finger.
    static let child = CookSkill(read: 1.9, think: 1.25, reach: 0.7, pass: 3, aim: 0.12, flip: 0.95, forgets: 0.05, ahead: 2, slips: 0.06, notices: 0.4, isOneHanded: true, plansAhead: false,
                                 alert: 0.84, surprised: 1.25, watches: 0.5, hits: 0.8, wipe: 2.9, patience: 1, kindness: 0)
    /// An adult in the first matches.
    static let novice = CookSkill(read: 1.4, think: 0.95, reach: 0.55, pass: 2, aim: 0.085, flip: 0.65, forgets: 0.04, ahead: 2, slips: 0.035, notices: 0.5, isOneHanded: true, plansAhead: false,
                                  alert: 0.72, surprised: 1.05, watches: 0.55, hits: 0.85, wipe: 2.3, patience: 3, kindness: 0)
    /// An adult after some evenings.
    static let typical = CookSkill(read: 0.9, think: 0.6, reach: 0.45, pass: 2, aim: 0.055, flip: 0.4, forgets: 0.02, ahead: 3, slips: 0.015, notices: 0.6, isOneHanded: false, plansAhead: false,
                                   alert: 0.62, surprised: 0.93, watches: 0.6, hits: 0.93, wipe: 1.8, patience: 8, kindness: 0)
    static let expert = CookSkill(read: 0.45, think: 0.3, reach: 0.35, pass: 1, aim: 0.035, flip: 0.22, forgets: 0.005, ahead: 3, slips: 0.005, notices: 0.8, isOneHanded: false, plansAhead: true,
                                  alert: 0.52, surprised: 0.8, watches: 0.75, hits: 0.98, wipe: 1.3, patience: 14, kindness: 0)

    /// The same person in a hurry, or with more patience: lets go when the hook passes the middle for the `n`th time.
    func waiting(for n: Int) -> CookSkill { var s = self; s.pass = n; return s }
}
/// For vectors that know only whether the patty lies in second place.
extension Referee { static func order(size: Int, patties: Int, beefSecond: Bool, _ dice: inout Dice, _ r: Rules) -> Order { order(size: size, patties: patties, beefAt: beefSecond ? 1 : nil, &dice, r) } }

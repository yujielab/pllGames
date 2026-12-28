/// Everything that makes a cook quick or slow, careful or careless. Seconds, or chances from 0 to 1.
struct CookSkill {
    /// To choose the next layer and to find its crate; to read a new order.
    var think: Double, reach: Double, read: Double
    /// Which pass of the swinging hook he waits for (1 = the first), and how far off he lets go.
    var pass: Int, aim: Double
    /// How late he flips and lifts, and how much that varies.
    var late: Double, spread: Double
    /// How often he forgets a patty for a while.
    var forgets: Double
    /// How many patties he keeps going, on the griddle and on the tray.
    var ahead: Int
    /// How often he takes the wrong crate, and how often he notices it.
    var slips: Double, notices: Double
    /// Only one thumb at a time.
    var isOneHanded: Bool
    /// He takes the next layer to the hook before the beef is there.
    var plansAhead: Bool
    /// Reaction to a prank that he has seen coming, and to one that surprises him; how often he sees it coming; how often a tap hits.
    var alert: Double, surprised: Double, watches: Double, hits: Double
    /// Rubbing until the glass is clean.
    var wipe: Double
    /// How long a full prank float may wait for a good moment.
    var patience: Double
    /// 0 = never holds back; 1 = slows down a lot when the other one is far behind.
    var kindness: Double

    /// The three strengths of the practice.
    static func practice(_ s: PracticeNetwork.Skill) -> CookSkill {
        switch s {
        case .easy: CookSkill(think: 1.6, reach: 0.6, read: 1.9, pass: 3, aim: 0.12, late: 0.35, spread: 0.6, forgets: 0.14, ahead: 2, slips: 0.08, notices: 0.45, isOneHanded: true, plansAhead: false,
                              alert: 1.1, surprised: 1.7, watches: 0.4, hits: 0.7, wipe: 3.4, patience: 9, kindness: 1)
        case .normal: CookSkill(think: 0.7, reach: 0.42, read: 1.0, pass: 2, aim: 0.075, late: 0.15, spread: 0.4, forgets: 0.05, ahead: 3, slips: 0.03, notices: 0.6, isOneHanded: false, plansAhead: false,
                                alert: 0.72, surprised: 1.1, watches: 0.6, hits: 0.9, wipe: 2.3, patience: 6, kindness: 0.6)
        case .hard: CookSkill(think: 0.36, reach: 0.32, read: 0.5, pass: 2, aim: 0.04, late: 0.05, spread: 0.25, forgets: 0.01, ahead: 4, slips: 0.008, notices: 0.8, isOneHanded: false, plansAhead: true,
                              alert: 0.55, surprised: 0.85, watches: 0.75, hits: 0.97, wipe: 1.7, patience: 4, kindness: 0.3)
        }
    }
}

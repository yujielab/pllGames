/// Everything that makes a cook quick or slow, careful or careless. Times are seconds, `Chance`s go from 0 to 1.
struct CookSkill {
    typealias Chance = Double
    /// To read a new order, to make up his mind about the next layer, to move the thumb to its crate.
    var read: Double, think: Double, reach: Double
    /// Which pass of the hook over the middle he waits for, and how far off that moment he lets go.
    var pass: Int, aim: Double
    /// How far off the star he flips.
    var flip: Double
    /// He looks elsewhere and a patty stays on the fire for seconds.
    var forgets: Chance
    /// How many patties he keeps going, griddle and tray together.
    var ahead: Int
    /// He takes the wrong crate, and he sees it.
    var slips: Chance, notices: Chance
    /// One thumb does everything.
    var isOneHanded: Bool
    /// He hangs the next layer on the hook while the beef is still on the fire.
    var plansAhead: Bool
    /// Answer to a prank that he saw coming, and to one that surprises him. How often he sees it coming, how often he hits gull and fish.
    var alert: Double, surprised: Double, watches: Chance, hits: Chance
    /// Rubbing until the glass is clean.
    var wipe: Double
    /// His share of the usual time against pranks when he begins, see `Referee.ease`.
    var ease = 100
    /// How long a prank may wait for a good moment.
    var patience: Double
    /// How often he thinks of throwing a prank of his own at the one that is coming.
    var shields: Chance = 0
    /// How much he slows down when the other one is far behind: 0 = not at all.
    var kindness: Chance
    /// He makes a face when he takes the lead or has served something superb. More than 0: always when one of his pranks has hit.
    var teases: Chance = 0
    /// So much later than he means to he does everything: eye, head and hand of a person need their time.
    var late = 0.0

    /// Somebody between him and `o`: 0 = he himself, 1 = the other one. What cannot be halved changes in the middle.
    func mixed(with o: CookSkill, _ t: Double) -> CookSkill {
        func m(_ v: KeyPath<CookSkill, Double>) -> Double { self[keyPath: v] + (o[keyPath: v] - self[keyPath: v]) * t }
        let near = t < 0.5 ? self : o
        return CookSkill(read: m(\.read), think: m(\.think), reach: m(\.reach), pass: near.pass, aim: m(\.aim), flip: m(\.flip), forgets: m(\.forgets), ahead: near.ahead, slips: m(\.slips),
                         notices: m(\.notices), isOneHanded: near.isOneHanded, plansAhead: near.plansAhead, alert: m(\.alert), surprised: m(\.surprised), watches: m(\.watches), hits: m(\.hits),
                         wipe: m(\.wipe), ease: near.ease, patience: m(\.patience), shields: m(\.shields), kindness: m(\.kindness), teases: m(\.teases), late: m(\.late))
    }

    /// The computer behind a face of the practice. `step` = how many quarters it has come on the way to the next one.
    static func practice(_ s: PracticeNetwork.Skill, step: Int = 0) -> CookSkill {
        s.next.map { face(s).mixed(with: face($0), Double(step) / Double(PracticeNetwork.Skill.steps)) } ?? face(s)
    }
    private static func face(_ s: PracticeNetwork.Skill) -> CookSkill {
        switch s {
        case .easy:
            CookSkill(read: 2.3, think: 1.55, reach: 0.8, pass: 3, aim: 0.13, flip: 0.9, forgets: 0.1, ahead: 2, slips: 0.07, notices: 0.5, isOneHanded: true, plansAhead: false,
                      alert: 1.0, surprised: 1.6, watches: 0.4, hits: 0.7, wipe: 3.4, patience: 9, shields: 0.1, kindness: 1, teases: 0.5)
        case .normal:
            CookSkill(read: 1.55, think: 1.03, reach: 0.58, pass: 2, aim: 0.075, flip: 0.55, forgets: 0.04, ahead: 3, slips: 0.025, notices: 0.6, isOneHanded: false, plansAhead: false,
                      alert: 0.7, surprised: 1.05, watches: 0.6, hits: 0.88, wipe: 2.4, patience: 6, shields: 0.25, kindness: 0.6, teases: 0.5)
        case .hard:
            CookSkill(read: 0.8, think: 0.51, reach: 0.46, pass: 2, aim: 0.045, flip: 0.3, forgets: 0.01, ahead: 3, slips: 0.01, notices: 0.8, isOneHanded: false, plansAhead: true,
                      alert: 0.55, surprised: 0.85, watches: 0.75, hits: 0.96, wipe: 1.8, patience: 4, shields: 0.5, kindness: 0.3, teases: 0.5)
        }
    }
}

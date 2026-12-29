/// When the computer makes a face at the other one.
struct Faces {
    /// Seconds a face lasts, how long after the reason it comes, how long he leaves it at that, and how late a joke is no joke any more.
    static let long = 1.1, wait = 0.7, rest = 8.0, stale = 1.5
    /// When he wants to make the next one, and until when he makes the last one.
    var due: Double?, until = -rest
    /// What he saw when he looked last: how many of his pranks have hit, whether the water is on the other side, whether the other one is making a face.
    var hits = 0, isAhead = false, isTeased = false
    /// How often he still answers a face with a face. Then it bores him: nobody keeps him from cooking that way.
    var answers = 4
}
extension ComputerCook {
    /// Is he making a face right now? He needs a reason, empty hands, and nothing that comes flying. Meanwhile he does not cook.
    mutating func makesFace(_ g: Wire.Game, _ other: Wire.Pose) -> Bool {
        let hits = g.landed[seat], lead = seat == 0 ? g.tide : -g.tide, isAhead = abs(lead) < rules.story.lead ? faces.isAhead : lead > 0, isTeased = other.a == Act.teases.rawValue
        if hits > faces.hits { wantsFace(1) }
        if isAhead, !faces.isAhead { wantsFace(skill.teases) }
        if isTeased, !faces.isTeased, faces.answers > 0 { faces.answers -= 1; wantsFace(1) }
        faces.hits = hits; faces.isAhead = isAhead; faces.isTeased = isTeased
        if time < faces.until, act == .teases { return true }
        guard let due = faces.due, time >= due, defence == nil, kitchen.load == nil else { return false }
        faces.due = nil
        guard time < due + Faces.stale, time >= faces.until + Faces.rest else { return false }
        faces.until = time + Faces.long; show(.teases, Faces.long); return true
    }
    mutating func wantsFace(_ p: CookSkill.Chance) { if skill.teases > 0, faces.due == nil, chance(p) { faces.due = time + Faces.wait } }
}

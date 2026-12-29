import CuvenCore

/// Which burger gets the great burp. It is given sparingly, so that it stays an event: every other burger is answered in passing.
struct WaveRation {
    /// full = it swells, holds, and the whole bay hears it. short = a small burp. hiccup = one bubble. bleh = the burger comes back. none = it is swallowed, and that is all.
    enum Act { case full, short, hiccup, bleh, none }
    private var hasHad: [Side: Bool] = [:], last = -99.0, leader: Side?
    /// The water has to be this far on one side before it counts as a lead, and this many superb burgers in a row are more than it can bear.
    static let ahead = 0.15, tooGood = 6

    /// `amount` = the push, 0 ... 1 of the way to a shop. `lead` = how far `s` is ahead after it. `streak` = superb burgers of `s` in a row, with this one. `left` = seconds until the end.
    mutating func act(for s: Side, _ g: Grade, amount: Double, isGolden: Bool, lead: Double, streak: Int, left: Double, time: Double) -> Act {
        guard g != .oops else { return .bleh }
        let isSuperb = g == .superb, takesLead = lead >= Self.ahead && leader == s.other
        if lead >= Self.ahead { leader = s }
        guard isGolden || takesLead || isSuperb && (hasHad[s] == nil || streak == Self.tooGood || left <= 10 || amount >= 0.4 && time - last >= 14) else { return isSuperb || amount >= 0.28 ? .short : .hiccup }
        if isSuperb { hasHad[s] = true }; last = time; return .full
    }
}

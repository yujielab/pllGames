import CuvenCore
import SpriteKit

/// How the painted bay lies in the window: the rival's shop fills the place the layout keeps free for it, everything else follows.
/// Positions in the bay are given as in the approved picture (1536 x 1080, y down). Nodes use art units from the middle of the shop's window sill, y up.
struct BayFrame {
    /// Points per art unit.
    let unit: CGFloat
    /// The sill, in units from the middle of the window, y up.
    let sill: CGPoint
    /// Back edge of our counter in the same units.
    let counter: CGFloat
    /// Half of the window in units.
    let half: CGSize
    /// Top of my kitchen, the arm of the bell, above the middle of the window.
    let rise: CGFloat
    /// Scale of the counter and the awning, compared with the bay behind them.
    let near: CGFloat
    /// Where my burgers go into the water, in units from the sill: between crane and bell, where nothing hides them.
    let dive: CGPoint
    /// Where his swells reach our counter: in the open water beside the tickets.
    let strand: CGPoint
    /// Place of the buoy: beside the bell, or left of it where there is no room.
    let buoy: CGFloat

    /// The cook up to the peak of his cap, and the water between his sill and our counter, in units.
    private static let cook: CGFloat = 222, water: CGFloat = 100
    /// Half of the shop's window.
    private static let window: CGFloat = 138

    init(_ w: Window, _ l: MatchLayout) {
        let edge = CGFloat(l.counterTop), u = min((edge - CGFloat(l.rival.y)) / (Self.cook + Self.water), 1.25 * w.height / 1080)
        // the clock hangs over the middle: the cook stands a little to the right of it, as far as his window stays inside his box
        let clear = min(CGFloat(l.clock.w) / 2 + 70 * u, (CGFloat(l.rival.w) / 2 - Self.window * u) * 0.85)
        unit = u; half = CGSize(width: w.width / 2 / u, height: w.height / 2 / u)
        counter = half.height - edge / u; let x = CGFloat(l.rival.midX) + max(0, clear); sill = CGPoint(x: x / u - half.width, y: counter + Self.water)
        rise = (w.height / 2 - CGFloat(l.bell.y - 0.6 * l.bell.h)) / u
        near = max(w.height / 1080, w.width * 1.04 / 2350) / u
        let isRight = l.bell.midX > l.burger.midX, crane = CGFloat(l.burger.midX), bell = CGFloat(isRight ? l.bell.x : l.bell.maxX), room = w.width - CGFloat(l.bell.maxX)
        dive = CGPoint(x: ((crane + bell) / 2 - x) / u, y: -112)
        strand = CGPoint(x: max(-380, 200 - x / u), y: -158)
        buoy = !isRight ? 376 : room > 130 * u ? (w.width - room / 2 - x) / u : (bell - x) / u - 60
    }
    /// How far down my kitchen must go to be out of the picture, when it is seen at this size.
    func below(_ zoom: Double) -> Double { Double(half.height) + Double(rise) * zoom + 30 }
    /// A place of the approved picture in units from the sill.
    static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 954, y: 376 - y) }
    /// Height of the horizon above the sill.
    static let horizon: CGFloat = 63
    /// The sea is a plane: the lower in the picture, the nearer. 0 = horizon, 1 = the shop.
    static func depth(_ y: CGFloat) -> Double { Double((y - 313) / 150) }
}

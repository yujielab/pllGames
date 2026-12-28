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
    /// Scale of the counter and the awning, compared with the bay behind them.
    let near: CGFloat

    /// The cook up to the peak of his cap, and the water between his sill and our counter, in units.
    private static let cook: CGFloat = 222, water: CGFloat = 100
    /// Half of the shop's window.
    private static let window: CGFloat = 138

    init(_ w: Window, _ l: MatchLayout) {
        let edge = CGFloat(l.counterTop), u = min((edge - CGFloat(l.rival.y)) / (Self.cook + Self.water), 1.25 * w.height / 1080)
        // the clock hangs over the middle: the cook stands a little to the right of it, as far as his window stays inside his box
        let clear = min(CGFloat(l.clock.w) / 2 + 70 * u, (CGFloat(l.rival.w) / 2 - Self.window * u) * 0.85)
        unit = u; half = CGSize(width: w.width / 2 / u, height: w.height / 2 / u)
        counter = half.height - edge / u; sill = CGPoint(x: (CGFloat(l.rival.midX) + max(0, clear)) / u - half.width, y: counter + Self.water)
        near = max(w.height / 1080, w.width * 1.04 / 2350) / u
    }
    /// A place of the approved picture in units from the sill.
    static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 954, y: 376 - y) }
    /// Height of the horizon above the sill.
    static let horizon: CGFloat = 63
    /// The sea is a plane: the lower in the picture, the nearer. 0 = horizon, 1 = the shop.
    static func depth(_ y: CGFloat) -> Double { Double((y - 313) / 150) }
}

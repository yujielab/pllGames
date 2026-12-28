import CuvenCore
import SpriteKit

/// How the painted bay lies in the window: the rival's shop fills the place the layout keeps free for it, everything else follows.
/// Positions in the bay are given as in the approved picture (1536 x 1080, y down); nodes use units from the middle of the shop's window sill, y up.
struct BayFrame {
    /// Points per art unit.
    let unit: CGFloat
    /// The sill, in units from the middle of the window, y up.
    let sill: CGPoint
    /// Back edge of our counter and upper edge of the window in the same units, y up.
    let counter: CGFloat, top: CGFloat
    /// Half of the window in units.
    let half: CGSize

    /// Height of the cook with his cap, and water between his sill and our counter, in units.
    private static let cook: CGFloat = 240, water: CGFloat = 80

    init(_ w: Window, _ l: MatchLayout) {
        let edge = CGFloat(l.counterTop), free = edge - CGFloat(l.rival.y)
        unit = min(free / (Self.cook + Self.water), 1.25 * w.height / 1080)
        sill = CGPoint(x: (CGFloat(l.rival.midX) - w.width / 2) / unit, y: (w.height / 2 - edge) / unit + Self.water)
        counter = (w.height / 2 - edge) / unit; half = CGSize(width: w.width / 2 / unit, height: w.height / 2 / unit); top = half.height
    }
    /// A place of the approved picture in units from the sill.
    static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 954, y: 376 - y) }
    /// Height of the horizon above the sill.
    static let horizon: CGFloat = 63
    /// The sea is a plane: the lower in the picture, the nearer. 0 = horizon, 1 = the shop.
    static func depth(_ y: CGFloat) -> Double { Double((y - 313) / 127) }
}

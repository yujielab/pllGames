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
    /// Top of my kitchen above the middle of the window: the arm of the bell or, upright, the crane on its rope.
    let rise: CGFloat
    /// The layout for left hands: bell and crates stand on the left.
    let isMirrored: Bool
    /// Scale of the counter and the awning, compared with the bay behind them.
    let near: CGFloat
    /// Where a burger hits my window that the wave has spat back: in the wider gap beside the bar, in units from the middle of the window. And how wide it may be there.
    let pane: (at: CGPoint, width: CGFloat)
    /// Where his swells reach our counter: in the open water beside the tickets, on the side of the big wave.
    let strand: CGPoint
    /// Place of the buoy: beside the bell, or left of it where there is no room.
    let buoy: CGFloat

    /// The cook up to the peak of his cap, and the water between his sill and our counter, in units.
    private static let cook: CGFloat = 222, water: CGFloat = 100
    /// Half of the shop's window.
    private static let window: CGFloat = 138

    init(_ w: Window, _ l: MatchLayout) {
        let edge = CGFloat(l.counterTop), u = min((edge - CGFloat(l.rival.y)) / (Self.cook + Self.water), 1.25 * w.height / 1080)
        // the clock hangs over the middle: the cook stands so far to the right of it that it touches neither his cap nor what he holds up
        let clear = min(CGFloat(l.clock.w) / 2 + 70 * u, (CGFloat(l.rival.w) / 2 - Self.window * u) * 0.85), free = CGFloat(l.clock.midX) + CGFloat(l.clock.w) * 0.41 + 118 * u
        unit = u; half = CGSize(width: w.width / 2 / u, height: w.height / 2 / u)
        counter = half.height - edge / u; let x = max(CGFloat(l.rival.midX) + clear, free); sill = CGPoint(x: x / u - half.width, y: counter + Self.water)
        rise = (w.height / 2 - min(CGFloat(l.bell.y - 0.6 * l.bell.h), edge - 50)) / u
        near = max(w.height / 1080, w.width * 1.04 / 2350) / u
        let isRight = l.bell.midX > l.burger.midX; isMirrored = !isRight; let bell = CGFloat(isRight ? l.bell.x : l.bell.maxX), room = w.width - CGFloat(l.bell.maxX)
        let left = CGFloat(l.bar.x), right = w.width - CGFloat(l.bar.maxX), isThere = abs(right - left) < 2 ? isRight : right > left
        pane = (CGPoint(x: (isThere ? w.width - right * 0.48 : left * 0.48) / u - half.width, y: half.height * 0.62), min(0.66 * max(left, right), 0.27 * w.height) / u)
        strand = CGPoint(x: isRight ? max(-380, 200 - x / u) : min(380, (w.width - x) / u - 200), y: -158)
        buoy = !isRight ? 376 : room > 130 * u ? (w.width - room / 2 - x) / u : (bell - x) / u - 60
    }
    /// How near the winner's camera comes after a knock-out: the biggest mouth of the world with its brows fits in, and everything that flies out of it.
    var embrace: Double { min(Double(half.height) / 454, Double(half.width) / 661) }
    /// The same without camera moves: the wave that has swallowed him, and beside it what it gives back. A window in which both find room keeps its picture. My counter stands still, and so does the line of the water behind it.
    var cut: CameraRig.Shot {
        let side = isMirrored ? -1.0 : 1, w = Double(half.width), x = Double(sill.x), left = -280.0, right = 415.0
        guard w - side * x < right || w + side * x < -left else { return .rest }
        let zoom = min(1, 2 * w / (right - left)); return .init(x: x + side * (left + right) / 2, y: Double(sill.y) * (1 - 1 / zoom), zoom: zoom)
    }
    /// Where one sees a place of the bay then, in points from the left edge of the window. `x` = units from the sill, above 0 on the side to which the wave looks.
    func still(_ x: CGFloat) -> CGFloat { let c = cut; return unit * (half.width + (sill.x + (isMirrored ? -x : x) - CGFloat(c.x)) * CGFloat(c.zoom)) }
    /// How far down my kitchen must go to be out of the picture, when it is seen at this size.
    func below(_ zoom: Double) -> Double { Double(half.height) + Double(rise) * zoom + 30 }
    /// A place of the approved picture in units from the sill.
    static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 954, y: 376 - y) }
    /// Height of the horizon above the sill.
    static let horizon: CGFloat = 63
    /// The sea is a plane: the lower in the picture, the nearer. 0 = horizon, 1 = the shop.
    static func depth(_ y: CGFloat) -> Double { Double((y - 313) / 150) }
}

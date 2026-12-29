import CuvenCore
import SpriteKit

/// Where my kitchen stands: every group of pictures gets a position in window points (y up) and a scale (points per art unit),
/// worked out from the touch boxes of `MatchLayout`, so that the finger always hits what the eye sees.
struct KitchenPlan {
    struct Stand { var at = CGPoint.zero, unit: CGFloat = 1 }
    /// 1, or -1 for left-handers: griddle, bell and rail are turned over.
    let side: CGFloat
    let griddle: Stand, board: Stand, crane: Stand, tray: Stand, bell: Stand, shelf: Stand, parcels: Stand
    /// The free wood further back, between the ticket and the rope of the crane and above its platform: here the begun burger waits while the golden one is made.
    let aside: Stand
    /// The window ends right below the bottles: their shelf has a flatter front.
    let isShelfLow: Bool
    /// Size of a patty on the warm tray, compared with one in the burger. Where the tray has only a gap to stand in, the meat hangs over its edge, so that it stays meat and does not turn into a biscuit.
    let warmSize: Double
    /// How high the burger may grow in its box, and how high while the hook has to pass above it, art units of the burger.
    let burgerRoom: Double, hookRoom: Double
    /// In the order of `Food.crates`.
    let crates: [Stand]
    /// Left and right end of the brass rail.
    let rail: ClosedRange<CGFloat>

    init(_ l: MatchLayout, _ w: Window) {
        side = l.isMirrored ? -1 : 1
        // The two rows of patties lie 78 above and 94 below the middle of the iron: the border between the touch boxes runs right between them.
        let gx = l.spots.map(\.x).min() ?? 0, gw = 2 * l.spots[0].w, gy = l.spots[0].y, gh = 2 * l.spots[0].h
        let gu = (gw + (l.isRegular ? 12 : 5)) / 550
        griddle = Stand(at: w.point(gx + gw / 2 - 3 * gu * side, min(gy + gh / 2 - 8 * gu, w.height - 290 * gu)), unit: gu)

        let u = l.burger.w / 268
        board = Stand(at: w.point(l.burger.midX, min(l.burger.maxY, w.height - 2 - 84 * u)), unit: u)
        let railY = l.isRegular ? l.craneY + 14 : l.craneY - 14, room = (w.height - railY - board.at.y) / u
        crane = Stand(at: w.point(l.burger.midX, railY), unit: u * max(0.78, min(1, room / 470)))
        // Every ticket leans to the right. For the left hand its foot therefore reaches into the gap where the shelf hangs.
        let paper = side > 0 ? l.ticket.maxX : l.ticket.x, gap = abs(l.burger.midX - paper) - 16 * Double(crane.unit), lean = side > 0 ? 0 : 0.13 * gap, free = gap - lean
        aside = Stand(at: w.point(paper + Double(side) * (lean + free / 2), railY + 215 * Double(crane.unit)), unit: CGFloat(min(0.46 * Double(u), 0.76 * free / 300)))
        burgerRoom = Double(min(l.burger.maxY, w.height - 2 - 84 * u) - l.burger.y) / Double(u); hookRoom = Double(room) - 262 * Double(crane.unit / u)
        let half = 1.22 * l.burger.w / 2, xs = l.crates.map(\.x), ends = [l.burger.midX - half, l.burger.midX + half, xs.min() ?? 0, (xs.max() ?? 0) + l.crates[0].w]
        rail = (ends.min() ?? 0) ... (ends.max() ?? 1)

        let t = l.tray, isTight = t.w < 60, tu = isTight ? (t.w + 8) / 156 : min(t.w / 156, t.h / 78)
        tray = Stand(at: w.point(t.midX + (isTight ? 1 : 0), min(t.maxY - 30 * tu, w.height - 2 - 49 * tu)), unit: tu); warmSize = isTight ? 0.62 : 0.5
        let b = l.bell, bu = b.h * 1.42 / 206
        bell = Stand(at: w.point(b.midX - 24 * bu * side, b.maxY - (l.isRegular ? 2 : 14) - 182 * bu), unit: bu)
        // the free wood between the edge of the crates and the bell
        let edge = side > 0 ? xs.min() ?? 0 : (xs.max() ?? 0) + l.crates[0].w, wide = abs(b.midX - 24 * bu * side - edge) - 68 * bu
        parcels = Stand(at: w.point(edge + side * wide * 0.44, b.maxY - 6 * bu), unit: wide / 166)

        let c = l.crates[0], cu = c.w / 133
        crates = l.crates.enumerated().map { i, box in
            Stand(at: w.point(box.midX, box.maxY - (i < 6 ? 5 * cu : 26 * cu)), unit: i < 6 ? cu : cu * 0.93)
        }
        shelf = Stand(at: w.point(l.crates[7].midX, l.crates[7].maxY - 40 * cu), unit: c.w * 3 / 336)
        isShelfLow = l.crates[7].maxY - 40 * cu + 47 * shelf.unit > w.height - 1
    }
}

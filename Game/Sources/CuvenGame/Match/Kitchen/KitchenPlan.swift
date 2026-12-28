import CuvenCore
import SpriteKit

/// Where my kitchen stands: every group of pictures gets a position in window points (y up) and a scale (points per art unit),
/// worked out from the touch boxes of `MatchLayout`, so that the finger always hits what the eye sees.
struct KitchenPlan {
    struct Stand { var at = CGPoint.zero, unit: CGFloat = 1 }
    /// 1, or -1 for left-handers: griddle, bell and rail are turned over.
    let side: CGFloat
    let counter: Stand, griddle: Stand, board: Stand, crane: Stand, tray: Stand, bell: Stand, shelf: Stand
    /// In the order of `Food.crates`.
    let crates: [Stand]
    /// Left and right end of the brass rail.
    let rail: ClosedRange<CGFloat>

    init(_ l: MatchLayout, _ w: Window) {
        side = l.isMirrored ? -1 : 1
        let k = w.cover
        counter = Stand(at: w.point(w.width / 2 - 768 * k, l.counterTop - 505 * k), unit: k)

        // The two rows of patties lie 78 above and 94 below the middle of the iron: the border between the touch boxes runs right between them.
        let gx = l.spots.map(\.x).min() ?? 0, gw = 2 * l.spots[0].w, gy = l.spots[0].y, gh = 2 * l.spots[0].h
        let gu = (gw + (l.isRegular ? 12 : 5)) / 550
        griddle = Stand(at: w.point(gx + gw / 2 - 3 * gu * side, min(gy + gh / 2 - 8 * gu, w.height - 272 * gu)), unit: gu)

        let u = l.burger.w / 268
        board = Stand(at: w.point(l.burger.midX, min(l.burger.maxY, w.height - 2 - 84 * u)), unit: u)
        let railY = l.isRegular ? l.craneY : l.craneY - 14, room = (w.height - railY - board.at.y) / u
        crane = Stand(at: w.point(l.burger.midX, railY), unit: u * max(0.78, min(1, room / 470)))
        let half = 1.36 * l.burger.w / 2, xs = l.crates.map(\.x), ends = [l.burger.midX - half, l.burger.midX + half, xs.min() ?? 0, (xs.max() ?? 0) + l.crates[0].w]
        rail = (ends.min() ?? 0) ... (ends.max() ?? 1)

        let t = l.tray, tu = min(t.w / 156, t.h / 78)
        tray = Stand(at: w.point(t.midX, t.maxY - 30 * tu), unit: tu)
        let b = l.bell, bu = b.h * 1.42 / 206
        bell = Stand(at: w.point(b.midX - 24 * bu * side, b.maxY - 2 - 182 * bu), unit: bu)

        let c = l.crates[0], cu = c.w / 133
        crates = l.crates.enumerated().map { i, box in
            Stand(at: w.point(box.midX, box.maxY - (i < 6 ? 5 * cu : 26 * cu)), unit: i < 6 ? cu : cu * 0.93)
        }
        shelf = Stand(at: w.point(l.crates[7].midX, l.crates[7].maxY - 40 * cu), unit: c.w * 3 / 336)
    }
}

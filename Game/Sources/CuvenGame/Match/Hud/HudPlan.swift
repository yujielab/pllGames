import CuvenCore
import SpriteKit

/// Where the boards of a match hang in this window: positions in window points (y up) and scales (points per art unit), worked out from the boxes of `MatchLayout`.
struct HudPlan {
    struct Stand { var at = CGPoint.zero, unit: CGFloat = 1 }
    /// 1, or -1 for left-handers: rope, tickets and floats are turned over. The duel bar never is, my side is always left.
    let side: CGFloat
    let isRegular: Bool, window: Window
    /// Middle of the glass tube, and half the length of its inside in units.
    let bar: Stand, long: CGFloat
    /// Left and right porthole.
    let portholes: [Stand]
    let clock: Stand, menu: Stand
    let floats: [Stand]
    /// The order on my board and the one after it, in window points, y up.
    let ticket: CGRect, coming: CGRect
    /// The free sky on the side of the tickets, where a sign may hang for a moment.
    let sky: CGRect

    init(_ l: MatchLayout, _ w: Window) {
        let big = l.isRegular; side = l.isMirrored ? -1 : 1; isRegular = big; window = w
        func up(_ b: Box) -> CGRect { CGRect(x: CGFloat(b.x), y: w.height - CGFloat(b.maxY), width: CGFloat(b.w), height: CGFloat(b.h)) }
        // the hats look out over the rings: the bar hangs so low that they stay in the picture
        let tube: CGFloat = big ? 0.58 : 0.40, face: CGFloat = big ? 0.60 : 0.43, y = CGFloat(l.bar.y) + (big ? 42 : 29), half = CGFloat(l.bar.w) / 2 - 57 * face
        let middle = CGFloat(l.bar.midX)
        bar = Stand(at: w.point(middle, y), unit: tube); long = (half - 29 * face) / tube
        portholes = [-1, 1].map { Stand(at: w.point(middle + $0 * half, y), unit: face) }
        let buoy: CGFloat = big ? 0.68 : 0.47
        clock = Stand(at: w.point(middle, y + 26 * tube + 57 * buoy), unit: buoy)
        menu = Stand(at: w.point(CGFloat(l.menu.midX), CGFloat(l.menu.midY)), unit: 40 / 80)
        floats = l.tokens.map { Stand(at: w.point(CGFloat($0.midX), CGFloat($0.midY)), unit: CGFloat($0.w) / 140) }
        ticket = up(l.ticket)
        let n = l.nextTicket, high: CGFloat = big ? 112 : 78
        coming = CGRect(x: CGFloat(n.x), y: w.height - CGFloat(n.maxY), width: CGFloat(n.w), height: high)
        let top = clock.at.y + 57 * buoy, low = max(coming.maxY, floats[0].at.y + 60 * floats[0].unit) + 16, near = CGFloat(l.rival.x) + CGFloat(l.rival.w) * (big ? 0.12 : 0.06)
        let x0 = l.isMirrored ? w.width - near : w.free.minX + 10, x1 = l.isMirrored ? w.free.maxX - 10 : near
        sky = CGRect(x: x0, y: low, width: max(60, x1 - x0), height: max(40, top - low))
    }
}

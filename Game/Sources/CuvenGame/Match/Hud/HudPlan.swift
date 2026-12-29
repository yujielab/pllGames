import CuvenCore
import SpriteKit

/// Where the boards of a match hang in this window: positions in window points (y up) and scales (points per art unit), worked out from the boxes of `MatchLayout`.
struct HudPlan {
    struct Stand { var at = CGPoint.zero, unit: CGFloat = 1 }
    /// 1, or -1 for left-handers: line, tickets and floats are turned over. The duel bar never is, my side is always left.
    let side: CGFloat
    let isRegular: Bool, window: Window
    /// Middle of the glass tube, and half the length of its inside in units.
    let bar: Stand, long: CGFloat
    /// Left and right porthole.
    let portholes: [Stand]
    /// Where the rope ends that carries the life ring of the clock.
    let clock: Stand
    let menu: Stand, floats: [Stand]
    /// The order on my board (the paper may be shorter) and, right above it, the one after it.
    let ticket: CGRect, coming: CGRect
    /// The rope with the tickets and floats runs from the edge of the window to a post behind the small ticket. `sag` = how far it hangs through.
    let line: (left: CGPoint, right: CGPoint), sag: Double, post: Stand
    /// The free sky beside the rival's shop, on the side of the bell: a sign may hang there for a moment.
    let sky: CGRect
    /// The bay between the bar and my counter: room for a big word that leaves the kitchen free.
    let bay: CGRect

    init(_ l: MatchLayout, _ w: Window) {
        let big = l.isRegular, mirrored = l.isMirrored; side = mirrored ? -1 : 1; isRegular = big; window = w
        func up(_ b: Box) -> CGRect { CGRect(x: CGFloat(b.x), y: w.height - CGFloat(b.maxY), width: CGFloat(b.w), height: CGFloat(b.h)) }
        // the hats look out over the rings: the bar hangs so low that they stay in the picture
        let tube: CGFloat = big ? 0.58 : 0.40, face: CGFloat = big ? 0.60 : 0.43, y = CGFloat(l.bar.y) + (big ? 42 : 29), half = CGFloat(l.bar.w) / 2 - 57 * face, middle = CGFloat(l.bar.midX)
        bar = Stand(at: w.point(middle, y), unit: tube); long = (half - 29 * face) / tube
        portholes = [-1, 1].map { Stand(at: w.point(middle + $0 * half, y), unit: face) }
        clock = Stand(at: w.point(middle, y + 27 * tube), unit: big ? 0.61 : 0.46)
        menu = Stand(at: w.point(CGFloat(l.menu.midX), CGFloat(l.menu.midY)), unit: 0.5)
        floats = l.tokens.map { Stand(at: w.point(CGFloat($0.midX), CGFloat($0.midY)), unit: CGFloat($0.w) / 140) }
        ticket = up(l.ticket)
        let n = l.nextTicket, next = CGRect(x: ticket.midX - CGFloat(n.w) / 2, y: w.height - CGFloat(n.maxY), width: CGFloat(n.w), height: big ? 112 : 78); coming = next

        let deep: Double = big ? 15 : 8, edge = w.height - CGFloat(l.counterTop), knot = next.midX + (mirrored ? -1 : 1) * next.width * (big ? 0.27 : 0.18), start: CGFloat = mirrored ? w.width + 16 : -16
        let share = Double(abs((next.midX - start) / (knot - start))), high = next.maxY + CGFloat(deep * sin(.pi * share)), from = CGPoint(x: start, y: high + 2), to = CGPoint(x: knot, y: high)
        line = mirrored ? (to, from) : (from, to); sag = deep; post = Stand(at: to, unit: (high - edge + (big ? 12 : 8)) / 178)

        let top = portholes[1].at.y - 100 * face, far = mirrored ? CGFloat(l.rival.x) : CGFloat(l.rival.maxX), x0 = mirrored ? w.free.minX + 8 : far - (big ? 0 : 4), x1 = mirrored ? far + (big ? 0 : 4) : w.free.maxX - 8
        sky = CGRect(x: x0, y: edge + 10, width: max(120, x1 - x0), height: max(50, top - edge - 10))
        bay = CGRect(x: w.safe.left + 10, y: edge, width: w.width - w.safe.left - w.safe.right - 20, height: max(60, w.height - CGFloat(l.bar.maxY) - edge))
    }
}

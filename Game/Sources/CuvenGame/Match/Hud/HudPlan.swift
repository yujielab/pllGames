import CuvenCore
import SpriteKit

/// Where the boards of a match hang in this window: positions in window points (y up) and scales (points per art unit), worked out from the boxes of `MatchLayout`.
struct HudPlan {
    struct Stand { var at = CGPoint.zero, unit: CGFloat = 1 }
    /// 1, or -1 for left-handers: tickets and floats are turned over. The duel bar never is, my side is always left.
    let side: CGFloat
    let isRegular: Bool, window: Window
    /// Middle of the glass tube, and half the length of its inside in units.
    let bar: Stand, long: CGFloat
    /// Left and right porthole.
    let portholes: [Stand]
    /// The mark under the bar from which the life ring of the clock hangs.
    let clock: Stand
    let menu: Stand
    /// The glasses of the two prank floats, and the points from which they hang: the rope of the pier, or the awning on a low phone, where there is no room for them below that rope.
    let floats: [Stand], hooks: [CGPoint], isLong: Bool
    /// The order on my board and the one after it, both pegged to the rope of the pier. On a narrow counter the next one is tucked behind the big one: `hidden` points of it are not seen.
    let ticket: CGRect, coming: CGRect, hidden: CGFloat
    /// Height of the middle of that rope.
    let rope: CGFloat
    /// The one place for the news of a match: right under the clock, between it and that rope.
    let news: CGRect
    /// Where a burger gets its word: right above the bell, in one of the two free places there, beside the shop of the friend or beside the bar. Both end where the bell begins.
    let bell: CGPoint, praise: [CGRect]
    /// The bay between the bar and my counter: room for a big word that leaves the kitchen free.
    let bay: CGRect

    init(_ l: MatchLayout, _ w: Window) {
        let big = l.isRegular, mirrored = l.isMirrored; side = mirrored ? -1 : 1; isRegular = big; window = w
        func up(_ b: Box) -> CGRect { CGRect(x: CGFloat(b.x), y: w.height - CGFloat(b.maxY), width: CGFloat(b.w), height: CGFloat(b.h)) }
        // the hats look out over the rings: the bar hangs so low that they stay in the picture
        let tube: CGFloat = big ? 0.58 : 0.40, face: CGFloat = big ? 0.60 : 0.43, y = CGFloat(l.bar.y) + (big ? 42 : 29), half = CGFloat(l.bar.w) / 2 - 57 * face, middle = CGFloat(l.bar.midX)
        bar = Stand(at: w.point(middle, y), unit: tube); long = (half - 29 * face) / tube
        portholes = [-1, 1].map { Stand(at: w.point(middle + $0 * half, y), unit: face) }
        clock = Stand(at: w.point(middle, y + 27 * tube), unit: big ? 0.57 : 0.45)
        menu = Stand(at: w.point(CGFloat(l.menu.midX), CGFloat(l.menu.midY)), unit: 0.5)

        let line = w.height - CGFloat(l.counterTop) - (big ? 6.5 : 4.5); rope = line
        let hang = l.tokens.map { w.height - CGFloat($0.midY) < line - 24 }                                                        // the disc hangs 118 units below the middle of the rope
        floats = zip(l.tokens, hang).map { b, isLow in let u = CGFloat(b.w) / 140, p = w.point(CGFloat(b.midX), CGFloat(b.midY)); return Stand(at: isLow ? CGPoint(x: p.x, y: line - 118 * u) : p, unit: u) }
        hooks = zip(floats, hang).map { CGPoint(x: $0.at.x, y: $1 ? line : w.height + 8) }; isLong = !(hang.first ?? true)
        ticket = up(l.ticket); coming = up(l.nextTicket); hidden = max(0, mirrored ? ticket.maxX - coming.minX : coming.maxX - ticket.minX)

        let under = clock.at.y - 112 * clock.unit; news = CGRect(x: clock.at.x - w.width * 0.18, y: line + 4, width: w.width * 0.36, height: max(56, under - line - 8))
        let ding = KitchenPlan(l, w).bell, free = (left: w.safe.left + 4, right: w.width - w.safe.right - 4, low: w.height - ding.at.y - 15 * ding.unit - 3); bell = CGPoint(x: ding.at.x, y: w.height - free.low)
        praise = [(l.rival, 8, CGFloat(l.bar.maxY) + 34), (l.bar, 7, w.safe.top + 3)].map { b, gap, top in
            let x0 = mirrored ? free.left : CGFloat(b.maxX) + gap, x1 = mirrored ? CGFloat(b.x) - gap : free.right; return CGRect(x: x0, y: w.height - free.low, width: max(40, x1 - x0), height: max(40, free.low - top))
        }
        bay = CGRect(x: w.safe.left + 10, y: line, width: w.width - w.safe.left - w.safe.right - 20, height: max(60, w.height - CGFloat(l.bar.maxY) - line))
    }
    /// The last beat of the opening: floats and tickets drop onto the rope one after the other, the order I shall cook comes last. 0 = still up there, 1 = it hangs.
    static func dropped(_ i: Int, clock: Double) -> Double { let a = -0.66 + 0.11 * Double(i); return Ease.ramp(clock, a, a + 0.44) }
    /// It touches the rope for the first time when so much of its fall is over, see `Ease.bounce`.
    static let touch = 0.364
}

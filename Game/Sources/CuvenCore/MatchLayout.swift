/// A rectangle in points, measured from the top left corner of the window.
public struct Box: Sendable, Equatable {
    public var x: Double, y: Double, w: Double, h: Double
    public init(_ x: Double, _ y: Double, _ w: Double, _ h: Double) { self.x = x; self.y = y; self.w = w; self.h = h }
    public var midX: Double { x + w / 2 }
    public var midY: Double { y + h / 2 }
    public var maxX: Double { x + w }
    public var maxY: Double { y + h }
    public func contains(_ px: Double, _ py: Double) -> Bool { px >= x && px < x + w && py >= y && py < y + h }
    public func inset(_ d: Double) -> Box { Box(x + d, y + d, w - 2 * d, h - 2 * d) }
    /// Points from the nearest edge, 0 = inside.
    public func distance(_ px: Double, _ py: Double) -> Double {
        let dx = max(x - px, 0, px - maxX), dy = max(y - py, 0, py - maxY); return (dx * dx + dy * dy).squareRoot()
    }
}

/// Where everything of the match screen stands, for any landscape window. Two sizes of controls only, compact and regular.
/// The left thumb reaches griddle and prank tokens, the right thumb crates, bottles and bell; nobody has to reach across.
/// Origin of the numbers: `docs/ux/` (measured thumb reach, simulated hands).
public struct MatchLayout: Sendable, Equatable {
    public var width: Double, height: Double
    public var isRegular: Bool, isMirrored: Bool
    /// Touch areas. `spots` in reading order, two rows of two. `crates` in the order of `Food.crates`.
    public var spots: [Box], tokens: [Box], crates: [Box], bell: Box, menu: Box
    /// The burger on its board: tap = take the top layer off. The middle of its lower edge is where the bun stands.
    public var burger: Box
    /// Only to look at.
    public var ticket: Box, nextTicket: Box, tray: Box, bar: Box, clock: Box, rival: Box
    /// Back edge of our counter, and the rail of the crane.
    public var counterTop: Double, craneY: Double
    /// Size of lettering in this window.
    public var clockText: Double, callText: Double, labelText: Double

    public init(width W: Double, height H: Double, top: Double, left: Double, bottom: Double, right: Double, corner: Double = 0, mirrored: Bool = false) {
        let big = H >= 560 && W >= 860; isRegular = big; isMirrored = mirrored; width = W; height = H
        let cw = big ? 80.0 : 62, ch = big ? 74.0 : 56, tk = big ? 76.0 : 56, bellW = big ? 160.0 : 124, bellH = big ? 84.0 : 58, gap = big ? 8.0 : 6, margin = big ? 8.0 : 4, face = big ? 64.0 : 40
        var l = left, r = W - right; if mirrored { (l, r) = (right, W - left) }                 // worked out for right-handers, turned over at the end
        let t = top, b = H - bottom, bw = 3 * cw
        let slack = max(0, r - l - 2 * margin - 2 * bw - 340)                                      // the middle keeps 340 pt, the rest moves the blocks towards the thumbs
        let thumbIn = big ? 200.0 : 180, wantL = max(0, thumbIn - bw / 2 - (l + margin)), wantR = max(0, (r - margin - bw) - (W - thumbIn - bw / 2)), sum = max(1, wantL + wantR), f = min(1, slack / sum)
        let lx = l + margin + wantL * f, rx = r - margin - bw - wantR * f
        let rb = min(b - (big ? 6 : 2), H * 0.63 + 170 + ch / 2)
        let cratesTop = rb - 3 * ch, bellTop = cratesTop - gap - bellH, tokTop = bellTop + (bellH - tk) / 2
        spots = (0 ..< 4).map { Box(lx + Double($0 % 2) * bw / 2, cratesTop + Double($0 / 2) * 1.5 * ch, bw / 2, 1.5 * ch) }
        tokens = (0 ..< 2).map { Box(lx + (bw - 2 * tk - 14) / 2 + Double($0) * (tk + 14), tokTop, tk, tk) }
        crates = (0 ..< 9).map { Box(rx + Double($0 % 3) * cw, cratesTop + Double($0 / 3) * ch, cw, ch) }
        bell = Box(rx + (bw - bellW) / 2, bellTop, bellW, bellH)
        let mi = max(4, corner * 0.293 - l); menu = Box(l + mi, t + 4, 44, 44)
        let x0 = lx + bw, x1 = rx, mid = x1 - x0, tall = H >= 420, g = mid < 230 ? 4.0 : 8
        counterTop = (H * (big ? 0.46 : 0.47)).rounded(); craneY = counterTop + 4
        let tw = mid < 230 ? 78.0 : big ? (mid > 500 ? 160 : 118) : mid < 300 ? 88 : 100, trayW = tall ? tw : mid < 300 ? 36 : 44, trayH = big ? 56.0 : 44
        let pw = min(big ? 240 : 172, mid - tw - 3 * g - (tall ? 0 : trayW + g)), px = x1 - g - pw
        let bwid = (pw * 0.78).rounded(), bh = ((rb - counterTop) * (big ? 0.62 : 0.66)).rounded()
        burger = Box(px + (pw - bwid) / 2, rb - 12 - bh, bwid, bh)
        let tx = px - g - tw, ty = counterTop + (big ? 30 : tall ? 14 : 8)
        ticket = Box(tx, ty, tw, rb - ty - (tall ? trayH + 8 : 0))
        tray = tall ? Box(tx, rb - trayH, tw, trayH) : Box(tx - g - trayW, rb - trayH, trayW, trayH)
        nextTicket = Box(tx, ty - (big ? 74 : 50), big ? 84 : 60, big ? 66 : 44)
        let c = (l + r) / 2, barW = min(big ? 560 : 400, 2 * (c - menu.maxX - 10)), cs = big ? (92.0, 42.0) : (64.0, 30.0)
        bar = Box(c - barW / 2, t + 6, barW, face); clock = Box(c - cs.0 / 2, t + face, cs.0, cs.1)
        let rc = big ? c : max(c, (nextTicket.maxX + rx) / 2), ry = t + (big ? 118 : 70)
        rival = Box(rc - (big ? 150 : 84), ry, big ? 300 : 168, counterTop - (big ? 162 : 94))
        clockText = big ? 28 : 20; callText = big ? 32 : 22; labelText = big ? 13 : 11
        if mirrored { mirror() }
    }
    private mutating func mirror() {
        let w = width, m = { (b: Box) in Box(w - b.x - b.w, b.y, b.w, b.h) }
        spots = spots.map(m); tokens = tokens.map(m); bell = m(bell); menu = m(menu); burger = m(burger); ticket = m(ticket); nextTicket = m(nextTicket); tray = m(tray); bar = m(bar); clock = m(clock); rival = m(rival)
        let xs = Set(crates.map { w - $0.maxX }).sorted(); for i in crates.indices { crates[i].x = xs[i % 3] }                                 // crates keep their reading order
    }
}

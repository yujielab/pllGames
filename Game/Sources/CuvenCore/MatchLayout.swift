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
/// The left thumb reaches griddle and prank floats, the right thumb crates, bottles and bell; nobody has to reach across.
/// Between the horizon and the rope of the pier the big wave plays: tickets and floats hang from that rope, never above it. Only a low phone has no room for the floats there.
/// Origin of the numbers: `docs/ux/` (measured thumb reach, simulated hands).
public struct MatchLayout: Sendable, Equatable {
    public var width: Double, height: Double
    public var isRegular: Bool, isMirrored: Bool
    /// Touch areas. `spots` in reading order, two rows of two; the border between the rows is the middle of the iron. `crates` in the order of `Food.crates`.
    public var spots: [Box], tokens: [Box], crates: [Box], bell: Box, menu: Box
    /// The burger on its board: tap = take the top layer off. The middle of its lower edge is where the bun stands.
    public var burger: Box
    /// Only to look at. The next ticket may hang over the back of the griddle, and on phones it is tucked behind the big one.
    public var ticket: Box, nextTicket: Box, tray: Box, bar: Box, clock: Box
    /// The window of the other shop, from the peak of his cap to the sill, exactly as wide as his window.
    public var rival: Box
    /// Back edge of our counter, where its rope lies, and the rail of the crane.
    public var counterTop: Double, craneY: Double
    /// Size of lettering in this window.
    public var clockText: Double, callText: Double, labelText: Double

    public init(width W: Double, height H: Double, top: Double, left: Double, bottom: Double, right: Double, corner: Double = 0, mirrored: Bool = false) {
        let big = H >= 560 && W >= 860; isRegular = big; isMirrored = mirrored; width = W; height = H
        var cw = big ? 80.0 : 62, ch = big ? 74.0 : 56; let bellW = big ? 160.0 : 124, bellH = big ? 84.0 : 58, gap = big ? 8.0 : 6, margin = big ? 8.0 : 4, face = big ? 64.0 : 40
        var l = left, r = W - right; if mirrored { (l, r) = (right, W - left) }                 // worked out for right-handers, turned over at the end
        let t = top, b = H - bottom, bw = 3 * cw, high = min(b - (big ? 6 : 2), H - 8, H * 0.63 + 170 + ch / 2)
        // an upright tablet is held further down: there the whole kitchen moves towards the hands, until 90 pt of deck are left below it
        let low = max(0, min(b - 6, H - 90) - high) * (big ? max(0, min(1, (H - W) / 120)) : 1)
        let rope = (H * (big ? 0.46 : 0.47) + low).rounded(); counterTop = rope; craneY = rope + 4

        // the two blocks of the thumbs
        let slack = max(0, r - l - 2 * margin - 2 * bw - 340)                                      // the middle keeps 340 pt, the rest moves the blocks towards the thumbs
        let thumbIn = big ? 200.0 : 180, wantL = max(0, thumbIn - bw / 2 - (l + margin)), wantR = max(0, (r - margin - bw) - (W - thumbIn - bw / 2)), sum = max(1, wantL + wantR), f = min(1, slack / sum)
        let lx = l + margin + wantL * f; var rx = r - margin - bw - wantR * f
        let rb = high + low; var cratesTop = rb - 3 * ch                                                 // all feet stand on wood
        // do the floats hang from the rope? A glass, and the loop of its net above it
        let hangs = big || cratesTop - rope >= 50, tk = big ? 76.0 : hangs ? 50 : 56, loop = 0.84 * tk
        // a tablet has room for a griddle up to a quarter larger and larger crates; then the next ticket hangs beside the griddle instead of above it
        let extra = big ? max(0, min(60, 2 * (rx - lx - bw - 460), 2 * (lx - l - margin), (cratesTop - rope - 16 - tk) / 0.492)) : 0
        let gx = lx - extra / 2, gw = bw + extra, row = extra > 0 ? gw / 2 * 0.925 : 1.5 * ch, middle = rb + 26 * extra / 60 - row
        cw += 12 * extra / 60; ch += 10 * extra / 60; rx -= 18 * extra / 60; cratesTop = rb - 3 * ch; let bellTop = cratesTop - gap - bellH
        crates = (0 ..< 9).map { [cw, ch, rx, cratesTop] in Box(rx + Double($0 % 3) * cw, cratesTop + Double($0 / 3) * ch, cw, ch) }
        bell = Box(rx + (3 * cw - bellW) / 2, bellTop, bellW, bellH)

        // between them: tickets, tray and burger
        let mid = rx - gx - gw, g = mid < 230 ? 4.0 : 8, ty = rope + (big ? 9 : 6)                       // the pegs bite the rope
        let nw = big ? 84.0 : 60, nh = hangs && extra == 0 ? min(big ? 112 : 78, max(56, cratesTop + 22 - ty)) : big ? 112 : 78, tuck = hangs ? nw + 4 : 43
        let tw = big ? (extra > 50 ? 150.0 : 118) : mid < 230 ? 78 : mid < 300 ? 88 : 100
        let pw = min(big ? 240 + min(60, max(0, (mid - 560) * 0.4)) : 172, mid - tw - 3 * g - (extra > 0 || !hangs ? tuck : 0)), px = rx - g - pw
        let bwid = (pw * 0.78).rounded(), bh = ((rb - rope) * (big ? 0.62 : 0.66)).rounded()
        burger = Box(px + (pw - bwid) / 2, rb - 12 - bh, bwid, bh)
        let tx = px - g - tw, trayW = min(tw, big ? 150 : hangs ? 100 : 84)
        ticket = Box(tx, ty, tw, min(rb - ty - trayW / 2 - (big ? 12 : 6), 2 * tw))
        tray = Box(tx + (tw - trayW) / 2, rb - trayW / 2, trayW, trayW / 2)
        nextTicket = Box(tx - tuck, ty, nw, nh)

        // the floats hang beside the next ticket, over the griddle
        if hangs {
            let y = max(min(rope + loop - tk / 2, middle - row + (big ? 20 : 12) - tk), rope - 40), free = nextTicket.x - (big ? 7 : 4) - (l + 4) - 2 * tk
            let between = extra > 0 ? 14 : max(4, min(14, free)), wide = 2 * tk + between, x = gx + (gw - wide) / 2, x0 = extra > 0 ? x : max(l + 4, min(x, nextTicket.x - (big ? 7 : 4) - wide))
            tokens = (0 ..< 2).map { Box(x0 + Double($0) * (tk + between), y, tk, tk) }
        } else { tokens = (0 ..< 2).map { Box(gx + Double($0) * (tk + 14), bellTop + (bellH - tk) / 2, tk, tk) } }
        let first = max(middle - row, hangs ? tokens[0].maxY : 0)                                 // where the floats need room the upper row begins a little lower, still above the iron
        spots = (0 ..< 4).map { Box(gx + Double($0 % 2) * gw / 2, $0 < 2 ? first : middle, gw / 2, $0 < 2 ? middle - first : row) }

        // above them: menu, bar, clock and the other shop
        let mi = max(4, corner * 0.293 - l); menu = Box(l + mi, t + 4, 44, 44)
        let c = (l + r) / 2, barW = min(big ? 560 : 400, 2 * (c - menu.maxX - 10)), cs = big ? (92.0, 42.0) : (64.0, 30.0)
        bar = Box(c - barW / 2, t + 6, barW, face); clock = Box(c - cs.0 / 2, t + face, cs.0, cs.1)
        let ry = t + (big ? 118 : 70), unit = min((rope - ry) / 322, 1.25 * H / 1080), half = 138 * unit                     // the cook is 222 units high, 100 of water lie before his sill
        let x = c + max(cs.0 / 2 + 70 * unit + (big ? 13 : 33), 0.41 * cs.0 + 118 * unit)                                    // so far beside the clock that it touches neither his cap nor what he holds up
        rival = Box(max(c, min(x, bell.x + 24 - half)) - half, max(ry, rope - 322 * unit), 2 * half, 222 * unit)
        clockText = big ? 28 : 20; callText = big ? 32 : 22; labelText = big ? 13 : 11
        if mirrored { mirror() }
    }
    private mutating func mirror() {
        let w = width, m = { (b: Box) in Box(w - b.x - b.w, b.y, b.w, b.h) }
        spots = spots.map(m); tokens = tokens.map(m); bell = m(bell); menu = m(menu); burger = m(burger); ticket = m(ticket); nextTicket = m(nextTicket); tray = m(tray); bar = m(bar); clock = m(clock); rival = m(rival)
        let xs = Set(crates.map { w - $0.maxX }).sorted(); for i in crates.indices { crates[i].x = xs[i % 3] }                                 // crates keep their reading order
    }
}

extension Kitchen.Layer {
    /// A layer on the friend's board: this phone knows what it is, but not how well it lies.
    public static func seen(_ f: Food) -> Kitchen.Layer { Kitchen.Layer(food: f, offset: 0, amount: 1, beef: f == .patty ? .init() : nil, isRight: true) }
}

import Testing
@testable import CuvenCore

/// Every control on every window that can occur: inside the safe area, large enough, never on top of another one, in the reach of its thumb.
/// And the sea belongs to the wave: no paper hangs above the rope of the pier.
@Suite struct KitchenLayoutTests {
    struct Window: CustomStringConvertible {
        let w, h, top, left, bottom, right, corner: Double
        var description: String { "\(w) x \(h), safe area \(top) \(left) \(bottom) \(right)" }
        func layout(mirrored: Bool) -> MatchLayout { MatchLayout(width: w, height: h, top: top, left: left, bottom: bottom, right: right, corner: corner, mirrored: mirrored) }
    }
    /// Real phones and tablets, and everything between them.
    static let windows: [Window] = {
        var list = [Window(w: 667, h: 375, top: 0, left: 0, bottom: 0, right: 0, corner: 0), Window(w: 844, h: 390, top: 0, left: 47, bottom: 21, right: 47, corner: 47),
                    Window(w: 852, h: 393, top: 0, left: 59, bottom: 21, right: 59, corner: 55), Window(w: 956, h: 440, top: 0, left: 62, bottom: 21, right: 62, corner: 62),
                    Window(w: 932, h: 430, top: 0, left: 59, bottom: 21, right: 59, corner: 55), Window(w: 874, h: 402, top: 20, left: 62, bottom: 20, right: 62, corner: 62),
                    Window(w: 951, h: 669, top: 0, left: 0, bottom: 34, right: 84, corner: 0), Window(w: 678, h: 466, top: 0, left: 0, bottom: 21, right: 84, corner: 0),
                    Window(w: 1024, h: 768, top: 24, left: 0, bottom: 20, right: 0, corner: 0), Window(w: 1376, h: 1032, top: 24, left: 0, bottom: 20, right: 0, corner: 18),
                    Window(w: 1180, h: 820, top: 24, left: 0, bottom: 20, right: 0, corner: 18), Window(w: 1133, h: 744, top: 24, left: 0, bottom: 20, right: 0, corner: 18),
                    Window(w: 590, h: 480, top: 0, left: 0, bottom: 20, right: 0, corner: 40)] + upright
        for w in stride(from: 584.0, through: 1400, by: 34) {
            for h in stride(from: 375.0, through: 1040, by: 35) where w > h && (w >= 652 || h >= 475) {
                list.append(Window(w: w, h: h, top: 0, left: 0, bottom: 0, right: 0, corner: 0))
                list.append(Window(w: w + 118, h: h + 21, top: 0, left: 59, bottom: 21, right: 59, corner: 55))
                list.append(Window(w: w + 60, h: h + 44, top: 24, left: 60, bottom: 20, right: 0, corner: 40))
            }
        }
        return list
    }()
    /// Tablets that are held upright.
    static let upright = [(744.0, 1133.0), (768, 1024), (820, 1180), (834, 1210), (1024, 1366), (1032, 1376)].map { Window(w: $0.0, h: $0.1, top: 24, left: 0, bottom: 20, right: 0, corner: 18) }
    private func overlap(_ a: Box, _ b: Box) -> (x: Double, y: Double)? {
        let x = min(a.maxX, b.maxX) - max(a.x, b.x), y = min(a.maxY, b.maxY) - max(a.y, b.y); return x > 0.01 && y > 0.01 ? (x, y) : nil
    }
    /// How deep two things may cover each other: the clock hangs in the bar, the next ticket is tucked behind the big one on phones and hangs over the back rim of the griddle.
    private func allowance(_ a: String, _ b: String) -> (x: Double, y: Double) {
        switch (a, b) {
        case ("bar", "clock"): (99, 99)
        case ("ticket", "next ticket"): (18, 99)
        case ("spot 0", "next ticket"), ("spot 1", "next ticket"): (99, 23)
        default: (0, 0)
        }
    }

    @Test(arguments: [false, true]) func everythingHasItsPlace(mirrored: Bool) {
        var faults: [String: Window] = [:]
        for v in Self.windows {
            let m = v.layout(mirrored: mirrored)
            func must(_ isTrue: Bool, _ what: String) { if !isTrue, faults[what] == nil { faults[what] = v } }
            var touch: [(String, Box)] = m.spots.enumerated().map { ("spot \($0)", $1) } + m.tokens.enumerated().map { ("float \($0)", $1) }
            touch += m.crates.enumerated().map { ("crate \($0)", $1) } + [("bell", m.bell), ("menu", m.menu), ("burger", m.burger)]
            let shown = touch + [("ticket", m.ticket), ("next ticket", m.nextTicket), ("tray", m.tray), ("bar", m.bar), ("clock", m.clock)]
            for (name, b) in shown {
                must(b.x >= v.left - 0.01 && b.maxX <= v.w - v.right + 0.01 && b.y >= v.top - 0.01 && b.maxY <= v.h - v.bottom + 0.01, "\(name) lies outside the safe area")
                must(b.w > 0 && b.h > 0, "\(name) has no size")
            }
            for (name, b) in touch { must(b.w >= 44 && b.h >= 44, "\(name) is smaller than a fingertip: \(b.w) x \(b.h)") }
            for i in shown.indices { for j in shown.indices where j > i {
                guard let o = overlap(shown[i].1, shown[j].1) else { continue }
                let may = allowance(shown[i].0, shown[j].0); must(o.x <= may.x && o.y <= may.y, "\(shown[i].0) and \(shown[j].0) overlap")
            } }
            let left = mirrored ? m.crates + [m.bell] : m.spots + m.tokens, right = mirrored ? m.spots + m.tokens : m.crates + [m.bell]
            must(left.allSatisfy { $0.maxX <= m.burger.x } && right.allSatisfy { $0.x >= m.burger.maxX }, "each thumb has its side, the burger stands between them")
            must(m.crates[0].x < m.crates[1].x && m.crates[1].x < m.crates[2].x && m.crates[0].y < m.crates[3].y, "crates are read from left to right")
            must(m.ticket.y >= m.counterTop && m.nextTicket.y >= m.counterTop, "paper hangs in front of the wave")
            must(m.ticket.h >= 110, "the big ticket is too low for eight rows: \(m.ticket.h)")
            must(m.spots[0].maxY == m.spots[2].y && m.spots[0].h >= 60, "the rows of the griddle do not meet")
        }
        #expect(faults.isEmpty, "\(faults.map { "\($0.key): \($0.value)" }.sorted().joined(separator: "\n"))")
    }
    /// Held upright a tablet lies in the hands near its lower edge: no deck lies idle below the kitchen.
    @Test func anUprightTabletHasItsKitchenLow() {
        for v in Self.upright { let m = v.layout(mirrored: false), deck = v.h - m.spots[2].maxY; #expect(deck > 60 && deck < 100, "\(v): \(deck)") }
    }
    /// The clock must never touch the head of the cook over there, and his window stays free of the bell.
    @Test func theOtherShopStandsBesideTheClock() {
        for v in Self.windows where v.left == v.right && v.w >= 660 {
            let m = v.layout(mirrored: false), unit = m.rival.w / 276
            #expect(m.rival.midX - 66 * unit > m.clock.maxX - 14 || m.rival.y > m.clock.maxY + 30, "\(v)")
            #expect(m.rival.maxX <= m.bell.x + 25, "\(v)")
        }
    }
    @Test func theOtherHandGetsTheSameKitchen() {
        for v in Self.windows where v.left == v.right {
            let a = v.layout(mirrored: false), b = v.layout(mirrored: true)
            #expect(abs(a.bell.midX - (v.w - b.bell.midX)) < 0.01 && a.bell.y == b.bell.y && abs(a.burger.midX - (v.w - b.burger.midX)) < 0.01 && abs(a.rival.midX - (v.w - b.rival.midX)) < 0.01)
        }
    }
}

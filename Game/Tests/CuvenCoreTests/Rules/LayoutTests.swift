import Testing
@testable import CuvenCore

/// Every control on every window that can occur: inside the safe area, large enough, never on top of another one, in the reach of its thumb.
@Suite struct LayoutTests {
    struct Window: CustomStringConvertible {
        let w, h, top, left, bottom, right, corner: Double
        var description: String { "\(w) x \(h), safe area \(top) \(left) \(bottom) \(right)" }
    }
    /// Real phones and tablets, and everything between them.
    static let windows: [Window] = {
        var list = [Window(w: 667, h: 375, top: 0, left: 0, bottom: 0, right: 0, corner: 0), Window(w: 844, h: 390, top: 0, left: 47, bottom: 21, right: 47, corner: 47),
                    Window(w: 932, h: 430, top: 0, left: 59, bottom: 21, right: 59, corner: 55), Window(w: 874, h: 402, top: 20, left: 62, bottom: 20, right: 62, corner: 62),
                    Window(w: 1024, h: 768, top: 24, left: 0, bottom: 20, right: 0, corner: 0), Window(w: 1376, h: 1032, top: 24, left: 0, bottom: 20, right: 0, corner: 18),
                    Window(w: 1133, h: 744, top: 24, left: 0, bottom: 20, right: 0, corner: 18), Window(w: 590, h: 480, top: 0, left: 0, bottom: 20, right: 0, corner: 40)]
        for w in stride(from: 584.0, through: 1400, by: 34) {
            for h in stride(from: 375.0, through: 1040, by: 35) where w > h && (w >= 652 || h >= 475) {
                list.append(Window(w: w, h: h, top: 0, left: 0, bottom: 0, right: 0, corner: 0))
                list.append(Window(w: w + 118, h: h + 21, top: 0, left: 59, bottom: 21, right: 59, corner: 55))
                list.append(Window(w: w + 60, h: h + 44, top: 24, left: 60, bottom: 20, right: 0, corner: 40))
            }
        }
        return list
    }()
    private func overlap(_ a: Box, _ b: Box) -> Bool { min(a.maxX, b.maxX) - max(a.x, b.x) > 0.01 && min(a.maxY, b.maxY) - max(a.y, b.y) > 0.01 }

    @Test(arguments: [false, true]) func everythingHasItsPlace(mirrored: Bool) {
        var faults: [String: Window] = [:]
        for v in Self.windows {
            let m = MatchLayout(width: v.w, height: v.h, top: v.top, left: v.left, bottom: v.bottom, right: v.right, corner: v.corner, mirrored: mirrored)
            func must(_ isTrue: Bool, _ what: String) { if !isTrue, faults[what] == nil { faults[what] = v } }
            var touch: [(String, Box)] = m.spots.enumerated().map { ("spot \($0)", $1) } + m.tokens.enumerated().map { ("float \($0)", $1) }
            touch += m.crates.enumerated().map { ("crate \($0)", $1) } + [("bell", m.bell), ("menu", m.menu), ("burger", m.burger)]
            let shown = touch + [("ticket", m.ticket), ("next ticket", m.nextTicket), ("tray", m.tray), ("bar", m.bar), ("clock", m.clock)]
            for (name, b) in shown {
                must(b.x >= v.left - 0.01 && b.maxX <= v.w - v.right + 0.01 && b.y >= v.top - 0.01 && b.maxY <= v.h - v.bottom + 0.01, "\(name) lies outside the safe area")
                must(b.w > 0 && b.h > 0, "\(name) has no size")
            }
            for (name, b) in touch { must(b.w >= 44 && b.h >= 44, "\(name) is smaller than a fingertip: \(b.w) x \(b.h)") }
            for i in shown.indices { for j in shown.indices where j > i { must(!overlap(shown[i].1, shown[j].1) || [shown[i].0, shown[j].0] == ["bar", "clock"], "\(shown[i].0) and \(shown[j].0) overlap") } }
            let left = mirrored ? m.crates + [m.bell] : m.spots + m.tokens, right = mirrored ? m.spots + m.tokens : m.crates + [m.bell]
            must(left.allSatisfy { $0.maxX <= m.burger.x } && right.allSatisfy { $0.x >= m.burger.maxX }, "each thumb has its side, the burger stands between them")
            must(m.crates[0].x < m.crates[1].x && m.crates[1].x < m.crates[2].x && m.crates[0].y < m.crates[3].y, "crates are read from left to right")
        }
        #expect(faults.isEmpty, "\(faults.map { "\($0.key): \($0.value)" }.sorted().joined(separator: "\n"))")
    }
    @Test func theOtherHandGetsTheSameKitchen() {
        for v in Self.windows where v.left == v.right {
            let a = MatchLayout(width: v.w, height: v.h, top: v.top, left: v.left, bottom: v.bottom, right: v.right, corner: v.corner), b = MatchLayout(width: v.w, height: v.h, top: v.top, left: v.left, bottom: v.bottom, right: v.right, corner: v.corner, mirrored: true)
            #expect(abs(a.bell.midX - (v.w - b.bell.midX)) < 0.01 && a.bell.y == b.bell.y && abs(a.burger.midX - (v.w - b.burger.midX)) < 0.01)
        }
    }
}

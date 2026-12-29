import CuvenCore
import SpriteKit

/// Where the big wave stands in this window and how large it may be: beside the rival's shop, on the side of the tickets, small when the water is still, largest when it runs to one of the shops, and with a face that nothing hides, whatever the tide.
struct WavePath {
    /// The way it looks when it rolls to the rival: 1 = right. For left-handers it stands on the other side of his shop.
    let toRival: Double
    /// Middle of the window in units from the sill.
    let lens: CGPoint
    /// Points per unit, and the middle of the window in points.
    private let unit: CGFloat, middle: CGPoint
    /// Where it waits before the bell when its place in the match is too far away from the shop for the look at the rival.
    private(set) var waits: (x: Double, y: Double, scale: Double)?
    /// How much it may grow in the high tide.
    let grows: Double
    /// For tide -1, -0.5, 0, 0.5, 1: middle of its face and its foot in units from the sill, and its scale.
    private var stops: [(x: Double, y: Double, scale: Double)] = []
    /// What hangs at the top of the window, in units from the sill, y up: the bar, the two portraits with their names, the clock, and the edge of the window itself.
    private var signs: [CGRect] = []
    /// Half of its face, the height of its brows above the foot, and how far lip and mouth reach from the middle of the face, in units of the picture.
    private static let half = 97.0, tall = 322.0, lip = 222.0, back = 188.0, mouth = 207.0
    /// From the foot to the middle of the face.
    static let nod = 17.0

    init(_ w: Window, _ l: MatchLayout) {
        let f = BayFrame(w, l), u = Double(f.unit), W = Double(w.width), H = Double(w.height), big = l.isRegular, dir = l.isMirrored ? -1.0 : 1; toRival = dir; grows = big ? 0.15 : 0.08; lens = CGPoint(x: -f.sill.x, y: -f.sill.y); unit = f.unit; middle = CGPoint(x: w.width / 2, y: w.height / 2)
        let sill = (x: W / 2 + Double(f.sill.x) * u, y: H / 2 - Double(f.sill.y) * u)                                               // window points, y down, as in the layout
        let line = l.bar.y + (big ? 42 : 29), face = 57 * (big ? 0.60 : 0.43), arm = l.bar.w / 2 - face, tag = line + (big ? 60 : 44), rim = line + (big ? 26 : 18), ring = big ? 40.0 : 30, ringEnd = line + (big ? 98 : 70)
        for b in [Box(0, -H, W, H + 4), Box(l.bar.x, 0, l.bar.w, rim), Box(l.bar.midX - arm - face, 0, 2 * face, tag), Box(l.bar.midX + arm - face, 0, 2 * face, tag), Box(l.bar.midX - ring, 0, 2 * ring, ringEnd)] {
            signs.append(CGRect(x: (b.x - sill.x) / u, y: (sill.y - b.maxY) / u, width: b.w / u, height: b.h / u))
        }
        // from here on: distances from the sill to the side of the wave
        func far(_ x: Double) -> Double { dir * (sill.x - x) / u }
        let end = far(dir > 0 ? 0 : W), frame = 120.0, his = far(l.bar.midX - dir * ring), portrait = l.bar.midX - dir * arm
        // either between portrait and clock, or in the free sky beside the portrait; the second only when that makes it much larger
        let strips = [(near: his, far: far(portrait + dir * face), top: rim), (near: far(portrait - dir * face), far: end + 20, top: 6.0)], wanted: [(down: Double, size: Double)] = [(140, 1.73), (118, 1.4), (94, 1.12), (96, 1.3), (99, 1.53)]
        let sizes = strips.map { s in
            var k = wanted.enumerated().map { i, want in
                let away = i < 2, reach = away ? Self.back : Self.lip                                                                   // looking at us its mouth has to stay inside the window
                return max(0.5, min(want.size, (s.far - frame) / (reach + Self.half), (s.far - s.near) / (2 * Self.half), ((sill.y - s.top) / u + want.down) / Self.tall, away ? min((end - frame) / (reach + Self.mouth), (end - s.near) / (Self.half + Self.mouth)) : 9))
            }
            // whatever the window allows, it grows towards both ends
            k[1] = min(k[1], 0.92 * k[0]); k[3] = min(k[3], 0.94 * k[4]); k[2] = min(k[2], 0.93 * k[1], 0.93 * k[3]); return k
        }
        let best = sizes[1].reduce(0, +) > 1.25 * sizes[0].reduce(0, +) ? 1 : 0
        if best == 1 { waits = (-300 * dir, -94, 0.85) }
        stops = wanted.enumerated().map { i, want in let k = sizes[best][i]; return (x: -dir * max(frame + (i < 2 ? Self.back : Self.lip) * k, strips[best].near + Self.half * k), y: -want.down, scale: k) }
    }
    /// A point of the window in units from the sill.
    func bay(_ p: CGPoint) -> CGPoint { CGPoint(x: lens.x + (p.x - middle.x) / unit, y: lens.y + (p.y - middle.y) / unit) }
    func at(_ tide: Double) -> (x: Double, y: Double, scale: Double) {
        let u = max(0, min(3.999, (tide + 1) * 2)), i = Int(u), f = u - Double(i), a = stops[i], b = stops[i + 1]
        return (Ease.mix(a.x, b.x, f), Ease.mix(a.y, b.y, f), Ease.mix(a.scale, b.scale, f))
    }
    /// How tall an act may be, 1 = as drawn, so that the face stays below what hangs there. `foot` in units from the sill.
    func room(for head: Gulper.Head, foot: CGPoint, scale: Double, side: Double) -> Double {
        let a = Double(foot.x) + side * head.from * scale, b = Double(foot.x) + side * head.to * scale, x0 = min(a, b), x1 = max(a, b)
        let low = signs.filter { Double($0.minX) < x1 && Double($0.maxX) > x0 }.map { Double($0.minY) }.min() ?? 999
        return max(0.6, (low - Double(foot.y)) / (head.top * scale))
    }
}

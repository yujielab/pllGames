import CuvenCore
import SpriteKit

/// The ink on the glass: five blots. The first one always lies on the order, the second one on the two upper places of the iron, the other three
/// somewhere over board and crates, never over the bar, the clock and the bell. So one has to choose which one goes first.
/// One stroke across a blot tears it off whole, in the direction of the finger. What nobody wipes dries and crumbles.
final class Blots {
    private final class Blot {
        let node: SKSpriteNode, frames: [Sprite]
        var place = CGPoint.zero, size: CGFloat = 1, wide: CGFloat = 1, isMirrored = false, angle: CGFloat = 0
        /// How far the finger has to go to tear it off, how far it has gone, seconds since it hit, and seconds since it came off.
        var rubbed: CGFloat = 0, age = -1.0, gone = -1.0
        /// The way it flies when it is torn off; nil = it has dried. Before that it smears along with the finger and springs back.
        var way: CGVector?, push = CGVector.zero, bounce = 0.0
        init(_ i: Int) { frames = [Sprite.inkA, Sprite.inkB, Sprite.inkC][i % 3]; node = frames[0].node(); node.isHidden = true }
        var half: CGSize { CGSize(width: frames[0].width * size * wide * 0.46, height: frames[0].height * size * 0.46) }
        func holds(_ p: CGPoint) -> Bool { let h = half; return pow((p.x - place.x) / max(1, h.width), 2) + pow((p.y - place.y) / max(1, h.height), 2) < 1.1 }
    }
    let node = SKNode()
    private let s: Scenery, blots: [Blot], wiper: Wiper, number: Int
    private var isWet = false, age = 0.0, wipes = 0
    /// When the first blot is dry, and the time until the next one is.
    private var end: Double, step = 0.14
    /// The three that lie a little different each time, one on the board and two on the crates: size in relation to the height of the window.
    private static let sizes: [CGFloat] = [0.42, 0.38, 0.4]
    /// The length of a stroke that tears a blot off, in points.
    private static let stroke: CGFloat = 60

    init(_ s: Scenery) {
        self.s = s; end = Double(s.table.kitchen.rules.pranks.ink.stays) / 1000 - 1; wiper = Wiper(s); let n = s.table.defence?.flight.p ?? 0; number = n; blots = (0 ..< Self.sizes.count + 2).map { Blot($0 + n) }
        blots.forEach { node.addChild($0.node) }; node.addChild(wiper.node); node.zPosition = 10; layout()
    }
    var points: [CGPoint] { blots.map(\.place) }
    /// The one on the order: there the glove shows how it is done.
    var first: CGPoint { blots[0].place }
    /// Where the finger has rubbed last.
    private(set) var lastRub = CGPoint.zero
    var isEmpty: Bool { isWet && blots.allSatisfy { $0.gone >= 0 && $0.node.isHidden } }
    var biggest: Stain? {
        let b = blots.dropFirst().filter { $0.gone < 0 && $0.age > 0.2 && $0.rubbed == 0 }.max { $0.half.width < $1.half.width }
        return b.map { Stain(node: $0.node, finger: lastRub == .zero ? nil : lastRub) }
    }

    /// No two attacks look alike: -1 ... 1 for the blot `i` and its property `k`, the same in every window.
    private func chance(_ i: Int, _ k: Int) -> CGFloat {
        var x = UInt64(truncatingIfNeeded: (number + 5) * 7919 + i * 131 + k * 17) &* 0x9E37_79B9_7F4A_7C15; x ^= x >> 29; x = x &* 0xBF58_476D_1CE4_E5B9; x ^= x >> 32
        return CGFloat(x % 2001) / 1000 - 1
    }
    func layout() {
        let w = s.table.window, l = s.table.layout, roof = w.height - CGFloat(l.clock.maxY) - 6
        /// The middle of everything from one box to another.
        func middle(_ a: Box?, _ b: Box?) -> CGPoint { a.flatMap { a in b.map { b in CGPoint(x: CGFloat(min(a.x, b.x) + max(a.maxX, b.maxX)) / 2, y: w.height - CGFloat(min(a.y, b.y) + max(a.maxY, b.maxY)) / 2) } } ?? s.table.point(.board) }
        let mid = l.crates.isEmpty ? nil : l.crates[l.crates.count / 2], homes = [s.shift(s.table.point(.board), 0, 50), middle(l.crates.first, mid), middle(mid, l.crates.last)]
        for (i, b) in blots.enumerated() {
            b.isMirrored = chance(i, 3) > 0; let picture = b.frames[0]
            if i < 2 {                                                                    // the whole order, and the two upper places of the iron
                let box = i == 0 ? l.ticket : l.spots[0], other = i == 0 ? box : l.spots[1], left = min(box.x, other.x), right = max(box.maxX, other.maxX)
                b.place = CGPoint(x: CGFloat(left + right) / 2, y: w.height - CGFloat(box.y + box.h / 2) + (i == 0 ? 0 : CGFloat(box.h) * 0.16))
                b.size = CGFloat(box.h) * (i == 0 ? 1.2 : 1.05) / (picture.height * 0.86); b.wide = max(0.8, CGFloat(right - left) * (i == 0 ? 1.2 : 0.86) / (picture.width * 0.86) / b.size); b.angle = 0.1 * chance(i, 4); continue
            }
            b.size = Self.sizes[i - 2] * (1 + 0.1 * chance(i, 2)) * w.height / 400; b.angle = 0.3 * chance(i, 4); b.place = s.shift(homes[i - 2], 44 * chance(i, 0), 40 * chance(i, 1))
            // slides out from under the bell
            let half = b.half, underBell = w.height - CGFloat(l.bell.maxY)
            if b.place.x + half.width > CGFloat(l.bell.x), b.place.x - half.width < CGFloat(l.bell.maxX) { b.place.y = min(b.place.y, underBell - half.height) }
            b.place.y = min(b.place.y, roof - half.height)
        }
        if lastRub != .zero { lastRub = first }; wiper.layout(first)                    // that finger was in another window
    }
    func splat() { guard !isWet else { return }; isWet = true; for (i, b) in blots.enumerated() { b.age = -Double(i) * 0.03 } }
    /// The rest dries now, blot after blot.
    func dry() { if age < end { end = age; step = 0.06 } }
    /// Everything has been wiped off.
    func clear() {
        guard isWet else { return }
        for b in blots where b.gone < 0 { b.gone = 0 }
        wiper.finish(); s.play("ink_clear"); s.table.services.feel(.gold)
    }

    /// The finger has moved from a to c. Returns the part of the ink that has come off with it, 1 = all five blots.
    func rub(from a: CGPoint, to c: CGPoint) -> CGFloat {
        let way = hypot(c.x - a.x, c.y - a.y), mid = CGPoint(x: (a.x + c.x) / 2, y: (a.y + c.y) / 2); guard isWet, way > 0 else { return 0 }
        if blots.contains(where: { $0.gone < 0.2 && ($0.holds(c) || $0.holds(mid)) }) { wiper.rub(a, c) }; lastRub = c
        var torn = 0
        for b in blots where b.gone < 0 && b.age > 0 && (b.holds(mid) || b.holds(c)) {
            b.rubbed += way; if !s.isCalm { b.push = CGVector(dx: max(-22, min(22, b.push.dx + (c.x - a.x) * 0.4)), dy: max(-22, min(22, b.push.dy + (c.y - a.y) * 0.4))) }
            guard b.rubbed >= min(Self.stroke, b.half.width * 1.1) else { continue }
            // off it comes, whole, and flies where the finger was going
            torn += 1; b.gone = 0; let d = b.push == .zero ? CGVector(dx: c.x - a.x, dy: c.y - a.y) : b.push, long = max(0.001, hypot(d.dx, d.dy)); b.way = CGVector(dx: d.dx / long, dy: d.dy / long)
            s.fx.burst(.ink, at: c, power: 0.9, inFront: true); s.fx.burst(.gleam, at: b.place, inFront: true)
            s.play("ink_wipe_\(wipes % 3)", x: b.place.x, rate: 0.94 + 0.06 * Double(wipes)); wipes += 1; s.table.services.feel(.tick)
        }
        return CGFloat(torn) / CGFloat(blots.count)
    }

    func update(_ dt: Double) {
        guard isWet else { return }
        age += dt; wiper.update(dt, hint: blots.first { $0.gone < 0 }?.place)
        for (i, b) in blots.enumerated() {
            let was = b.age, keep = CGFloat(exp(-dt * 9)); b.age += dt; b.push.dx *= keep; b.push.dy *= keep; if b.gone >= 0 { b.gone += dt }
            if was <= 0, b.age > 0 { s.fx.burst(.ink, at: b.place, power: 0.9) }
            if b.gone < 0, age > end + Double(i) * step { b.gone = 0; s.fx.burst(.flakes, at: b.place, power: 1.6, inFront: true); if i == 0 { s.play("ink_clear", volume: 0.5) } }
            let life = b.way == nil ? 0.3 : 0.15, off = CGFloat(Ease.into(Ease.ramp(b.gone, 0, life)))
            b.node.isHidden = b.age <= 0 || b.gone > life; guard !b.node.isHidden else { continue }
            // hits the glass with a jump, then a slow run downwards; under a finger it smears
            let hit = Ease.clamp(b.age / 0.2), pop = s.isCalm ? 1 : Ease.back(hit, 2.6), run = 1 + 0.06 * Ease.ramp(b.age, 0.2, 5), far = s.isCalm ? 0 : off * b.half.width * 1.6
            b.node.show(b.frames[b.gone >= 0 ? 2 : min(2, Int(b.rubbed / Self.stroke * 2.4))]); b.node.zRotation = b.angle
            b.node.position = CGPoint(x: b.place.x + b.push.dx + (b.way?.dx ?? 0) * far, y: b.place.y + b.push.dy + (b.way?.dy ?? 0) * far)
            b.node.xScale = b.size * b.wide * CGFloat(pop) * (b.isMirrored ? -1 : 1) * (1 - 0.45 * off); b.node.yScale = b.size * CGFloat(pop * run) * (1 - 0.45 * off)
            b.node.alpha = (1 - off) * CGFloat(s.isCalm ? hit : 1)
        }
    }
}

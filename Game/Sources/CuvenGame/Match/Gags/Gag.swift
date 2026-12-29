import CuvenCore
import SpriteKit

/// One last laugh, from its entrance until nothing of it is left. `LastLaughs` runs its clock, and takes it away within a tenth of a second when somebody more important comes on.
protocol Gag: AnyObject {
    /// On the glass, and at the back edge of my counter, behind everything I work with.
    var node: SKNode { get }
    var behind: SKNode { get }
    /// Seconds that it needs the stage for itself, and seconds until its last crumb has gone too.
    var length: Double { get }
    var end: Double { get }
    func play(_ t: Beat)
    /// The best moment of it as a picture that stands still: for those who have asked for calm.
    func still()
    var words: Bubble? { get }
    /// Takes away what does not hang in its own two nodes.
    func leave()
}
extension Gag {
    var end: Double { length }
    func leave() {}
}

/// A place for a gull at the edge of my pier, between the floats and the crane (or between bell and shop, see `Scenery.isTight`): above him only sky, below him only my ticket. He looks to the middle of the window.
struct Perch {
    /// The middle of his body, and points per art unit.
    let at: CGPoint, size: CGFloat
    /// 1 = he looks to the right, the outer edge of the window is on his left.
    let side: CGFloat
    init(_ s: Scenery) {
        let l = s.table.layout, isLeft = s.out > 0, plate = HudPlan(l, s.table.window).portholes[isLeft ? 0 : 1], floats = l.tokens.filter { $0.y < l.counterTop - 12 && ($0.midX < l.width / 2) == isLeft }
        side = s.out; size = min(0.8 * s.unit, (plate.at.y - 96 * plate.unit - s.edge) / 364)
        let edge = (isLeft ? floats.map(\.maxX).max() : floats.map(\.x).min()).map { CGFloat($0) } ?? s.pierEnd
        at = CGPoint(x: edge + (132 * size + 4) * side, y: s.edge + 155 * size)
    }
    /// A point of his drawing, which looks to the left, in the window.
    func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: at.x - x * size * side, y: at.y + y * size) }
}

extension Scenery {
    /// A phone for left-handers: the friend's shop leaves no room between itself and my floats. So my guests come on the other side, beside the bell, and stand behind the rail of the crane.
    var isTight: Bool { table.layout.isMirrored && !table.layout.isRegular }
    /// The end of the pier from which my guests come: 1 = the left one, they look to the right. It is the end with my griddle, except where that is too tight.
    var out: CGFloat { table.layout.isMirrored && !isTight ? -1 : 1 }
    /// The outer end of the free sky over that part of my counter.
    var pierEnd: CGFloat { let l = table.layout, w = table.window; return out < 0 ? w.free.maxX : isTight ? CGFloat(l.bell.midX + 0.3 * l.bell.w) : w.free.minX }

    /// So long he stands there after he has spoken: until the line is found and read (17 letters or 7 Chinese signs a second, as in subtitles for children). The balloon stays a little longer than he does.
    func hold(_ p: Phrase) -> Double {
        let t = table.say(p), isChinese = t.unicodeScalars.contains { $0.value > 0x2E80 }
        return max(0.7, 0.35 + Double(t.count) / (isChinese ? 7 : 17) - Self.linger)
    }
    static let linger = 0.22
    /// A few words out of somebody's mouth in a drawn balloon. It covers neither the bar nor the names and the face of the friend, and the clock only if there is no other way: a long line is broken, and the balloon comes down a little, until it fits. It never lies over the one who speaks.
    /// `mouth` = where the tail points, best a little beside the face; `side` = where the balloon lies if nothing is in its way.
    func balloon(_ p: Phrase, from mouth: CGPoint, side: CGFloat) -> Bubble {
        let l = table.layout, w = table.window, size: CGFloat = l.isRegular ? 21 : 15, plan = HudPlan(l, w), text = table.say(p), roof = w.height - CGFloat(l.bar.maxY) - 2
        func up(_ b: Box) -> CGRect { CGRect(x: CGFloat(b.x), y: w.height - CGFloat(b.maxY), width: CGFloat(b.w), height: CGFloat(b.h)) }
        let c = plan.clock, ring = CGRect(x: c.at.x - 80 * c.unit, y: c.at.y - 114 * c.unit, width: 160 * c.unit, height: 130 * c.unit)
        let walls = [up(l.menu), CGRect(x: cook.x - 52 * unit, y: cook.y - 60 * unit, width: 104 * unit, height: 150 * unit)] + plan.portholes.map { CGRect(x: $0.at.x - 78 * $0.unit, y: $0.at.y - 98 * $0.unit, width: 156 * $0.unit, height: 220 * $0.unit) }
        var best: (shift: CGFloat, y: CGFloat, line: CGFloat, cost: CGFloat) = (0, mouth.y, size * 13, .infinity)
        for line in [size * 13, size * 8, size * 6.4] {
            let box = Bubble(text, size: size, width: line).size, half = box.width / 2, want = mouth.x + side * (half - size)
            for down in stride(from: 0 as CGFloat, through: 44, by: 4) {
                let y = min(mouth.y, roof - box.height) - down, near = walls.filter { $0.minY < y + box.height && $0.maxY > y + box.height * 0.36 }
                var spots = [want, w.free.minX + half + 2, w.free.maxX - half - 2]; for b in near { spots += [b.minX - half - 2, b.maxX + half + 2] }
                for x in spots where abs(x - mouth.x) <= half - 0.65 * size && (x - want) * side >= -0.7 * size && x - half >= w.free.minX + 2 && x + half <= w.free.maxX - 2 && !near.contains(where: { $0.minX < x + half && $0.maxX > x - half }) {
                    let isLate = ring.intersects(CGRect(x: x - half, y: y + box.height * 0.36, width: 2 * half, height: box.height * 0.64))
                    let cost = abs(x - want) + 1.2 * (mouth.y - y) + (line < size * 9 ? 10 : 0) + (isLate ? 45 : 0); if cost < best.cost { best = (x - mouth.x, y, line, cost) }
                }
            }
        }
        let b = Bubble(text, size: size, width: best.line, shift: best.shift); b.node.position = CGPoint(x: mouth.x, y: best.y); b.node.zPosition = 9; return b
    }
}

extension SKSpriteNode {
    /// Lands, stops or is hit: squashed by `k` at first, it swings out within a third of a second. `t` = seconds since then.
    func land(_ size: CGFloat, _ t: Double, _ k: Double = 0.3, flipped: Bool = false) { squash(size, k * exp(-t * 10) * cos(t * 34), flipped: flipped) }
}
extension SKSpriteNode {
    /// Shows a picture that has gone down into the water by a part of its height: its lower edge stays where it is, and what is under water is cut off.
    func dip(_ s: Sprite, _ part: Double) {
        show(s); guard part > 0.002 else { return }
        let p = CGFloat(min(0.98, part)), h = s.height * (1 - p), x = xScale, y = yScale; setScale(1)
        texture = SKTexture(rect: CGRect(x: 0, y: p, width: 1, height: 1 - p), in: s.texture); size = CGSize(width: s.width, height: h); anchorPoint.y = s.anchor.y * s.height / h
        xScale = x; yScale = y
    }
}

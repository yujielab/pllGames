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
        // where the big wave looks out right behind him he stands on its other side, as far as the friend's shop allows
        let x = edge + (132 * size + 4) * side, half = 140 * size, eyes = s.gaze, next = side > 0 ? eyes.maxX + half : eyes.minX - half
        let isHidden = eyes.minX < x + half && eyes.maxX > x - half, hasRoom = (s.cook.x - next) * side > 150 * s.unit + half
        at = CGPoint(x: isHidden && hasRoom ? next : x, y: s.edge + 155 * size)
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

    /// So long he stands there after he has spoken: until the line is found and read (17 letters or 7 Chinese signs a second, as in subtitles for children).
    func hold(_ p: Phrase) -> Double {
        let t = table.say(p), isChinese = t.unicodeScalars.contains { $0.value > 0x2E80 }
        return max(0.92, 0.35 + Double(t.count) / (isChinese ? 7 : 17)) - Self.linger
    }
    /// His balloon closes as soon as he moves off: no words stay behind in the empty air.
    static let linger = 0.02
    /// The face of whoever speaks, in the window. `x` and `y` in units of his drawing, which looks to the left; `looks` = 1 when he looks to the right.
    func face(_ x: ClosedRange<CGFloat>, _ y: ClosedRange<CGFloat>, at p: CGPoint, _ size: CGFloat, looks: CGFloat) -> CGRect {
        let a = p.x - x.lowerBound * size * looks, b = p.x - x.upperBound * size * looks
        return CGRect(x: min(a, b), y: p.y + y.lowerBound * size, width: abs(a - b), height: (y.upperBound - y.lowerBound) * size)
    }
    /// Eyes and brows of the big wave with this water, the liveliest thing in the picture, and what is below them down to its foot: when it makes itself small they come down there.
    var gaze: CGRect {
        let l = table.layout, u = BayFrame(table.window, l).unit, p = WavePath(table.window, l).at(table.tide), k = CGFloat(p.scale) * u
        return CGRect(x: shop.x + CGFloat(p.x) * u - 100 * k, y: shop.y + CGFloat(p.y - 36) * u + 20 * k, width: 200 * k, height: 306 * k)
    }
    /// Its grin when my side drowns: broader than its eyes, above all on the side to which it looks then, my end of the pier.
    var grin: CGRect { let g = gaze, k = g.width / 200, out: CGFloat = table.layout.isMirrored ? -1 : 1; return CGRect(x: g.midX - (out > 0 ? 225 : 150) * k, y: g.minY, width: 375 * k, height: 180 * k) }
    /// What no balloon may cover: the eyes of the wave, the clock, the bar with its portraits and names, the friend's face, my bell and the trolley of my crane. `things` = floats, steering wheel and the rail; it may at most touch their edge.
    private var walls: (faces: [CGRect], things: [CGRect]) {
        let l = table.layout, w = table.window, plan = HudPlan(l, w), c = plan.clock, mine = KitchenPlan(l, w), b = mine.bell, t = mine.crane
        func up(_ b: Box) -> CGRect { CGRect(x: CGFloat(b.x), y: w.height - CGFloat(b.maxY), width: CGFloat(b.w), height: CGFloat(b.h)) }
        let clock = CGRect(x: c.at.x - 80 * c.unit, y: c.at.y - 114 * c.unit, width: 160 * c.unit, height: 130 * c.unit), friend = CGRect(x: cook.x - 52 * unit, y: cook.y - 60 * unit, width: 104 * unit, height: 150 * unit)
        // each portrait with its name; on the inner side it is screwed to the bar
        let plates = plan.portholes.enumerated().map { i, p in CGRect(x: p.at.x - (i == 0 ? 56 : 78) * p.unit, y: p.at.y - 98 * p.unit, width: 134 * p.unit, height: 176 * p.unit) }
        // both as they are drawn, the bell with its arm
        let bell = CGRect(x: b.at.x - (mine.side > 0 ? 68 : 134) * b.unit, y: b.at.y - 197 * b.unit, width: 202 * b.unit, height: 235 * b.unit), trolley = CGRect(x: t.at.x - 64 * t.unit, y: t.at.y - 85 * t.unit, width: 128 * t.unit, height: 129 * t.unit)
        var things = [up(l.menu)] + l.tokens.filter { $0.y < l.counterTop - 12 }.map(up)
        if !l.isRegular { let a = l.isMirrored ? 0 : CGFloat(l.burger.x) - 20, b = l.isMirrored ? CGFloat(l.burger.maxX) + 20 : w.width; things.append(CGRect(x: a, y: edge, width: b - a, height: 36 * unit)) }
        return ([gaze, clock, up(l.bar), friend, bell, trolley] + plates, things)
    }
    /// A few words out of somebody's mouth in a drawn balloon. It lies where it covers nothing that lives: beside the mouth, in the free sky over the head, or low over the water; a long line is broken for that. nil = there is no such place, then the picture has to be funny enough.
    /// `mouth` = where the tail points, best a little beside the face; `side` = where the balloon lies if nothing is in its way. `also` = what should stay free too, if it can be done. `isShy` = it keeps well away from the big wave, whose grin is broader than its eyes.
    func balloon(_ p: Phrase, from mouth: CGPoint, side: CGFloat, face: CGRect, also: [CGRect] = [], isShy: Bool = false) -> Bubble? {
        let l = table.layout, w = table.window, size: CGFloat = l.isRegular ? 21 : 15, text = table.say(p), walls = self.walls, wave = walls.faces[0], faces = walls.faces + [face], roof = w.height - (l.isRegular ? 28 : 13)
        var best: (tip: CGPoint, shift: CGFloat, line: CGFloat, up: Bool, cost: CGFloat) = (mouth, 0, size * 13, true, .infinity)
        // the tail may end anywhere beside his face, but the mouth is best; and rather not on his belly
        var tips = [mouth]; let body = CGRect(x: face.minX, y: edge, width: face.width, height: max(1, face.minY - edge))
        for q in stride(from: 0 as CGFloat, through: 1, by: isShy ? 0.125 : 0.25) {
            tips.append(CGPoint(x: face.minX + face.width * q, y: face.maxY + 2)); for x in [face.minX - 0.7 * size, face.maxX + 0.7 * size] { tips.append(CGPoint(x: x, y: face.minY + face.height * q)) }
        }
        // Chinese breaks after any sign: three of them in a line, if nothing else helps
        let isChinese = text.unicodeScalars.contains { $0.value > 0x2E80 }
        for line in [size * 13, size * 8, size * 6.4] + (isChinese ? [size * 3.6] : []) {
            // width, height, scale of the ink and length of the tail, as `Bubble` reckons them
            let all = Bubble(text, size: size, width: line).size, half = all.width / 2; var high = all.height; for _ in 0 ..< 6 { high = all.height - 54 * min(size / 28, high / 146, all.width / 236) }
            let k = min(size / 28, high / 146, all.width / 236), room = max(0, half - 108 * k)
            for tip in tips {
                for step in stride(from: -half + 0.65 * size, through: half - 0.65 * size, by: 5) {
                    let long = max(1, min(1.35, (abs(step) - room) / (56 * k))), root = 56 * k * long * (step < 0 ? -1 : 1), x = max(root - room, min(root + room, step))
                    for isUp in [true, false] {
                        let box = CGRect(x: tip.x + x - half, y: isUp ? tip.y + 54 * k * long : tip.y - 54 * k * long - high, width: 2 * half, height: high)
                        guard box.minX >= w.free.minX + 2, box.maxX <= w.free.maxX - 2, box.maxY <= roof, box.minY >= edge + 3, case let ink = box.insetBy(dx: 2, dy: 2), !faces.contains(where: ink.intersects) else { continue }
                        var cost = 0.8 * hypot(tip.x - mouth.x, tip.y - mouth.y) + 0.3 * abs(tip.x + x - mouth.x - side * (half - size)) + (isUp ? 0 : 12) + (line < size * 4 ? 100 : line < size * 9 ? isShy ? 60 : 10 : 0)
                        func part(_ b: CGRect) -> CGFloat { let c = ink.intersection(b); return c.isNull ? 0 : c.width * c.height / (box.width * box.height) }
                        if isShy { cost += 0.9 * max(0, 60 - max(wave.minX - ink.maxX, ink.minX - wave.maxX)) }
                        for (b, dear) in [(body, 1.0)] + also.map({ ($0, 2.0) }) where part(b) > 0 { cost += dear * (30 + 120 * part(b)) }
                        let touch = walls.things.map(part).max() ?? 0; if touch > 0 { cost += 40 + 900 * touch }
                        if touch < 0.2, cost < best.cost { best = (tip, step, line, isUp, cost) }
                    }
                }
            }
        }
        guard best.cost < .infinity else { return nil }
        let b = Bubble(text, size: size, width: best.line, up: best.up, shift: best.shift); b.node.position = best.tip; b.node.zPosition = 9; return b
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

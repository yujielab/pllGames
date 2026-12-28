import CuvenCore
import SpriteKit

/// How a prank ends for the one it was meant for.
enum Ending { case countered, suffered }

/// One prank on its way through the picture, from the throw to the last feather.
/// `PrankView` makes it with the moment `thrown` and passes on what happens to it.
protocol Caper: AnyObject {
    var kind: Prank { get }
    /// Lies over my counter, and between the bay and my counter.
    var node: SKNode { get }
    var behind: SKNode { get }
    var isOver: Bool { get }
    func update(_ dt: Double)
    /// The window has changed in the middle of it.
    func layout()
    /// It has arrived; the victim can do something about it.
    func strike()
    func end(_ e: Ending)
    /// Where a finger has to hit, as long as hitting helps.
    var target: CGPoint? { get }
    /// A finger rubs from a to b, in window points. Returns how many points of the way have wiped something off.
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat
}
extension Caper {
    var target: CGPoint? { nil }
    func layout() {}
    func strike() {}
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat { 0 }
}

/// The clock of one part of a scene. `hits` is true in exactly one frame, for sounds and puffs.
struct Beat {
    private(set) var now: Double, last: Double
    /// Begins a hair before `t`, so that the first step already hits it.
    init(_ t: Double) { now = t - 0.0001; last = now }
    mutating func step(_ dt: Double) { last = now; now += dt }
    /// Catches up when the clock is behind; the next step passes `t`.
    mutating func jump(to t: Double) { if now < t { now = t - 0.0001; last = now } }
    func hits(_ t: Double) -> Bool { last < t && now >= t }
    /// True in one frame of every period, for the first time at `from`.
    func every(_ period: Double, from: Double) -> Bool { now >= from && ((now - from) / period).rounded(.down) != ((last - from) / period).rounded(.down) }
}

/// A curve through the air with two handles.
struct Arc {
    var a: CGPoint, b: CGPoint, c: CGPoint, d: CGPoint
    /// The same curve, but not higher than `y`: it stays between its ends and its handles.
    func below(_ y: CGFloat) -> Arc { Arc(a: a, b: CGPoint(x: b.x, y: min(b.y, max(y, a.y))), c: CGPoint(x: c.x, y: min(c.y, max(y, d.y))), d: d) }
    /// A throw: `high` = height of the handles above the higher end, `wide` = how far they lie to the right of the straight way.
    static func toss(_ a: CGPoint, _ d: CGPoint, high: CGFloat, wide: CGFloat = 0) -> Arc {
        let top = max(a.y, d.y) + high; return Arc(a: a, b: CGPoint(x: a.x + (d.x - a.x) * 0.3 + wide, y: top), c: CGPoint(x: a.x + (d.x - a.x) * 0.7 + wide, y: top), d: d)
    }
    func at(_ t: Double) -> CGPoint {
        let t = CGFloat(t), u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t
        return CGPoint(x: p * a.x + q * b.x + r * c.x + s * d.x, y: p * a.y + q * b.y + r * c.y + s * d.y)
    }
    /// Direction of flight in radians.
    func angle(_ t: Double) -> CGFloat { let p = at(max(0, t - 0.02)), q = at(min(1, t + 0.02)); return atan2(q.y - p.y, q.x - p.x) }
}

/// What all pranks need to know about the picture. Window points, y up; `unit` = points per art unit.
struct Scenery {
    let table: Table
    /// How big things are at the rival's shop, compared with my counter.
    static let far = 0.34

    var fx: Effects { table.fx }
    var unit: CGFloat { table.fx.unit }
    var isCalm: Bool { table.isCalm }
    /// Seconds in the air. A fish gets faster with every throw.
    func flight(_ leg: Int = 0) -> Double { Double(Referee.flight(leg: leg, table.kitchen.rules)) / 1000 }
    var shop: CGPoint { table.point(.rivalShop) }
    var cook: CGPoint { table.point(.rivalChef) }
    /// Nothing flies higher, so that it stays in the window and below the bar.
    var roof: CGFloat { table.window.height - CGFloat(table.layout.bar.maxY) - 36 * unit }
    /// The back edge of my counter, where the water begins.
    var edge: CGFloat { table.window.height - CGFloat(table.layout.counterTop) }
    /// Free water behind my counter: between the crane, which waits over the board, and the bell.
    var gap: CGPoint {
        let l = table.layout, crane = CGFloat(l.burger.midX) + (l.isMirrored ? -44 : 44) * unit
        return CGPoint(x: (crane + CGFloat(l.isMirrored ? l.bell.maxX : l.bell.x)) / 2, y: edge)
    }
    /// The side of the other cook's window from which things fly to `x`: his face stays free.
    func door(to x: CGFloat) -> CGPoint { shift(shop, x < shop.x ? -128 : 128, 26) }

    /// Free pieces of sky: beside the other shop over the griddle, and beside it over the crates.
    enum Pocket { case griddle, crates }
    func room(_ p: Pocket) -> CGRect {
        let l = table.layout, w = table.window, left = Double(w.safe.left) + 4, right = Double(w.width - w.safe.right) - 4, top = max(l.bar.maxY, l.menu.maxY) + 4, isLeft = (p == .griddle) != l.isMirrored
        let floor = p == .griddle ? (l.tokens.map(\.y).min() ?? l.counterTop) + 10 : l.bell.y + 2, x = isLeft ? left : l.rival.maxX + 4, end = isLeft ? l.rival.x - 4 : right
        return CGRect(x: x, y: Double(w.height) - floor + 4, width: max(1, end - x), height: max(1, floor - top - 4))
    }
    /// The short call of a prank, at the top of a free place.
    func call(_ text: Phrase, _ p: Pocket, _ look: Effects.Shout = .prank, hold: Double) {
        let r = room(p); fx.shout(table.say(text), at: CGPoint(x: r.midX, y: r.maxY), look, hold: hold, room: r)
    }

    /// Progress of a flight as it is drawn, and how visible the thing is. Calm: it does not fly, it fades out where it starts and in where it arrives.
    func glide(_ p: Double) -> (way: Double, veil: CGFloat) { isCalm ? (p < 0.5 ? 0 : 1, CGFloat(abs(2 * p - 1))) : (p, 1) }
    /// Bobbing, swaying and trembling are multiplied with this.
    var swing: Double { isCalm ? 0 : 1 }

    /// Sounds come from the side where the thing is.
    func play(_ sound: String, x: CGFloat? = nil, volume: Double = 1, rate: Double = 1) {
        let w = Double(table.window.width), pan = x.map { max(-0.6, min(0.6, (Double($0) / w - 0.5) * 1.2)) } ?? 0
        table.services.play(sound, volume: volume, rate: rate, pan: pan)
    }
    func shift(_ p: CGPoint, _ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: p.x + x * unit, y: p.y + y * unit) }
}

/// The spatula as a fly swatter: wind-up, smack, spring back.
final class Swatter {
    /// Seconds from the start to the smack.
    static let hit = 0.05
    let node = Sprite.swat[0].node(z: 6)
    init() { node.isHidden = true }
    func show(_ t: Double, at p: CGPoint, scale: CGFloat, flipped: Bool = false) {
        node.isHidden = t < 0 || t > 0.4; guard !node.isHidden else { return }
        node.show(Sprite.swat[t < Self.hit ? 0 : t < 0.18 ? 1 : 2]); node.position = p; node.xScale = flipped ? -scale : scale; node.yScale = scale; node.alpha = CGFloat(1 - Ease.ramp(t, 0.26, 0.4))
    }
}

extension SKSpriteNode {
    /// Shows the picture of a loop (or of one pass) that belongs to this time.
    func play(_ frames: [Sprite], _ time: Double, fps: Double, once: Bool = false) {
        let i = Int(max(0, time) * fps); show(frames[once ? min(i, frames.count - 1) : i % frames.count])
    }
    /// Squash and stretch: `s` = size, `k` above 0 = flat and wide, below 0 = tall and thin.
    func squash(_ s: CGFloat, _ k: Double, flipped: Bool = false) { xScale = s * CGFloat(1 + k) * (flipped ? -1 : 1); yScale = s * CGFloat(1 - k) }
}

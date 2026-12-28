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
}

/// A curve through the air with two handles.
struct Arc {
    var a: CGPoint, b: CGPoint, c: CGPoint, d: CGPoint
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
    static let far: CGFloat = 0.27

    var fx: Effects { table.fx }
    var unit: CGFloat { table.fx.unit }
    var isCalm: Bool { table.isCalm }
    var flight: Double { Double(table.kitchen.rules.pranks.flight) / 1000 }
    var shop: CGPoint { table.point(.rivalShop) }
    var cook: CGPoint { table.point(.rivalChef) }
    /// The back edge of my counter, where the water begins.
    var edge: CGFloat { table.window.height - CGFloat(table.layout.counterTop) }
    /// Free water between the tickets and the bell.
    var gap: CGPoint {
        let l = table.layout, crates = l.crates.map(\.x).min() ?? 0, right = l.crates.map(\.maxX).max() ?? 0
        return CGPoint(x: l.isMirrored ? (right + l.nextTicket.x) / 2 : (l.nextTicket.maxX + crates) / 2, y: edge)
    }
    /// Where the short call appears: over the water, clear of the counter.
    var call: CGPoint { CGPoint(x: gap.x, y: edge + 62 * unit) }

    /// Sounds come from the side where the thing is.
    func play(_ sound: String, x: CGFloat? = nil, volume: Double = 1, rate: Double = 1) {
        let w = Double(table.window.width), pan = x.map { max(-0.6, min(0.6, (Double($0) / w - 0.5) * 1.2)) } ?? 0
        table.services.play(sound, volume: volume, rate: rate, pan: pan)
    }
    func shift(_ p: CGPoint, _ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: p.x + x * unit, y: p.y + y * unit) }
}

extension SKSpriteNode {
    /// Shows the picture of a loop (or of one pass) that belongs to this time.
    func play(_ frames: [Sprite], _ time: Double, fps: Double, once: Bool = false) {
        let i = Int(max(0, time) * fps); show(frames[once ? min(i, frames.count - 1) : i % frames.count])
    }
    /// Squash and stretch: `s` = size, `k` above 0 = flat and wide, below 0 = tall and thin.
    func squash(_ s: CGFloat, _ k: CGFloat, flipped: Bool = false) { xScale = s * (1 + k) * (flipped ? -1 : 1); yScale = s * (1 - k) }
}

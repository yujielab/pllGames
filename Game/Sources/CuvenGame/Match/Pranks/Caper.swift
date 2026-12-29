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
    /// It is known how it ends.
    var isDecided: Bool { get }
    /// The animal has left the picture; what it has done may still be there.
    var hasLeft: Bool { get }
    func update(_ dt: Double)
    /// The window has changed in the middle of it.
    func layout()
    /// It has arrived; the victim can do something about it.
    func strike()
    func end(_ e: Ending)
    /// Where it is now, whatever a finger can do about it, and how large: points per art unit.
    var middle: CGPoint { get }
    var size: CGFloat { get }
    /// Where a finger has to hit, as long as hitting helps.
    var target: CGPoint? { get }
    /// Not nil in the one frame in which it is sent home: from where something flies back to the other cook.
    var rebound: CGPoint? { get }
    /// What a finger has to do right now, and where: the white glove shows it.
    var cue: (gesture: ShowingHand.Gesture, at: CGPoint)? { get }
    /// The biggest blot of ink that is still there: somebody may paint a pair of eyes on it.
    var biggest: Stain? { get }
    /// A finger rubs from a to b, in window points. Returns the part of the ink that has come off with it, 1 = all of it.
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat
}
extension Caper {
    var target: CGPoint? { nil }
    var rebound: CGPoint? { nil }
    var biggest: Stain? { nil }
    var cue: (gesture: ShowingHand.Gesture, at: CGPoint)? { nil }
    var isDecided: Bool { true }
    var hasLeft: Bool { isOver }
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

/// A place in the picture that is kept for a while: where something was thrown from, where somebody was hit.
/// When the window changes it goes along with the thing it belongs to: as far from it as before, in art units.
final class Mooring {
    private let s: Scenery, post: () -> CGPoint, far: CGPoint
    private var window: Window, place: CGPoint
    init(_ p: CGPoint, _ s: Scenery, to post: @escaping () -> CGPoint) {
        let q = post(); self.s = s; self.post = post; far = CGPoint(x: (p.x - q.x) / s.unit, y: (p.y - q.y) / s.unit); window = s.table.window; place = p
    }
    var now: CGPoint {
        if window != s.table.window { window = s.table.window; place = s.shift(post(), far.x, far.y) }
        return place
    }
}

/// What all pranks need to know about the picture. Window points, y up; `unit` = points per art unit.
struct Scenery {
    let table: Table
    /// The two hard pictures of a blow; `PrankView` shows them.
    let impact = Impact()
    /// How big things are at the rival's shop, compared with my counter.
    static let far = 0.34

    var fx: Effects { table.fx }
    var unit: CGFloat { table.fx.unit }
    /// Points per unit of a wave that reaches from one edge of the window to the other.
    var broad: CGFloat { max(unit, table.window.width / 1640) }
    var isCalm: Bool { table.isCalm }
    /// Seconds in the air. A fish gets faster with every throw.
    func flight(_ leg: Int = 0) -> Double { Double(Referee.flight(leg: leg, table.kitchen.rules)) / 1000 }
    var shop: CGPoint { table.point(.rivalShop) }
    var cook: CGPoint { table.point(.rivalChef) }
    /// Nothing flies higher, so that it stays in the window and below the bar.
    var roof: CGFloat { table.window.height - CGFloat(table.layout.bar.maxY) - 36 * unit }
    /// The back edge of my counter, where the water begins.
    var edge: CGFloat { table.window.height - CGFloat(table.layout.counterTop) }
    /// Puts the standing roller (picture 0, or 1 when it curls over) into the sea. However far away it is, its foot of foam stands behind my counter: nothing shows below the water.
    /// `top` = where its crest is, never above the window; `wide` = points per unit of its width. Where it has to be very high for its width it gets broader, so that it stays a wave and is no tower.
    func stand(_ roller: SKSpriteNode, _ i: Int = 0, x: CGFloat, top: CGFloat, wide: CGFloat) {
        let k = high(i, top: top); Self.float(roller, i); roller.position = CGPoint(x: x, y: edge + Self.foam * k); roller.xScale = max(wide, k / 3); roller.yScale = k
    }
    /// Points per unit of its height when its crest is to be at `top`.
    func high(_ i: Int, top: CGFloat) -> CGFloat {
        let p = Sprite.roller[i], most = (table.window.height - 6 - edge) / (Self.foam + p.height * (1 - p.anchor.y)); return max(0.001, min(most, (top - edge) / (Self.foam + Self.crest)))
    }
    /// Units from the foot of the roller to its crest, and how much of the foam below its foot can be seen.
    static let crest = Sprite.roller[0].height * (1 - Sprite.roller[0].anchor.y), foam: CGFloat = 44
    /// Shows the picture without what lies deeper under water.
    static func float(_ roller: SKSpriteNode, _ i: Int) {
        let name = i == 0 ? "afloat" : "afloat, curled"; guard roller.name != name else { return }
        let p = Sprite.roller[i], deep = max(0, p.anchor.y * p.height - foam), h = p.height - deep, x = roller.xScale, y = roller.yScale
        roller.name = name; roller.setScale(1); roller.texture = SKTexture(rect: CGRect(x: 0, y: deep / p.height, width: 1, height: h / p.height), in: p.texture)
        roller.size = CGSize(width: p.width, height: h); roller.anchorPoint = CGPoint(x: p.anchor.x, y: (p.anchor.y * p.height - deep) / h); roller.xScale = x; roller.yScale = y
    }
    /// Free water behind my counter: between the crane, which waits over the board, and the bell.
    var gap: CGPoint {
        let l = table.layout, crane = CGFloat(l.burger.midX) + (l.isMirrored ? -44 : 44) * unit
        return CGPoint(x: (crane + CGFloat(l.isMirrored ? l.bell.maxX : l.bell.x)) / 2, y: edge)
    }
    /// The side of the other cook's window from which things fly to `x`: his face stays free.
    func door(to x: CGFloat) -> CGPoint { shift(shop, x < shop.x ? -128 : 128, 26) }

    /// Free pieces of sky: over the griddle on the way to the ticket, and beside the other shop over the crates.
    enum Pocket { case griddle, crates }
    /// Each of them in two shapes: broad, below the name plate of the bar, and high, between the bar and the edge of the window.
    func rooms(_ p: Pocket) -> [CGRect] {
        let l = table.layout, w = table.window, plan = HudPlan(l, w), isLeft = (p == .griddle) != l.isMirrored, plate = plan.portholes[isLeft ? 0 : 1], out: CGFloat = isLeft ? -1 : 1
        let low = w.height - CGFloat(p == .griddle ? (l.tokens.map(\.y).min() ?? l.counterTop) + 10 : l.bell.y - 0.5 * l.bell.h), edge = isLeft ? w.free.minX + Shouts.margin : w.free.maxX - Shouts.margin
        let inner = p == .crates ? CGFloat(isLeft ? l.rival.x : l.rival.maxX) : isLeft ? plan.coming.minX : plan.coming.maxX, hasMenu = (l.menu.midX < l.width / 2) == isLeft
        func box(to x: CGFloat, below top: CGFloat) -> CGRect { CGRect(x: min(edge, x), y: low, width: max(1, abs(x - edge)), height: max(1, top - low)) }
        return [box(to: inner + 4 * out, below: plate.at.y - 96 * plate.unit), box(to: plate.at.x + 130 * plate.unit * out, below: w.height - (hasMenu ? CGFloat(l.menu.maxY) + 4 : w.safe.top + 8))]
    }
    /// What is left of a rectangle to the left, to the right and above another one.
    private static func rest(of f: CGRect, beside b: CGRect) -> [CGRect] {
        guard f.intersects(b) else { return [f] }
        let left = b.minX - f.minX, right = f.maxX - b.maxX, above = f.maxY - b.maxY; var all: [CGRect] = []
        if left > 60 { all.append(CGRect(x: f.minX, y: f.minY, width: left, height: f.height)) }
        if right > 60 { all.append(CGRect(x: b.maxX, y: f.minY, width: right, height: f.height)) }
        if above > 40 { all.append(CGRect(x: f.minX, y: b.maxY, width: f.width, height: above)) }
        return all
    }
    /// A blow lands at `p`.
    func hit(at p: CGPoint) { impact.hit(at: p, table.window, unit: unit, calm: isCalm) }
    /// How often he has done the right thing about each prank since the app was opened. After three times the glove alone says enough.
    static var answers: [Prank: Int] = [:]
    func knows(_ p: Prank) -> Bool { !table.isLesson && Self.answers[p, default: 0] >= 3 }
    /// What to do now, right above the thing that has to be touched: `at` = the middle of the word.
    /// `always` = he has just done it wrong: then even somebody who knows it is told.
    func order(_ text: Phrase, _ p: Prank, hold: Double, always: Bool = false, at place: @escaping () -> CGPoint) {
        guard always || !knows(p) else { return }
        fx.shout(table.say(text), .prank, hold: hold) { (place(), []) }
    }
    /// A short word at the top of a free place. `beside` = a figure over there that it must not cover; then it may hide the next ticket for a moment.
    func call(_ text: Phrase, hold: Double, by place: @escaping () -> (Pocket, beside: CGRect)) { fx.shout(table.say(text), .prank, hold: hold) { let p = place(); return free(p.0, beside: p.beside) } }
    private func free(_ p: Pocket, beside b: CGRect) -> (at: CGPoint, rooms: [CGRect]) {
        var r = rooms(p)
        if p == .griddle {                                                           // from the floats to the other shop, down to the order on the board
            let l = table.layout, x0 = l.isMirrored ? l.rival.maxX + 4 : (l.tokens.map(\.maxX).max() ?? 0) + 4, x1 = l.isMirrored ? (l.tokens.map(\.x).min() ?? 0) - 4 : l.rival.x - 4, y = Double(table.window.height) - l.ticket.y + 6
            r.append(CGRect(x: x0, y: y, width: max(1, x1 - x0), height: max(1, Double(r[0].maxY) - y)))
        }
        let free = r.flatMap { Self.rest(of: $0, beside: b) }; return (CGPoint(x: b.midX, y: b.midY), free.isEmpty ? r : free)
    }

    /// Progress of a flight as it is drawn, and how visible the thing is. Calm: it does not fly, it fades out where it starts and in where it arrives.
    func glide(_ p: Double) -> (way: Double, veil: CGFloat) { isCalm ? (p < 0.5 ? 0 : 1, CGFloat(abs(2 * p - 1))) : (p, 1) }
    /// It hurts NOW: faces, voices and wet clothes wait for this. `returned` = it has come back to the one who sent it.
    /// Two phones may lie side by side: what happens over there is hardly heard over here, but the hand of the one who has thrown feels the hit.
    func struck(_ side: Side, _ p: Prank, returned: Bool = false) {
        if side == .me { _ = table.spot.take(.hit, for: 1.2) }
        table.services.feel(side == .rival ? .strike : p == .fish || p == .wave && !returned ? .stunned : .thud)
        table.tell(.struck(side, p, returned: returned))
    }
    /// The animal has left this side for good: the stage is free for whoever has the last laugh.
    func gone(_ side: Side, _ p: Prank) { table.tell(.gone(side, p)) }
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
    /// Shows a picture that goes down behind something by a part of its height: its lower edge stays where it is, and what would come out below is cut off.
    func sink(_ s: Sprite, _ part: Double) {
        show(s); guard part > 0.002 else { return }
        let p = CGFloat(min(0.98, part)), h = s.height * (1 - p), x = xScale, y = yScale; setScale(1)
        texture = SKTexture(rect: CGRect(x: 0, y: p, width: 1, height: 1 - p), in: s.texture); size = CGSize(width: s.width, height: h); anchorPoint.y = s.anchor.y * s.height / h
        xScale = x; yScale = y
    }
    /// Squash and stretch: `s` = size, `k` above 0 = flat and wide, below 0 = tall and thin.
    func squash(_ s: CGFloat, _ k: Double, flipped: Bool = false) { xScale = s * CGFloat(1 + k) * (flipped ? -1 : 1); yScale = s * CGFloat(1 - k) }
}

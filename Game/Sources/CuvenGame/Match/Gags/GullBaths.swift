import CuvenCore
import SpriteKit

/// The big water has gone, but somebody is still sitting in it. He drifts past in his foam, notices that we are looking, and drifts on.
final class GullBaths: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, tub = Sprite.gullBath.node(z: 3), stop: CGPoint, size: CGFloat, out: CGFloat, leaves: Double
    /// He has stopped, he speaks.
    private static let stops = 0.62, speaks = 0.84

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let p = Perch(sc); out = p.side; let isMine = sd == .me; leaves = Self.speaks + sc.hold(Say.Joke.mind); length = leaves + 0.5
        size = isMine ? p.size * 1.1 : sc.unit * CGFloat(Scenery.far) * 1.2; stop = isMine ? CGPoint(x: p.at.x + 44 * p.size * out, y: sc.edge + 12 * p.size) : sc.shift(sc.shop, -60 * out, -74)
        behind.addChild(tub); words = sc.balloon(Say.Joke.mind, from: CGPoint(x: stop.x + (isMine ? 150 : -110) * size * out, y: stop.y + (isMine ? 128 : 190) * size), side: isMine ? out : -out, face: sc.face(-125 ... 95, 75 ... 305, at: stop, size, looks: out))
    }
    func still() { tub.position = stop; tub.squash(size, 0, flipped: out > 0) }

    func play(_ t: Beat) {
        let now = t.now, loud = side == .me ? 1.0 : 0.6, k = now - Self.stops
        if t.hits(0) { s.play("tide_back_1", x: stop.x, volume: 0.4 * loud, rate: 1.4) }; if t.hits(Self.stops) { s.play("drop_wet", x: stop.x, volume: 0.7 * loud, rate: 1.2); s.fx.burst(.water, at: stop, power: CGFloat(0.7 * loud)) }
        if t.hits(Self.speaks) { s.play("gull_call_0", x: stop.x, volume: 0.35 * loud, rate: 0.8); words?.pop() }
        if t.hits(leaves + Scenery.linger) { words?.hide() }; if t.hits(leaves) { s.play("tide_back_1", x: stop.x, volume: 0.35 * loud, rate: 1.5) }
        // from the middle of the window, as fast as the water runs; a jolt; and with dignity off over the outer edge
        let far = 420 * size, p = Ease.ramp(now, 0, Self.stops), q = Ease.windUp(Ease.ramp(now, leaves, length), 0.7), gone = side == .me ? (out > 0 ? stop.x + 200 * size : s.table.window.width - stop.x + 200 * size) : far
        tub.position = CGPoint(x: stop.x + (far * CGFloat(1 - Ease.out(p)) - gone * CGFloat(q)) * out, y: stop.y + size * CGFloat(5 * sin(now * 7)))
        tub.zRotation = CGFloat(0.05 * sin(now * 5) + (k > 0 ? 0.14 * exp(-k * 7) * cos(k * 22) : 0)) * out; tub.squash(size, Visitor.swing(0.12, k) - (now > Self.speaks ? Visitor.swing(0.1, now - Self.speaks) : 0), flipped: out > 0)
        tub.alpha = side == .me ? CGFloat(Ease.ramp(now, 0, 0.12)) : CGFloat(min(Ease.ramp(now, 0, 0.2), 1 - Ease.ramp(q, 0.6, 1)))
    }
}

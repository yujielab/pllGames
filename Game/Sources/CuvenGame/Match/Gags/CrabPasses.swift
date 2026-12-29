import CuvenCore
import SpriteKit

/// The water has run off and has left somebody behind. A crab with a slice of my pickle on its head walks along the rope, stops, sees that it is seen, and has suddenly a lot to do elsewhere.
final class CrabPasses: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, body = Sprite.crab[0].node(z: 3), start: CGPoint, stop: CGPoint, goal: CGPoint, size: CGFloat, out: CGFloat, runs: Double
    private static let stops = 0.62, speaks = 0.86, order = [0, 1, 2, 1]

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let p = Perch(sc), w = sc.table.window, isMine = sd == .me; out = p.side; runs = Self.speaks + sc.hold(Say.Joke.passing); length = runs + 0.6
        size = isMine ? p.size * 1.05 : sc.unit * CGFloat(Scenery.far) * 1.3
        if isMine {
            stop = CGPoint(x: p.at.x, y: sc.edge + 2 * p.size); start = CGPoint(x: out > 0 ? min(-130 * size, stop.x - 420 * size) : max(w.width + 130 * size, stop.x + 420 * size), y: stop.y); goal = CGPoint(x: out > 0 ? w.width + 140 * size : -140 * size, y: stop.y)
        } else { stop = sc.shift(sc.shop, -170 * out, -28); start = sc.shift(sc.shop, -60 * out, -28); goal = sc.shift(sc.shop, -330 * out, -60) }
        behind.addChild(body); words = sc.balloon(Say.Joke.passing, from: CGPoint(x: stop.x + (isMine ? 118 : -60) * size * out, y: stop.y + (isMine ? 134 : 190) * size), side: isMine ? out : -out, face: sc.face(-100 ... 100, 40 ... 225, at: stop, size, looks: 1))
    }
    func still() { body.show(Sprite.crab[3]); body.position = stop; body.squash(size, 0) }

    func play(_ t: Beat) {
        let now = t.now, loud = side == .me ? 1.0 : 0.5, isFleeing = now >= runs, isWalking = now < Self.stops || isFleeing
        if isWalking, t.every(isFleeing ? 0.09 : 0.14, from: 0.02) { s.play("tock", x: body.position.x, volume: 0.35 * loud, rate: isFleeing ? 1.7 : 1.3) }
        if t.hits(Self.speaks) { words?.pop(); s.play("pop", x: stop.x, volume: 0.5 * loud, rate: 0.8) }
        if t.hits(runs + Scenery.linger) { words?.hide() }; if t.hits(runs) { s.fx.burst(.dust, at: stop, power: CGFloat(0.6 * loud)) }
        let p = Ease.ramp(now, 0, Self.stops), q = Ease.windUp(Ease.ramp(now, runs, length), 0.8), hop = isWalking ? abs(sin(now * (isFleeing ? 40 : 24))) : 0
        let isCaught = now >= Self.speaks && !isFleeing, jump = isCaught ? 12 * (Ease.back(Ease.clamp((now - Self.speaks) / 0.14), 3) - Ease.ramp(now, Self.speaks + 0.14, Self.speaks + 0.3)) : 0
        body.position = CGPoint(x: start.x + (stop.x - start.x) * CGFloat(p) + (goal.x - stop.x) * CGFloat(q), y: stop.y + (goal.y - stop.y) * CGFloat(max(0, q)) + CGFloat(9 * hop + jump) * size)
        body.show(Sprite.crab[isWalking ? Self.order[Int(now / (isFleeing ? 0.05 : 0.09)) % 4] : isCaught ? 3 : 1]); body.zRotation = CGFloat(isWalking ? 0.05 * sin(now * 30) : 0)
        body.squash(size, Visitor.swing(0.2, now - Self.stops) + (isCaught ? Visitor.swing(-0.14, now - Self.speaks) : 0)); if side == .rival { body.alpha = CGFloat(min(Ease.ramp(now, 0, 0.15), 1 - Ease.ramp(q, 0.7, 1))) }
    }
}

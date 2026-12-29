import CuvenCore
import SpriteKit

/// Slap, slap, and away he is. Then the fish comes back up out of the sea, just for one tiny pat with the tip of his fin.
final class FishMore: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, board: CGPoint, sea: CGPoint, size: CGFloat, turn: CGFloat, jumps: Double, body = Sprite.fishTurn[0].node(z: 3)
    /// Lies on the edge, lifts his fin, pats.
    private static let lands = 0.32, lifts = 0.46, pats = 0.86

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let out = sc.out; turn = -out; jumps = Self.pats + sc.hold(Say.Joke.more); length = jumps + 0.4
        if sd == .me {
            // he has left on the right: so he comes up on the left, beside the floats
            let p = Perch(sc); size = sc.unit * 0.8; board = CGPoint(x: p.at.x + (164 * size - 132 * p.size) * out, y: sc.edge + 6 * sc.unit); sea = CGPoint(x: board.x + 60 * sc.unit * out, y: sc.edge + 10 * sc.unit)
        } else { size = sc.unit * CGFloat(Scenery.far) * 1.1; board = sc.shift(sc.shop, -100 * out, 2); sea = sc.shift(board, -120 * out, -70) }
        (sd == .me ? behind : node).addChild(body); let isMine = sd == .me
        words = sc.balloon(Say.Joke.more, from: CGPoint(x: board.x + (isMine ? 156 : -20) * size * out, y: board.y + (isMine ? 104 : 128) * size), side: isMine ? out : -out, face: sc.face(-150 ... 0, 40 ... 180, at: board, size, looks: out))
    }
    func still() { body.show(Sprite.fishMore[1]); body.position = board; body.squash(size, 0, flipped: turn < 0) }

    func play(_ t: Beat) {
        let now = t.now; body.zRotation = 0
        if t.hits(0) { s.play("drop_wet", x: sea.x, volume: side == .me ? 0.7 : 0.4, rate: 1.1); s.fx.burst(.splash, at: sea, power: side == .me ? 0.5 : 0.25) }
        if now < Self.lands {
            let p = now / Self.lands; body.play(Sprite.fishTurn, now, fps: 15); body.position = Arc.toss(sea, s.shift(board, 0, 40 * size / s.unit), high: 150 * size).at(p); body.squash(size * 1.5 * CGFloat(0.6 + 0.4 * p), 0, flipped: turn < 0); return
        }
        if t.hits(Self.lands) { s.play("fish_flop_1", x: board.x, volume: side == .me ? 0.6 : 0.4); s.fx.burst(.water, at: board, power: side == .me ? 0.7 : 0.3) }
        body.position = board
        if now < jumps {
            // up goes the brow, up goes the fin, and he takes his time; then a pat that would not hurt a fly
            let k = now - Self.pats, up = Ease.ramp(now, Self.lifts, Self.pats - 0.1)
            if t.hits(Self.pats) {
                let m = Sprite.fishMore[1].mark("pat") ?? Mark(-182, 52), at = CGPoint(x: board.x + m.x * size * turn, y: board.y + m.y * size)
                words?.pop(); s.play("poke_0", x: at.x, volume: side == .me ? 0.8 : 0.5, rate: 1.2); s.fx.burst(.impact, at: at, power: side == .me ? 0.4 : 0.2, inFront: true)
            }
            if k < 0 { body.show(now < Self.lifts ? Sprite.fishFlop[0] : Sprite.fishMore[0]); body.squash(size, 0.26 * exp(-(now - Self.lands) * 10) * cos((now - Self.lands) * 32) - 0.06 * up, flipped: turn < 0); body.zRotation = -0.1 * CGFloat(up) * turn } else {
                body.show(Sprite.fishMore[1]); body.squash(size, 0.1 * exp(-k * 10) * cos(k * 34) + 0.015 * sin(k * 12), flipped: turn < 0); body.position.x -= CGFloat(10 * exp(-k * 9)) * size * turn
            }
            return
        }
        if t.hits(jumps + Scenery.linger) { words?.hide() }; if t.hits(jumps) { s.play("fish_flop_0", x: board.x, volume: side == .me ? 0.5 : 0.3, rate: 1.2) }
        let p = Ease.ramp(now, jumps, length); body.play(Sprite.fishTurn, now, fps: 15); body.position = Arc.toss(board, s.shift(sea, 0, -30), high: 130 * size).at(p); body.squash(size * 1.5 * CGFloat(1 - 0.35 * p), 0, flipped: turn < 0); body.alpha = CGFloat(1 - Ease.ramp(p, 0.9, 1))
        if t.hits(length - 0.02) { s.fx.burst(.splash, at: sea, power: side == .me ? 0.6 : 0.3); s.play("drop_wet", x: sea.x, volume: side == .me ? 0.6 : 0.35, rate: 0.85) }
    }
}

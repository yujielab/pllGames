import CuvenCore
import SpriteKit

/// No hard feelings: the fish comes back, puts his lips on the glass and leaves a print there. On the other phone it is the cheek of the friend.
final class FishKisses: Gag {
    let node = SKNode(), behind = SKNode(), length = 1.95, end = 6.4
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, body = Sprite.fishTurn[0].node(z: 3), print = Sprite.lipPrint.node(z: 1), board: CGPoint, sea: CGPoint, size: CGFloat, turn: CGFloat
    private static let lands = 0.32, aims = 0.44, smacks = 0.84, off = 1.12, falls = 1.55

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let out = sc.out, isMine = sd == .me; turn = -out
        if isMine {
            let p = Perch(sc); size = sc.unit * 0.8; board = CGPoint(x: p.at.x + (170 * size - 132 * p.size) * out, y: sc.edge + 6 * sc.unit); sea = CGPoint(x: board.x + 60 * sc.unit * out, y: sc.edge + 10 * sc.unit)
        } else { size = sc.unit * CGFloat(Scenery.far) * 1.1; board = sc.shift(sc.shop, -104 * out, 2); sea = sc.shift(board, -120 * out, -70) }
        behind.addChild(body); node.addChild(print); print.isHidden = true
        words = sc.balloon(Say.Joke.kiss, from: CGPoint(x: board.x + (isMine ? 150 : -20) * size * out, y: board.y + 176 * size), side: isMine ? out : -out, face: sc.face(-205 ... 0, 75 ... 195, at: board, size, looks: out))
    }
    /// Where his lips touch.
    private var lips: CGPoint { let m = Sprite.fishKiss.mark("lips") ?? Mark(-190, 120); return CGPoint(x: board.x + (m.x - 14) * size * turn, y: board.y + m.y * size) }
    func still() { body.show(.fishKiss); body.position = board; body.squash(size, 0, flipped: turn < 0); stamp(1) }

    func play(_ t: Beat) {
        let now = t.now, loud = side == .me ? 1.0 : 0.6; body.zRotation = 0; body.isHidden = now >= length
        if now >= Self.off { stamp(now - Self.off) }
        if t.hits(0) { s.play("drop_wet", x: sea.x, volume: 0.7 * loud, rate: 1.1); s.fx.burst(.splash, at: sea, power: CGFloat(0.5 * loud)) }
        if now < Self.lands {
            let p = Ease.ramp(now, 0, Self.lands); body.play(Sprite.fishTurn, now, fps: 15); body.position = Arc.toss(sea, s.shift(board, 0, 40 * size / s.unit), high: 150 * size).at(p); body.squash(size * 1.5 * CGFloat(0.6 + 0.4 * p), 0, flipped: turn < 0); return
        }
        if t.hits(Self.lands) { s.play("fish_flop_1", x: board.x, volume: 0.6 * loud); s.fx.burst(.water, at: board, power: CGFloat(0.7 * loud)) }
        body.position = board
        if now < Self.falls {
            // he looks deep into our eyes, takes a run, and holds it far too long
            let run = Ease.ramp(now, Self.aims, Self.smacks - 0.1) - Ease.ramp(now, Self.smacks - 0.1, Self.smacks), k = now - Self.smacks, isOn = k >= 0 && now < Self.off
            if t.hits(Self.smacks) { s.play("smack", x: lips.x, volume: loud); words?.pop() }; if t.hits(Self.off) { s.fx.burst(.impact, at: lips, power: CGFloat(0.4 * loud), inFront: true) }
            body.show(now < Self.aims ? Sprite.fishMore[0] : .fishKiss); body.position.x += CGFloat(26 * run - (isOn ? 6 : 0)) * size * -turn; body.zRotation = -0.12 * CGFloat(run) * turn
            body.squash(size, now < Self.aims ? Visitor.swing(0.26, now - Self.lands) : isOn ? 0.14 + 0.02 * sin(k * 70) : now >= Self.off ? Visitor.swing(-0.2, now - Self.off) : -0.1 * run, flipped: turn < 0); return
        }
        if t.hits(Self.falls) { words?.hide() }
        let p = Ease.ramp(now, Self.falls, length); body.show(.fishKiss); body.position = Arc.toss(board, s.shift(sea, 0, -40), high: 70 * size).at(p); body.zRotation = 1.2 * CGFloat(p) * turn; body.squash(size * CGFloat(1 - 0.3 * p), 0, flipped: turn < 0); body.alpha = CGFloat(1 - Ease.ramp(p, 0.85, 1))
        if t.hits(length - 0.03) { s.fx.burst(.splash, at: sea, power: CGFloat(0.6 * loud)); s.play("drop_wet", x: sea.x, volume: 0.6 * loud, rate: 0.85) }
    }
    /// The print stays for a while and runs down a little before it is gone.
    private func stamp(_ t: Double) {
        let fade = Ease.ramp(t, end - Self.off - 0.5, end - Self.off); print.isHidden = false; print.position = CGPoint(x: lips.x, y: lips.y - CGFloat(8 * fade) * size)
        print.setScale(size * (side == .me ? 0.8 : 0.9) * CGFloat(Ease.back(Ease.clamp(t / 0.16), 2.4))); print.zRotation = -0.14 * turn; print.alpha = CGFloat(0.92 * (1 - fade))
    }
}

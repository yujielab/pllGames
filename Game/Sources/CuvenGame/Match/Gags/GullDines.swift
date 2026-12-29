import CuvenCore
import SpriteKit

/// A satisfied guest: he sits down on the rope, picks his teeth, burps, says thank you to the chef he has robbed, and tips over backwards into the sea.
final class GullDines: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, bird = Sprite.gullFly[0].node(z: 3), from: CGPoint, start: CGFloat, seat: CGPoint, size: CGFloat
    /// 1 = he sits and looks to the right.
    private let side: CGFloat, tips: Double
    private static let sits = 0.36, burps = 0.92

    /// `e` = he has just grabbed the patty over there; nil = he has finished, and comes to me.
    init(_ sc: Scenery, from e: Exit? = nil) {
        s = sc; let p = Perch(sc), out = p.side; tips = Self.burps + sc.hold(Say.Joke.compliments); length = tips + 0.42
        if let e {
            // the landing stage beside the other shop
            side = -out; size = sc.unit * CGFloat(Scenery.far) * 1.15; seat = sc.shift(sc.shop, -190 * out, -26); from = e.place; start = e.size
        } else { side = out; size = p.size; seat = CGPoint(x: p.at.x, y: sc.edge + 3 * p.size); from = sc.door(to: p.at.x); start = sc.unit * CGFloat(Scenery.far) }
        (e == nil && !sc.isTight ? node : behind).addChild(bird)
        words = sc.balloon(Say.Joke.compliments, from: CGPoint(x: seat.x + (e == nil ? 172 : 90) * size * side, y: seat.y + (e == nil ? 160 : 210) * size), side: e == nil ? side : -out, face: sc.face(-145 ... 60, 60 ... 280, at: seat, size, looks: side))
    }
    func still() { sit(Sprite.gullDine[1], 0) }

    func play(_ t: Beat) {
        let now = t.now, quiet = size < 0.5 * s.unit ? 0.6 : 1.0
        if now < Self.sits {
            let p = Ease.ramp(now, 0, Self.sits), way = Arc(a: from, b: s.shift(from, -130 * side, 150), c: CGPoint(x: seat.x + 180 * size * side, y: seat.y + 320 * size), d: CGPoint(x: seat.x, y: seat.y + 66 * size)).below(s.roof)
            if t.hits(0) { s.play("gull_flap", x: from.x, volume: 0.7 * quiet, rate: 1.2) }
            bird.position = way.at(p * 0.6 + Ease.out(p) * 0.4); bird.play(Sprite.gullFly, now, fps: 16); bird.squash(CGFloat(Ease.mix(Double(start), Double(size), p)), -0.08, flipped: seat.x > from.x); return
        }
        if t.hits(Self.sits) { s.play("drop_soft", x: seat.x, volume: 0.7 * quiet, rate: 0.8) }
        if now < Self.burps {
            // the toothpick goes in twice, and then something comes up
            let k = now - Self.sits, pick = 0.05 * sin(k * 26) * (k < 0.36 ? 1 : 0), up = Ease.ramp(now, Self.burps - 0.16, Self.burps)
            sit(Sprite.gullDine[0], Visitor.swing(0.3, k) - 0.14 * up, tilt: pick - 0.1 * up); return
        }
        if t.hits(Self.burps) { s.play("burp_\(Int.random(in: 0 ... 2))", x: seat.x, volume: 0.9 * quiet); s.table.services.feel(.burp, strength: quiet); words?.pop() }
        if now < tips { let k = now - Self.burps; sit(Sprite.gullDine[1], Visitor.swing(0.24, k, 40) + 0.03 * sin(k * 60) * exp(-k * 5)); return }
        // so full that he falls off the rope
        if t.hits(tips + Scenery.linger) { words?.hide() }; if t.hits(tips) { s.play("whistle_1", x: seat.x, volume: 0.35 * quiet, rate: 1.5) }
        let p = Ease.windUp(Ease.ramp(now, tips, length - 0.1), 0.9)
        if p > 0.3, bird.parent === node { bird.removeFromParent(); behind.addChild(bird) }
        sit(Sprite.gullDine[1], 0, tilt: 1.5 * p); bird.position.y -= CGFloat(330 * p * p) * size; bird.position.x -= CGFloat(60 * p) * size * side; bird.alpha = CGFloat(1 - Ease.ramp(p, 0.75, 1))
        if t.hits(length - 0.12) { s.play("drop_wet", x: seat.x, volume: 0.9 * quiet, rate: 0.7); s.fx.burst(.splash, at: CGPoint(x: seat.x - 50 * size * side, y: seat.y), power: 0.8 * size / s.unit) }
    }
    /// `tilt` above 0 = backwards.
    private func sit(_ p: Sprite, _ k: Double, tilt: Double = 0) { bird.show(p); bird.position = seat; bird.zRotation = CGFloat(tilt) * side; bird.squash(size, k, flipped: side > 0) }
}

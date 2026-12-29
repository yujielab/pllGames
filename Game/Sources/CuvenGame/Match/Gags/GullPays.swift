import CuvenCore
import SpriteKit

/// He has eaten my patty, comes back and pays for it: slams a fish bone on my counter like a coin.
final class GullPays: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, bird: Visitor, bone: Bone, leaves: Double
    private static let lands = 0.36, pays = 0.72
    var end: Double { Self.pays + bone.stays + Bone.falls }

    init(_ sc: Scenery) {
        s = sc; bird = Visitor(sc, Sprite.gullFly); let p = bird.stand; leaves = Self.pays + sc.hold(Say.Joke.change); length = leaves + 0.4
        bone = Bone(at: p.point(-183, -136), size: p.size, side: p.side, stays: 2.4); behind.addChild(bird.node); behind.addChild(bone.node)
        words = sc.balloon(Say.Joke.change, from: p.point(-146, 40), side: p.side, face: sc.face(-140 ... 30, 45 ... 210, at: p.at, p.size, looks: p.side), also: [Bone.spot(sc, p)])
    }
    func still() { bird.stay(Sprite.gullBone[1], at: bird.stand.at); bone.lie(1, 1, s) }

    func play(_ t: Beat) {
        let now = t.now, at = bird.stand.at, door = s.door(to: at.x)
        if t.hits(0) { s.play("gull_flap", x: door.x, volume: 0.7, rate: 1.2) }
        bird.lands(t, Self.lands); bone.lie(now - Self.pays, now - t.last, s)
        if now < Self.lands { bird.come(Ease.ramp(now, 0, Self.lands), from: door, size: s.unit * CGFloat(Scenery.far), to: at, now: now); return }
        if now < Self.pays {
            // the bow of a gentleman; then he lifts the bone once more, so that everybody can see it
            let up = Ease.ramp(now, Self.pays - 0.18, Self.pays - 0.05) - Ease.ramp(now, Self.pays - 0.05, Self.pays)
            bird.stay(Sprite.gullBone[0], at: CGPoint(x: at.x, y: at.y + 16 * CGFloat(up) * bird.stand.size), Visitor.swing(0.3, now - Self.lands) - 0.08 * up, tilt: 0.16 * up); return
        }
        if t.hits(Self.pays) { s.play("bone", x: at.x); s.table.services.feel(.thud, strength: 0.5); s.fx.burst(.impact, at: bird.stand.point(-183, -128), power: 0.35); words?.pop() }
        if now < leaves { let k = now - Self.pays; bird.stay(Sprite.gullBone[1], at: at, Visitor.swing(0.2, k) + 0.012 * sin(k * 9)); return }
        if t.hits(leaves + Scenery.linger) { words?.hide() }; if t.hits(leaves) { s.play("gull_flap", x: at.x, volume: 0.8) }
        bird.go(Ease.ramp(now, leaves, length), from: at, now: now)
    }
}

/// On the phone of the one who sent him: on his way home with the patty he brakes in front of me and throws me my share of it.
final class GullShares: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, from: Exit, bird: Visitor, bone: Bone, leaves: Double
    private static let brakes = 0.6, throwsIt = 0.94, down = 1.14
    var end: Double { Self.down + bone.stays + Bone.falls }

    init(_ sc: Scenery, from e: Exit) {
        s = sc; from = e; bird = Visitor(sc, Sprite.gullGrab); let p = bird.stand; leaves = Self.throwsIt + sc.hold(Say.Joke.cut); length = leaves + 0.4
        bone = Bone(at: p.point(-183, -136), size: p.size, side: p.side, stays: 2.4); behind.addChild(bird.node); behind.addChild(bone.node)
        words = sc.balloon(Say.Joke.cut, from: p.point(-140, 56), side: p.side, face: sc.face(-175 ... 160, 5 ... 235, at: p.at, p.size, looks: p.side), also: [Bone.spot(sc, p)])
    }
    func still() { bird.stay(.gullThrow, at: bird.stand.at); bone.lie(1, 1, s) }

    func play(_ t: Beat) {
        let now = t.now, u = bird.stand.size, at = CGPoint(x: bird.stand.at.x, y: bird.stand.at.y + 26 * u)
        if t.hits(0.3) { s.play("gull_call_1", x: bird.node.position.x, volume: 0.35) }; if t.hits(Self.brakes) { s.play("gull_flap", x: at.x, volume: 0.7) }
        if t.hits(Self.down) { s.play("bone", x: at.x); s.fx.burst(.impact, at: bird.stand.point(-183, -128), power: 0.35) }
        if now >= Self.down { bone.lie(now - Self.down, now - t.last, s) }
        if now < Self.brakes { bird.come(Ease.ramp(now, 0, Self.brakes), from: from.place, size: from.size, to: at, now: now); return }
        if now < leaves {
            // one wing back with the bone, a wink, and there it flies
            let k = now - Self.throwsIt, wind = Ease.ramp(k, -0.2, -0.04) - 1.6 * Ease.ramp(k, -0.04, 0.03) + 0.6 * Ease.ramp(k, 0.03, 0.2), bob = CGFloat(sin((now - Self.brakes) * 13)) * 5
            bird.stay(.gullThrow, at: CGPoint(x: at.x - 12 * CGFloat(wind) * u * bird.stand.side, y: at.y + bob * u), Visitor.swing(0.22, now - Self.brakes), tilt: 0.16 * wind)
            if t.hits(Self.throwsIt) { s.play("throw", x: at.x, volume: 0.4, rate: 1.5); words?.pop() }
            if now < Self.down { fly(Ease.ramp(now, Self.throwsIt, Self.down)) }; return
        }
        if t.hits(leaves + Scenery.linger) { words?.hide() }; if t.hits(leaves) { s.play("gull_flap", x: at.x, volume: 0.6) }
        bird.go(Ease.ramp(now, leaves, length), from: at, now: now)
    }
    /// The bone sits in his feathers until he throws it, then it turns over twice.
    private func fly(_ p: Double) {
        let hand = Sprite.gullThrow.mark("bone") ?? Mark(-198, -90, 30), d = bird.stand.side, a = CGPoint(x: bird.node.position.x + hand.x * bird.node.xScale, y: bird.node.position.y + hand.y * bird.node.yScale), b = bird.stand.point(-183, -136), n = bone.node
        n.isHidden = false; n.position = p <= 0 ? a : Arc.toss(a, b, high: 110 * bird.stand.size).at(p); n.setScale(bird.stand.size); n.xScale *= -d; n.zPosition = 4; n.zRotation = -d * (hand.angle + CGFloat(p * 4 * .pi))
    }
}

/// They have swatted him over there, and the boot has just come down on my head. Now he comes home himself, lands in front of me and reports like a postman.
final class GullSalutes: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, from: (place: CGPoint, size: CGFloat), bird: Visitor, leaves: Double
    private static let lands = 0.52, speaks = 0.68

    /// `e` = he is on his way home; nil = he was through already and comes back in.
    init(_ sc: Scenery, from e: Exit? = nil) {
        s = sc; bird = Visitor(sc, Sprite.gullFly); let p = bird.stand; from = e.map { ($0.place, $0.size) } ?? (CGPoint(x: p.side > 0 ? -150 * p.size : sc.table.window.width + 150 * p.size, y: p.at.y + 120 * p.size), 0.9 * p.size)
        leaves = Self.speaks + sc.hold(Say.Joke.returned); length = leaves + 0.4; behind.addChild(bird.node)
        words = sc.balloon(Say.Joke.returned, from: p.point(-140, 40), side: p.side, face: sc.face(-140 ... 145, 45 ... 215, at: p.at, p.size, looks: p.side))
    }
    func still() { bird.stay(.gullSalute, at: bird.stand.at) }

    func play(_ t: Beat) {
        let now = t.now, at = bird.stand.at
        if t.hits(0) { s.play("gull_flap", x: from.place.x, volume: 0.6) }; bird.lands(t, Self.lands)
        if now < Self.lands { bird.come(Ease.ramp(now, 0, Self.lands), from: from.place, size: from.size, to: at, now: now); bird.node.zRotation += CGFloat(sin(now * 24)) * 0.14; return }
        // the stars still go round his head; then heels together, chest out
        if now < Self.speaks { bird.stay(Sprite.gullDizzy[0], at: at, Visitor.swing(0.3, now - Self.lands)); return }
        if t.hits(Self.speaks) { s.play("ui_stamp", x: at.x, volume: 0.6, rate: 1.2); words?.pop() }
        if now < leaves { bird.stay(.gullSalute, at: at, Visitor.swing(-0.18, now - Self.speaks)); return }
        if t.hits(leaves + Scenery.linger) { words?.hide() }; if t.hits(leaves) { s.play("gull_flap", x: at.x, volume: 0.6) }
        bird.go(Ease.ramp(now, leaves, length), from: at, now: now)
    }
}

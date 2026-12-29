import CuvenCore
import SpriteKit

/// The goldfish who likes flooded kitchens: he looks over my rope, moves in when the water stands high, and has to leave when a burger of mine pushes it back. Each of the three once in a match.
struct Lease {
    enum Step { case looks, moves, leaves }
    private var done: Set<Step> = []
    /// What he would do at this height of the water, nil = nothing. My side drowns towards -1.
    func wish(_ tide: Double) -> Step? {
        if done.contains(.moves) { return tide > -0.45 && !done.contains(.leaves) ? .leaves : nil }
        return tide < -0.75 ? .moves : tide < -0.5 && !done.contains(.looks) ? .looks : nil
    }
    mutating func sign(_ s: Step) { done.insert(s) }
}
extension Lease.Step { var line: Phrase { switch self { case .looks: Say.Joke.nice; case .moves: Say.Joke.moves; case .leaves: Say.Joke.leaves } } }

/// One of his three visits, on the rope between the floats and the crane.
final class TenantCalls: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, step: Lease.Step, fish: SKSpriteNode, size: CGFloat, place: CGPoint, leaves: Double
    /// 1 = the outer edge of the window is on the left.
    private let side: CGFloat
    private static let speaks = 0.88, walk = 0.7

    init(_ sc: Scenery, _ st: Lease.Step) {
        s = sc; step = st; let p = Perch(sc); side = p.side; size = p.size; leaves = Self.speaks + sc.hold(st.line); length = leaves + (st == .looks ? 0.4 : 0.55)
        // with the water at my roof the big wave may look out right behind him: then he moves on along the rope, as far as the friend's shop allows
        let half = 110 * p.size, x = p.at.x + (st == .looks ? 26 : 6) * p.size * p.side, eyes = sc.gaze, next = p.side > 0 ? eyes.maxX + half : eyes.minX - half
        let isHidden = eyes.minX < x + half && eyes.maxX > x - half, hasRoom = (sc.cook.x - next) * p.side > 150 * sc.unit + half
        place = CGPoint(x: isHidden && hasRoom ? next : x, y: sc.edge + (st == .looks ? 0 : 5) * p.size)
        fish = (st == .looks ? Sprite.tenantLook[0] : st == .moves ? Sprite.tenantCase[0] : .tenantHuff).node(z: 3); (st == .moves || sc.isTight ? behind : node).addChild(fish)
        let mouth: (x: CGFloat, y: CGFloat) = st == .looks ? (128, 118) : st == .moves ? (168, 140) : (124, 150)
        words = sc.balloon(st.line, from: CGPoint(x: place.x + mouth.x * p.size * side, y: place.y + mouth.y * p.size), side: side, face: Self.face(st, sc, place, p.size, side))
    }
    private static func face(_ st: Lease.Step, _ s: Scenery, _ p: CGPoint, _ size: CGFloat, _ side: CGFloat) -> CGRect {
        switch st {
        case .looks: s.face(-105 ... 95, 20 ... 170, at: p, size, looks: side)
        case .moves: s.face(-100 ... 110, 60 ... 275, at: p, size, looks: side)
        case .leaves: s.face(-90 ... 115, 70 ... 260, at: p, size, looks: -side)
        }
    }
    func still() { show(step == .looks ? Sprite.tenantLook[1] : step == .moves ? Sprite.tenantCase[1] : .tenantHuff, at: place, turned: step != .leaves) }
    /// `turned` = he looks to the middle of the window; his pictures look to the left.
    private func show(_ p: Sprite, at: CGPoint, _ k: Double = 0, tilt: Double = 0, turned: Bool) { fish.show(p); fish.position = at; fish.zRotation = CGFloat(tilt) * side; fish.squash(size, k, flipped: turned == (side > 0)) }

    func play(_ t: Beat) {
        if t.hits(Self.speaks) { words?.pop(); s.play("pop", x: place.x, volume: 0.6, rate: 0.8) }; if t.hits(leaves + Scenery.linger) { words?.hide() }
        switch step { case .looks: look(t); case .moves: moveIn(t); case .leaves: moveOut(t) }
    }
    /// First only his eyes, to one side and to the other; then up on his fins, and he likes what he sees.
    private func look(_ t: Beat) {
        let now = t.now, rises = 0.68, k = now - rises
        if t.hits(0) || t.hits(rises) { s.play("drop_wet", x: place.x, volume: 0.5, rate: 1.2); s.fx.burst(.water, at: place, power: 0.4) }
        if t.hits(length - 0.1) { s.play("drop_wet", x: place.x, volume: 0.5, rate: 0.9); s.fx.burst(.splash, at: place, power: 0.35) }
        let up = now < leaves ? Ease.back(Ease.clamp(now / 0.2), 1.8) : 1 - Ease.windUp(Ease.ramp(now, leaves, length), 1.4), nod = k > 0.2 && now < leaves ? 0.07 * sin((k - 0.2) * 15) : 0
        show(Sprite.tenantLook[k < 0 ? 0 : 1], at: place, k < 0 ? 0 : Visitor.swing(-0.26, k), tilt: nod, turned: now > 0.44); fish.dip(Sprite.tenantLook[k < 0 ? 0 : 1], 1 - min(1, max(0.02, up)))
    }
    /// In bowler hat, with suitcase and seaweed, along the rope; then over it into my kitchen, and there he is.
    private func moveIn(_ t: Beat) {
        let now = t.now, out = side > 0 ? -180 * size : s.table.window.width + 180 * size, p = Ease.ramp(now, 0, Self.walk), q = Ease.ramp(now, leaves, length)
        if p < 1, t.every(0.14, from: 0.02) { s.play("fish_flop_\(Int.random(in: 0 ... 1))", x: fish.position.x, volume: 0.3, rate: 1.5) }
        if t.hits(leaves), !s.isTight { fish.removeFromParent(); node.addChild(fish) }; if t.hits(length - 0.06) { s.play("fish_flop_0", x: place.x, volume: 0.6); s.fx.burst(.splash, at: fish.position, power: 0.6) }
        let at = CGPoint(x: out + (place.x - out) * CGFloat(p) + 60 * CGFloat(q) * size * side, y: place.y + size * CGFloat((p < 1 ? 8 * abs(sin(now * 22)) : 0) + 190 * sin(q * .pi) - 110 * q))
        show(Sprite.tenantCase[p < 1 ? Int(now / 0.14) % 2 : 1], at: at, q > 0 ? -0.12 : Visitor.swing(0.18, now - Self.walk) + Visitor.swing(-0.1, now - Self.speaks), tilt: p < 1 ? 0.05 * sin(now * 22) : -0.5 * q, turned: true); fish.alpha = CGFloat(1 - Ease.ramp(q, 0.88, 1))
    }
    /// The water has gone, and he is offended: up out of my kitchen, a wave of the fin, and away over the outer edge.
    private func moveOut(_ t: Beat) {
        let now = t.now, up = 0.34, out = side > 0 ? -180 * size : s.table.window.width + 180 * size, p = Ease.ramp(now, 0, up), q = Ease.ramp(now, leaves, length)
        if t.hits(0) { s.play("drop_wet", x: place.x, volume: 0.6, rate: 1.1) }; if t.hits(up) { s.play("drop_soft", x: place.x, volume: 0.6, rate: 0.8); fish.removeFromParent(); behind.addChild(fish) }
        if q > 0, t.every(0.14, from: leaves) { s.play("fish_flop_\(Int.random(in: 0 ... 1))", x: fish.position.x, volume: 0.3, rate: 1.5) }
        let at = CGPoint(x: place.x + 50 * CGFloat(1 - p) * size * side + (out - place.x) * CGFloat(q), y: place.y + size * CGFloat(170 * sin(p * .pi) - 100 * (1 - p) + (q > 0 ? 14 * abs(sin(now * 22)) : 0)))
        show(.tenantHuff, at: at, p < 1 ? -0.1 : Visitor.swing(0.24, now - up) + Visitor.swing(-0.1, now - Self.speaks), tilt: q > 0 ? 0.06 * sin(now * 22) : 0.03 * sin(now * 6), turned: false); fish.alpha = CGFloat(Ease.ramp(p, 0, 0.2))
    }
}

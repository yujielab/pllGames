import CuvenCore
import SpriteKit

/// The octopus has forgotten something. He comes up once more, measures, and dots two eyes on his biggest blot. From then on it looks at the finger that wants to wipe it off.
final class InkEyes: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, stain: Stain, home: CGPoint, size: CGFloat, turn: CGFloat, down: Double
    private let octopus = Sprite.octoDot[0].node(z: 2), drops = (0 ..< 2).map { _ in Sprite.gulperEye[0].node(z: 5) }, eyes: BlotEyes
    /// Up, the two dabs, the time a drop of paint is in the air, a proud look at it.
    private static let dabs = [0.5, 0.78], flight = 0.2, proud = 1.0

    init(_ sc: Scenery, _ sd: Side, _ st: Stain) {
        s = sc; side = sd; stain = st; down = Self.proud + sc.hold(Say.Joke.finishing); length = down + 0.4; let toShop: CGFloat = sd == .me ? (sc.table.layout.isMirrored ? -1 : 1) : sc.out
        home = sd == .me ? CGPoint(x: sc.gap.x, y: sc.edge + 4 * sc.unit) : sc.shift(sc.shop, -168 * toShop, -66); size = sc.unit * (sd == .me ? 0.9 : CGFloat(Scenery.far) * 1.25)
        turn = st.node.position.x > home.x ? -1 : 1; eyes = BlotEyes(scale: sd == .me ? 1.15 : 1.9)
        (sd == .me ? behind : node).addChild(octopus); for d in drops { d.isHidden = true; node.addChild(d) }; st.node.addChild(eyes.node)
        let isMine = sd == .me; words = sc.balloon(Say.Joke.finishing, from: CGPoint(x: home.x + 92 * size * (isMine ? toShop : -toShop), y: home.y + (isMine ? 96 : 130) * size), side: isMine ? toShop : -toShop, face: sc.face(-90 ... 80, 0 ... 210, at: home, size, looks: 1))
    }
    /// It lives as long as the blot does.
    var end: Double { stain.node.parent == nil || stain.node.isHidden ? length : 9 }
    func leave() { eyes.node.removeFromParent() }
    func still() { octopus.show(Sprite.octopus[0]); octopus.position = home; octopus.squash(size, 0, flipped: turn < 0); eyes.open(0, 1); eyes.open(1, 1); eyes.look(.zero, 0.02) }

    func play(_ t: Beat) {
        let now = t.now; octopus.position = home; octopus.isHidden = now > down + 0.32
        // up through his ring of water and down again
        let high = now < down ? Ease.back(Ease.clamp(now / 0.26), 2) : 1 - Ease.windUp(Ease.ramp(now, down, down + 0.3), 1.6)
        if t.hits(0) { s.play("drop_wet", x: home.x, volume: 0.6, rate: 1.1); s.fx.burst(.surf, at: home, power: side == .me ? 0.5 : 0.2) }
        if t.hits(down + Scenery.linger) { words?.hide() }; if t.hits(down + 0.24) { s.play("drop_wet", x: home.x, volume: 0.6, rate: 0.9); s.fx.burst(.splash, at: home, power: side == .me ? 0.8 : 0.3) }
        // takes aim with one eye shut, dabs, takes aim, dabs
        let since = Self.dabs.lazy.map { now - $0 }.filter { $0 >= 0 }.min(), isDab = since.map { $0 < 0.13 } ?? false, aim = Self.dabs.contains { now > $0 - 0.14 && now < $0 } ? 0.12 : 0
        octopus.dip(now >= Self.proud ? Sprite.octopus[0] : Sprite.octoDot[isDab ? 1 : 0], 1 - min(1, max(0.02, high)))
        octopus.squash(size, (isDab ? -0.14 * exp(-(since ?? 0) * 12) : aim) - 0.6 * max(0, high - 1) + (now > Self.proud ? 0.045 * sin(now * 26) : 0), flipped: turn < 0)
        for (i, dab) in Self.dabs.enumerated() { paint(i, now - dab, t, dab) }
        if t.hits(Self.proud) { words?.pop(); s.play("octopus", x: home.x, volume: side == .me ? 0.8 : 0.5, rate: 1.15) }
        eyes.open(0, now - Self.dabs[0] - Self.flight); eyes.open(1, now - Self.dabs[1] - Self.flight)
        // first it looks at its maker, then at us, then at the finger
        let finger = s.table.stain(side)?.finger, goal = now < Self.dabs[1] + 0.75 ? home : finger ?? CGPoint(x: s.table.window.width / 2, y: 0), at = stain.node.position
        eyes.look(CGPoint(x: goal.x - at.x, y: goal.y - at.y), now - t.last, isScared: finger.map { hypot($0.x - at.x, $0.y - at.y) < 170 * abs(stain.node.xScale) } ?? false && now > length - 0.2)
    }
    /// A drop of white paint flies from the tip of the brush to its place on the blot.
    private func paint(_ i: Int, _ k: Double, _ t: Beat, _ dab: Double) {
        let d = drops[i], b = Sprite.octoDot[1].mark("brush") ?? Mark(-189, 136), z = stain.node.xScale, seat = eyes.seat(i), a = CGPoint(x: home.x + b.x * size * turn, y: home.y + b.y * size), c = CGPoint(x: stain.node.position.x + seat.x * z, y: stain.node.position.y + seat.y * z)
        let p = Ease.clamp(k / Self.flight), way = Arc.toss(a, c, high: 60 * size); d.isHidden = k < 0 || p >= 1
        d.position = way.at(p); d.zRotation = way.angle(p) - .pi / 2; d.setScale(size * (side == .me ? 0.3 : 0.4)); d.yScale *= 1.25
        if t.hits(dab) { s.play("throw", x: a.x, volume: 0.35, rate: 1.7) }
        if t.hits(dab + Self.flight) { s.play("pop", x: c.x, volume: side == .me ? 0.9 : 0.6, rate: 0.95 + 0.25 * Double(i)); s.fx.burst(.impact, at: c, power: side == .me ? 0.45 : 0.2, inFront: true) }
    }
}

/// Two white eyes on a black blot. They blink, look at whatever moves, and are afraid of a finger that comes close.
final class BlotEyes {
    let node = SKNode()
    private let halves: [SKNode], whites: [SKSpriteNode], pupils: [SKSpriteNode]
    private var x = Spring(0, frequency: 5, damping: 0.6), y = Spring(0, frequency: 5, damping: 0.6), time = 0.0, nextBlink = 0.9, shown: Sprite?

    /// The drawing holds both eyes: every half shows its own one, so that they can open one after the other.
    init(scale: CGFloat) {
        whites = (0 ..< 2).map { _ in Sprite.blotEyes[0].node() }; pupils = (0 ..< 2).map { _ in Sprite.blotPupil.node(z: 0.2) }; halves = [SKNode(), SKNode()]
        node.setScale(scale); node.zPosition = 1
        for i in 0 ..< 2 { halves[i].addChild(whites[i]); halves[i].addChild(pupils[i]); halves[i].isHidden = true; node.addChild(halves[i]) }
        show(.blotEyes[0])
    }
    func seat(_ i: Int) -> CGPoint { let m = Sprite.blotEyes[0].mark(i == 0 ? "left" : "right")?.point ?? .zero; return CGPoint(x: m.x * node.xScale, y: m.y * node.yScale) }
    private func show(_ s: Sprite) {
        guard s != shown else { return }; shown = s
        for i in 0 ..< 2 {
            let m = (Sprite.blotEyes[0].mark(i == 0 ? "left" : "right")?.point ?? .zero), n = whites[i], cut = (1 / s.width) + s.anchor.x, part = i == 0 ? CGRect(x: 0, y: 0, width: cut, height: 1) : CGRect(x: cut, y: 0, width: 1 - cut, height: 1)
            n.setScale(1); n.texture = SKTexture(rect: part, in: s.texture); n.size = CGSize(width: part.width * s.width, height: s.height)
            n.anchorPoint = CGPoint(x: (s.anchor.x - part.minX + m.x / s.width) / part.width, y: s.anchor.y + m.y / s.height); halves[i].position = m
        }
    }
    /// Eye `i` pops open, `t` seconds after the paint has hit.
    func open(_ i: Int, _ t: Double) { halves[i].isHidden = t < 0; halves[i].setScale(CGFloat(max(0.05, Ease.back(Ease.clamp(t / 0.2), 3.4)))) }
    /// `way` = from the blot to what it looks at.
    func look(_ way: CGPoint, _ dt: Double, isScared: Bool = false) {
        time += dt; let long = max(1, hypot(way.x, way.y)), near = min(1, long / 60)
        x.goal = Double(way.x / long * near); y.goal = Double(way.y / long * near); x.step(dt); y.step(dt)
        if time > nextBlink + 0.14 { nextBlink = time + .random(in: 0.7 ... 1.8) }
        let isShut = time > nextBlink && !isScared; show(.blotEyes[isScared ? 3 : isShut ? 2 : 0])
        for (i, p) in pupils.enumerated() {
            p.isHidden = isShut; p.setScale(isScared ? 0.6 : 1); let shake = isScared ? CGFloat(sin(time * 70 + Double(i))) * 1.5 : 0
            p.position = CGPoint(x: 11 * CGFloat(x.value) + shake, y: 15 * CGFloat(y.value))
        }
    }
}

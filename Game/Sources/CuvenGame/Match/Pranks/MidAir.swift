import CuvenCore
import SpriteKit

/// Both cooks have thrown at the same moment: the two pranks meet over the water, stick to each other for a blink, and both fall into it.
/// Nobody has countered anything, and nobody has suffered.
final class MidAir {
    /// Seconds: they meet, they come apart, they hit the water, the picture is empty again.
    private static let meet = 0.24, part = 0.32, sea = 0.88, end = 2.3
    let node = SKNode()
    private(set) var isOver = false
    private let s: Scenery, flyers: [Flyer]
    private var time = Beat(0)

    /// One of the two: what it looks like, where it comes from and how large it is there (points per art unit).
    final class Flyer {
        let kind: Prank, node = SKNode(), from: CGPoint, size: CGFloat, picture: SKSpriteNode, rim = Sprite.rippleBack.node(z: -1), foam = Sprite.rippleFront.node(z: 1)
        /// From which side it comes to the meeting: -1 = from the left.
        var side: CGFloat = 1
        init(_ a: any Caper) {
            kind = a.kind; from = a.middle; size = max(0.05, a.size)
            picture = (kind == .gull ? Sprite.gullFly[0] : kind == .ink ? Sprite.inkball : kind == .wave ? Sprite.roller[0] : Sprite.fishTurn[0]).node()
            for n in [rim, picture, foam] { node.addChild(n) }; rim.isHidden = true; foam.isHidden = true; if kind == .wave { Scenery.float(picture, 0) }
        }
        /// The turning fish is drawn smaller than the others, the roller a lot larger.
        var scale: CGFloat { kind == .fish ? 1.5 : kind == .wave ? 0.42 : 1 }
        /// Flies, turning its face to where it goes.
        func fly(_ t: Double, _ k: CGFloat, calm: Bool) {
            if kind == .gull { picture.play(Sprite.gullFly, t, fps: calm ? 5 : 14) } else if kind == .fish { picture.play(Sprite.fishTurn, t, fps: 18) }
            picture.squash(k * scale, 0, flipped: kind == .gull && side < 0); picture.zRotation = kind == .ink ? (side < 0 ? .pi : 0) : 0
        }
        /// Pressed flat against the other one.
        func press(_ k: CGFloat, _ p: Double) {
            if kind == .gull { picture.show(.gullFlat); picture.zRotation = side * .pi / 2; picture.squash(k, 0.15 * p) } else { picture.squash(k * scale, -0.36 * p) }
        }
        func tumble(_ t: Double, _ k: CGFloat, calm: Bool) {
            if kind == .gull { picture.play(Sprite.gullDizzy, t, fps: 7) } else if kind == .fish { picture.play(Sprite.fishTurn, t, fps: 22) }
            picture.squash(k * scale, 0); picture.zRotation = calm || kind == .wave ? 0 : side * -CGFloat(t) * 11
        }
        /// Nabs comes up again, with stars around his head, and goes under a second later. The others stay down.
        func bathe(_ t: Double, _ k: CGFloat, calm: Bool) {
            guard kind == .gull else { node.isHidden = true; return }
            let high = (calm ? 1 : Ease.back(Ease.ramp(t, 0.12, 0.36), 2)) * (1 - Ease.into(Ease.ramp(t, 1.1, 1.35))), open = CGFloat(min(Ease.ramp(t, 0, 0.14), 1 - Ease.ramp(t, 1.25, 1.42)))
            node.isHidden = open <= 0; picture.isHidden = high < 0.04; picture.zRotation = 0; picture.setScale(k); picture.sink(Sprite.gullDizzy[Int(t * 6) % 2], 1 - 0.6 * min(1, high)); picture.position.y = k * 104
            for n in [rim, foam] { n.isHidden = false; n.xScale = k * 0.8 * open; n.yScale = k * 0.8 * open }
        }
    }

    init(_ s: Scenery, his: any Caper, mine: any Caper) {
        self.s = s; flyers = [Flyer(his), Flyer(mine)]
        let isLeft = flyers[0].from.x == flyers[1].from.x ? s.shop.x < s.table.window.width / 2 : flyers[0].from.x < flyers[1].from.x
        flyers[0].side = isLeft ? -1 : 1; flyers[1].side = isLeft ? 1 : -1
        for (i, f) in flyers.enumerated() { f.node.zPosition = CGFloat(i * 5); node.addChild(f.node) }
        s.fx.hush(.prank); s.play("air_crash", x: point.x)
    }
    private var hasWave: Bool { flyers.contains { $0.kind == .wave } }
    private var water: CGFloat { s.edge + 4 * s.unit }
    /// Where they meet: half way, over the water, below the bar. A wave cannot fly, so the other one flies into it.
    private var point: CGPoint {
        let w = s.table.window, u = s.unit, x = (flyers[0].from.x + flyers[1].from.x) / 2, y = (flyers[0].from.y + flyers[1].from.y) / 2, low = water + (hasWave ? 70 : 150) * u
        return CGPoint(x: min(max(x, w.free.minX + 330 * u), w.free.maxX - 330 * u), y: hasWave ? low : max(low, min(y, s.roof - 90 * u)))
    }

    func update(_ dt: Double) {
        time.step(dt); let t = time.now, u = s.unit, m = point, k = u * 0.62
        if time.hits(Self.part) { crash(m) }
        if time.hits(Self.sea) { for f in flyers where f.kind != .wave { s.fx.burst(.splash, at: CGPoint(x: landing(f, m), y: water), power: 0.8) } }
        for f in flyers {
            let away = CGPoint(x: m.x + f.side * 74 * k, y: m.y)
            if s.isCalm {
                f.node.isHidden = false; f.fly(0, t < Self.meet ? f.size : k, calm: true); f.node.position = t < Self.meet ? f.from : away; f.node.alpha = CGFloat(t < Self.meet ? 1 - Ease.ramp(t, 0, Self.meet) : min(Ease.ramp(t, Self.meet, Self.part), 1 - Ease.ramp(t, 0.9, 1.3)))
            } else if t < Self.meet {
                let p = Ease.into(Ease.clamp(t / Self.meet)); f.node.position = CGPoint(x: Ease.mix(f.from.x, away.x, p), y: Ease.mix(f.from.y, away.y, p)); f.fly(t, CGFloat(Ease.mix(f.size, k, p)), calm: false)
            } else if t < Self.part {
                f.node.position = CGPoint(x: m.x + f.side * 40 * k, y: m.y); f.press(k, Ease.out(Ease.ramp(t, Self.meet, Self.meet + 0.04)))
            } else if t < Self.sea { fall(f, from: away, t - Self.part, k) } else { f.node.position = CGPoint(x: landing(f, m), y: water); f.node.alpha = 1; f.bathe(t - Self.sea, k, calm: false) }
            if f.kind == .wave { f.node.position.y = s.edge + Scenery.foam * f.picture.yScale }           // a roller stands in the sea and does not fly
        }
        isOver = t > (s.isCalm ? 1.3 : Self.end)
    }
    private func landing(_ f: Flyer, _ m: CGPoint) -> CGFloat { m.x + f.side * 210 * s.unit }
    /// Up and apart, turning, and down into the water in time with the sound. The roller just falls to pieces.
    private func fall(_ f: Flyer, from a: CGPoint, _ t: Double, _ k: CGFloat) {
        let long = Self.sea - Self.part, p = t / long, high = 260 * Double(s.unit)
        f.tumble(t, k, calm: false)
        if f.kind == .wave { f.picture.yScale *= CGFloat(max(0.02, 1 - Ease.into(Ease.ramp(p, 0, 0.6)))); f.node.alpha = CGFloat(1 - Ease.ramp(p, 0.4, 0.7)); return }
        f.node.position = CGPoint(x: Ease.mix(a.x, landing(f, point), p), y: Ease.mix(a.y, water, p) + high * 4 * p * (1 - p) * 0.8)
        f.node.position.y = min(f.node.position.y, s.roof)
    }
    private func crash(_ m: CGPoint) {
        s.fx.burst(.impact, at: m, power: 1.7, inFront: true); s.fx.burst(.stars, at: m, power: 1.3, inFront: true); s.hit(at: m); s.table.services.feel(.heavy)
        for f in flyers { s.fx.burst(f.kind == .gull ? .feathers : f.kind == .ink ? .ink : f.kind == .wave ? .surf : .water, at: m, power: 1.2, inFront: true) }
        s.fx.shout(s.table.say(Say.Match.crash), .great, hold: 0.95) { [self] in (s.shift(point, 0, 150), []) }
    }
}

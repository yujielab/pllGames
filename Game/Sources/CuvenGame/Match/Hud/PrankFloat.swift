import CuvenCore
import SpriteKit

extension Prank {
    /// The two pictures of its medallion: a pale dashed sticker until it is earned, and the prank in its coloured water.
    var art: (empty: Sprite, full: Sprite) {
        switch self {
        case .gull: (.iconGullOff, .iconGullFull)
        case .ink: (.iconInkOff, .iconInkFull)
        case .wave: (.iconWaveOff, .iconWaveFull)
        case .fish: (.iconFishOff, .iconFishFull)
        }
    }
}

/// A medallion for one prank in a ring of rope. It hangs by a brass hook from the rope of the pier, on a low phone by a long rope from the awning, and swings like a pendulum.
/// Still charging and ready are two different things: good burgers wind bright yellow rope round it, clockwise from the top like the hand of a clock, and until that ring is closed the prank inside is only a pale sticker and nothing moves.
/// Ready = colour rushes in, a paper sun turns behind it, and it jumps and begs to be sent across the bay; while it would hurt the friend most, it hops and leans over to him. When nothing can be thrown any more it shows its wooden back.
/// Origin = the point from which it hangs.
final class PrankFloat {
    let node = SKNode()
    private let cord = SKNode(), tie = Sprite.lineTie.node(z: 3), hook = Sprite.floatHook.node(z: 8), body = SKNode(), coin = SKNode(), sun = Sprite.glowSun.node(), shield = Sprite.porthole.node(z: 0.6), shadow = Shade.of(.floatBack, z: 0.5)
    private let empty = SKSpriteNode(texture: nil, size: .zero), full = SKSpriteNode(texture: nil, size: .zero), foam = Sprite.floatFoam[0].node(z: 4), back = Sprite.floatBack.node(z: 5), ring = Sprite.float.node(z: 6), gleam = Sprite.gleam[0].node(at: CGPoint(x: 40, y: 44), z: 9), bubbles = (0 ..< 2).map { _ in Sprite.bubble.node(z: 3) }
    private let wound = RopeRing()
    private var kind: Prank?, unit: CGFloat = 1, long: CGFloat = 100, shown = -1.0, time: Double, waits = 0.0
    /// It turns round, 0...1: in the middle one sees only its edge, and there the picture changes. `isShut` = we look at the wooden back.
    private var turn: Double?, isShut = false
    private var level = Spring(0, frequency: 1.3, damping: 0.42), swing = Spring(0, frequency: 0.85, damping: 0.09), slosh = Spring(0, frequency: 1.5, damping: 0.12), jolt = Spring(0, frequency: 7, damping: 0.16), pop = Spring(1, frequency: 3.2, damping: 0.22), light = Spring(0, frequency: 2, damping: 0.55), guardian = Spring(0, frequency: 3.2, damping: 0.4), squeeze = Spring(0, frequency: 6, damping: 0.5), urge = Spring(0, frequency: 3, damping: 0.5), side: CGFloat = 1

    init(_ i: Int) {
        time = Double(i) * 1.9; cord.zPosition = 1; body.zPosition = 2; coin.zPosition = 1; empty.zPosition = 1; full.zPosition = 2; back.isHidden = true; gleam.isHidden = true; ring.color = RopeRing.dim
        shadow?.setScale(1.2); shield.isHidden = true
        for n in [cord, tie, body, hook] { node.addChild(n) }; for n in [sun, shield, coin, gleam] + [shadow].compactMap({ $0 }) { body.addChild(n) }; for n in [empty, full, foam, back, ring, wound.node] + bubbles { coin.addChild(n) }; wound.node.zPosition = 6
    }
    /// `hook` = the point from which it hangs, `isLong` = far above it, at the awning. `side` = 1 when his shop lies to the right.
    func layout(_ s: HudPlan.Stand, hook p: CGPoint, isLong: Bool, side d: CGFloat) {
        side = d; unit = s.unit; long = p.y - s.at.y; body.position = CGPoint(x: 0, y: -long); body.setScale(unit); hook.isHidden = isLong; hook.setScale(unit); tie.isHidden = !isLong; tie.setScale(unit * 1.2); tie.position.y = 104 * unit - long; cord.removeAllChildren(); guard isLong else { return }
        // a rope of as many pieces as it needs, the last one is cut
        let r = Sprite.rope, k = unit * 1.05, piece = r.height * k; var left = long - 100 * unit, y: CGFloat = 0
        while left > 2 {
            let part = min(1, left / piece), n = SKSpriteNode(texture: part < 1 ? SKTexture(rect: CGRect(x: 0, y: 1 - part, width: 1, height: part), in: r.texture) : r.texture, size: CGSize(width: r.width, height: r.height * part))
            n.anchorPoint = CGPoint(x: r.anchor.x, y: 1); n.setScale(k); n.position.y = y; cord.addChild(n); y -= piece * part - 0.5; left -= piece
        }
    }
    /// The middle of the medallion, seen from the parent of `node`.
    var middle: CGPoint { CGPoint(x: node.position.x + long * sin(node.zRotation), y: node.position.y - long * cos(node.zRotation)) }

    // MARK: What happens to it

    /// Touched before it was full: it only rattles, and the part of the ring that is still missing lights up.
    func rattle() { jolt.velocity += 60; swing.velocity += swing.value > 0 ? -7 : 7; slosh.velocity += 5; if !isShut { wound.flash() } }
    func press(_ on: Bool) { squeeze.goal = on ? 1 : 0; if on { squeeze.value = max(squeeze.value, 0.75) } }
    func push(_ v: Double) { swing.velocity += v; slosh.velocity -= v * 0.7 }
    /// Drops of a good burger have fallen in.
    func splash() { pop.velocity += 3; slosh.velocity += Bool.random() ? 5 : -5 }
    /// It has dropped onto its rope.
    func land() { swing.velocity += Bool.random() ? 8 : -8; pop.velocity -= 8; slosh.velocity += 6 }
    /// It has just become full.
    func cheer() { pop.velocity += 9; swing.velocity += 5; waits = 0 }
    /// Its prank has jumped out: it turns round and shows the next one.
    func turnRound() { if turn == nil { turn = 0; swing.velocity += 8 } }

    // MARK: Every frame

    /// `fill` = 0...1 as far as the drops have arrived. `isShield` = something is flying at me, and thrown now this prank would meet it in the air: a golden ring says so. `isRipe` = a good moment to send it.
    func update(_ dt: Double, _ f: Float2, fill: Double, at pivot: CGPoint, isShield: Bool, isRipe: Bool, isOver: Bool, isCalm: Bool) {
        time += dt; node.position = pivot; if kind == nil { change(f, isOver) } else if f.kind != kind || isOver != isShut { turnRound() }
        if let t = turn { let now = t + dt / 0.36; if t < 0.5, now >= 0.5 { change(f, isOver) }; turn = now >= 1 ? nil : now }
        let isReady = f.isFull && !isShut && turn == nil; waits = isReady ? waits + dt : 0; light.goal = isReady ? 1 : 0; guardian.goal = isReady && isShield ? 1 : 0; urge.goal = isReady && isRipe ? 1 : 0; if turn.map({ $0 >= 0.5 }) ?? true { level.goal = f.isFull ? 1 : 0 }
        if isCalm { level.value += (level.goal - level.value) * min(1, dt * 5); light.jump(to: light.goal); guardian.jump(to: guardian.goal) } else { for k in [\PrankFloat.level, \.swing, \.slosh, \.jolt, \.pop, \.light, \.guardian, \.urge, \.squeeze] { self[keyPath: k].step(dt) } }
        if let k = kind { pour(k, isCalm) }; wound.update(dt, fill: fill, isFull: f.isFull, isShut: isShut, isCalm: isCalm); ring.colorBlendFactor = isShut || f.isFull ? 0 : 1
        let l = CGFloat(max(0, min(1.15, light.value))), beat = isReady && !isRipe && !isCalm ? thump(time) * min(1.7, 1 + max(0, waits - 4) * 0.2) : 0
        sun.isHidden = l < 0.02; sun.setScale(l * CGFloat(1 + 0.09 * beat)); sun.zRotation = isCalm ? 0 : CGFloat(time * 0.14); shadow?.isHidden = l > 0.5; sparkle(isReady && !isCalm)
        let g = CGFloat(max(0, guardian.value)); shield.isHidden = g < 0.03; shield.setScale(g * CGFloat(1.5 + (isCalm ? 0 : 0.1 * sin(time * 15))))
        coin.xScale = isCalm ? 1 : CGFloat(max(0.05, abs(cos(.pi * (turn ?? 0)))))
        let u = CGFloat(isCalm ? urge.goal : max(0, urge.value)); coin.position.y = isCalm ? 0 : 5 / unit * u * CGFloat(abs(sin(time * 3 * .pi))); coin.zRotation = -0.21 * side * u
        guard !isCalm else { node.zRotation = 0; body.setScale(unit * (squeeze.goal > 0 ? 0.92 : 1)); return }
        node.zRotation = CGFloat(0.05 * swing.value + 0.022 * sin(time * 1.35)); body.zRotation = CGFloat(0.05 * sin(time * 21) * beat); body.position.x = CGFloat(jolt.value * 0.9)
        let q = CGFloat(pop.value - 1), s = unit * CGFloat(1 + 0.085 * beat - 0.13 * squeeze.value); body.xScale = s * (1 + 0.10 * q); body.yScale = s * (1 - 0.13 * q)
    }
    /// Two quick beats, then a rest: look at me!
    private func thump(_ t: Double) -> Double { let p = t.truncatingRemainder(dividingBy: 1.15); func one(_ x: Double) -> Double { x < 0 ? 0 : exp(-x * 9) * min(1, x * 26) * 1.5 }; return one(p) + one(p - 0.24) }
    private func change(_ f: Float2, _ isOver: Bool) {
        kind = f.kind; isShut = isOver; empty.show(f.kind.art.empty); level.jump(to: f.isFull ? 1 : 0); shown = -1; wound.restart(f.isFull ? 1 : 0); back.isHidden = !isOver; empty.isHidden = isOver
    }
    private func sparkle(_ on: Bool) {
        let t = (time * 0.62).truncatingRemainder(dividingBy: 1) / 0.62 * 11, i = Int(t), f = Sprite.gleam; gleam.isHidden = !on || i >= f.count; if !gleam.isHidden { gleam.show(f[i]) }
    }

    // MARK: Water

    /// Water, foam and bubbles up to the level. The surface leans when the medallion swings, and the prank in the water leans with it.
    private func pour(_ k: Prank, _ isCalm: Bool) {
        let l = max(0, min(1, level.value)), tilt = isCalm || l >= 0.995 ? 0 : max(-0.22, min(0.22, 0.04 * slosh.value - 0.35 * Double(node.zRotation))), y = -62.5 + 125 * l; guard !isShut else { for n in [full, foam] + bubbles { n.isHidden = true }; return }
        if abs(l - shown) > 0.004 || shown < 0 { shown = l; cut(full, k.art.full, below: y); empty.isHidden = l >= 1 }
        full.zRotation = CGFloat(tilt); let half = (62.5 * 62.5 - y * y).squareRoot(); foam.isHidden = l < 0.04 || l > 0.985
        if !foam.isHidden { foam.show(Sprite.floatFoam[Int(time * 6) % 4]); foam.xScale = CGFloat(half / 61); foam.yScale = CGFloat(min(1, half / 34)); foam.position = CGPoint(x: -y * sin(tilt), y: y * cos(tilt)); foam.zRotation = CGFloat(tilt) }
        for (i, b) in bubbles.enumerated() {
            let t = (time * (0.42 + 0.13 * Double(i)) + Double(i) * 0.5).truncatingRemainder(dividingBy: 1), from = -50.0, to = y - 8; b.isHidden = to < from + 16 || isCalm
            b.position = CGPoint(x: CGFloat((i == 0 ? -40 : 38) * (1 - 0.2 * t) + 4 * sin(time * 3 + Double(i) * 2)), y: CGFloat(from + 22 + (to - from - 22) * t)); b.setScale(CGFloat((0.2 + 0.08 * Double(i)) * min(1, 6 * min(t, 1 - t))))
        }
    }
    /// Shows only what lies below a height, in units from the middle.
    private func cut(_ n: SKSpriteNode, _ s: Sprite, below y: Double) {
        let part = (y + s.anchor.y * s.height) / s.height; n.isHidden = part <= 0.02; guard part > 0.02 else { return }
        let h = min(1, part); n.texture = h >= 1 ? s.texture : SKTexture(rect: CGRect(x: 0, y: 0, width: 1, height: h), in: s.texture); n.size = CGSize(width: s.width, height: s.height * h); n.anchorPoint = CGPoint(x: s.anchor.x, y: s.anchor.y / h)
    }
}

import CuvenCore
import SpriteKit

extension Prank {
    /// The picture inside a glass float, its grey ghost, and the water of its colour.
    var art: (icon: Sprite, ghost: Sprite, water: Sprite) {
        switch self {
        case .gull: (.iconGull, .iconGullOff, .floatWaterGull)
        case .ink: (.iconInk, .iconInkOff, .floatWaterInk)
        case .wave: (.iconWave, .iconWaveOff, .floatWaterWave)
        case .fish: (.iconFish, .iconFishOff, .floatWaterFish)
        }
    }
}

/// A glass float in its net. It hangs on a hook from the rope with the tickets and swings like a pendulum. Good burgers fill it with coloured water; full, it glows, jumps and begs to be sent across the bay.
/// Origin = the point of the rope from which it hangs.
final class PrankFloat {
    let node = SKNode()
    private let cord = SKSpriteNode(texture: nil, size: .zero), tie = Sprite.lineTie.node(z: 3), body = SKNode(), glow = Sprite.floatGlow.node(), back = Sprite.floatBack.node(z: 1), ghost = SKSpriteNode(texture: nil, size: .zero), water = SKSpriteNode(texture: nil, size: .zero), icon = SKSpriteNode(texture: nil, size: .zero)
    private let foam = Sprite.floatFoam[0].node(z: 5), net = Sprite.float.node(z: 6), hook = Sprite.floatHook.node(at: CGPoint(x: 0, y: 112), z: 7), planks = Sprite.floatShut.node(z: 8), gleam = Sprite.gleam[0].node(at: CGPoint(x: 38, y: 42), z: 9), bubbles = (0 ..< 2).map { _ in Sprite.bubble.node(z: 5) }
    private var kind: Prank?, unit: CGFloat = 1, home = CGPoint.zero, long: CGFloat = 100, shown = (level: -1.0, tilt: 9.0), time: Double, wasFull = false, waits = 0.0, thick: CGFloat = 0
    private var level = Spring(0, frequency: 1.3, damping: 0.42), swing = Spring(0, frequency: 0.85, damping: 0.09), slosh = Spring(0, frequency: 1.5, damping: 0.12), jolt = Spring(0, frequency: 7, damping: 0.16), pop = Spring(1, frequency: 3.2, damping: 0.22), light = Spring(0, frequency: 2, damping: 0.55), squeeze = Spring(0, frequency: 6, damping: 0.5), face = Spring(1, frequency: 3.4, damping: 0.35), shut = Spring(0, frequency: 3.6, damping: 0.42)

    init(_ i: Int) {
        time = Double(i) * 1.9; cord.zPosition = 1; body.zPosition = 2; ghost.zPosition = 2; water.zPosition = 3; icon.zPosition = 4; planks.isHidden = true; gleam.isHidden = true
        for n in [cord, tie, body] { node.addChild(n) }; for n in [glow, back, ghost, water, icon, foam, net, hook, planks, gleam] + bubbles { body.addChild(n) }
    }
    /// `line` = the rope above it at rest.
    func layout(_ s: HudPlan.Stand, line: CGPoint) {
        home = s.at; unit = s.unit; long = line.y - home.y; body.position = CGPoint(x: 0, y: -long); body.setScale(unit); tie.setScale(unit * 0.95)
        let r = Sprite.rope, k = unit * 1.05, part = min(1, max(0.02, (long - 112 * unit) / (r.height * k))); thick = k
        cord.setScale(1); cord.texture = SKTexture(rect: CGRect(x: 0, y: 1 - part, width: 1, height: part), in: r.texture); cord.size = CGSize(width: r.width, height: r.height * part); cord.anchorPoint = CGPoint(x: r.anchor.x, y: 1); cord.setScale(k)
    }
    /// The middle of the glass, seen from the parent of `node`.
    var middle: CGPoint { CGPoint(x: node.position.x + long * sin(node.zRotation), y: node.position.y - long * cos(node.zRotation)) }

    // MARK: What happens to it

    /// Touched before it was full: it only rattles.
    func rattle() { jolt.velocity += 60; swing.velocity += swing.value > 0 ? -7 : 7; slosh.velocity += 5 }
    func press(_ on: Bool) { squeeze.goal = on ? 1 : 0; if on { squeeze.value = max(squeeze.value, 0.75) } }
    func push(_ v: Double) { swing.velocity += v; slosh.velocity -= v * 0.7 }
    /// Drops of a good burger have fallen in.
    func splash() { pop.velocity += 3; slosh.velocity += Bool.random() ? 5 : -5 }
    /// It has just become full.
    func ring() { pop.velocity += 9; swing.velocity += 5; waits = 0 }

    // MARK: Every frame

    /// `fill` = 0...1 as far as the drops have arrived.
    func update(_ dt: Double, _ f: Float2, fill: Double, at pivot: CGPoint, isOver: Bool, isCalm: Bool) {
        time += dt; node.position = pivot; if f.kind != kind { change(f.kind) }
        let isReady = f.isFull && !isOver; waits = isReady ? waits + dt : 0; light.goal = isReady ? 1 : 0; level.goal = f.isFull ? 1 : min(0.9, fill * 0.94); shut.goal = isOver ? 1 : 0
        if isCalm { level.value += (level.goal - level.value) * min(1, dt * 5); light.jump(to: light.goal); shut.jump(to: shut.goal); face.jump(to: 1) } else { for k in [\PrankFloat.level, \.swing, \.slosh, \.jolt, \.pop, \.light, \.squeeze, \.face, \.shut] { self[keyPath: k].step(dt) } }
        pour(f.kind, isCalm)
        let l = CGFloat(max(0, min(1.15, light.value))), beat = isReady && !isCalm ? thump(time) * min(1.7, 1 + max(0, waits - 4) * 0.2) : 0
        glow.isHidden = l < 0.02; glow.alpha = min(1, l); glow.setScale(l * CGFloat(1 + 0.07 * beat)); glow.zRotation = isCalm ? 0 : CGFloat(time * 0.35)
        sparkle(isReady && !isCalm); let p = max(0, shut.value); planks.isHidden = p < 0.02; planks.setScale(CGFloat(p * (2.2 - 1.2 * min(1, p)))); fade(isOver ? min(1, p) : 0)
        guard !isCalm else { node.zRotation = 0; body.setScale(unit * (squeeze.goal > 0 ? 0.92 : 1)); return }
        node.zRotation = CGFloat(0.05 * swing.value + 0.022 * sin(time * 1.35)); body.zRotation = CGFloat(0.05 * sin(time * 21) * beat); body.position.x = CGFloat(jolt.value * 0.9)
        let q = CGFloat(pop.value - 1), s = unit * CGFloat(1 + 0.085 * beat - 0.13 * squeeze.value); body.xScale = s * (1 + 0.10 * q); body.yScale = s * (1 - 0.13 * q)
        let g = CGFloat(max(0, face.value)); ghost.setScale(g); icon.setScale(g)
    }
    /// Two quick beats, then a rest: look at me!
    private func thump(_ t: Double) -> Double { let p = t.truncatingRemainder(dividingBy: 1.15); func one(_ x: Double) -> Double { x < 0 ? 0 : exp(-x * 9) * min(1, x * 26) * 1.5 }; return one(p) + one(p - 0.24) }
    /// The next prank moves in: an empty glass, its grey picture pops up.
    private func change(_ k: Prank) {
        let isFirst = kind == nil; kind = k; ghost.show(k.art.ghost); shown.level = -1
        if !isFirst { level.jump(to: 0); face.jump(to: 1); face.value = 0; pop.velocity -= 7; swing.velocity += 8; slosh.velocity += 9 }
    }
    private func sparkle(_ on: Bool) {
        let t = (time * 0.62).truncatingRemainder(dividingBy: 1) / 0.62 * 11, i = Int(t), f = Sprite.gleam; gleam.isHidden = !on || i >= f.count; if !gleam.isHidden { gleam.show(f[i]) }
    }
    private func fade(_ a: Double) { for n in [back, ghost, water, icon, net, foam, hook, cord, tie] { n.color = Palette.hex(0x8FA3B4); n.colorBlendFactor = CGFloat(a) * 0.55 } }

    // MARK: Water

    /// Water, foam, bubbles and the coloured picture up to the level. The surface leans when the float swings.
    private func pour(_ k: Prank, _ isCalm: Bool) {
        let l = max(0, min(1, level.value)), tilt = isCalm || l >= 0.995 ? 0 : max(-0.34, min(0.34, 0.045 * slosh.value - 0.4 * Double(node.zRotation))), y = -62.5 + 125 * l
        if abs(l - shown.level) > 0.004 || shown.level < 0 { shown.level = l; cut(water, k.art.water, below: y); cut(icon, k.art.icon, below: y) }
        water.zRotation = CGFloat(tilt); let half = (62.5 * 62.5 - y * y).squareRoot(); foam.isHidden = l < 0.03 || l > 0.985
        if !foam.isHidden { foam.show(Sprite.floatFoam[Int(time * 6) % 4]); foam.xScale = CGFloat(half / 63); foam.yScale = CGFloat(min(1, half / 34)); foam.position = CGPoint(x: -y * sin(tilt), y: y * cos(tilt)); foam.zRotation = CGFloat(tilt) }
        for (i, b) in bubbles.enumerated() {
            let t = (time * (0.42 + 0.13 * Double(i)) + Double(i) * 0.5).truncatingRemainder(dividingBy: 1), from = -50.0, to = y - 6; b.isHidden = to < from + 16 || isCalm
            b.position = CGPoint(x: CGFloat((i == 0 ? -17 : 15) + 5 * sin(time * 3 + Double(i) * 2)), y: CGFloat(from + (to - from) * t)); b.setScale(CGFloat((0.24 + 0.1 * Double(i)) * min(1, 6 * min(t, 1 - t)))); b.alpha = 0.85
        }
    }
    /// Shows only what lies below a height, in units from the middle of the glass.
    private func cut(_ n: SKSpriteNode, _ s: Sprite, below y: Double) {
        let part = (y + s.anchor.y * s.height) / s.height; n.isHidden = part <= 0.01; guard part > 0.01 else { return }
        let h = min(1, part), k = n.xScale; n.setScale(1); n.texture = h >= 1 ? s.texture : SKTexture(rect: CGRect(x: 0, y: 0, width: 1, height: h), in: s.texture)
        n.size = CGSize(width: s.width, height: s.height * h); n.anchorPoint = CGPoint(x: s.anchor.x, y: s.anchor.y / h); n.setScale(k)
    }
}

import CuvenCore
import SpriteKit

/// The water has just run off, and there the roller is again. It takes a deep breath, everybody holds on to something, and then it opens its arms.
final class RollerHug: Gag {
    let node = SKNode(), behind = SKNode(), length = 1.85
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, foot: CGPoint
    /// Points per art unit of the wall of water, and of face and arms.
    private let wide: CGFloat, size: CGFloat
    private let crest = Sprite.roller[0].node(z: 1), face = Sprite.rollerEyes[0].node(z: 3), arms = [1, -1].map { _ in Sprite.rollerArms[0].node(z: 2) }
    /// Takes a breath, opens its arms, goes down.
    private static let breath = 0.34, hug = 0.78, sinks = 1.5
    /// Height of its crest above its foot in the drawing.
    private static let line: CGFloat = 282
    /// How far its open arms reach to each side.
    private static let reach: CGFloat = 540

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let w = sc.table.window, plan = HudPlan(sc.table.layout, w), out = sc.out
        if sd == .me {
            // its face looks out below my name, where the big wave does not look into the picture
            let plate = plan.portholes[out < 0 ? 1 : 0], edge = sc.pierEnd, room = abs(sc.shop.x - edge) - 128 * sc.unit
            size = min(0.9 * sc.unit, (plate.at.y - 96 * plate.unit - sc.edge) / 390, room / (2 * Self.reach)); wide = w.width / 1640 * 0.86
            foot = CGPoint(x: edge + out * max(abs(plate.at.x - edge) + 14 * plate.unit, Self.reach * size + 6), y: sc.edge)
        } else { size = sc.unit * CGFloat(Scenery.far) * 0.95; wide = sc.unit * 0.3; foot = sc.shift(sc.shop, 0, -58) }
        let layer = sd == .me ? behind : node; for n in [crest, face] + arms { layer.addChild(n) }
        words = sc.balloon(Say.Joke.hug, from: CGPoint(x: foot.x - (sd == .me ? 190 : 280) * size * out, y: foot.y + (sd == .me ? 285 : 205) * size), side: -out,
                           face: sc.face(-155 ... 160, 63 ... 382, at: foot, size, looks: 1), also: [-1, 1].map { sc.face(420 ... 537, 206 ... 407, at: foot, size, looks: $0) })
    }
    func still() { pose(1, 1, 0) }

    func play(_ t: Beat) {
        let now = t.now, up = now < Self.sinks ? Ease.back(Ease.clamp(now / 0.3), 1.5) : 1 - Ease.windUp(Ease.ramp(now, Self.sinks, length), 1.3)
        if t.hits(0) { s.play("tide_back_0", x: foot.x, volume: side == .me ? 0.6 : 0.35, rate: 1.3); s.fx.burst(.surf, at: foot, power: side == .me ? 0.8 : 0.3) }
        if t.hits(Self.breath) { s.play("sniff", x: foot.x, volume: side == .me ? 1 : 0.6, rate: 0.8) }
        if t.hits(Self.hug) { words?.pop(); s.play("rung_7", x: foot.x, volume: 0.6); s.play("splat_cloth", x: foot.x, volume: 0.5, rate: 1.3); s.fx.burst(.water, at: CGPoint(x: foot.x, y: foot.y + 260 * size), power: side == .me ? 1.2 : 0.5, inFront: side == .me) }
        if t.hits(Self.sinks) { words?.hide() }; if t.hits(Self.sinks + 0.18) { s.play("gurgle", x: foot.x, volume: side == .me ? 0.6 : 0.3, rate: 1.4); s.fx.burst(.surf, at: foot, power: side == .me ? 0.9 : 0.3) }
        pose(up, now < Self.hug ? 0 : now - Self.hug + 0.001, now < Self.hug ? Ease.ramp(now, Self.breath, Self.hug - 0.08) : 0)
    }
    /// `up` = how far it has risen, `open` = seconds since it has opened its arms (0 = not yet), `air` = how full it has breathed.
    private func pose(_ up: Double, _ open: Double, _ air: Double) {
        let isOpen = open > 0, swell = isOpen ? -0.12 * exp(-open * 8) * cos(open * 26) : 0.34 * air + 0.012 * sin(air * 60), high = max(0.02, up) * (1 + swell), tall = 190 * size / Self.line
        crest.position = foot; crest.xScale = wide * CGFloat(1 - 0.3 * swell); crest.yScale = tall * CGFloat(high)
        let line = CGPoint(x: foot.x, y: foot.y + Self.line * crest.yScale), pop = isOpen ? Ease.back(Ease.clamp(open / 0.2), 3) : 1
        face.isHidden = up < 0.25; face.show(Sprite.rollerEyes[isOpen ? 2 : air > 0 ? 1 : 0]); face.position = line; face.squash(size, isOpen ? -0.2 * exp(-open * 9) * cos(open * 28) : 0.1 * air, flipped: false)
        let shoulder = Sprite.rollerEyes[2].mark("shoulder") ?? Mark(130, -34)
        for (i, a) in arms.enumerated() {
            let d: CGFloat = i == 0 ? 1 : -1; a.isHidden = !isOpen && air <= 0 || up < 0.25; a.show(Sprite.rollerArms[isOpen ? 1 : 0]); a.position = CGPoint(x: line.x + shoulder.x * size * d, y: line.y + shoulder.y * size)
            let k = size * CGFloat(isOpen ? 0.7 + 0.3 * pop : Ease.back(Ease.clamp(air * 3), 2)); a.xScale = k * d; a.yScale = k; a.zRotation = d * CGFloat(isOpen ? 0.05 * sin(open * 9) : 0.16 * air)
        }
    }
}

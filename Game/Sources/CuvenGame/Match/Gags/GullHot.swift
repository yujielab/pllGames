import CuvenCore
import SpriteKit

/// Swatted flat, he comes to on my hot griddle: he looks down at his feet, he understands, and up he goes like a rocket. Half a second later the kitchen is mine again, and he lies in the sea and is a happy gull.
final class GullHot: Gag {
    let node = SKNode(), behind = SKNode(), length: Double
    private(set) var words: Bubble?
    private let s: Scenery, from: Exit, stand: Perch, bird = Sprite.gullHot[0].node(z: 3), sinks: Double
    /// Understands, takes off, is over the rope, turns round up there, is in the water.
    private static let knows = 0.12, starts = 0.25, over = 0.42, top = 0.56, wet = 0.84

    init(_ sc: Scenery, from e: Exit) {
        s = sc; from = e; let p = Perch(sc); stand = p; sinks = Self.wet + 0.06 + sc.hold(Say.Joke.hot); length = sinks + 0.4; node.addChild(bird)
        words = sc.balloon(Say.Joke.hot, from: CGPoint(x: p.at.x + 158 * p.size * p.side, y: sc.edge + 128 * p.size), side: p.side,
                           face: sc.face(-80 ... 110, 60 ... 240, at: CGPoint(x: p.at.x + 40 * p.size * p.side, y: sc.edge + 22 * p.size), p.size, looks: p.side))
    }
    /// His belly in the sea behind the edge of my pier.
    private var sea: CGPoint { CGPoint(x: stand.at.x + 40 * stand.size * stand.side, y: s.edge + 22 * stand.size) }
    /// From here on he is on the other side of the rope.
    private func dive() { bird.removeFromParent(); behind.addChild(bird) }
    /// As high as he flies: just below the bar.
    private var peak: CGPoint { CGPoint(x: from.place.x + (sea.x - from.place.x) * 0.45, y: min(s.roof, s.edge + 400 * stand.size)) }
    func still() { dive(); bird.show(.gullCool); bird.position = sea; bird.squash(stand.size, 0, flipped: stand.side > 0) }

    func play(_ t: Beat) {
        let now = t.now, u = from.size, feet = CGPoint(x: from.place.x, y: from.place.y - 146 * u); bird.zRotation = 0
        if t.hits(0) { s.play("sizzle_start", x: feet.x, volume: 0.9, rate: 1.2); s.fx.burst(.smoke, at: s.shift(feet, -30, 6), power: 0.7); s.fx.burst(.smoke, at: s.shift(feet, 30, 6), power: 0.7) }
        if now < Self.starts {
            // his feet, then us; and down into his knees
            let k = now - Self.knows, crouch = Ease.ramp(now, Self.starts - 0.07, Self.starts)
            bird.show(Sprite.gullHot[k < 0 ? 0 : 1]); bird.position = CGPoint(x: from.place.x + (k < 0 ? 0 : CGFloat(sin(k * 100)) * 3 * u), y: from.place.y); bird.squash(u, k < 0 ? Visitor.swing(-0.2, now) : Visitor.swing(-0.2, k) + 0.26 * crouch, flipped: from.looksRight); return
        }
        if t.hits(Self.starts) { s.play("gull_swat", x: feet.x, volume: 0.5, rate: 1.3); s.play("fish_throw", x: feet.x, volume: 0.6, rate: 1.4); s.fx.burst(.puff, at: feet, power: 1.5); s.fx.burst(.puff, at: s.shift(feet, 0, 70), power: 0.9) }
        if now < Self.top {
            let p = Ease.ramp(now, Self.starts, Self.top), q = CGFloat(Ease.out(p) * 0.75 + p * 0.25)
            if t.hits(Self.over) { dive(); s.fx.burst(.smoke, at: CGPoint(x: bird.position.x, y: s.edge), power: 0.8) }
            bird.show(Sprite.gullHot[2]); bird.position = CGPoint(x: from.place.x + (peak.x - from.place.x) * CGFloat(p), y: from.place.y + (peak.y - from.place.y) * q); bird.squash(CGFloat(Ease.mix(Double(u), Double(stand.size), p)), -0.2 * (1 - p) - 0.04, flipped: from.looksRight); return
        }
        if now < Self.wet {
            let p = Ease.ramp(now, Self.top, Self.wet), q = CGFloat(p * p); bird.show(Sprite.gullHot[2])
            bird.position = CGPoint(x: peak.x + (sea.x - peak.x) * CGFloat(p), y: peak.y + (sea.y + 120 * stand.size - peak.y) * q); bird.zRotation = -CGFloat(p * .pi * 0.16) * stand.side; bird.squash(stand.size, -0.12 * p, flipped: stand.side > 0); return
        }
        bathe(t)
    }
    /// The sea is cold, and that is wonderful.
    private func bathe(_ t: Beat) {
        let now = t.now, u = stand.size, k = now - Self.wet, down = Ease.windUp(Ease.ramp(now, sinks, length), 1.2)
        if t.hits(Self.wet) { s.fx.burst(.splash, at: sea, power: 0.9); s.fx.burst(.steam, at: s.shift(sea, 0, 40), power: 1.3); s.play("fizz", x: sea.x); s.play("drop_wet", x: sea.x, volume: 0.8, rate: 0.7) }
        if t.hits(Self.wet + 0.06) { words?.pop() }; if t.hits(sinks + Scenery.linger) { words?.hide() }; if t.hits(sinks + 0.1) { s.fx.burst(.surf, at: sea, power: 0.5); s.play("drop_wet", x: sea.x, volume: 0.4) }
        if now < sinks, t.every(0.26, from: Self.wet + 0.12) { s.fx.burst(.steam, at: CGPoint(x: sea.x - 110 * u * stand.side, y: sea.y + 60 * u), power: 0.6) }
        bird.dip(.gullCool, max(0, down)); bird.squash(u, Visitor.swing(0.34, k, 26) + 0.015 * sin(k * 6), flipped: stand.side > 0); bird.position = CGPoint(x: sea.x, y: sea.y + 3 * u * CGFloat(sin(k * 5))); bird.zRotation = CGFloat(sin(k * 4)) * 0.03; bird.alpha = CGFloat(1 - Ease.ramp(down, 0.8, 1))
    }
}

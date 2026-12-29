import CuvenCore
import SpriteKit

/// A roller comes from the other shop, towers behind my counter and breaks over it. Whoever keeps a finger down holds the board.
final class WaveRaid: Caper {
    let kind = Prank.wave, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let crest = Sprite.roller[0].node(z: 1), water = Sprite.roller[2].node(z: 20), ring = Sprite.holdRing.node(z: 30), hands = Sprite.handsHold.node(z: 31)
    private var air: Beat, tail: Beat?, ending = Ending.suffered, held = 0.0, isHolding = false, grip = Spring(0, frequency: 5, damping: 0.45)

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); behind.addChild(crest); for n in [water, ring, hands] { node.addChild(n); n.isHidden = true }
    }
    var isDecided: Bool { tail != nil }
    func strike() { air.jump(to: 0) }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0); s.fx.hush(.prank) }

    /// Seconds to put a finger down, and how long it has to stay.
    private var window: Double { s.table.defence?.window ?? 0.9 }
    private var need: Double { Double(s.table.kitchen.rules.pranks.wave.hold) / 1000 }
    /// Points per unit of the water: it always reaches from edge to edge.
    private var wide: CGFloat { max(s.unit, s.table.window.width / 1640) }
    private var foot: CGPoint { CGPoint(x: s.table.window.width / 2, y: s.edge) }
    private var board: CGPoint { s.shift(s.table.point(.board), 0, 40) }
    /// Seconds from the outcome until the water hits. When the time runs out it hits at once, because it has curled over before.
    private var fall: Double { ending == .suffered ? 0 : 0.1 }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        rise(); clasp(dt); if let k = tail { crash(k) }
    }
    /// The wall of water: small at the other shop, then it towers behind my counter and trembles.
    private func rise() {
        let u = s.unit, t = air.now, p = Ease.clamp(1 + t / s.flight()), g = s.glide(p), near = pow(g.way, 1.8), up = Ease.ramp(t, 0, window), left = window - t
        if air.hits(-1.7) { s.play("incoming", x: s.shop.x, volume: 0.8) }
        if air.hits(-1.5) { s.play("roller", rate: max(0.5, 1.5 / (window + 1.5))) }                  // its crest sounds when the time is up
        if air.hits(-0.5) { s.call(Say.Match.wave, .griddle, hold: window + need + 0.5) }
        crest.isHidden = tail.map { $0.now >= fall } ?? false; guard !crest.isHidden else { return }
        crest.alpha = CGFloat(Ease.ramp(p, 0, 0.12)) * g.veil
        crest.position = CGPoint(x: Ease.mix(s.shop.x, foot.x, near), y: Ease.mix(s.shop.y - 30 * u, foot.y, near))
        let tremble = (0.02 * sin(t * 16) + 0.014 * up * sin(t * 47)) * s.swing
        let picture = Sprite.roller[tail != nil || left < 0.13 && !isHolding ? 1 : 0], most = (s.table.window.height - foot.y - 6) / (picture.height * (1 - picture.anchor.y))         // the foam stays below the edge of the window
        crest.show(picture); crest.xScale = wide * CGFloat(Ease.mix(0.2, 1, near)); crest.yScale = min(most, wide * CGFloat(Ease.mix(0.14, 0.74, near) + 0.4 * Ease.out(up))) * CGFloat(1 + tremble)
        if t > -0.4, t < window, tail == nil, (air.now * 7).rounded(.down) != (air.last * 7).rounded(.down) { s.fx.drip(Sprite.dripWater, at: CGPoint(x: foot.x + .random(in: -0.45 ... 0.45) * s.table.window.width, y: foot.y + 330 * u * CGFloat(0.7 + 0.4 * up)), size: 1.1) }
    }
    /// The ring asks for a finger, the hands answer it.
    private func clasp(_ dt: Double) {
        let u = s.unit, t = air.now, progress = s.table.defence?.progress ?? 0
        if tail == nil, dt > 0 { isHolding = progress > held || progress >= 1; held = progress }
        let holds = tail.map { ending == .countered && $0.now < 1.15 } ?? isHolding, asks = t >= -0.5 && tail == nil
        if holds, grip.goal == 0, asks { s.play("hold", x: board.x, rate: max(0.8, min(2.2, 0.6 / need))); s.table.services.feel(.soft) }     // the rope is tight when the time is done
        grip.goal = holds ? 1 : 0; grip.step(dt)
        ring.isHidden = t < -0.5 || (tail?.now ?? 0) > 0.25
        let beat = 1 + 0.09 * sin(t * 12) * s.swing, come = s.isCalm ? 1 : Ease.back(Ease.clamp((t + 0.5) / 0.25))
        let size = 1.4 * u, low = s.table.window.safe.bottom * 0.4 + 112 * size + 4                                               // the whole ring stays in the window
        ring.position = CGPoint(x: board.x, y: max(board.y, low)); ring.setScale(size * CGFloat(come * (isHolding ? 1.05 - 0.2 * held : beat))); ring.zRotation = CGFloat(t * 0.5 * s.swing); ring.alpha = CGFloat(Ease.ramp(t, -0.5, -0.4) * (1 - Ease.ramp(tail?.now ?? 0, 0, 0.25)))
        let v = max(0, grip.value); hands.isHidden = v < 0.03 || t < -0.5; hands.position = s.shift(board, 0, -34); hands.alpha = CGFloat(Ease.clamp(v * 1.6)); hands.setScale(u * CGFloat(s.isCalm ? 1 : 1.5 - 0.5 * v))
    }
    private func crash(_ k: Beat) {
        let u = s.unit, t = k.now - fall, isHeld = ending == .countered
        if k.hits(fall) {
            s.play("roller_hit", volume: isHeld ? 0.8 : 1); s.table.services.feel(isHeld ? .thud : .heavy)
            for x: CGFloat in [0.1, 0.36, 0.64, 0.9] { s.fx.burst(.surf, at: CGPoint(x: s.table.window.width * x, y: foot.y - 10 * u), power: isHeld ? 0.8 : 1.15, inFront: true) }
        }
        if isHeld, k.hits(fall + 0.3) { s.play("clash", x: board.x, volume: 0.7); s.table.services.feel(.success); s.call(Say.Match.steady, .griddle, .good, hold: 0.7); s.fx.burst(.spark, at: s.shift(board, 0, 40), power: 1.1, inFront: true) }
        // over the counter it goes, as a sheet that runs down to my feet, and leaves puddles; held, it breaks at the edge
        water.isHidden = t < 0; guard t >= 0 else { return }
        let i = t < 0.16 ? 2 : t < 0.5 && !isHeld ? 3 : 4, high = s.edge / 570
        water.show(Sprite.roller[i]); water.position = CGPoint(x: foot.x, y: foot.y - (i == 3 ? CGFloat(Ease.ramp(t, 0.16, 0.5)) * 34 * u : 0)); water.xScale = wide; water.yScale = high * CGFloat(i == 2 ? (isHeld ? 0.62 : 0.8) + 0.25 * Ease.ramp(t, 0, 0.16) : 1)
        water.alpha = CGFloat((isHeld ? 0.85 : 1) * (s.isCalm ? Ease.ramp(t, 0, 0.1) : 1) * (i == 4 ? (isHeld ? 0.7 : 1) * (1 - Ease.ramp(t, isHeld ? 0.5 : 0.9, isHeld ? 1.1 : 1.6)) : 1))
        isOver = t > 1.6
    }
}

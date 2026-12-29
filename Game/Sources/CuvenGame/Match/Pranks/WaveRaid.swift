import CuvenCore
import SpriteKit

/// A roller comes from the other shop, towers behind my counter and breaks over it. Whoever keeps a finger down holds the board.
final class WaveRaid: Caper {
    let kind = Prank.wave, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let crest = Sprite.roller[0].node(z: 1), water = Sprite.roller[2].node(z: 20), pools = Sprite.roller[4].node(z: 19), ring = Sprite.holdRing.node(z: 30), hands = Sprite.handsHold.node(z: 31), face = RollerFace()
    /// Lies over the kitchen: the shadow of the water, and a pool of sun around the ring.
    let shade = SKNode()
    private let dark: WaveShade, sun = Sprite.deckPool.node(z: 1)
    private var air: Beat, tail: Beat?, ending = Ending.suffered, isHolding = false, isHumming = false, grip = Spring(0, frequency: 5, damping: 0.45)
    /// When a finger has come down, by the clock of the wave, and how much of the time from there to the breaking of the water it has held on (0...1).
    private var since: Double?, squeeze = 0.0
    /// Seconds since the grip has been firm, and since a finger has let go too early.
    private var firm: Beat?, slip: Beat?
    /// Where its eyes look past the clock. Nil = they stand free below it.
    private var nook: RollerFace.Nook?

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); dark = WaveShade(s); behind.zPosition = 6; behind.addChild(crest); behind.addChild(face.node); face.node.zPosition = 1.5; for n in [pools, water, ring, hands] { node.addChild(n); n.isHidden = true }
        shade.addChild(dark.node); shade.addChild(sun); sun.color = Palette.hex(0xFFE3A8); sun.colorBlendFactor = 1; sun.blendMode = .screen; shade.isHidden = true; nook = clear()
    }
    var middle: CGPoint { CGPoint(x: crest.position.x, y: crest.position.y + 170 * crest.yScale) }
    var size: CGFloat { crest.xScale }
    var cue: (gesture: ShowingHand.Gesture, at: CGPoint)? { tail == nil && air.now > -0.45 && !isHolding ? (.hold, board) : nil }
    var isDecided: Bool { tail != nil }
    /// When the finger has come down that holds now. `isClose` = that was hardly in time, and he is told so.
    var began: Double? { since }
    var isClose = false
    func strike() { air.jump(to: 0) }
    func layout() { dark.cut(); nook = clear() }
    /// On a phone the wall of water ends so high that the clock would cover the eyes: there they stay on the side from which it comes.
    private func clear() -> RollerFace.Nook? {
        let l = s.table.layout, high = s.table.window.height, k = s.high(0, top: s.edge + Self.towers * wide * Scenery.crest), eyes = s.edge + (Scenery.foam + RollerFace.seats[0].y + 35) * k
        let ring = l.isRegular ? 58 : 33 as CGFloat, below = high - CGFloat(l.clock.maxY) - (l.isRegular ? 17 : 20), side: CGFloat = s.shop.x > CGFloat(l.clock.midX) ? 1 : -1
        return eyes > below ? RollerFace.Nook(x: CGFloat(l.clock.midX) + side * ring, side: side, top: high - CGFloat(l.bar.maxY) - 14) : nil
    }
    /// How high it stands at the end, measured in the height of its picture.
    private static let towers: CGFloat = 1.14
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0); s.fx.hush(.prank) }

    /// Seconds to put a finger down.
    private var window: Double { s.table.defence?.window ?? 0.9 }
    /// Points per unit of the water: it always reaches from edge to edge.
    private var wide: CGFloat { s.broad }
    private var foot: CGPoint { CGPoint(x: s.table.window.width / 2, y: s.edge) }
    private var board: CGPoint { s.shift(s.table.point(.board), 0, 40) }
    /// The middle of the ring around the board; the whole ring stays in the window.
    private var knot: CGPoint { CGPoint(x: board.x, y: max(board.y, s.table.window.safe.bottom * 0.4 + 112 * 1.4 * s.unit + 4)) }
    /// So many points above that ring stand the words.
    private func over(_ gap: CGFloat) -> CGPoint { CGPoint(x: knot.x, y: knot.y + 112 * 1.4 * s.unit + gap) }
    /// Held: it bounces off my counter and runs home crying, out of the water that is drawn back over the rail.
    var rebound: CGPoint? { ending == .countered && tail?.hits(fall + Self.back) == true ? foot : nil }
    /// Seconds after the hit until the water that was held is drawn back.
    private static let back = 0.15
    /// Seconds from the outcome until the water hits. When the time runs out it hits at once, because it has curled over before.
    private var fall: Double { ending == .suffered ? 0 : 0.1 }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt); firm?.step(dt); slip?.step(dt)
        rise(dt); clasp(dt); shadow(); if let k = tail { crash(k) }
    }
    /// It creeps over his hands from the rope down, slowly at first and then fast: its edge tells how long he still has. Held, the sun comes back.
    private func shadow() {
        let t = air.now, p = Ease.ramp(t, -0.7, window), back = tail.map { Ease.ramp($0.now, 0, 0.25) } ?? 0, isGone = tail.map { ending == .suffered ? $0.now >= fall : $0.now > 0.25 } ?? false
        shade.isHidden = t < -0.7 || isGone; guard !shade.isHidden else { return }
        let gone: Double = 1 - back, reach: Double = s.isCalm ? 1 : (0.18 + 0.82 * p * p) * gone, depth: Double = (s.isCalm ? 0.35 : 0.6) * (s.table.isHighTide ? 0.75 : 1), comes: Double = Ease.ramp(t, -0.7, -0.45), fades: Double = s.isCalm ? gone : 1
        dark.lie(reach, alpha: depth * comes * fades)
        sun.position = knot; sun.setScale(1.75 * s.unit); sun.alpha = 0.45 * CGFloat(p * (1 - back))
    }
    /// The wall of water: small at the other shop, then it towers behind my counter and trembles.
    private func rise(_ dt: Double) {
        let u = s.unit, t = air.now, p = Ease.clamp(1 + t / s.flight()), g = s.glide(p), near = pow(g.way, 1.8), up = Ease.ramp(t, 0, window), left = window - t
        if air.hits(-1.7) { s.play("incoming", x: s.shop.x, volume: 0.8) }
        if air.hits(-1.5) { s.play("roller", rate: max(0.5, 1.5 / (window + 1.5))) }                  // its crest sounds when the time is up
        if air.hits(-0.6) { s.table.services.feel(.coming) }
        if air.hits(-0.5) { s.order(Say.Match.wave, .wave, hold: window + 0.5) { [self] in over(34) } }
        crest.isHidden = tail.map { $0.now >= fall } ?? false; face.node.isHidden = crest.isHidden; guard !crest.isHidden else { return }
        crest.alpha = g.veil
        // it curls over when the time is up; when a finger has just come down it hangs there until the grip is decided
        let tremble = (0.02 * sin(t * 16) + 0.014 * up * sin(t * 47)) * s.swing, isCurled = tail != nil || left < 0.13
        // over there it rises out of the sea up to his sill, and it grows on its way
        let unit = Double(wide * Scenery.crest), sill = Double(s.shop.y - 30 * u - s.edge), comes: Double = s.isCalm ? 1 : Ease.out(Ease.ramp(p, 0, 0.16))
        let grown: Double = Ease.mix(sill + 0.14 * unit, (Double(Self.towers) - 0.4) * unit, near) + 0.4 * unit * Ease.out(up), x: Double = Ease.mix(Double(s.shop.x), Double(foot.x), near)
        s.stand(crest, isCurled ? 1 : 0, x: CGFloat(x), top: s.edge + CGFloat(grown * comes * (1 + tremble)), wide: wide * CGFloat(Ease.mix(0.2, 1, near)))
        face.ride(crest, curled: isCurled, at: board, tail != nil ? (ending == .suffered ? .gleeful : .hurt) : squeeze > 0.33 ? .startled : left < 0.4 ? .gleeful : .sly, dt, calm: s.isCalm, nook: nook)
        if t > -0.4, tail == nil, air.every(1 / 7, from: -0.4) { s.fx.drip(Sprite.dripWater, at: CGPoint(x: foot.x + .random(in: -0.45 ... 0.45) * s.table.window.width, y: foot.y + 330 * u * CGFloat(0.7 + 0.4 * up)), size: 1.1) }
    }
    /// The ring asks for a finger and closes while it stays down: tight and golden it is exactly when the water breaks, so nobody lets go before. The hands hold on harder and harder.
    private func clasp(_ dt: Double) {
        let u = s.unit, t = air.now, had = isHolding
        if tail == nil, dt > 0 { squeeze = s.table.defence?.grip ?? 0; isHolding = squeeze > 0; since = isHolding ? since ?? t : nil }
        let holds = tail.map { ending == .countered && $0.now < 1.15 } ?? isHolding, asks = t >= -0.5 && tail == nil, isFirm = holds && (squeeze >= 1 || tail != nil)
        if holds, grip.goal == 0, asks { s.play("hold", x: board.x, rate: 1.8) }
        if holds, asks { s.table.services.hold(.coming, strength: squeeze) } else if isHumming { s.table.services.release() }                                  // the rope hums in his hands, louder and louder
        isHumming = holds && asks
        // let go: the ring springs open, the hands slide off, and he is told once more
        if had, !isHolding, asks { slip = Beat(0); s.play("slip", x: board.x, volume: 0.5); s.table.services.feel(.flaw); s.order(Say.Match.wave, .wave, hold: window - t + 0.3, always: true) { [self] in over(34) } }
        if isFirm, firm == nil { firm = Beat(0); s.play("rung_4", x: board.x, volume: 0.7); s.table.services.feel(.thud); s.fx.burst(.impact, at: board, power: 1.3, inFront: true) }
        if !isFirm { firm = nil }
        grip.goal = holds ? 1 : 0; grip.step(dt)
        let snap = firm.map { exp(-$0.now * 9) } ?? 0, strain = !holds || tail != nil ? 0 : 0.15 + 0.85 * squeeze, open = slip.map { exp(-$0.now * 7) * cos($0.now * 26) } ?? 0
        ring.isHidden = t < -0.5 || (tail?.now ?? 0) > 0.25
        let beat = 1 + 0.09 * sin(t * 12) * s.swing, come = s.isCalm ? 1 : Ease.back(Ease.clamp((t + 0.5) / 0.25))
        ring.color = Palette.yellow; ring.colorBlendFactor = firm != nil ? 1 : CGFloat(squeeze * 0.8)
        ring.position = knot; ring.setScale(1.4 * u * CGFloat(come * (isHolding ? 1.05 - 0.2 * squeeze + 0.22 * snap * s.swing : beat + 0.24 * open * s.swing))); ring.zRotation = firm == nil ? CGFloat(t * 0.5 * s.swing) : ring.zRotation
        ring.alpha = CGFloat(Ease.ramp(t, -0.5, -0.4) * (1 - Ease.ramp(tail?.now ?? 0, 0, 0.25)))
        let v = max(0, grip.value), shake = CGFloat(strain * s.swing); hands.isHidden = v < 0.03 || t < -0.5; hands.alpha = CGFloat(Ease.clamp(v * 1.6))
        hands.position = s.shift(board, CGFloat(sin(t * 61)) * 3.5 * shake, -34 + CGFloat(sin(t * 47)) * 3 * shake - 8 * shake - (holds ? 0 : 26 * CGFloat(1 - v))); hands.zRotation = CGFloat(sin(t * 53)) * 0.014 * shake
        hands.xScale = u * CGFloat(s.isCalm ? 1 : 1.5 - 0.5 * v - 0.05 * strain); hands.yScale = u * CGFloat(s.isCalm ? 1 : 1.5 - 0.5 * v + 0.06 * strain)
        // it costs him sweat
        if tail == nil, squeeze > 0.4, air.every(0.13, from: -0.5) { let x: CGFloat = Bool.random() ? 1 : -1; s.fx.drip(Sprite.dripWater, at: s.shift(board, x * .random(in: 190 ... 270), .random(in: 20 ... 90)), size: 0.8, inFront: true) }
    }
    private func crash(_ k: Beat) {
        let t = k.now - fall, isHeld = ending == .countered
        if k.hits(fall) {
            if !isHeld { s.struck(.me, .wave) }
            s.play("roller_hit", volume: isHeld ? 0.8 : 1); if isHeld { s.table.services.feel(.thud) }
            s.fx.breaker(at: s.shift(foot, 0, -10), wide: s.table.window.width, power: isHeld ? 0.8 : 1.15)
        }
        if isHeld, k.hits(fall + 0.3) { s.play("clash", x: board.x, volume: 0.7); s.table.services.feel(.gold); s.fx.shout(s.table.say(isClose ? Say.Joke.closeOne : Say.Match.steady), .great, hold: 0.7) { [self] in (over(40), []) }; s.fx.burst(.spark, at: s.shift(board, 0, 40), power: 1.1, inFront: true) }
        water.isHidden = t < 0; pools.isHidden = t < 0; if t >= 0 { pour(t, isHeld) }
        isOver = t > 1.6
    }
    /// Over the counter it goes, as a sheet that creeps down to my feet and then runs off over the front edge. Held, it does not get that far: it is drawn back over the rail. Both leave puddles.
    private func pour(_ t: Double, _ isHeld: Bool) {
        let u = s.unit, high = s.edge / 570, goes = isHeld ? Self.back : 0.44, off = Ease.ramp(t, goes, goes + 0.2), moves = CGFloat(s.isCalm ? 0 : off * off), isLow = !isHeld && t >= 0.16
        water.show(Sprite.roller[isLow ? 3 : 2]); water.isHidden = off >= 1; water.xScale = wide; water.zRotation = isHeld ? 0 : 0.05 * moves
        water.yScale = high * (isLow ? 1 : (isHeld ? 0.62 : 0.8) + 0.25 * CGFloat(Ease.ramp(t, 0, 0.16))) * (isHeld ? 1 - moves : 1)
        water.position = CGPoint(x: foot.x, y: foot.y - (isLow ? CGFloat(Ease.ramp(t, 0.16, 0.5)) * 34 * u + moves * (s.edge + 30 * u) : 0))
        water.alpha = CGFloat((isHeld ? 0.85 : 1) * (s.isCalm ? Ease.ramp(t, 0, 0.1) * (1 - off) : 1))
        pools.position = foot; pools.xScale = wide; pools.yScale = high; pools.alpha = CGFloat((isHeld ? 0.7 : 1) * Ease.ramp(t, goes, goes + 0.1) * (1 - Ease.ramp(t, isHeld ? 0.5 : 0.9, isHeld ? 1.1 : 1.6)))
    }
}

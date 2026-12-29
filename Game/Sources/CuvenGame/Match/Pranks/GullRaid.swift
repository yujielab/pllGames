import CuvenCore
import SpriteKit

/// Nabs comes for my best patty: flies over from the other shop, hangs greedily above it, is swatted flat or gets away with it.
final class GullRaid: Caper {
    let kind = Prank.gull, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let bird = Sprite.gullFly[0].node(z: 3), shadow = Sprite.gullShadow.node(z: 1), ring = Sprite.stars[0].node(z: 4), prey = Sprite.meatDone.node(z: 2.5), swatter = Swatter()
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// Where he hangs, softly following what he is after.
    private var x = Spring(0, frequency: 2.2, damping: 0.55), y = Spring(0, frequency: 2.6, damping: 0.45)
    private var hasLeft = false, isHanging = false, looksRight = false, loot: Kitchen.Loot?, place = CGPoint.zero
    /// Where he was when it was decided.
    private var last = CGPoint.zero
    /// His middle, seen from the patty in his claws.
    private var grip: CGPoint { s.shift(place, looksRight ? -16 : 16, 159) }

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age)
        for n in [shadow, bird, ring, prey, swatter.node] { node.addChild(n) }
        ring.isHidden = true; prey.isHidden = true
        s.play("gull_call_0", x: s.shop.x, volume: 0.7)
    }
    var target: CGPoint? { tail == nil && air.now > -0.35 ? CGPoint(x: bird.position.x, y: bird.position.y - 40 * s.unit) : nil }
    var isDecided: Bool { tail != nil }
    func strike() { air.jump(to: 0) }
    func layout() { if tail != nil { isOver = true }; isHanging = false }
    func end(_ e: Ending) {
        guard tail == nil else { return }
        ending = e; tail = Beat(0); last = bird.position; s.fx.hush(.prank)
        if e == .suffered { loot = s.table.loot; look() }
    }

    /// Where the thing lies that he has an eye on.
    private func look() {
        switch loot {
        case .spot(let i): place = s.table.point(.spot(i))
        case .tray: place = s.table.point(.tray)
        case .layer: place = s.table.point(.burgerTop)
        case nil: place = s.table.point(.board)
        }
    }
    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        if tail == nil { loot = s.table.kitchen.loot(except: s.table.guarded); look() }
        guard let t = tail else { air.now < -0.12 && !isHanging ? fly() : hang(dt); return }
        if ending == .countered { beaten(t) } else if t.now < 0.45 { grab(t) } else { away(t) }
    }
    /// He hangs a little beside the patty, so that his feet are above it.
    private var perch: CGPoint { s.shift(place, looksRight ? -16 : 16, 172) }
    /// His face stays in the window: at the edge he looks the other way.
    private func face() {
        let w = s.table.window, long = 185 * s.unit
        if place.x - long < w.safe.left { looksRight = true } else if place.x + long > w.width - w.safe.right { looksRight = false }
    }
    private var door: CGPoint { s.door(to: place.x) }

    private func fly() {
        let u = s.unit, t = air.now, flight = s.flight(), g = s.glide(Ease.clamp(1 + (t + 0.12) / (flight - 0.12))), p = g.way, side: CGFloat = place.x < s.shop.x ? 1 : -1
        let way = Arc(a: door, b: s.shift(door, -190 * side, 300), c: s.shift(perch, 380 * side, 420), d: s.shift(perch, 0, 70)).below(s.roof)
        bird.position = way.at(Ease.inOut(p) * 0.4 + p * 0.6); looksRight = side < 0
        bird.play(Sprite.gullFly, t + 9, fps: s.isCalm ? 5 : 12); bird.squash(u * CGFloat(Ease.mix(Scenery.far, 1, pow(p, 1.7)) * (s.isCalm ? 1 : Ease.back(Ease.ramp(t, -flight, -flight + 0.16)))), 0, flipped: looksRight)
        if !hasLeft { hasLeft = true; s.fx.burst(.puff, at: door, power: 0.9) }
        bird.zRotation = CGFloat(sin(p * .pi)) * 0.3 * side; bird.alpha = g.veil
        shadow.position = CGPoint(x: Ease.mix(bird.position.x, place.x, 0.7), y: Ease.mix(s.edge - 20 * u, place.y, p)); shadow.alpha = CGFloat(Ease.ramp(p, 0.35, 1)) * 0.9 * g.veil; shadow.setScale(u * CGFloat(0.5 + 0.7 * p))
        x.jump(to: bird.position.x); y.jump(to: bird.position.y); y.velocity = -900 * Double(u) * s.swing
        if air.hits(-1.62) { s.play("incoming", x: place.x) }
        if air.hits(-0.55) { s.play("gull_flap", x: place.x) }
    }
    private func hang(_ dt: Double) {
        let u = s.unit, t = air.now, window = s.table.defence?.window ?? 1.5
        if !isHanging {
            isHanging = true; if x.value == 0 { x.jump(to: perch.x); y.jump(to: perch.y) }
            s.call(Say.Match.gull, (place.x < s.table.window.width / 2) != s.table.layout.isMirrored ? .griddle : .crates, hold: max(0.4, window - t + 0.3), beside: CGRect(x: perch.x - 150 * u, y: perch.y - 150 * u, width: 300 * u, height: 370 * u))
        }
        // the nearer the end, the lower and the greedier; he draws back, then he drops on the patty and has it exactly when the time is up
        let greed = Ease.clamp(t / window), wind = Ease.ramp(t, window - min(0.36, window * 0.4), window - 0.13), dive = Ease.into(Ease.ramp(t, window - 0.11, window)) * s.swing
        x.goal = Double(perch.x); y.goal = Double(perch.y) + Double(u) * (52 * (1 - greed) + 50 * wind * s.swing); x.step(dt); y.step(dt)
        if abs(x.velocity) > 260 * Double(u) { looksRight = x.velocity > 0 }
        face(); let flap = sin(t * 13) * s.swing * (1 - wind)
        bird.position = CGPoint(x: Ease.mix(x.value, grip.x, dive), y: Ease.mix(y.value + flap * 7 * Double(u), grip.y, dive)); bird.alpha = 1
        bird.play(Sprite.gullHover, t + 9, fps: s.isCalm ? 4 : 8 + 6 * greed); bird.squash(u, (-0.1 * wind + 0.02 * flap) * s.swing, flipped: looksRight); bird.zRotation = CGFloat(sin(t * 6.5) * 0.05 * s.swing * (1 - wind))
        shadow.position = place; shadow.alpha = 0.9; shadow.setScale(u * CGFloat(1.2 - 0.25 * greed))
        if t < window - 0.3, air.every(1.3, from: 0.4) { s.play("gull_flap", x: place.x, volume: 0.6) }
        if air.every(0.42, from: 0.2) { s.fx.drip(Sprite.dripWater, at: s.shift(bird.position, looksRight ? 92 : -92, -58)) }
    }

    /// He has it: feet closed, he hangs there grinning for a moment.
    private func grab(_ t: Beat) {
        let u = s.unit, k = t.now
        if t.hits(0) {
            s.play("gull_steal", x: place.x); s.fx.burst(.dust, at: place, power: 0.8)
            if case .layer(let f)? = loot { s.fx.burst(.crumbs(f), at: place) } else if loot != nil { s.fx.burst(.crumbs(.patty), at: place) }
        }
        let up = Ease.back(Ease.clamp(k / 0.3), 2) * 40
        bird.position = CGPoint(x: Ease.mix(last.x, grip.x, Ease.clamp(k / 0.05)), y: Ease.mix(last.y, grip.y, Ease.clamp(k / 0.05)) + up * Double(u))
        bird.play(carries, k, fps: s.isCalm ? 5 : 10); bird.zRotation = CGFloat(sin(k * 30) * 0.05 * s.swing); bird.squash(u, 0.2 * exp(-k * 9) * cos(k * 34) * s.swing, flipped: looksRight)
        carry(); shadow.position = place
    }
    /// Off to his master with a laugh.
    private func away(_ t: Beat) {
        let u = s.unit, g = s.glide(Ease.clamp((t.now - 0.45) / 1.15)), p = g.way, side: CGFloat = place.x < s.shop.x ? 1 : -1, start = s.shift(place, side > 0 ? -16 : 16, 199)
        let way = Arc(a: start, b: s.shift(start, -120 * side, 260), c: s.shift(door, -190 * side, 260), d: door).below(s.roof)
        bird.position = way.at(max(0, Ease.windUp(p, 0.6) * 0.5 + p * 0.5)); bird.play(carries, t.now, fps: s.isCalm ? 5 : 10); looksRight = side > 0
        bird.squash(u * CGFloat(Ease.mix(1, Scenery.far, Ease.out(p))), 0, flipped: looksRight); bird.zRotation = CGFloat(sin(t.now * 9) * 0.08 * s.swing); bird.alpha = g.veil
        if t.hits(0.5) { s.play("gull_call_1", x: bird.position.x) }
        if t.hits(1.56) { s.fx.burst(.puff, at: door, power: 0.9) }
        carry(); shadow.alpha = CGFloat(0.9 * (1 - Ease.ramp(t.now, 0.45, 0.8))); isOver = t.now >= 1.6
    }
    /// The patty is drawn into his claws; any other layer hangs under them, and without loot he has an old boot.
    private var carries: [Sprite] { if case .layer(let f)? = loot, f != .patty { Sprite.gullHover } else { loot == nil ? Sprite.gullSulk : Sprite.gullGrab } }
    private func carry() {
        guard case .layer(let f)? = loot, f != .patty else { prey.isHidden = true; return }
        let k = abs(bird.yScale); prey.isHidden = false; prey.show(f.carried); prey.position = CGPoint(x: bird.position.x, y: bird.position.y - 165 * k); prey.setScale(k); prey.alpha = bird.alpha
    }

    /// Smack: flat as a pancake, slides down, comes to and staggers off, over the hot iron on tiptoe.
    private func beaten(_ t: Beat) {
        let u = s.unit, k = t.now - Swatter.hit, floor = CGPoint(x: last.x, y: place.y + 26 * u)
        swatter.show(t.now, at: CGPoint(x: last.x, y: last.y + CGFloat(Ease.ramp(k, 0, 0.1)) * (floor.y - last.y)), scale: u, flipped: s.table.layout.isMirrored)
        if k < 0 { bird.show(Sprite.gullHover[0]); bird.squash(u, -0.12 * s.swing, flipped: looksRight); return }
        if t.hits(Swatter.hit) {
            s.play("gull_swat", x: last.x); s.table.services.feel(.heavy); s.fx.flash(alpha: 0.35, duration: 0.12)
            s.fx.burst(.impact, at: last, power: 1.4, inFront: true); s.fx.burst(.feathers, at: last, power: 1.2, inFront: true); s.fx.burst(.stars, at: last, inFront: true)
        }
        if t.hits(Swatter.hit + 0.1) { s.fx.burst(.dust, at: s.shift(floor, 0, -20), power: 1.3) }
        if k < 0.85 {
            let slide = Ease.into(Ease.ramp(k, 0.38, 0.82)) * 46
            bird.show(.gullFlat); bird.zRotation = 0; bird.position = CGPoint(x: last.x, y: Ease.mix(last.y, floor.y, Ease.into(Ease.clamp(k / 0.1)))); bird.position.y -= CGFloat(slide) * u
            bird.squash(u, 0.25 * exp(-k * 10) * cos(k * 40) * s.swing, flipped: looksRight)
            ring.isHidden = k < 0.14; ring.play(Sprite.stars, k, fps: s.isCalm ? 3 : 8); ring.setScale(u); ring.position = s.shift(bird.position, 0, 82)
            shadow.position = s.shift(bird.position, 0, -16); shadow.alpha = 0.6; return
        }
        let w = k - 0.85, g = s.glide(Ease.clamp(w / 1.5)), p = g.way, isLeft = floor.x < s.table.window.width / 2, end: CGFloat = isLeft ? -150 * u : s.table.window.width + 150 * u
        ring.isHidden = true; bird.play(Sprite.gullDizzy, w, fps: s.isCalm ? 3 : 6)
        let hop = abs(sin(w * 9)) * 16 * s.swing
        bird.position = CGPoint(x: Ease.mix(floor.x, end, Ease.into(p) * 0.5 + p * 0.5), y: floor.y + (104 + hop) * Double(u)); bird.alpha = g.veil
        bird.zRotation = CGFloat(sin(w * 7) * 0.16 * s.swing); bird.squash(u, -0.3 * exp(-w * 8) * cos(w * 26) * s.swing, flipped: !isLeft)
        shadow.position = CGPoint(x: bird.position.x, y: floor.y - 32 * u); shadow.alpha = 0.7 * g.veil
        if t.hits(0.92) { s.play("stun", x: floor.x, volume: 0.7) }
        if t.hits(1.25) || t.hits(1.6) || t.hits(1.95) { s.fx.burst(.puff, at: s.shift(shadow.position, 0, 10), power: 0.7) }
        isOver = w >= 1.5
    }
}

extension Food {
    /// How it looks when something carries it off.
    var carried: Sprite {
        switch self {
        case .lettuce: .loadLettuce
        case .tomato: .loadTomato
        case .onion: .loadOnion
        case .pickles: .loadPickles
        case .cheddar: .loadCheddar
        case .egg: .loadEgg
        case .ketchup: .loadKetchup
        case .house: .loadHouse
        case .mustard: .loadMustard
        case .patty: .loadPatty
        }
    }
}

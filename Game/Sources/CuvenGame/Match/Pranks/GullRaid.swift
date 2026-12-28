import CuvenCore
import SpriteKit

/// Nabs comes for my best patty: flies over from the other shop, hangs greedily above it, is swatted flat or gets away with it.
final class GullRaid: Caper {
    let kind = Prank.gull, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let bird = Sprite.gullFly[0].node(z: 3), shadow = Sprite.gullShadow.node(z: 1), hand = Sprite.swat[0].node(z: 5), ring = Sprite.stars[0].node(z: 4), prey = SKSpriteNode(texture: nil, size: .zero)
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// Where he hangs, softly following the best patty.
    private var x = Spring(0, frequency: 2.2, damping: 0.55), y = Spring(0, frequency: 2.6, damping: 0.45)
    private var isHanging = false, loot: Kitchen.Loot?, place = CGPoint.zero, looksRight = false
    private var last = CGPoint.zero

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age)
        for n in [shadow, bird, ring, hand, prey] { node.addChild(n) }
        ring.isHidden = true; hand.isHidden = true; prey.isHidden = true; prey.zPosition = 2.5
        s.play("gull_call_0", x: s.shop.x, volume: 0.7)
    }
    var target: CGPoint? { tail == nil && air.now > -0.35 ? CGPoint(x: bird.position.x, y: bird.position.y - 60 * s.unit) : nil }
    func strike() { air.jump(to: 0) }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0); last = bird.position }

    /// The patty he has an eye on. He changes his mind when it is gone.
    private func look() {
        guard tail == nil else { return }
        let l = s.table.kitchen.loot(); loot = l
        switch l {
        case .spot(let i): place = s.table.point(.spot(i))
        case .tray: place = s.table.point(.tray)
        case .layer: place = s.table.point(.burgerTop)
        case nil: place = s.table.point(.board)
        }
    }
    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt); look()
        if let t = tail { ending == .countered ? beaten(t) : away(t) } else { hunt(dt) }
    }

    private func hunt(_ dt: Double) {
        let u = s.unit, t = air.now, window = s.table.defence?.window ?? 1.5, perch = CGPoint(x: place.x + 14 * u, y: place.y + 166 * u)
        if t < -0.12, !isHanging {
            let p = Ease.clamp(1 + (t + 0.12) / (s.flight - 0.12)), side: CGFloat = place.x < s.shop.x ? 1 : -1
            let way = Arc(a: s.shift(s.shop, 0, 30), b: s.shift(s.shop, -300 * side, 330), c: s.shift(perch, 380 * side, 420), d: s.shift(perch, 0, 70)), k = Ease.inOut(p) * 0.4 + p * 0.6
            bird.position = way.at(k); looksRight = side < 0
            bird.play(Sprite.gullFly, t + 9, fps: 12); bird.squash(u * CGFloat(Ease.mix(Double(Scenery.far), 1, pow(p, 1.7))), 0, flipped: looksRight)
            bird.zRotation = CGFloat(sin(p * .pi)) * 0.3 * side; bird.alpha = CGFloat(Ease.ramp(p, 0, 0.08))
            shadow.position = CGPoint(x: Ease.mix(bird.position.x, place.x, 0.7), y: Ease.mix(s.edge - 20 * u, place.y, p)); shadow.alpha = CGFloat(Ease.ramp(p, 0.35, 1)) * 0.9; shadow.setScale(u * CGFloat(0.5 + 0.7 * p))
            x.jump(to: bird.position.x); y.jump(to: bird.position.y); y.velocity = -900 * Double(u)
            if air.hits(-1.62) { s.play("incoming", x: place.x) }
            if air.hits(-0.55) { s.play("gull_flap", x: place.x) }
            return
        }
        if !isHanging { isHanging = true; s.fx.shout(s.table.say(Say.Match.gull), at: s.call, .prank, hold: window + 0.1) }
        // the nearer the end, the lower and the greedier; a short wind-up before he dives
        let greed = Ease.clamp(t / window), wind = Ease.ramp(t, window - 0.26, window - 0.06)
        x.goal = Double(perch.x); y.goal = Double(perch.y) + Double(u) * (46 * (1 - greed) + 44 * wind); x.step(dt); y.step(dt)
        if abs(x.velocity) > 260 * Double(u) { looksRight = x.velocity > 0 }
        bird.position = CGPoint(x: x.value, y: y.value + sin(t * 13) * 7 * Double(u)); bird.alpha = 1
        bird.play(Sprite.gullHover, t + 9, fps: 8 + 6 * greed); bird.squash(u, CGFloat(-0.08 * wind + 0.02 * sin(t * 13)), flipped: looksRight); bird.zRotation = CGFloat(sin(t * 6.5)) * 0.05
        shadow.position = place; shadow.alpha = 0.9; shadow.setScale(u * CGFloat(1.2 - 0.25 * greed))
        if air.hits(window * 0.45) { s.play("gull_flap", x: place.x, volume: 0.7) }
        if air.hits(0.35) || air.hits(0.8) { s.fx.burst(.water, at: s.shift(bird.position, looksRight ? 70 : -70, -70), power: 0.4) }
    }

    private func away(_ t: Beat) {
        let u = s.unit, grip = CGPoint(x: place.x + 16 * u, y: place.y + 159 * u)
        if t.hits(0) { s.play("gull_steal", x: place.x) }
        if t.hits(0.07) { s.fx.burst(.dust, at: place, power: 0.8); if loot != nil { s.fx.burst(.crumbs(.patty), at: place) } }
        let carries: [Sprite] = switch loot { case .layer(let f) where f != .patty: Sprite.gullHover; case nil: Sprite.gullSulk; default: Sprite.gullGrab }
        if case .layer(let f)? = loot, f != .patty { prey.show(f.carried); prey.isHidden = t.now < 0.07 }
        if t.now < 0.07 { let k = t.now / 0.07; bird.position = CGPoint(x: Ease.mix(last.x, grip.x, k), y: Ease.mix(last.y, grip.y, k)); bird.squash(u, -0.12, flipped: looksRight) }
        else if t.now < 0.42 {
            let k = t.now - 0.07; bird.play(carries, k, fps: 10)
            bird.position = CGPoint(x: grip.x, y: grip.y + CGFloat(Ease.out(k / 0.35)) * 34 * u); bird.squash(u, CGFloat(0.2 * exp(-k * 9) * cos(k * 34)), flipped: looksRight); bird.zRotation = CGFloat(sin(k * 30)) * 0.05
        } else {
            let p = Ease.clamp((t.now - 0.42) / 1.15), side: CGFloat = place.x < s.shop.x ? 1 : -1, start = CGPoint(x: grip.x, y: grip.y + 34 * u)
            let way = Arc(a: start, b: s.shift(start, -120 * side, 260), c: s.shift(s.shop, -260 * side, 330), d: s.shift(s.shop, 0, 20)), k = Ease.windUp(p, 0.6) * 0.5 + p * 0.5
            bird.position = way.at(max(0, k)); bird.play(carries, t.now, fps: 10); looksRight = side > 0
            bird.squash(u * CGFloat(Ease.mix(1, Double(Scenery.far), Ease.out(p))), 0, flipped: looksRight); bird.zRotation = CGFloat(sin(t.now * 9)) * 0.08; bird.alpha = CGFloat(1 - Ease.ramp(p, 0.92, 1))
            if t.hits(0.46) { s.play("gull_call_1", x: bird.position.x) }
            if p >= 1 { isOver = true }
        }
        prey.position = CGPoint(x: bird.position.x, y: bird.position.y - 165 * abs(bird.yScale)); prey.setScale(abs(bird.yScale)); prey.alpha = bird.alpha
        shadow.position = place; shadow.alpha = CGFloat(0.9 * (1 - Ease.ramp(t.now, 0.42, 0.8)))
    }

    private func beaten(_ t: Beat) {
        let u = s.unit, hit = 0.07, floor = CGPoint(x: last.x, y: place.y + 26 * u)
        if t.now < hit {                                                                      // he sees it coming
            hand.isHidden = false; hand.show(Sprite.swat[0]); hand.setScale(u * 0.8); hand.position = last; bird.show(Sprite.gullHover[0]); bird.squash(u, -0.1, flipped: looksRight); return
        }
        if t.hits(hit) {
            s.play("gull_swat", x: last.x); s.fx.burst(.feathers, at: last, power: 1.2, inFront: true); s.fx.burst(.impact, at: last, power: 1.2, inFront: true); s.fx.burst(.stars, at: last, inFront: true); s.fx.flash(alpha: 0.35, duration: 0.12)
        }
        let k = t.now - hit
        if k < 0.12 { hand.show(Sprite.swat[1]) } else if k < 0.3 { hand.show(Sprite.swat[2]) }
        hand.position = CGPoint(x: last.x, y: last.y + CGFloat(Ease.ramp(k, 0, 0.1)) * (floor.y - last.y)); hand.alpha = CGFloat(1 - Ease.ramp(k, 0.24, 0.34)); hand.isHidden = k > 0.34
        if t.hits(hit + 0.1) { s.fx.burst(.dust, at: s.shift(floor, 0, -20), power: 1.3) }
        if k < 0.72 {                                                                         // flat as a pancake
            let fall = Ease.into(Ease.clamp(k / 0.1)); bird.show(.gullFlat); bird.zRotation = 0
            bird.position = CGPoint(x: last.x, y: Ease.mix(last.y, floor.y, fall) - 18 * u * CGFloat(Ease.ramp(k, 0.4, 0.72))); bird.squash(u, CGFloat(0.25 * exp(-k * 10) * cos(k * 40)), flipped: looksRight)
            ring.isHidden = k < 0.14; ring.play(Sprite.stars, k, fps: 8); ring.setScale(u); ring.position = s.shift(bird.position, 0, 82)
            shadow.position = s.shift(floor, 0, -16); shadow.alpha = 0.6
        } else {                                                                              // up again, and off to the nearest side
            let w = k - 0.72, p = Ease.clamp(w / 1.5), left = floor.x < s.table.window.width / 2, end: CGFloat = left ? -150 * u : s.table.window.width + 150 * u
            ring.isHidden = true; bird.play(Sprite.gullDizzy, w, fps: 6)
            let hop = abs(sin(w * 9)) * 14, pop = 0.3 * exp(-w * 8) * cos(w * 26)
            bird.position = CGPoint(x: Ease.mix(floor.x, end, Ease.into(p) * 0.5 + p * 0.5), y: floor.y + (110 + hop + 20 * p) * Double(u)); bird.zRotation = CGFloat(sin(w * 7)) * 0.16; bird.squash(u, CGFloat(-pop), flipped: !left)
            shadow.position = CGPoint(x: bird.position.x, y: floor.y - 26 * u); shadow.alpha = 0.7
            if t.hits(hit + 0.75) { s.play("stun", x: floor.x, volume: 0.7) }
            if p >= 1 { isOver = true }
        }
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
        case .patty: .meatDone
        }
    }
}

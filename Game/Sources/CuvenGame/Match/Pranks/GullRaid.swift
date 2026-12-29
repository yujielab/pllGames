import CuvenCore
import SpriteKit

/// Nabs comes for my best patty: flies over from the other shop, hangs greedily above it, is swatted flat or gets away with it.
final class GullRaid: Caper {
    let kind = Prank.gull, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let bird = Sprite.gullFly[0].node(z: 3), shadow = Sprite.gullShadow.node(z: 1), ring = Sprite.stars[0].node(z: 4), prey = Sprite.meatDone.node(z: 2.5), swatter = Swatter()
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// Seconds of the flight that had already passed when I heard of him.
    private let born: Double
    /// Where he hangs, softly following what he is after.
    private var x = Spring(0, frequency: 2.2, damping: 0.55), y = Spring(0, frequency: 2.6, damping: 0.45)
    private var isOut = false, isHanging = false, looksRight = false, loot: Kitchen.Loot?, place = CGPoint.zero
    /// A finger has come too early: how far he has hopped aside (0...1), to which side, and since when he makes a face at it.
    private var hop = Spring(0, frequency: 3.4, damping: 0.5), aside: CGFloat = 1, tease: Beat?
    /// Where he was when it was decided, and where he comes to rest.
    private var last = CGPoint.zero, rest = CGPoint.zero
    private(set) var hasLeft = false
    /// His middle, seen from the patty in his claws.
    private var grip: CGPoint { s.shift(place, looksRight ? -16 : 16, 159) }

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); born = age
        for n in [shadow, bird, ring, prey, swatter.node] { node.addChild(n) }
        ring.isHidden = true; prey.isHidden = true
    }
    var middle: CGPoint { bird.position }
    var size: CGFloat { abs(bird.yScale) }
    /// The glove follows him down: before he hangs there it would point at the patty with its star.
    var cue: (gesture: ShowingHand.Gesture, at: CGPoint)? {
        guard tail == nil, tease == nil, air.now > -0.45 else { return nil }
        let k = CGFloat(Ease.ramp(air.now, -0.2, 0.05)), a = s.shift(bird.position, 0, -20), b = s.shift(perch, 0, -20)
        return (.tap, CGPoint(x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k))
    }
    /// From the moment he has left the other shop: whoever is too early sees him dodge.
    var target: CGPoint? { tail == nil && air.now > 0.1 - s.flight() ? CGPoint(x: bird.position.x, y: bird.position.y - 40 * size) : nil }
    var rebound: CGPoint? { ending == .countered && tail?.hits(Swatter.hit) == true ? last : nil }
    var isDecided: Bool { tail != nil }
    func strike() { air.jump(to: 0) }
    func layout() { if tail != nil { isOver = true }; isHanging = false; x.jump(to: 0) }
    func end(_ e: Ending) {
        guard tail == nil else { return }
        ending = e; tail = Beat(0); last = bird.position; s.fx.hush(.prank)
        if e == .suffered { loot = s.table.loot; look() } else { rest = bed }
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
        guard let t = tail else { air.now < -0.12 && !isHanging ? fly() : hang(dt); dodge(dt); return }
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
        if !isOut { isOut = true; s.fx.burst(.puff, at: door, power: 0.9) }
        bird.zRotation = CGFloat(sin(p * .pi)) * 0.3 * side; bird.alpha = g.veil
        shadow.position = CGPoint(x: Ease.mix(bird.position.x, place.x, 0.7), y: Ease.mix(s.edge - 20 * u, place.y, p)); shadow.alpha = CGFloat(Ease.ramp(p, 0.35, 1)) * 0.9 * g.veil; shadow.setScale(u * CGFloat(0.5 + 0.7 * p))
        x.jump(to: bird.position.x); y.jump(to: bird.position.y); y.velocity = -900 * Double(u) * s.swing
        if air.hits(born + 0.9) { s.play("gull_call_0", x: bird.position.x, volume: 0.9) }                 // over there it has sounded already
        if air.hits(-1.62) { s.play("incoming", x: place.x) }
        if air.hits(-0.6) { s.play("gull_flap", x: place.x); s.table.services.feel(.coming) }
    }
    private func hang(_ dt: Double) {
        let u = s.unit, t = air.now, window = s.table.defence?.window ?? 1.5
        if !isHanging {
            isHanging = true
            if !s.knows(.gull) { s.call(Say.Match.gull, hold: max(0.4, window - t + 0.3)) { [self] in ((place.x < s.table.window.width / 2) != s.table.layout.isMirrored ? .griddle : .crates, CGRect(x: perch.x - 150 * s.unit, y: perch.y - 150 * s.unit, width: 300 * s.unit, height: 370 * s.unit)) } }
        }
        // the nearer the end, the lower and the greedier; he draws back, then he drops on the patty and has it exactly when the time is up
        let greed = Ease.clamp(t / window), wind = Ease.ramp(t, window - min(0.36, window * 0.4), window - 0.13), dive = Ease.into(Ease.ramp(t, window - 0.11, window)) * s.swing
        x.goal = Double(perch.x); y.goal = Double(perch.y) + Double(u) * (52 * (1 - greed) + 50 * wind * s.swing); if x.value == 0 { x.jump(to: x.goal); y.jump(to: y.goal) }; x.step(dt); y.step(dt)
        if abs(x.velocity) > 260 * Double(u) { looksRight = x.velocity > 0 }
        face(); let flap = sin(t * 13) * s.swing * (1 - wind)
        bird.position = CGPoint(x: Ease.mix(x.value, grip.x, dive), y: Ease.mix(y.value + flap * 7 * Double(u), grip.y, dive)); bird.alpha = 1
        bird.play(Sprite.gullHover, t + 9, fps: s.isCalm ? 4 : 8 + 6 * greed); bird.squash(u, (-0.1 * wind + 0.02 * flap) * s.swing, flipped: looksRight); bird.zRotation = CGFloat(sin(t * 6.5) * 0.05 * s.swing * (1 - wind))
        shadow.position = place; shadow.alpha = 0.9; shadow.setScale(u * CGFloat(1.2 - 0.25 * greed))
        if t < window - 0.3, air.every(1.3, from: 0.4) { s.play("gull_flap", x: place.x, volume: 0.6) }
        if hop.goal == 0, air.every(0.42, from: 0.2) { s.fx.drip(Sprite.dripWater, at: s.shift(bird.position, looksRight ? 92 : -92, -58)) }
    }

    /// Missed! He hops out of the finger's way, sticks out his tongue at it for as long as nobody can hit him, and comes back.
    private func dodge(_ dt: Double) {
        let isSafe = s.table.defence?.isStartled ?? false, w = s.table.window, u = size, from = bird.position
        if isSafe, tease == nil {
            let left = from.x - w.safe.left, right = w.width - w.safe.right - from.x, need = 320 * u
            aside = right < need ? -1 : left < need ? 1 : (s.fx.shouts.order?.midX ?? 0) > from.x ? -1 : 1
            tease = Beat(0); s.fx.burst(.feathers, at: from, power: 0.5 * u / s.unit, inFront: true); s.fx.burst(.puff, at: from, power: 1.1 * u / s.unit)
        }
        if !isSafe { tease = nil }
        hop.goal = isSafe ? 1 : 0; hop.step(dt); tease?.step(dt)
        let k = CGFloat(hop.value * s.swing); bird.position = CGPoint(x: from.x + aside * 150 * u * k, y: min(max(from.y, s.roof), from.y + 70 * u * k))
        guard let t = tease else { return }
        looksRight = aside < 0; bird.play(Sprite.gullTease, t.now, fps: s.isCalm ? 3 : 9); bird.zRotation = CGFloat(sin(t.now * 19) * 0.09 * s.swing)
        bird.squash(abs(bird.yScale), -0.22 * exp(-t.now * 11) * s.swing, flipped: looksRight)
    }

    /// He has it: feet closed, he hangs there grinning for a moment.
    private func grab(_ t: Beat) {
        let u = s.unit, k = t.now
        if t.hits(0) {
            s.struck(.me, .gull); s.play("gull_steal", x: place.x); s.fx.burst(.dust, at: place, power: 0.8)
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
        carry(); shadow.alpha = CGFloat(0.9 * (1 - Ease.ramp(t.now, 0.45, 0.8))); isOver = t.now >= 1.6; hasLeft = isOver
    }
    /// The patty is drawn into his claws; any other layer hangs under them, and without loot he has an old boot.
    private var carries: [Sprite] { if case .layer(let f)? = loot, f != .patty { Sprite.gullHover } else { loot == nil ? Sprite.gullSulk : Sprite.gullGrab } }
    private func carry() {
        guard case .layer(let f)? = loot, f != .patty else { prey.isHidden = true; return }
        let k = abs(bird.yScale); prey.isHidden = false; prey.show(f.carried); prey.position = CGPoint(x: bird.position.x, y: bird.position.y - 165 * k); prey.setScale(k); prey.alpha = bird.alpha
    }

    /// Where he slides to when he has been hit: the next place on the iron without a patty, else its front edge. On the tray and on the board he stays where he is.
    private var bed: CGPoint {
        guard case .spot(let i)? = loot else { return place }
        let k = s.table.kitchen, l = s.table.layout, free = k.spots.indices.filter { k.spots[$0] == nil && $0 != i }.map { s.table.point(.spot($0)) }
        return free.min { hypot($0.x - place.x, $0.y - place.y) < hypot($1.x - place.x, $1.y - place.y) } ?? CGPoint(x: place.x, y: s.table.window.height - CGFloat(l.spots.map(\.maxY).max() ?? l.counterTop) + 6 * s.unit)
    }
    /// Smack: flat as a pancake. A third of a second later the patty is free again, after three quarters the whole kitchen: he pulls himself together
    /// and flutters over the rope into the sea. On the hot iron there may be more to laugh about, then `Match/Gags` takes him over.
    private func beaten(_ t: Beat) {
        let u = s.unit, k = t.now - Swatter.hit
        swatter.show(t.now, at: CGPoint(x: last.x, y: last.y + CGFloat(Ease.ramp(k, 0, 0.1)) * (place.y + 26 * u - last.y)), scale: u, flipped: s.table.layout.isMirrored)
        if k < 0 { bird.show(Sprite.gullHover[0]); bird.squash(u, -0.12 * s.swing, flipped: looksRight); return }
        if t.hits(Swatter.hit) {
            s.play("gull_swat", x: last.x); s.table.services.feel(.heavy); s.hit(at: last)
            s.fx.burst(.impact, at: last, power: 1.4, inFront: true); s.fx.burst(.feathers, at: last, power: 1.2, inFront: true); s.fx.burst(.stars, at: last, inFront: true)
        }
        if t.hits(Swatter.hit + 0.1) { s.fx.burst(.dust, at: s.shift(place, 0, 6), power: 1.3) }
        let slide = Ease.inOut(Ease.ramp(k, 0.15, 0.34)), floor = CGPoint(x: Ease.mix(last.x, rest.x, slide), y: Ease.mix(place.y, rest.y, slide) + 26 * Double(u))
        if k < Self.up {
            bird.show(.gullFlat); bird.zRotation = CGFloat(sin(slide * .pi) * 0.2 * s.swing) * (rest.x > last.x ? -1 : 1); bird.position = CGPoint(x: floor.x, y: Ease.mix(last.y, floor.y, Ease.into(Ease.clamp(k / 0.1))))
            bird.squash(u, 0.25 * exp(-k * 10) * cos(k * 40) * s.swing, flipped: looksRight)
            ring.isHidden = k < 0.14; ring.play(Sprite.stars, k, fps: s.isCalm ? 3 : 8); ring.setScale(u); ring.position = s.shift(bird.position, 0, 82)
            shadow.position = s.shift(bird.position, 0, -16); shadow.alpha = 0.6; return
        }
        // on the hot iron there may be more to laugh about
        let nest = s.shift(floor, 0, 104)
        if t.hits(Swatter.hit + Self.up), case .spot? = loot, s.table.encore(Exit(side: .me, kind: .gull, ending: .countered, place: nest, size: u, looksRight: looksRight)) { isOver = true; return }
        flee(t, k - Self.up, from: nest)
    }
    /// Seconds after the hit until he is on his feet again.
    private static let up = 0.45
    /// Up with a hop, wings everywhere, over the rope and into the water behind it.
    private func flee(_ t: Beat, _ k: Double, from a: CGPoint) {
        let u = s.unit, over = 0.3, wet = 0.65, side: CGFloat = s.gap.x > a.x ? 1 : -1, rope = CGPoint(x: a.x + (s.gap.x - a.x) * 0.45, y: s.edge + 190 * u), sea = CGPoint(x: s.gap.x, y: s.edge - 10 * u)
        ring.isHidden = true; shadow.isHidden = true
        if t.hits(Swatter.hit + Self.up) { s.play("gull_call_1", x: a.x, volume: 0.8, rate: 1.35); s.play("gull_flap", x: a.x, rate: 1.3); s.fx.burst(.puff, at: s.shift(a, 0, -110), power: 1.4); s.fx.burst(.feathers, at: a, power: 0.7) }
        if t.hits(Swatter.hit + Self.up + wet) { s.fx.burst(.splash, at: sea, power: 0.8); s.play("drop_wet", x: sea.x, volume: 0.7, rate: 0.9) }
        if s.isCalm { bird.show(Sprite.gullDizzy[0]); bird.position = a; bird.zRotation = 0; bird.squash(u, 0, flipped: side > 0); bird.alpha = CGFloat(1 - Ease.ramp(k, 0, over)); hasLeft = k >= over; isOver = k >= over; return }
        hasLeft = k >= over; isOver = k >= wet + 0.05; bird.isHidden = k >= wet
        if k < over { let p = Ease.out(k / over); bird.position = CGPoint(x: Ease.mix(a.x, rope.x, k / over), y: Ease.mix(a.y, rope.y, p)); bird.play(Sprite.gullHover, k, fps: 16) } else {
            let way = Arc.toss(rope, sea, high: 60 * u), p = Ease.ramp(k, over, wet); bird.position = way.at(p); bird.play(Sprite.gullDizzy, k, fps: 10); bird.zRotation = -side * CGFloat(p) * 2.6; bird.squash(u * CGFloat(1 - 0.3 * p), 0, flipped: side > 0); return
        }
        bird.zRotation = CGFloat(sin(k * 34) * 0.22); bird.squash(u, -0.24 * exp(-k * 9), flipped: side > 0)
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

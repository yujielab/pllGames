import CuvenCore
import SpriteKit

/// The bay behind my counter: sky, the rival's shop with its cook, the sea between us, and our own edge in front.
/// It hears what happens in the match and shows it on the water: every burger sends a swell across, and the water of the picture follows it.
public final class World: MatchPart {
    public let node = SKNode()
    private let table: Table, sky = BaySky(), light = BayLight(), shop: BayShop, sea = BaySea(), edge = BayEdge()
    private weak var rig: CameraRig?
    private var layers: [CameraRig.Layer] = [], wave: CameraRig.Layer?
    /// Clouds right before the lens. The camera dives through them at the start, then they are taken away.
    private var haze: [CameraRig.Layer] = []
    private var frame: BayFrame, water = Spring(0, frequency: 0.72, damping: 0.42)
    /// What swells on their way will still move. The picture waits for them.
    private var held = 0.0
    /// Seconds until my burger, which has just left the board, falls into the water. nil = none in the air.
    private var falling: Double?, rang = -9.0, isGoldNear = false
    private var soon: [(left: Double, run: () -> Void)] = [], time = 0.0, slap = 1.0, grin = false, end = -1.0, swell = 0.5

    public init(_ t: Table) { table = t; frame = BayFrame(t.window, t.layout); shop = BayShop(t.rival) }

    /// Puts the sheets of the bay into the rig, each at its own depth.
    public func mount(on rig: CameraRig) {
        self.rig = rig
        for (i, l) in sky.layers.enumerated() { layers.append(rig.add(l.node, depth: l.depth)); l.node.zPosition = CGFloat(i) }
        rig.node.addChild(light.node); light.node.zPosition = BaySky.behindLand; sea.back.addChild(light.sparks.node); light.sparks.node.zPosition = 0.6; shop.node.addChild(light.rays); light.rays.zPosition = -2; light.rays.position = CGPoint(x: 40, y: 90)
        for (n, d, z) in [(shop.node, 1, 20), (sea.back, 1.08, 40), (sea.crest, 1.1, 50), (sea.front, 1.5, 60)] as [(SKNode, Double, CGFloat)] { layers.append(rig.add(n, depth: d)); n.zPosition = z }
        wave = layers[layers.count - 2]; rig.node.addChild(edge.node); edge.node.zPosition = 70; rig.hold(edge.node, middle: .zero, unit: 1); rig.node.addChild(edge.awning); edge.awning.zPosition = 90
        for i in 0 ..< 3 { let n = SKNode(); n.zPosition = 75; n.addChild(Sprite.cloud[i].node(scale: [2.3, 2.6, 2.1][i])); haze.append(rig.add(n, depth: [1.7, 2.3, 2.9][i])) }
        rig.placed = { [sky] in sky.join() }
    }
    public func layout() {
        frame = BayFrame(table.window, table.layout); for l in layers { l.home = frame.sill }
        sky.layout(frame); light.layout(frame); sea.layout(frame); edge.layout(frame)
        for (i, p) in [CGPoint(x: -0.75, y: -0.62), CGPoint(x: 0.5, y: -0.95), CGPoint(x: -0.1, y: 0.9)].prefix(haze.count).enumerated() { haze[i].home = Opening(sill: frame.sill, half: frame.half).beneath(p, depth: haze[i].depth) }
    }

    public func update(_ real: Double) {
        let dt = real * pace(real); time += dt; later(dt); fall(dt)
        light.update(dt, isGolden: table.golden != nil || isGoldNear, isHighTide: table.isHighTide, isCalm: table.isCalm); sky.warm(light.glow)
        water.goal = max(-1, min(1, table.tide - held)); let t = water.step(dt)
        swell += ((table.isHighTide ? 0.85 : 0.5) + 0.35 * abs(t) - swell) * min(1, dt * 1.5)
        shop.cook.become(table.rival); sky.update(dt, wind: table.isHighTide ? 2.4 : 1); edge.update(dt, away: CGFloat(-(rig?.stance.y ?? 0)))
        shop.update(dt, tide: t, heave: swell, act: table.act, isCalm: table.isCalm)
        if sea.update(dt, tide: t, heave: swell) { crash(t) }
        wave?.depth = sea.wave.depth
        slapOver(dt, t); sign(dt); if table.clock > -2 || table.isCalm, !haze.isEmpty { for l in haze { rig?.remove(l) }; haze = [] }
        if !grin, table.clock > -2.5, table.clock < -1 { grin = true; shop.cook.feel(.gloats, for: 1.5) }
    }
    /// After a knock-out the bay stands still for a blink and then goes on in slow motion.
    private func pace(_ dt: Double) -> Double { guard end >= 0 else { return 1 }; end += dt; return end < 0.1 ? 0 : 0.32 + 0.68 * Ease.ramp(end, 0.9, 1.7) }
    private func later(_ dt: Double) { for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; for d in due { d.run() } }
    private func after(_ s: Double, _ run: @escaping () -> Void) { soon.append((s, run)) }

    // MARK: Water

    private func push(by side: Side, amount: Double, golden: Bool) {
        let isDud = amount < 0.005, size = min(1.3, 0.8 + 1.5 * amount), share = side == .me ? amount : -amount; held += share
        let land = { [weak self] in guard let self else { return }; held -= share; if abs(held) < 0.001 { held = 0 }; side == .me ? hits(amount) : arrives(amount) }
        if side == .me {
            // the burger may be in the air still, or in the water already, if the answer of the room took its time
            let k = amount < 0.12 ? 0 : amount < 0.22 ? 1 : 2, d = falling ?? (time - rang < 2 ? 0 : KitchenView.toWater); if time - rang > 2 { bell() }
            sea.send(Surge.Trip(from: frame.dive, to: CGPoint(x: 0, y: -76), start: 1.1 * size, end: 0.56 * size, duration: [0.9, 0.9, 0.95][k], delay: d, isDud: isDud), arrive: land)
            after(d) { [self] in if !isDud { play("tide_\(k)"); sea.wave.kick(0.6 + 2 * amount) } }
        } else {
            // he rings, lets the burger fly and throws up his arms
            let k = amount < 0.16 ? 0 : 1, cook = shop.cook; cook.feel(.serves, for: 0.32); after(0.3) { cook.feel(.cheers, for: golden ? 1.3 : 0.5) }
            sea.send(Surge.Trip(from: CGPoint(x: -36, y: -74), to: frame.strand, start: 0.42 * size, end: 1.5 * size, duration: [0.8, 1.2][k], delay: 0.54, thrown: cook.plate, isDud: isDud), arrive: land)
            after(0.3) { [self] in if isDud { play("drop_wet", 0.4) } else { play("tide_back_\(k)"); sea.wave.kick(0.5 + 1.6 * amount) } }
        }
    }

    /// A burger of mine is on its way from the board into the water.
    private func bell() { rang = time; falling = KitchenView.toWater }
    private func fall(_ dt: Double) {
        guard let f = falling else { return }
        falling = f - dt; if f - dt <= 0 { falling = nil; sea.plop(at: frame.dive, scale: 1.1); play("drop_wet", 0.7) }
    }

    /// My swell runs into the rival's shop.
    private func hits(_ amount: Double) {
        guard amount >= 0.005 else { return }
        shop.hit(1 + 5 * amount); shop.splash(-0.25, scale: 0.5 + 1.1 * amount); shop.splash(0.6, scale: 0.34 + 0.8 * amount, after: 0.09)
        if amount > 0.2, shop.cook.mood == .cooks { shop.cook.feel(.hurts, for: 0.45) }
        rig?.shake(0.12 + 0.6 * amount); rig?.punch(0.02 + 0.12 * amount, at: CGPoint(x: frame.sill.x, y: frame.sill.y + 60))
    }
    /// His swell slaps against our counter.
    private func arrives(_ amount: Double) {
        guard amount >= 0.005 else { return }
        edge.slap(at: frame.sill.x + frame.strand.x, power: 0.62 + 1.2 * amount); rig?.shake(0.28 + 0.9 * amount); table.services.feel(amount > 0.16 ? .thud : .soft)
    }
    /// The lip of the big wave hits the water.
    private func crash(_ t: Double) { if t < -0.6, slap <= 0 { slap = .random(in: 1.6 ... 3.4) * (1.5 + t); edge.slap(at: frame.sill.x + BayFrame.at(600, 0).x + .random(in: -120 ... 60), power: 0.8 + 0.4 * abs(t)); rig?.shake(0.16) } }
    private func slapOver(_ dt: Double, _ t: Double) { slap = t < -0.6 ? slap - dt : 0.4 }

    // MARK: Moments

    public func moment(_ m: Moment) {
        let cook = shop.cook
        switch m {
        case .opening: table.services.loop("harbour_loop", volume: 0.8, rate: 1)
        case .count(0): play("whistle_start")
        case .served, .posted: bell()
        case .parked: falling = nil
        case .pushed(let s, _, let a, let g): push(by: s, amount: a, golden: g)
        case .praised: cook.feel(.cheers, for: 1)
        case .goldenSoon: isGoldNear = true
        case .goldenCalls: isGoldNear = false; light.breakThrough(); if !cook.isWet { cook.feel(.cheers, for: 0.7) }
        case .seconds(let n) where n <= 10: light.throb()
        case .lead(let s): if !cook.isWet { cook.feel(s == .rival ? .gloats : .hurts, for: s == .rival ? 1.6 : 0.5) }
        case .goldenWon(let s): cook.feel(s == .rival ? .cheers : .hurts, for: s == .rival ? 1.5 : 0.6)
        case .highTide: sea.wave.kick(2.4); shop.hit(1.6)
        case .thrown(_, .rival, _, _): cook.feel(.serves, for: 0.5)
        case .suffered(_, .me): cook.feel(.gloats, for: 2)
        case .suffered(_, .rival): cook.feel(.hurts, for: 0.9); shop.hit(2)
        case .countered(_, .rival): cook.feel(.cheers, for: 0.9)
        case .countered(_, .me): cook.feel(.hurts, for: 0.4)
        case .knockOut(let w): play("sink"); w == .me ? drown() : swamp()
        case .timeUp(let w): play("whistle_end"); held = 0; cook.feel(w == .rival ? .cheers : w == .me ? .loses : .stares, for: .infinity)
        default: break
        }
    }
    private func drown() {
        end = 0; held = 0; shop.goDown(); shop.cook.feel(.hurts, for: 0.5)
        for (d, x, s) in [(0, 0.05, 1.15), (0.05, -0.75, 0.8), (0.1, 0.8, 0.8), (0.7, -0.35, 0.6), (1.3, 0.4, 0.65), (2.0, 0, 0.5)] { shop.splash(x, scale: s, after: d) }
    }
    private func swamp() {
        end = 0; held = 0; shop.cook.feel(.cheers, for: .infinity); sea.wave.kick(3)
        for (d, x, p) in [(0.02, -0.35, 1.5), (0.16, 0.2, 1.35), (0.42, 0.6, 1.2), (0.6, -0.7, 1.3)] { edge.slap(at: frame.half.width * x, power: p, after: d) }
    }
    private func play(_ s: String, _ v: Double = 1) { table.services.play(s, volume: v, rate: .random(in: 0.97 ... 1.03), pan: 0) }

    // MARK: Shutter

    private var isShut = false, back = 0.0
    /// The shutter tells who is missing. When the line is back it says so for a second and opens.
    private func sign(_ dt: Double) {
        let isGone = table.isRivalAway || table.isOffline, s = shop.shutter
        if isGone {
            if !isShut { isShut = true; shop.shut(true) }
            back = 1.1; s.write(Self.lines(table.say(table.isOffline ? Say.Net.meLost : table.isRivalElsewhere ? Say.Net.friendAway : Say.Net.friendLost)), seconds: table.patience.map { max(0, Int($0.rounded(.up))) })
        } else if isShut {
            if back == 1.1 { s.write([table.say(Say.Net.back)], seconds: nil); s.knock() }
            back -= dt; if back <= 0 { isShut = false; shop.shut(false) }
        }
    }
    /// Two sentences stand on two lines.
    private static func lines(_ t: String) -> [String] {
        guard let i = t.dropLast(2).firstIndex(where: { "，。.".contains($0) }) else { return [t] }
        return [String(t[...i]), String(t[t.index(after: i)...]).trimmed]
    }

    // MARK: Places

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .rivalChef: window(x: 0, y: 112)
        case .rivalShop: window(x: 0, y: 36)
        case .bigWave: window(x: frame.dive.x, y: frame.dive.y + 40)
        default: nil
        }
    }
    /// A point near the sill, in units, as a point of the window at rest.
    private func window(x: CGFloat, y: CGFloat) -> CGPoint {
        CGPoint(x: table.window.width / 2 + (frame.sill.x + x) * frame.unit, y: table.window.height / 2 + (frame.sill.y + y) * frame.unit)
    }
}

private extension String { var trimmed: String { String(drop { $0 == " " }) } }

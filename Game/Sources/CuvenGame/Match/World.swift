import CuvenCore
import SpriteKit

/// The bay behind my counter: sky, the rival's shop with its cook, the sea between us, and our own edge in front.
/// It hears what happens in the match and shows it on the water: every burger sends a swell across, and the water of the picture follows it.
public final class World: MatchPart {
    public let node = SKNode()
    let table: Table, shop: BayShop, sea = BaySea(), edge: BayEdge
    private(set) weak var rig: CameraRig?
    private let sky = BaySky(), light = BayLight()
    private var layers: [CameraRig.Layer] = [], wave: CameraRig.Layer?
    /// Clouds right before the lens. The camera dives through them at the start, then they are taken away.
    private var haze: [CameraRig.Layer] = []
    private(set) var frame: BayFrame
    private var water = Spring(0, frequency: 0.72, damping: 0.42)
    /// Burgers in the air, on their way to the mouth of the wave or back again.
    let tosses = (0 ..< 3).map { _ in Toss() }
    /// What the burps and swells on their way will still move, by the number of the burger. The picture waits for them.
    var rolling: [Int: Double] = [:], counted = 0
    /// My burger on its way to the mouth, and when it left the board.
    var bite: Bite?, rang = -9.0
    private(set) var time = 0.0
    private var soon: [(left: Double, run: () -> Void)] = [], isGoldNear = false, slap = 1.0, grin = false, swell = 0.5, lit = -1.0
    /// Seconds since the final bell, below zero before it. Where the water stands when the big wave has decided. What it gives back.
    var end = -1.0, verdict: Double?, isLost = false
    let jetsam = Jetsam()
    var gentleman: Gentleman?

    public init(_ t: Table) { table = t; frame = BayFrame(t.window, t.layout); shop = BayShop(t.rival); edge = BayEdge(t.services); sea.wave.table = t; edge.light.wash(.shop, shop.walls); edge.light.wash(.shore, [sky.shore]) }

    /// Puts the sheets of the bay into the rig, each at its own depth.
    public func mount(on rig: CameraRig) {
        self.rig = rig
        for (i, l) in sky.layers.enumerated() { layers.append(rig.add(l.node, depth: l.depth)); l.node.zPosition = CGFloat(i) }
        rig.node.addChild(light.node); light.node.zPosition = BaySky.behindLand; sea.back.addChild(light.sparks.node); light.sparks.node.zPosition = 0.6; shop.node.addChild(light.rays); light.rays.zPosition = -2; light.rays.position = CGPoint(x: 40, y: 90)
        let air = SKNode(), jaw = SKNode(); for t in tosses { air.addChild(t.node) }; air.addChild(jetsam.node); jaw.addChild(sea.wave.behind)
        for (n, d, z) in [(shop.node, 1, 20), (sea.back, 1.08, 40), (jaw, 1, 42), (sea.crest, 1.1, 50), (air, 1.1, 55), (sea.front, 1.5, 60)] as [(SKNode, Double, CGFloat)] { layers.append(rig.add(n, depth: d)); n.zPosition = z }
        wave = layers.first { $0.node === sea.crest }; rig.node.addChild(edge.node); edge.node.zPosition = 70; rig.hold(edge.node, middle: .zero, unit: 1); rig.node.addChild(edge.awning); edge.awning.zPosition = 90
        for i in 0 ..< 3 { let n = SKNode(); n.zPosition = 75; n.addChild(Sprite.cloud[i].node(scale: [2.3, 2.6, 2.1][i])); haze.append(rig.add(n, depth: [1.7, 2.3, 2.9][i])) }
        rig.placed = { [sky] in sky.join() }
    }
    public func layout() {
        frame = BayFrame(table.window, table.layout); for l in layers { l.home = frame.sill }
        shop.cook.wind = frame.isMirrored ? -1 : 1; sky.layout(frame); light.layout(frame); sea.layout(frame); edge.layout(frame, table.window, table.layout)
        for (i, p) in [CGPoint(x: -0.75, y: -0.62), CGPoint(x: 0.5, y: -0.95), CGPoint(x: -0.1, y: 0.9)].prefix(haze.count).enumerated() { haze[i].home = Opening(bay: frame).beneath(p, depth: haze[i].depth) }
    }

    public func update(_ real: Double) {
        if end >= 0 { end += real }; let dt = end >= 0 && end < Last.still ? 0 : real                    // after the final bell everything stands still for a blink
        time += dt; later(dt); eat(dt); for t in tosses { t.update(dt) }; jetsam.update(dt); gentleman?.update(dt, isCalm: table.isCalm)
        light.update(dt, isGolden: table.golden != nil || isGoldNear, isHighTide: table.isHighTide, isCalm: table.isCalm)
        water.goal = verdict ?? max(-1, min(1, table.tide - rolling.values.reduce(0, +))); let t = water.step(dt)
        swell += ((table.isHighTide ? 0.85 : 0.5) + 0.35 * abs(t) - swell) * min(1, dt * 1.5)
        shop.cook.become(table.rival); shop.sill.show(table.rivalOrder, layers: table.pose.b); shop.sill.isHot = table.streak.rival > 2; shop.ducks.show(table.ducks.rival); sky.update(dt, wind: table.isHighTide ? 2.4 : 1); edge.update(dt, away: CGFloat(-(rig?.stance.y ?? 0)))
        if abs(light.glow + 2 * light.gloom - lit) > 0.004 { lit = light.glow + 2 * light.gloom; sea.wave.light = edge.light.color(.wave) }
        edge.light.update(dt, gold: light.glow, storm: light.gloom, isCalm: table.isCalm); edge.flood.update(dt, tide: t, gold: light.glow, storm: light.gloom, isCalm: table.isCalm)
        shop.update(dt, tide: t, heave: swell, act: table.act, isCalm: table.isCalm)
        sea.ebb = isLost ? Ease.into(Ease.ramp(end, 0.2, 0.7)) : 0; if sea.update(dt, tide: t, heave: swell) { crash(t) }
        wave?.depth = sea.wave.depth; watch()
        slapOver(dt, t); sign(dt); if table.clock > -2 || table.isCalm, !haze.isEmpty { for l in haze { rig?.remove(l) }; haze = [] }
        if !grin, table.clock > -2.5, table.clock < -1 { grin = true; shop.cook.feel(.gloats, for: 1.5) }
    }
    private func later(_ dt: Double) {
        guard dt > 0 else { return }
        for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; for d in due { d.run() }
    }
    func after(_ s: Double, _ run: @escaping () -> Void) { soon.append((s, run)) }

    // MARK: Water

    /// The lip of the big wave hits the water.
    private func crash(_ t: Double) { if t < -0.6, slap <= 0 { slap = .random(in: 1.6 ... 3.4) * (1.5 + t); edge.slap(at: frame.sill.x + BayFrame.at(600, 0).x + .random(in: -120 ... 60), power: 0.8 + 0.4 * abs(t)); rig?.shake(0.16) } }
    private func slapOver(_ dt: Double, _ t: Double) { slap = t < -0.6 ? slap - dt : 0.4 }

    // MARK: Moments

    public func moment(_ m: Moment) {
        let cook = shop.cook, wave = sea.wave
        switch m {
        case .opening: table.services.loop("harbour_loop", volume: 0.8, rate: 1)
        case .count(0): play("whistle_start")
        case .served(let s): bell(s.quality, golden: table.golden?.isMine ?? false)
        case .posted: bell(80, golden: false)
        case .parked: bite = nil
        case .pushed(let s, let q, let a, let g): push(by: s, quality: q, amount: a, golden: g)
        case .poked(.rivalChef): poke()
        case .poked(.bigWave): wave.poked(at: wave.mouth)
        case .praised: cook.feel(.cheers, for: 1)
        case .goldenSoon: isGoldNear = true
        case .goldenCalls: isGoldNear = false; light.breakThrough(); wave.feel(.curious); if !cook.isWet { cook.feel(.cheers, for: 0.7) }
        case .seconds(let n) where n <= 10: light.throb()
        case .lead(let s): if !cook.isWet { cook.feel(s == .rival ? .gloats : .hurts, for: s == .rival ? 1.6 : 0.5) }
        case .goldenWon(let s): cook.feel(s == .rival ? .cheers : .hurts, for: s == .rival ? 1.5 : 0.6)
        case .highTide: wave.kick(2.4); wave.feel(.hungry); shop.hit(1.6)
        case .teased(.rival): if !isShut { cook.feel(.teases, for: Table.tease); speak(0) }
        case .thrown(_, .rival, _, _): cook.feel(.whistles, for: 1.5); play("whistle_\(Int.random(in: 0 ... 1))", 0.8)
        case .struck(.me, _, _): cook.feel(.gloats, for: 2); speak(1); wave.feel(.startled)
        case .struck(.rival, let p, _): cook.suffer(p); shop.hit(2); speak(3); wave.feel(.startled); after(0.4) { [self] in table.services.play("voice_\(table.me)_1", volume: 0.8, rate: 1, pan: -0.4) }
        case .crashed: cook.feel(.starts, for: 0.6); wave.feel(.startled)
        case .countered(_, .rival): cook.feel(.cheers, for: 0.9)
        case .countered(_, .me): cook.feel(.starts, for: 0.5)
        case .knockOut(let w): knockOut(w)
        case .timeUp(let w): play("whistle_end"); timeUp(w)
        default: break
        }
    }
    /// The voice of the friend's cook: 0 he sticks out his tongue, 1 he laughs, 2 he shows off, 3 he has been poked.
    func speak(_ i: Int, rate: Double = 1) { table.services.play("voice_\(table.rival)_\(i)", volume: 1, rate: rate, pan: 0.2) }
    func play(_ s: String, _ v: Double = 1) { table.services.play(s, volume: v, rate: .random(in: 0.97 ... 1.03), pan: 0) }

    /// A finger has touched him. In the water he splashes back.
    private func poke() {
        guard !isShut else { play("poke_1"); shop.hit(0.6); return }
        let cook = shop.cook, n = cook.poke(); guard n > 0 else { return }
        speak(3, rate: 0.94 + 0.08 * Double(n))
        if cook.isWet { shop.splash(-0.1, scale: 0.5); table.fx.burst(.water, at: table.point(.rivalChef), power: 0.8, inFront: true); play("drop_wet", 0.7) }
    }

    // MARK: Shutter

    private(set) var isShut = false
    private var back = 0.0
    /// The shutter tells who is missing. When the line is back it says so for a second and opens.
    private func sign(_ dt: Double) {
        let isGone = table.isRivalAway || table.isOffline, s = shop.shutter
        if isGone {
            if !isShut { isShut = true; shop.shut(true); play("shutter_down") }
            back = 1.1; s.write(Self.lines(table.say(table.isOffline ? Say.Net.meLost : table.isRivalElsewhere ? Say.Net.friendAway : Say.Net.friendLost)), seconds: table.patience.map { max(0, Int($0.rounded(.up))) })
        } else if isShut {
            if back == 1.1 { s.write([table.say(Say.Net.back)], seconds: nil); s.knock() }
            back -= dt; if back <= 0 { isShut = false; shop.shut(false); play("shutter_up") }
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
        case .bigWave: window(x: sea.wave.mouth.x, y: sea.wave.mouth.y)
        default: nil
        }
    }
    /// A point of the window at rest in units from the sill.
    func bay(_ p: CGPoint) -> CGPoint { CGPoint(x: (p.x - table.window.width / 2) / frame.unit - frame.sill.x, y: (p.y - table.window.height / 2) / frame.unit - frame.sill.y) }
    /// And back again.
    func window(x: CGFloat, y: CGFloat) -> CGPoint {
        CGPoint(x: table.window.width / 2 + (frame.sill.x + x) * frame.unit, y: table.window.height / 2 + (frame.sill.y + y) * frame.unit)
    }
}

private extension String { var trimmed: String { String(drop { $0 == " " }) } }

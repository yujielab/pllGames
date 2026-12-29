import CuvenCore
import SpriteKit

/// The bay behind my counter: sky, the rival's shop with its cook, the sea between us, and our own edge in front.
/// It hears what happens in the match and shows it on the water: every burger sends a swell across, and the water of the picture follows it.
public final class World: MatchPart {
    public let node = SKNode()
    let table: Table, shop: BayShop, acting: Acting, sea = BaySea(), edge: BayEdge
    private(set) weak var rig: CameraRig?
    private let sky = BaySky()
    let light = BayLight()
    private var layers: [CameraRig.Layer] = [], wave: CameraRig.Layer?
    /// Clouds right before the lens. The camera dives through them at the start, then they are taken away.
    private var haze: [CameraRig.Layer] = []
    private(set) var frame: BayFrame
    private(set) var water = Spring(0, frequency: 0.72, damping: 0.42)
    /// My last burger, layer by layer: if the wave does not like it, exactly this one comes back.
    var served: [Kitchen.Layer] = []
    /// Burps that were large enough to be looked at, and for whom the wave rears up right now.
    var rears = 0, rearing: Side?
    /// Burgers in the air, on their way to the mouth of the wave or back again.
    let tosses = (0 ..< 3).map { _ in Toss() }
    /// What the burps and swells on their way will still move, by the number of the burger. The picture waits for them.
    var rolling: [Int: Double] = [:], counted = 0
    /// Who takes the lead with the next one that hits.
    var leader: Side?
    /// My burger on its way to the mouth, and when it left the board.
    var bite: Bite?, rang = -9.0
    private(set) var time = 0.0
    private var soon: [(left: Double, run: () -> Void)] = [], isGoldNear = false, slap = 1.0, grin = false, swell = 0.5, lit = -1.0
    /// Which of my pranks he knows by now, and how many he has had to look at.
    private var known: Set<Prank> = [], sights = 0, isHushed = false, worn = "", smokes = CGPoint.zero
    /// Seconds since the clock has run out, as long as nobody knows who has won.
    var weighing: Double?
    /// Nothing that happens now changes the match. The big wave has dropped on the loser.
    var isOver = false, hasFallen = false
    /// Where the big wave lies down after it has dropped on him: beside his shop, whole in the picture of the winner. How far that is from where it lived, in units, and the tide in which it has lived there.
    var beside: CGFloat = 0, lived: Double?
    /// Seconds since the final blow, below zero before it. Where the water stands when the big wave has decided. What it gives back.
    var end = -1.0, verdict: Double?, isLost = false, isSpat = false, isShown = false
    let jetsam = Jetsam()
    /// What shines through the belly of the big wave when it has his shop in it.
    let lamp = BellyLamp()
    /// Smoke from the pipe of the shop that is in the big mouth.
    private let pipe = Chimney()
    var gentleman: Gentleman?, complaint: Bubble?
    /// The window has just changed: what he says is written again as soon as the camera has found its place in it, in the third step.
    private var moved = 0

    public init(_ t: Table) { table = t; frame = BayFrame(t.window, t.layout); shop = BayShop(t.rival); acting = Acting(shop.cook); edge = BayEdge(t.services); sea.wave.table = t; edge.light.wash(.shop, shop.walls); edge.light.wash(.shore, [sky.shore]); light.wash(sky: sky.heaven, sea: sky.water + sea.water, deep: sea.deep) }

    /// Puts the sheets of the bay into the rig, each at its own depth.
    public func mount(on rig: CameraRig) {
        self.rig = rig; acting.says = { [weak self] in self?.speak($0, volume: $1, rate: $2) }; shop.cracks = { [weak self] in self?.play("crunch", 0.7, rate: 0.6) }
        for (i, l) in sky.layers.enumerated() { layers.append(rig.add(l.node, depth: l.depth)); l.node.zPosition = CGFloat(i) }
        layers.append(rig.add(light.node, depth: BaySky.landDepth)); light.node.zPosition = BaySky.behindLand; sea.back.addChild(light.sparks.node); light.sparks.node.zPosition = 0.6; shop.node.addChild(light.rays); light.rays.zPosition = -2; light.rays.position = CGPoint(x: 40, y: 90)
        let air = SKNode(), jaw = SKNode(); for t in tosses { air.addChild(t.node) }; air.addChild(jetsam.node); air.addChild(pipe.node); jaw.addChild(sea.wave.behind); sea.wave.belly.addChild(lamp.node)
        for (n, d, z) in [(shop.node, 1, 20), (sea.back, 1.08, 40), (jaw, 1, 42), (sea.crest, 1.1, 50), (shop.shutter.front, 1, 68), (air, 1.1, 55), (sea.front, 1.5, 60)] as [(SKNode, Double, CGFloat)] { layers.append(rig.add(n, depth: d)); n.zPosition = z }
        wave = layers.first { $0.node === sea.crest }; rig.node.addChild(edge.node); edge.node.zPosition = 70; rig.hold(edge.node, middle: .zero, unit: 1); rig.node.addChild(edge.awning); edge.awning.zPosition = 90
        for i in 0 ..< 3 { let n = SKNode(); n.zPosition = 75; n.addChild(Sprite.cloud[i].node(scale: [2.3, 2.6, 2.1][i])); haze.append(rig.add(n, depth: [1.7, 2.3, 2.9][i])) }
        rig.placed = { [sky] in sky.join() }
    }
    public func layout() {
        let old = frame; frame = BayFrame(table.window, table.layout); for l in layers { l.home = frame.sill }; pan(); turned(from: old)
        shop.cook.wind = frame.isMirrored ? -1 : 1; shop.shutter.aside = aside(frame); sky.layout(frame); light.layout(frame); sea.layout(frame); edge.layout(frame, table.window, table.layout)
        gentleman?.fit(spoken); moved = 3
        for (i, p) in [CGPoint(x: -0.75, y: -0.62), CGPoint(x: 0.5, y: -0.95), CGPoint(x: -0.1, y: 0.9)].prefix(haze.count).enumerated() { haze[i].home = Opening(bay: frame).beneath(p, depth: haze[i].depth) }
    }

    public func update(_ real: Double) {
        if end >= 0 { end += real }; let dt = end >= 0 && end < Last.still ? 0 : real                    // a knock-out: everything stands still for a blink
        if moved > 0 { moved -= 1; if moved == 0, complaint != nil { complain() } }
        time += dt; later(dt); eat(dt); for t in tosses { t.update(dt) }; jetsam.update(dt); lamp.update(dt, isCalm: table.isCalm); gentleman?.update(dt, isCalm: table.isCalm)
        if let f = rig?.fall { rig?.fall = hasFallen ? f - dt : max(0.001, f - dt) }
        acting.update(dt); fear(dt); tide(); light.update(dt, isGolden: table.golden != nil || isGoldNear, isHighTide: table.isHighTide, isCalm: table.isCalm)
        water.goal = verdict ?? max(-1, min(1, table.tide - rolling.values.reduce(0, +))); water.frequency = table.brink == nil ? 0.72 : 1.8; water.damping = table.brink == nil ? 0.42 : 1; let t = water.step(dt)
        swell += ((table.isHighTide ? 0.85 : 0.5) + 0.35 * abs(t) - swell) * min(1, dt * 1.5)
        crown(); shop.cook.become(table.rival); if !isOver { shop.sill.show(table.rivalOrder, layers: table.pose.b) }; shop.sill.isHot = table.streak.rival > 2; shop.ducks.show(table.ducks.rival); sky.update(dt, wind: table.isHighTide ? 2.4 : 1); edge.update(dt, away: CGFloat(-(rig?.stance.y ?? 0)))
        if abs(light.glow + 2 * light.gloom - lit) > 0.004 { lit = light.glow + 2 * light.gloom; sea.light = edge.light.color(.wave); shop.light = sea.light }
        // hills, shop, big wave and my own pier stand in the light of the sky, up to the last picture and whoever has won
        let gold = light.glow, storm = light.gloom; edge.light.update(dt, gold: gold, storm: storm, isCalm: table.isCalm); edge.flood.update(dt, tide: t, gold: gold, storm: storm, isCalm: table.isCalm)
        shop.update(dt, tide: t, heave: swell, act: table.act, isCalm: table.isCalm); if isOver { shop.cook.node.bathe(); jetsam.node.bathe() }
        sea.ebb = isLost ? Ease.into(Ease.ramp(end, 0.2, 0.7)) : 0; if sea.update(dt, tide: t, heave: swell) { crash(t) }
        wave?.depth = sea.wave.depth; if beside != 0, let f = rig?.fall { wave?.home.x = frame.sill.x + beside * Ease.inOut(Ease.ramp(-f, 0.3, 0.75)) }; watch()
        if let p = sea.wave.pipe { smokes = p }; pipe.update(dt, at: smokes, isOn: sea.wave.pipe != nil); slapOver(dt, t); sign(dt); if table.clock > -2 || table.isCalm, !haze.isEmpty { for l in haze { rig?.remove(l) }; haze = [] }
        if !grin, table.clock > -2.5, table.clock < -1 { grin = true; shop.cook.feel(.gloats, for: 1.5) }
    }
    private func later(_ dt: Double) {
        guard dt > 0 else { return }
        for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; for d in due { d.run() }
    }
    /// Whoever leaves the match in between leaves these undone. So they must not own me (`unowned self`, here and in every closure that a burger, the wave or the flotsam keeps): the whole bay with its pictures would stay in memory for ever.
    func after(_ s: Double, _ run: @escaping () -> Void) { soon.append((s, run)) }
    /// He has lost the last match and wears it on his head.
    private func crown() { if let p = table.pile, p.on == .rival, p.of != worn { worn = p.of; shop.cook.hat.fetch(p.of) } }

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
        case .served(let s): served = s.layers; bell(s.quality, golden: table.golden?.isMine ?? false)
        case .posted: bell(80, golden: false)
        case .parked: bite = nil
        case .pushed(let s, let q, let a, let g): push(by: s, quality: q, amount: a, golden: g)
        case .poked(.rivalChef): poke()
        case .poked(.bigWave): wave.poked(at: wave.mouth)
        case .praised: acting.play(.praises)
        case .goldenSoon: isGoldNear = true
        case .goldenCalls: isGoldNear = false; light.breakThrough(); after(Self.read) { [unowned self] in wave.feel(.curious); acting.play(.wants) }
        case .seconds(let n) where n <= 10: light.throb()
        case .highTide: after(0.7) { [unowned self] in surges() }; after(Self.read) { wave.feel(.hungry) }
        case .lead(let s): leader = s
        case .teased(.rival): if !isShut { acting.play(.teases) }
        case .thrown(_, .rival, _, _): acting.play(.calls); play("call", 0.75); after(0.55) { [unowned self] in play("whistle_0", 0.5) }
        case .thrown(let p, .me, _, let leg): comes(p, leg)
        case .struck(.me, _, _): acting.play(.laughs); wave.feel(.startled)
        case .struck(.rival, let p, _): sights += 1; cook.mark(p); acting.play(.struck(by: p)); shop.hit(2); speak(3); wave.feel(.startled); after(0.4) { [unowned self] in laugh(0.8) }
        case .crashed: sights += 1; acting.play(.startled); wave.feel(.startled)
        case .countered(_, .rival): sights += 1; acting.play(.escapes)
        case .countered(let p, .me) where p != .fish: after(p == .wave ? 0.7 : 0.55) { [unowned self] in acting.play(.beaten) }
        case .knockOut(let w): knockOut(w)
        case .zero: timeIsUp()
        case .timeUp(let w): timeUp(w)
        default: break
        }
    }
    /// So long the news in the middle of the window are read. Then he and the wave take notice of it.
    private static let read = 1.35
    /// The voice of the friend's cook: 0 he sticks out his tongue, 1 he laughs, 2 he shows off, 3 he has been poked. Never twice exactly the same.
    func speak(_ i: Int, volume: Double = 1, rate: Double = 1) { table.services.play("voice_\(table.rival)_\(i)", volume: volume, rate: rate * .random(in: 0.94 ... 1.06), pan: 0.2) }
    /// My own cook laughs, over here.
    func laugh(_ volume: Double) { table.services.play("voice_\(table.me)_1", volume: volume, rate: .random(in: 0.94 ... 1.06), pan: -0.4) }
    func play(_ s: String, _ v: Double = 1, rate: Double = 1) { table.services.play(s, volume: v, rate: rate * .random(in: 0.97 ... 1.03), pan: 0) }

    /// One of my pranks is on its way to him.
    private func comes(_ p: Prank, _ leg: Int) {
        let n = Number.sees(p, isKnown: known.contains(p) || leg > 1); known.insert(p); sights += 1; let id = sights
        after(max(0, Double(Referee.flight(leg: leg)) / 1000 + Number.sight(of: p))) { [unowned self] in if id == sights { acting.play(n) } }
    }

    // MARK: High tide

    /// The sea draws a deep breath before the horn. Then it comes back, higher than before, and stays.
    private func tide() {
        let t = table.clock > 0 ? 30 - table.left : -9; sea.rise = table.isCalm ? 45 * Ease.ramp(t, 0, 0.6) : t < 0.3 ? -40 * Ease.inOut(Ease.ramp(t, -0.4, 0)) : t < 0.7 ? Ease.mix(-40, 52, Ease.out(Ease.ramp(t, 0.3, 0.7))) : Ease.mix(52, 45, Ease.inOut(Ease.ramp(t, 0.7, 0.9)))
        if (t > -0.4 && t < 0.3) != isHushed { isHushed.toggle(); table.services.loop("harbour_loop", volume: isHushed ? 0 : 0.8, rate: 1) }
    }
    /// It hits both shops in the same moment.
    private func surges() {
        sea.wave.kick(2.4); shop.hit(1.6); acting.play(.flooded); edge.slap(at: frame.sill.x + frame.strand.x, power: 1.3); rig?.punch(0.06, at: CGPoint(x: frame.sill.x, y: frame.sill.y + 70)); rig?.shake(0.45); table.services.feel(.heavy)
    }

    /// A finger has touched him. In the water he splashes back.
    private func poke() {
        guard !isShut else { play("poke_1"); shop.hit(0.6); return }
        let cook = shop.cook, n = acting.isOn ? 0 : cook.poke(); guard n > 0 else { cook.duck(4); shop.hit(0.3); play("poke_1", 0.5); return }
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
    /// Two sentences stand on two lines, and so does whoever is missing and why.
    private static func lines(_ t: String) -> [String] {
        guard let i = t.dropLast(2).firstIndex(where: { "，。.!".contains($0) }) ?? t.firstIndex(of: " ") else { return [t] }
        return [String(t[...i]).filter { !"，。. ".contains($0) }, String(t[t.index(after: i)...]).trimmed]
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
    /// How far the sign on the shutter hangs aside: whole in the window, and clear of the place where my burger gets its points and its word.
    private func aside(_ f: BayFrame) -> CGFloat {
        let words = HudPlan(table.layout, table.window).praise[0], gap: CGFloat = 5
        let whole = f.half.width - f.sill.x - 34 / f.unit; if f.isMirrored { return min(whole - BayShutter.reach, max(0, bay(CGPoint(x: words.maxX + gap, y: 0)).x + BayShutter.back)) }
        let free = bay(CGPoint(x: words.minX - gap, y: 0)).x; return min(0, min(whole, free) - BayShutter.reach)
    }
    /// A point of the window at rest in units from the sill.
    func bay(_ p: CGPoint) -> CGPoint { CGPoint(x: (p.x - table.window.width / 2) / frame.unit - frame.sill.x, y: (p.y - table.window.height / 2) / frame.unit - frame.sill.y) }
    /// And back again.
    func window(x: CGFloat, y: CGFloat) -> CGPoint {
        CGPoint(x: table.window.width / 2 + (frame.sill.x + x) * frame.unit, y: table.window.height / 2 + (frame.sill.y + y) * frame.unit)
    }
}

private extension String { var trimmed: String { String(drop { $0 == " " }) } }

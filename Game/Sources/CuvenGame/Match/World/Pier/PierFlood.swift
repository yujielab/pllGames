import CuvenCore
import SpriteKit

/// Losing happens on my own planks. First the rope drips and puddles stand on the boards, then the sea comes over the rope, in the end it laps at the griddle and hisses there. Only a burger of mine drives it back.
/// Everything lies on the planks, below my kitchen: it never hides a thing I work with. Origin = middle of the window, unit = units of the bay.
final class PierFlood {
    let node = SKNode()
    /// 0 dry, 1 dripping, 2 a film of water, 3 up to the griddle.
    private(set) var level = 0
    /// The next burger of the other shop would be the last one: the water stands as high as it can, whatever the tide says.
    var isBrimful = false
    /// Tells whoever lives in the water that it has risen or fallen to this level.
    final var turned: (Int) -> Void = { _ in }
    /// The free places between the things that hang on the rope or stand close to it, widest first, in units of the bay from the middle of the window.
    var places: [ClosedRange<CGFloat>] { free.map { $0.lowerBound * board.xScale ... $0.upperBound * board.xScale } }

    /// The tide at which the water reaches a level, how much better it must get before it leaves again, and how long it stays at least.
    private static let rises = [-0.25, -0.5, -0.75], margin = 0.08, stay = 4.0
    /// How far the water runs down, as a part of the drawn strip.
    private static let depths = [0, 0, 0.58, 0.94]

    private let services: any Services
    /// Units of the planks, origin on the rope.
    private let board = SKNode(), wet = Sprite.deckWet.node(), front = Swash(.deckWater), back = Swash(.deckWater, isTurned: true), trace = Swash(.deckTrace)
    private let runs = (0 ..< Gaps.list.count).map { _ in Sprite.deckRun.node() }
    /// `age` = how long it has been there, below 0 = still to come.
    private var puddles = (0 ..< 5).map { (node: Sprite.deckPuddle[$0 % Sprite.deckPuddle.count].node(), size: CGFloat(1), age: -9.0) }
    private let drips = (0 ..< 3).map { _ in Drip() }, steam = GriddleSteam()
    private var reach = Spring(0, frequency: 1.25, damping: 0.6), soak = 0.0, lap = 0.0, time = 0.0, run = 9.0, since = 9.0, ended = false, half: CGFloat = 768, free: [ClosedRange<CGFloat>] = [], shown = (-1.0, -1.0)

    init(_ s: any Services) {
        services = s; node.addChild(board)
        for (i, n) in ([wet] + puddles.map(\.node) + [back.node, trace.node, front.node] + runs + drips.map(\.node) + [steam.node] as [SKNode]).enumerated() { n.zPosition = 0.004 * CGFloat(i); n.isHidden = true; board.addChild(n) }
        wet.colorBlendFactor = 1; wet.color = Palette.hex(0x173F60)
    }

    func layout(_ f: BayFrame, _ w: Window, _ l: MatchLayout) {
        let k = f.near, u = f.unit * k; half = f.half.width / k; board.setScale(k); board.position = CGPoint(x: 0, y: f.counter)
        func x(_ v: Double) -> CGFloat { (CGFloat(v) - w.width / 2) / u }
        for s in [front, back, trace] { s.layout(half: half) }
        // what hangs on the rope or stands close to it leaves free places between: there the puddles lie and the drops fall
        let deep = l.counterTop + Double(150 * u), things = (l.tokens + [l.ticket, l.nextTicket, l.bell] + l.crates + l.spots).filter { $0.y < deep }.map { x($0.x - 6) ... x($0.maxX + 6) } + [x(l.burger.midX - 9) ... x(l.burger.midX + 9)]
        free = Self.gaps(things, from: -half + 12, to: half - 12).filter { $0.upperBound - $0.lowerBound > 46 }.sorted { $0.upperBound - $0.lowerBound > $1.upperBound - $1.lowerBound }
        for i in puddles.indices where !free.isEmpty {
            let g = free[i % free.count], width = g.upperBound - g.lowerBound, isFirst = i < free.count
            puddles[i].size = min(1.1, max(0.55, width / 150)) * (isFirst ? 1 : 0.7); puddles[i].node.position = CGPoint(x: g.lowerBound + width * (isFirst ? 0.5 : 0.24), y: isFirst ? -58 - 13 * CGFloat(i % 3) : -128)
        }
        for (r, u) in zip(runs, Gaps.list) { let a = Gaps.x(u, 24), b = Gaps.x(u, 520); r.position = CGPoint(x: a, y: -22); r.zRotation = atan2(b - a, 496) }
        // it hisses along the back edge of the griddle, where nothing hangs in front of it
        let stove = KitchenPlan(l, w).griddle, rim = Double(w.height - stove.at.y - 196 * stove.unit), cover = (l.tokens + [l.ticket]).filter { $0.maxY > rim - Double(70 * u) }.map { x($0.x) ... x($0.maxX) }
        let open = Self.gaps(cover, from: x(l.spots.map(\.x).min() ?? 0), to: x(l.spots.map(\.maxX).max() ?? 0)).sorted { $0.upperBound - $0.lowerBound > $1.upperBound - $1.lowerBound }
        steam.layout(open.flatMap { g in g.upperBound - g.lowerBound > 200 ? [0.8, 0.2].map { g.lowerBound + (g.upperBound - g.lowerBound) * $0 } : [(g.lowerBound + g.upperBound) / 2] }, y: -CGFloat(rim - l.counterTop) / u - 14)
    }
    /// What is left between things that lie side by side or over each other.
    private static func gaps(_ list: [ClosedRange<CGFloat>], from a: CGFloat, to b: CGFloat) -> [ClosedRange<CGFloat>] {
        var at = a, out: [ClosedRange<CGFloat>] = []
        for r in list.sorted(by: { $0.lowerBound < $1.lowerBound }) { if r.lowerBound > at { out.append(at ... min(r.lowerBound, b)) }; at = max(at, r.upperBound); if at >= b { return out } }
        return at < b ? out + [at ... b] : out
    }

    /// The match is lost at once: the sea stays where it is and stops being funny.
    func end() { ended = true; if level < 3 { level = 3 }; reach.goal = 1.22 }

    /// `tide` = the smoothed one, -1 = my pier goes under. `gold` and `storm` = the light, see `PierLight`.
    func update(_ dt: Double, tide t: Double, gold: Double, storm: Double, isCalm: Bool) {
        time += dt; run += dt; since += dt; if !ended { gauge(t, isCalm) }
        reach.damping = isCalm ? 1 : reach.goal > reach.value ? 0.6 : 1; reach.frequency = reach.goal >= reach.value ? 1.25 : 0.55
        let r = max(0, reach.step(dt)), isWet = r > 0.02
        soak += ((level == 0 ? 0 : level == 1 ? 0.5 : 1) - soak) * min(1, dt * (level == 0 ? 0.35 : 2.4)); wet.alpha = 0.5 * soak; wet.isHidden = soak < 0.02
        // two sheets run up in turns, the first one leaves its line of foam where it turned round
        let before = lap; lap = (lap + dt / 3.1).truncatingRemainder(dividingBy: 1); let a = isCalm ? 0.6 : Self.surge(lap), b = isCalm ? 0.6 : Self.surge((lap + 0.52).truncatingRemainder(dividingBy: 1))
        front.depth = r * (0.84 + 0.17 * a); back.depth = r * (0.6 + 0.2 * b); front.drift = 9 * time + 40 * sin(time * 0.31); back.drift = 300 + 14 * time
        for s in [front, back] { s.node.isHidden = !isWet; s.node.alpha = isCalm ? min(1, r * 2.4) : min(1, r * 6) }
        if before < 0.36, lap >= 0.36, isWet { trace.depth = front.depth * 1.01; trace.drift = front.drift }
        let q = lap < 0.36 ? 1 : (lap - 0.36) / 0.64; trace.node.alpha = isCalm ? 0 : 0.85 * (1 - q); trace.node.isHidden = !isWet || q > 0.98 || isCalm
        dry(dt, isCalm); drain(); steam.update(dt, isOn: level == 3 && !ended, power: a, isCalm: isCalm)
        for d in drips { d.update(dt) }
        if abs(gold - shown.0) > 0.01 || abs(storm - shown.1) > 0.01 { shown = (gold, storm); light(gold * (1 - storm), storm) }
    }
    /// One wave on the planks: quick up, slowly back.
    private static func surge(_ t: Double) -> Double { t < 0.36 ? Ease.out(t / 0.36) : 1 - Ease.inOut((t - 0.36) / 0.64) }
    private func light(_ g: Double, _ s: Double) {
        let c = SKColor(red: 1 - 0.12 * s, green: 1 - 0.07 * g - 0.07 * s, blue: 1 - 0.2 * g - 0.02 * s, alpha: 1)
        for w in [front, back, trace] { w.tint(c) }
    }

    // MARK: Levels

    private func gauge(_ tide: Double, _ isCalm: Bool) {
        let t = isBrimful ? min(tide, Self.rises[2] - 0.01) : tide
        while level < 3, t < Self.rises[level] { level += 1; since = 0; rose(isCalm); turned(level) }
        guard since > Self.stay else { reach.goal = Self.depths[level]; return }
        let old = level; while level > 0, t > Self.rises[level - 1] + Self.margin { level -= 1 }
        if level < old { fell(from: old); turned(level) }
        reach.goal = Self.depths[level]
    }
    private func rose(_ isCalm: Bool) {
        switch level {
        case 1: for i in puddles.indices where puddles[i].age < 0 || puddles[i].age > Self.old { puddles[i].age = -0.14 * Double(i) }; play("drop_wet", 0.5)
        case 2: lap = 0; play("tide_back_\(Int.random(in: 0 ... 1))", 0.55)
        default: lap = 0; play("tide_back_1", 0.7, rate: 0.8); if !isCalm { play("sizzle_start", 0.4, after: 0.35) }
        }
    }
    /// The sound of my comeback.
    private func fell(from old: Int) {
        play("gurgle", old == 1 ? 0.35 : 0.6); if old > 1 { run = 0 }
        if level == 0 { for i in puddles.indices where puddles[i].age < Self.old { puddles[i].age = max(puddles[i].age, 0) + Self.old } }
    }
    private func play(_ s: String, _ v: Double, rate: Double? = nil, after d: Double = 0) {
        guard d > 0 else { services.play(s, volume: v, rate: rate ?? .random(in: 0.96 ... 1.04), pan: 0); return }
        node.run(.sequence([.wait(forDuration: d), .on { [services] _ in services.play(s, volume: v, rate: 1, pan: 0) }]))
    }

    /// From this age on a puddle dries within five seconds.
    private static let old = 1000.0
    /// Puddles come one after the other and dry when the sea has gone. As long as it is there the rope drips.
    private func dry(_ dt: Double, _ isCalm: Bool) {
        for i in puddles.indices {
            puddles[i].age += dt * (puddles[i].age > -5 ? 1 : 0); let p = puddles[i], gone = Ease.ramp(p.age, Self.old, Self.old + 5); p.node.isHidden = p.age < 0 || gone >= 1 || free.isEmpty; guard !p.node.isHidden else { continue }
            p.node.alpha = min(1, p.age * 5) * (1 - gone); p.node.setScale(p.size * CGFloat((isCalm ? 1 : Ease.back(min(1, p.age / 0.4), 1.6)) * (1 - 0.35 * gone)))
        }
        guard level > 0, !isCalm, let d = drips.first(where: { !$0.isOn }), .random(in: 0 ..< 1) < dt * (level == 1 ? 1.5 : 0.7), let g = free.randomElement() else { return }
        d.fall(from: CGPoint(x: .random(in: g), y: -10), by: .random(in: 50 ... 84))
    }
    /// The water runs off through the gaps between the planks.
    private func drain() {
        for (i, r) in runs.enumerated() {
            let t = run - 0.05 * Double(i * 7 % 5), isOn = t > 0 && t < 1.3 && abs(r.position.x) < half; r.isHidden = !isOn; guard isOn else { continue }
            r.yScale = CGFloat(Ease.out(min(1, t / 0.5))) * (0.8 + 0.12 * CGFloat(i * 3 % 4)); r.xScale = 1.3; r.alpha = min(1, t * 8) * (1 - Ease.ramp(t, 0.55, 1.3)); r.position.y = -22 - 40 * CGFloat(Ease.ramp(t, 0.3, 1.3))
        }
    }
}

/// Where the planks of `Sprite.counter` meet, as the drawing has them: `GAPS` and `gap` in Art/toon/bay/pier/flood.mjs. `y` = down from the rope.
enum Gaps {
    static let list: [CGFloat] = [-1740, -1525, -1304, -1087, -873, -682, -511, -330, -138, 54, 260, 478, 670, 883, 1090, 1276, 1468, 1663]
    static func x(_ u: CGFloat, _ y: CGFloat) -> CGFloat { 92 + u * (y + 1400) / 1950 }
}

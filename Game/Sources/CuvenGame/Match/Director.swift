import CuvenCore
import SpriteKit

/// All camera work of a match: the flight at the start, a camera that breathes while we cook, small answers to what happens, and the last seconds.
/// While the match runs only the bay moves; my counter stands still under the thumbs.
public final class Director: MatchPart {
    public let node = SKNode()
    private let table: Table, rig: CameraRig, counter: SKNode, guide = Guide()
    /// Lies right in front of my kitchen, under effects and signs.
    private let front = SKNode(), flood = Flood(), victor = Victor()
    private var gullet: Gullet?, isReady = false
    private var frame: BayFrame, time = 0.0
    /// Closer when the water is high, and leaning to the side to which it runs.
    private var close = Spring(0, frequency: 0.5, damping: 0.9), lean = Spring(0, frequency: 0.4, damping: 0.7)
    /// Seconds since the final bell, and where the camera was at that moment.
    private var end: Finale?, fallen: Double?
    private struct Finale { var time = 0.0, isKnockOut: Bool, winner: Side? }

    /// `rig` carries the bay; `counter` is my kitchen in front of it.
    public init(_ t: Table, rig: CameraRig, counter: SKNode) {
        table = t; self.rig = rig; self.counter = counter; frame = BayFrame(t.window, t.layout)
        rig.node.addChild(guide.node); node.addChild(front); front.addChild(flood.node); front.addChild(victor.node); victor.node.zPosition = 8
    }
    public func layout() {
        let w = table.window; frame = BayFrame(w, table.layout)
        rig.node.position = CGPoint(x: w.width / 2, y: w.height / 2); rig.node.setScale(frame.unit)
        rig.hold(counter, middle: rig.node.position, unit: frame.unit); front.zPosition = counter.zPosition + 99 - node.zPosition; flood.layout(w); gullet?.layout(w)
    }
    public func update(_ dt: Double) {
        time += dt; rig.strength = table.isCalm ? 0 : 1; end?.time += dt
        close.goal = table.isHighTide ? 1 : 0; lean.goal = table.tide; let c = close.step(dt), l = lean.step(dt), sway = 0.6 + 0.6 * c
        var shot = CameraRig.Shot(x: 7 * sin(time * 0.31) * sway, y: 4 * sin(time * 0.43 + 1) * sway + 6 * c, zoom: 1.006 + 0.006 * sin(time * 0.27) + 0.03 * c, roll: -0.009 * l + 0.0035 * sin(time * 0.5) * sway), stance = CameraRig.Shot.rest
        if table.clock < 0, end == nil {
            let o = Opening(bay: frame)
            shot = .mix(o.shot(at: table.clock), shot, Ease.ramp(table.clock, -0.34, 0)); stance = o.counter(at: table.clock)
        }
        getReady(); guide.update(dt, clock: table.isCalm ? 0 : table.clock, sill: frame.sill, half: frame.half)
        if let e = end { finale(e, dt, &shot, &stance) }
        rig.shot = shot; rig.stance = stance
    }
    /// The large pictures of the end are fetched when it comes near, not with everything else at the start.
    private func getReady() {
        guard !isReady, end != nil || abs(table.tide) > 0.42 || table.clock > 0 && table.left < 40 else { return }; isReady = true
        Textures.shared.prepare(["gullet", "animals", "\(table.me)_end", "\(table.rival)_end"]) { [weak self] in self?.dig() }
    }
    private func dig() { if gullet == nil { let g = Gullet(); g.node.zPosition = 20; front.addChild(g.node); g.layout(table.window); gullet = g } }

    /// The last seconds. A knock-out: the big wave swallows one of us. The time is up: it looks from one to the other, and drops on the loser.
    private func finale(_ e: Finale, _ dt: Double, _ shot: inout CameraRig.Shot, _ stance: inout CameraRig.Shot) {
        typealias Shot = CameraRig.Shot
        let t = e.time, x = Double(frame.sill.x), y = Double(frame.sill.y), w = Double(frame.half.width), h = Double(frame.half.height), side = frame.isMirrored ? -1.0 : 1, away = Shot(y: -frame.below(1.25), zoom: 1.25), calm = table.isCalm
        func go(_ a: Double, _ b: Double) -> Double { Ease.inOut(Ease.ramp(t, a, b)) }
        switch (e.isKnockOut, e.winner) {
        case (true, .me):
            // my kitchen leaves the picture and the camera steps back, so that the biggest mouth of the world has room. Then it comes close to a very full face, and looks after what comes out of it
            let wide = min(w / 660, h / 400)
            shot = .mix(shot, Shot(x: x, y: y + 205, zoom: wide), go(Last.still, 0.5)); shot = .mix(shot, Shot(x: x, y: y + 130, zoom: wide * 1.22), go(Last.shut + 0.05, Last.burp - 0.1))
            shot = .mix(shot, Shot(x: x + 130 * side, y: y + 70, zoom: wide * 1.08), go(Last.burp, Last.burp + 0.5)); stance = .mix(.rest, away, Ease.into(Ease.ramp(t, Last.still, 0.6)))
            if t > Last.burp + 0.8 { victor.cheer(dt, chef: table.me, window: table.window, isLeft: side > 0, size: 0.44, isCalm: calm) }
        case (true, _):
            // it rises right behind my planks, they give way, and we are in. Between its jaws one sees the friend laugh; when it lets us go there is only water where my kitchen was
            let isIn = t > Last.inside, isOut = t > Last.dark, down = Ease.into(Ease.ramp(t, 0.25, Last.inside)); dig()
            stance = isIn ? away : Shot(y: -frame.below(1) * down, roll: -0.05 * down)
            if isOut { shot = Shot(x: x * 0.7, y: y * 0.6 + 20, zoom: 1.2 + 0.09 * go(Last.burp, 4)) } else if isIn { shot = Shot(x: x * 0.85, y: y * 0.85 + 20, zoom: 1.3 + 0.2 * Ease.ramp(t, Last.inside, Last.dark)) }
            gullet?.update(dt, at: t - Last.inside, shuts: Last.dark - Last.inside, opens: Last.burp - Last.inside, isCalm: calm)
            if isOut || calm { flood.update(dt, goal: min(0.8, 0.5 + ((y - shot.y) * shot.zoom - 62) / (2 * h)), isCalm: calm) }
            if t > Last.burp + 0.12 { victor.swim(dt, chef: table.me, excuse: table.say(Say.Curtain.excuse["\(table.me)"] ?? Say.Curtain.pardon), window: table.window, isCalm: calm) }
        default:
            // close to its face as long as it cannot decide
            shot = .mix(shot, Shot(x: x * 0.35, y: y * 0.7 + 20, zoom: 1.16), go(0.15, 0.9)); guard rig.isDecided else { return }
            if fallen == nil { fallen = t }; let f = fallen ?? t; func on(_ a: Double, _ b: Double) -> Double { go(f + a, f + b) }
            shot = .mix(shot, e.winner == nil ? Shot(x: x * 0.5, y: y * 0.5 + 20, zoom: 1.1) : Shot(x: x * 0.8, y: y * 0.8 + 20, zoom: 1.3), on(0.1, 0.9))
            if e.winner != .me { stance = Shot(y: -h * 0.09 * on(0, 0.8), roll: -0.02 * on(0, 0.5)); flood.update(dt, goal: 0.17, isCalm: calm) }
            if e.winner == .me, t > f + 0.25 { victor.cheer(dt, chef: table.me, window: table.window, isLeft: false, size: 0.56, isCalm: calm) }
        }
    }

    public func moment(_ m: Moment) {
        let shop = CGPoint(x: frame.sill.x, y: frame.sill.y + 70)
        switch m {
        case .count(0): rig.punch(0.02, at: shop)
        case .goldenCalls: rig.punch(0.05, at: shop)
        case .goldenWon(let s): rig.punch(s == .me ? 0.05 : -0.03, at: shop)
        case .highTide: rig.punch(0.06, at: shop); rig.shake(0.45)
        case .seconds(let n) where n <= 10: rig.punch(0.012 + 0.0022 * Double(10 - n), at: shop)
        case .strikes(let k) where k == .wave: rig.shake(0.35)
        case .struck(.me, let k, _): rig.punch(-0.045, at: shop); rig.shake(k == .wave ? 0.75 : k == .fish ? 0.6 : 0.4)
        case .struck(.rival, _, _): rig.punch(0.05, at: shop); rig.shake(0.25)
        case .knockOut(let w): end = Finale(isKnockOut: true, winner: w); rig.shake(1); table.services.feel(.heavy)
        case .timeUp(let w): end = Finale(isKnockOut: false, winner: w); rig.punch(-0.05, at: shop)
        default: break
        }
    }
    public func point(_ p: Place) -> CGPoint? { nil }
}

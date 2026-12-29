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
    /// Closer when the water is high, and leaning to the side to which it runs. When the clock has run out the camera holds its breath.
    private var close = Spring(0, frequency: 0.5, damping: 0.9), lean = Spring(0, frequency: 0.4, damping: 0.7), aside = Spring(0, frequency: 1.1, damping: 1), breath = 1.0, isHeld = false, isNew = false
    /// Seconds since the final bell, and where the camera was at that moment.
    private var end: Finale?
    private struct Finale { var time = 0.0, isKnockOut: Bool, winner: Side? }

    /// `rig` carries the bay; `counter` is my kitchen in front of it.
    public init(_ t: Table, rig: CameraRig, counter: SKNode) {
        table = t; self.rig = rig; self.counter = counter; frame = BayFrame(t.window, t.layout)
        rig.node.addChild(guide.node); guide.eats = { t.services.play("crunch", volume: 0.25, rate: 1, pan: 0.3) }; victor.plays = { t.services.play($0, volume: $1, rate: 1, pan: 0) }; node.addChild(front); front.addChild(flood.node); front.addChild(victor.node)
    }
    public func layout() {
        let w = table.window; frame = BayFrame(w, table.layout); isNew = true
        rig.node.position = CGPoint(x: w.width / 2, y: w.height / 2); rig.node.setScale(frame.unit)
        rig.hold(counter, middle: rig.node.position, unit: frame.unit); front.zPosition = counter.zPosition + 99 - node.zPosition; flood.layout(w, isMirrored: frame.isMirrored); gullet?.layout(w)
    }
    public func update(_ dt: Double) {
        time += dt; rig.strength = table.isCalm ? 0 : 1; end?.time += dt
        close.goal = table.isHighTide ? 1 : 0; lean.goal = table.tide; aside.goal = rig.aside; if isNew { isNew = false; aside.jump(to: aside.goal) }; let c = close.step(dt), l = lean.step(dt), sway = (0.6 + 0.6 * c) * breath; if isHeld { breath = max(0, breath - dt / 0.3) }
        var shot = CameraRig.Shot(x: 7 * sin(time * 0.31) * sway + aside.step(dt), y: 4 * sin(time * 0.43 + 1) * sway + 6 * c, zoom: 1.006 + 0.006 * breath * sin(time * 0.27) + 0.03 * c, roll: -0.009 * l + 0.0035 * sin(time * 0.5) * sway), stance = CameraRig.Shot.rest
        if table.clock < 0, end == nil {
            let o = Opening(bay: frame)
            shot = .mix(o.shot(at: table.clock), shot, Ease.ramp(table.clock, -0.34, 0)); stance = o.counter(at: table.clock)
        }
        getReady(); guide.update(dt, clock: table.isCalm ? 0 : table.clock, nose: shot.seen(nose, depth: 1.1), half: frame.half, isMirrored: frame.isMirrored)
        if let e = end { finale(e, dt, &shot, &stance) }
        rig.shot = shot; rig.stance = stance
    }
    /// Where the big wave lies when the camera is at rest.
    private var nose: CGPoint { let p = table.point(.bigWave), m = rig.node.position; return CGPoint(x: (p.x - m.x) / frame.unit, y: (p.y - m.y) / frame.unit) }
    /// The large pictures of the end are fetched when it comes near, not with everything else at the start.
    private func getReady() {
        guard !isReady, end != nil || abs(table.tide) > 0.42 || table.clock > 0 && table.left < 40 else { return }; isReady = true
        Textures.shared.prepare(["gullet", "animals", "\(table.me)_end", "\(table.rival)_end"]) { [weak self] in self?.dig() }
        if let p = table.pile, p.on == .me { victor.hat.fetch(p.of) }
    }
    private func dig() { if gullet == nil { let g = Gullet(); g.node.zPosition = 20; front.addChild(g.node); g.layout(table.window); gullet = g } }

    /// The last seconds. A knock-out: the big wave swallows one of us. The time is up: it looks from one to the other, and drops on the loser.
    /// One law for all of them: the winner's camera flies with the wave, the loser's camera is hit by it. Between two moves it stands.
    private func finale(_ e: Finale, _ dt: Double, _ shot: inout CameraRig.Shot, _ stance: inout CameraRig.Shot) {
        typealias Shot = CameraRig.Shot
        let t = e.time, x = Double(frame.sill.x), y = Double(frame.sill.y), w = Double(frame.half.width), h = Double(frame.half.height), away = Shot(y: -frame.below(1.25), zoom: 1.25), calm = table.isCalm
        func go(_ a: Double, _ b: Double) -> Double { Ease.inOut(Ease.ramp(t, a, b)) }
        switch (e.isKnockOut, e.winner) {
        case (true, .me):
            // one move up, and my kitchen leaves the picture. This frame holds the biggest mouth of the world with its brows, the full face, the burp and what comes out of it
            shot = .mix(shot, Shot(x: x, y: y + 190, zoom: frame.embrace), go(Last.still, 0.55)); stance = .mix(.rest, away, Ease.into(Ease.ramp(t, Last.still, 0.5)))
            if t > Last.comes { cheer(dt, laughs: t > Last.laughs) }
        case (true, _):
            // it rises right behind my planks, they give way, and we are in. While it is dark the camera finds its last place: there is only water where my kitchen was
            let isIn = t > Last.inside, isOut = t > Last.dark, down = Ease.into(Ease.ramp(t, 0.25, Last.inside)); dig()
            stance = isIn ? away : Shot(y: -frame.below(1) * down, roll: -0.05 * down)
            if isOut { shot = adrift } else if isIn { shot = Shot(x: x * 0.85, y: y * 0.85 + 20, zoom: 1.3 + 0.2 * Ease.ramp(t, Last.inside, Last.dark)) }
            gullet?.update(dt, at: t - Last.inside, shuts: Last.dark - Last.inside, opens: Last.burp - Last.inside, isCalm: calm)
            if isOut || calm { flood.update(dt, level: Self.surface, isCalm: calm) }
            if t > Last.burp + 0.25 { swim(dt) }
        default:
            // nothing moves until the wave has made up its mind. Then it falls
            let d = -(rig.fall ?? table.falls), hasFallen = d >= 0
            switch e.winner {
            case .me:
                let k = Ease.inOut(Ease.ramp(d, -0.26, 0.2)); shot = .mix(shot, h > w ? Opening.pair(frame, aside: 0.3) : Opening.pair(frame, closer: 0.75, aside: 0.44), k); stance = .mix(.rest, away, k)
                if d > 0.2 { cheer(dt, laughs: d > 0.35) }
            case nil: if hasFallen { shot.zoom *= 1 - 0.06 * Ease.out(Ease.ramp(d, 0, 0.8)) }
            default:
                // my planks give way before the open mouth, and it comes at the glass. Then the water covers the lens. When it sinks my kitchen is gone, as after a knock-out, and I come up out of it
                let down = Ease.into(Ease.ramp(d, -0.36, 0)); stance = Shot(y: -frame.below(1) * down, roll: -0.05 * down)
                guard hasFallen else { return }
                let isOut = d > 0.16; if isOut { shot = adrift; stance = away }
                flood.update(dt, level: isOut ? Self.surface : 0, cover: isOut ? 1 - Ease.inOut(Ease.ramp(d, 0.22, 0.62)) : Ease.out(d / 0.16), isCalm: calm)
                if d > 0.5 { swim(dt) }
            }
        }
    }
    /// Where the sea stands after my shop has gone under, as a part of the window.
    private static let surface = 0.33
    /// The last picture of the loser: he laughs over there, the big wave lies whole between us, and there is only water where my kitchen was.
    private var adrift: CameraRig.Shot {
        let w = Double(frame.half.width), h = Double(frame.half.height), zoom = min(1.2, max(0.9, w / 690)), far = WavePath(table.window, table.layout).reach(-1, .rest, isGrown: table.isHighTide)
        return CameraRig.Shot(x: Double(frame.sill.x) + (frame.isMirrored ? -1 : 1) * min(0.1 * w / zoom, w / zoom - far - 22 / Double(frame.unit)), y: Double(frame.sill.y) - 62 + (1 - 2 * Self.surface) * h / zoom, zoom: zoom)
    }
    /// My own cook comes up before the lens, in the corner in which the result will show him.
    private func cheer(_ dt: Double, laughs: Bool) { victor.node.zPosition = 8; victor.cheer(dt, chef: table.me, window: table.window, isLeft: !frame.isMirrored, laughs: laughs, isCalm: table.isCalm) }
    private func swim(_ dt: Double) {
        victor.node.zPosition = 2.5; victor.swim(dt, chef: table.me, excuse: table.say(Say.Curtain.excuse["\(table.me)"] ?? Say.Curtain.pardon), surface: Self.surface * table.window.height, window: table.window, isLeft: frame.isMirrored, isCalm: table.isCalm)
    }

    public func moment(_ m: Moment) {
        let shop = CGPoint(x: frame.sill.x, y: frame.sill.y + 70)
        switch m {
        case .count(0): rig.punch(0.02, at: shop)
        case .goldenCalls: rig.punch(0.05, at: shop)
        case .goldenWon(let s): rig.punch(s == .me ? 0.05 : -0.03, at: shop)
        case .seconds(let n) where n <= 10: rig.punch(0.012 + 0.0022 * Double(10 - n), at: shop)
        case .strikes(let k) where k == .wave: rig.shake(0.35)
        case .struck(.me, let k, _): rig.punch(-0.045, at: shop); rig.shake(k == .wave ? 0.75 : k == .fish ? 0.6 : 0.4)
        case .struck(.rival, _, _): rig.punch(0.05, at: shop); rig.shake(0.25)
        case .zero: isHeld = true
        case .knockOut(let w): end = Finale(isKnockOut: true, winner: w); isHeld = true
        case .timeUp(let w): end = Finale(isKnockOut: false, winner: w); isHeld = true
        default: break
        }
    }
    public func point(_ p: Place) -> CGPoint? { nil }
}

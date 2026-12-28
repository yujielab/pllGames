import CuvenCore
import SpriteKit

/// All camera work of a match: the flight at the start, a camera that breathes while we cook, small answers to what happens, and the last three seconds.
/// While the match runs only the bay moves; my counter stands still under the thumbs.
public final class Director: MatchPart {
    public let node = SKNode()
    private let table: Table, rig: CameraRig, counter: SKNode, guide = Guide()
    /// Lies right in front of my kitchen, under effects and signs.
    private let front = SKNode(), flood = Flood(), victor = Victor()
    private var frame: BayFrame, time = 0.0
    /// Closer when the water is high, and leaning to the side to which it runs.
    private var close = Spring(0, frequency: 0.5, damping: 0.9), lean = Spring(0, frequency: 0.4, damping: 0.7)
    /// Seconds since the final bell, and where the camera was at that moment.
    private var end: Finale?
    private struct Finale { var time = 0.0, isKnockOut: Bool, winner: Side? }

    /// `rig` carries the bay; `counter` is my kitchen in front of it.
    public init(_ t: Table, rig: CameraRig, counter: SKNode) {
        table = t; self.rig = rig; self.counter = counter; frame = BayFrame(t.window, t.layout)
        rig.node.addChild(guide.node); node.addChild(front); front.addChild(flood.node); front.addChild(victor.node)
    }
    public func layout() {
        let w = table.window; frame = BayFrame(w, table.layout)
        rig.node.position = CGPoint(x: w.width / 2, y: w.height / 2); rig.node.setScale(frame.unit)
        rig.hold(counter, middle: rig.node.position, unit: frame.unit); front.zPosition = counter.zPosition + 99 - node.zPosition; flood.layout(w)
    }
    public func update(_ dt: Double) {
        time += dt; rig.strength = table.isCalm ? 0 : 1; end?.time += dt
        close.goal = table.isHighTide ? 1 : 0; lean.goal = table.tide; let c = close.step(dt), l = lean.step(dt), sway = 0.6 + 0.6 * c
        var shot = CameraRig.Shot(x: 7 * sin(time * 0.31) * sway, y: 4 * sin(time * 0.43 + 1) * sway + 6 * c, zoom: 1.006 + 0.006 * sin(time * 0.27) + 0.03 * c, roll: -0.009 * l + 0.0035 * sin(time * 0.5) * sway), stance = CameraRig.Shot.rest
        if table.clock < 0, end == nil {
            let o = Opening(sill: frame.sill, half: frame.half)
            shot = .mix(o.shot(at: table.clock), shot, Ease.ramp(table.clock, -0.34, 0)); stance = o.counter(at: table.clock)
        }
        guide.update(dt, clock: table.isCalm ? 0 : table.clock, sill: frame.sill, half: frame.half)
        if let e = end { finale(e, dt, &shot, &stance) }
        rig.shot = shot; rig.stance = stance
    }
    /// The last three seconds belong to whoever has won.
    private func finale(_ e: Finale, _ dt: Double, _ shot: inout CameraRig.Shot, _ stance: inout CameraRig.Shot) {
        let t = e.time, x = Double(frame.sill.x), y = Double(frame.sill.y), h = Double(frame.half.height)
        if e.isKnockOut, e.winner == .me {
            // towards the shop that goes down; my kitchen leaves the picture
            let go = Ease.inOut(Ease.ramp(t, 0.1, 1.15)), slow = Ease.ramp(t, 1.15, 3.2)
            shot = .mix(shot, CameraRig.Shot(x: x + 40, y: y + 60 - 34 * slow, zoom: min(1.75, Double(frame.half.width) / 470) + 0.08 * slow, roll: 0.02), go)
            stance = CameraRig.Shot(y: -h * 1.7 * Ease.into(Ease.ramp(t, 0.1, 0.95)), zoom: 1 + 0.25 * go)
        } else if e.isKnockOut {
            // my own kitchen sinks, and he laughs over there; the water stops just below his window
            let down = Ease.inOut(Ease.ramp(t, 0.15, 2.8)); stance = CameraRig.Shot(y: -h * 0.3 * down, roll: -0.045 * Ease.ramp(t, 0.1, 1.6) + 0.008 * sin(time * 2.2))
            shot = .mix(shot, CameraRig.Shot(x: x * 0.7, y: y * 0.6 + 20, zoom: 1.22), Ease.inOut(Ease.ramp(t, 0.6, 2.6)))
            flood.update(dt, goal: t < 0.15 ? 0 : min(0.8, 0.5 + ((y - shot.y) * shot.zoom - 62) / (2 * h)), isCalm: table.isCalm)
        } else if e.winner == .rival {
            // away from my counter and over the water: he has every reason to laugh
            let go = Ease.inOut(Ease.ramp(t, 0.4, 2.3)); shot = .mix(shot, CameraRig.Shot(x: x + 10, y: y + 50, zoom: min(1.6, Double(frame.half.width) / 520), roll: 0.012), go)
            stance = CameraRig.Shot(y: -h * 1.5 * Ease.into(Ease.ramp(t, 0.4, 1.9)), zoom: 1 + 0.12 * go)
        } else {
            let go = Ease.inOut(Ease.ramp(t, 0.25, 2.6)); shot = .mix(shot, CameraRig.Shot(x: x * 0.6, y: y * 0.5 + 20, zoom: 1.16), go)
        }
        if e.winner == .me, t > (e.isKnockOut ? 0.75 : 0.45) { victor.update(dt, chef: table.me, window: table.window, isCalm: table.isCalm) }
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
        case .suffered(let k, .me): rig.punch(-0.045, at: shop); rig.shake(k == .wave ? 0.75 : k == .fish ? 0.6 : 0.4)
        case .suffered(_, .rival): rig.punch(0.05, at: shop); rig.shake(0.25)
        case .knockOut(let w): end = Finale(isKnockOut: true, winner: w); rig.shake(1); table.services.feel(.heavy)
        case .timeUp(let w): end = Finale(isKnockOut: false, winner: w); rig.punch(-0.05, at: shop)
        default: break
        }
    }
    public func point(_ p: Place) -> CGPoint? { nil }
}

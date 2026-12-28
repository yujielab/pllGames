import CuvenCore
import SpriteKit

/// My counter: griddle with flags, warm tray, board with the burger, crane, crates, bottles, bell.
public final class KitchenView: MatchPart {
    public let node = SKNode()
    private let table: Table
    private let counter = Sprite.counter.node(), griddle = GriddleView(), burger = BurgerView(), crane = CraneView(), larder = Larder(), bell = BellView(), tray: WarmTray
    private var plan: KitchenPlan, streak = 0, sizzle = 0.0, humming = false

    public init(_ t: Table) {
        table = t; plan = KitchenPlan(t.layout, t.window); tray = WarmTray(room: t.kitchen.rules.griddle.tray)
        for (n, z) in [(counter as SKNode, 0.0), (crane.rail, 4), (griddle.node, 8), (tray.node, 30), (larder.node, 36), (bell.node, 50), (burger.node, 56), (crane.node, 64)] { n.zPosition = CGFloat(z); node.addChild(n) }
    }
    public func layout() {
        plan = KitchenPlan(table.layout, table.window)
        counter.position = plan.counter.at; counter.setScale(plan.counter.unit)
        griddle.layout(plan); tray.layout(plan); larder.layout(plan); bell.layout(plan); burger.layout(plan, table.layout.burger); crane.layout(plan)
    }
    public func update(_ dt: Double) {
        let k = table.kitchen
        griddle.update(dt, k); tray.update(dt, k.tray); burger.update(dt, k); crane.stack = burger.top; crane.update(dt, k, top: burger.top); larder.update(dt); bell.update(dt, isReady: k.isComplete)
        sound(dt, k)
    }
    private func sound(_ dt: Double, _ k: Kitchen) {
        let n = k.spots.count { $0 != nil }, goal = n == 0 ? 0 : 0.35 + 0.15 * Double(n)
        if abs(goal - sizzle) > 0.02 { sizzle = goal; table.services.loop("sizzle_loop", volume: goal, rate: 1) }
        let hums = k.load.map { $0.stage == .carrying || $0.stage == .hanging } ?? false
        if hums != humming { humming = hums; table.services.loop("crane_loop", volume: hums ? 0.6 : 0, rate: 1) }
    }
    private func play(_ s: String, _ volume: Double = 1, rate: Double = 1, at p: Place? = nil) {
        let x = p.map { Double(table.point($0).x / max(1, table.window.width)) - 0.5 } ?? 0
        table.services.play(s, volume: volume, rate: rate, pan: x * 0.9)
    }

    public func moment(_ m: Moment) {
        switch m {
        case .kitchen(let e): event(e)
        case .refused(let r, let p): refuse(r, p)
        case .missing: bell.refuse(); play("bell_dull", at: .bell)
        case .served: bell.ring(); play("bell", at: .bell); table.services.feel(.success); burger.arrive(); play("plate", 0.7, at: .board)
        case .order: burger.arrive()
        default: break
        }
    }
    private func event(_ e: Kitchen.Event) {
        let feel = table.services.feel
        switch e {
        case .pressed(let i): play("sizzle_start", at: .spot(i)); table.fx.burst(.grease, at: table.point(.spot(i))); feel(.thud)
        case .star(let i, let side): griddle.spots[i].call(); play(side == 1 ? "cue_flip" : "cue_done", at: .spot(i))
        case .smoking: break
        case .burnt(let i): play("burn", at: .spot(i)); table.fx.burst(.smoke, at: table.point(.spot(i)))
        case .cleared: break
        case .flipped(let i, _): play("sizzle_start", 0.8, at: .spot(i)); table.fx.burst(.grease, at: table.point(.spot(i))); feel(.thud)
        case .lifted(_, _, let toTray): play(toTray ? "drop_meat" : "flip_0", at: .tray)
        case .hopped: play("flip_1", 0.7, at: .tray)
        case .picked(let f): crane.pick(f, from: larder.mouth(f)); play("pick_\(Int.random(in: 0 ... 2))", at: .crate(f)); feel(.tap)
        case .landed(_, let f, let how, _): landed(f, how)
        case .sauced: play("drop_soft", at: .board)
        case .wrong: feel(.warning)
        case .waitsForBeef: table.fx.note(table.say(Say.Match.beef), at: crane.point)
        case .complete: burger.close(); play("land_4", 0.8, at: .board); feel(.success)
        case .undone: play("undo", at: .board)
        }
    }
    private func landed(_ f: Food, _ how: Kitchen.Landing) {
        let s: String = switch f { case .lettuce: "drop_leaf"; case .tomato, .egg, .pickles: "drop_wet"; case .patty: "drop_meat"; default: "drop_soft" }
        play(s, at: .board); table.services.feel(.soft)
        if how == .neat { play("land_\(min(4, streak))", 0.8, at: .board); streak += 1; table.fx.burst(.spark, at: table.point(.burgerTop)) } else { streak = 0; if how != .fine { play(how == .wobbly ? "wobble" : "slip", at: .board) } }
    }
    private func refuse(_ r: Kitchen.Refusal, _ p: Place) {
        play("ui_error", 0.7, at: p); table.services.feel(.warning)
        if case .spot(let i) = p { griddle.spots[i].refuse() }
        switch r {
        case .notYet: table.fx.note(table.say(Say.Match.notyet), at: table.point(p))
        case .noRoom: tray.shake(); table.fx.note(table.say(Say.Match.noroom), at: table.point(.tray))
        default: break
        }
        if case .crate(let f) = p { larder.shake(f) }
        if case .bell = p { bell.refuse() }
    }

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .spot(let i): return node.convert(griddle.spots[i].node.position, from: griddle.node)
        case .tray: return plan.tray.at
        case .board: return plan.board.at
        case .burgerTop: return CGPoint(x: plan.board.at.x, y: plan.board.at.y + burger.top * plan.board.unit)
        case .hook: return crane.point
        case .crate(let f): return larder.mouth(f)
        case .bell: return CGPoint(x: plan.bell.at.x, y: plan.bell.at.y - 62 * plan.bell.unit)
        default: return nil
        }
    }
    /// A finger rests on a crate or a bottle: it stays pressed.
    public func press(_ f: Food?, _ on: Bool) { if let f { larder.press(f, on) } }
}

import CuvenCore
import SpriteKit

/// Everything the player reads during a match: duel bar with both faces, clock, order tickets, prank floats, menu button, countdown, signs and points.
/// It reads the `Table` once per frame; the moments add what has no state: pushes, slams, fanfares. The single boards are in the folder `Hud`.
public final class Hud: MatchPart {
    public let node = SKNode()
    private let table: Table
    private let bar = DuelBar(), cooks = [BarCook(.me), BarCook(.rival)], clock = BuoyClock(), tickets: TicketLine, floats = [PrankFloat(0), PrankFloat(1)], menu = Sprite.cog.node(), countdown = Countdown(), sign = SkySign(), star = Sprite.starLead.node()
    private var plan: HudPlan, time = 0.0, leader: Side?, flight = 1.0

    public init(_ t: Table) {
        table = t; plan = HudPlan(t.layout, t.window); tickets = TicketLine(t)
        let parts: [(SKNode, CGFloat)] = [(tickets.node, 5), (floats[0].node, 42), (floats[1].node, 42), (bar.node, 50), (clock.node, 57), (cooks[0].node, 60), (cooks[1].node, 60), (star, 70), (menu, 72), (sign.node, 74), (countdown.node, 90)]
        for (n, z) in parts { n.zPosition = z; node.addChild(n) }
    }
    public func layout() {
        plan = HudPlan(table.layout, table.window); bar.layout(plan); clock.layout(plan); tickets.layout(plan); sign.layout(plan)
        cooks[0].layout(plan, name: table.say(Say.Room.me)); cooks[1].layout(plan, name: table.say(Say.Room.friend))
        for (f, s) in zip(floats, plan.floats) { f.layout(s) }
        menu.position = plan.menu.at; menu.setScale(plan.menu.unit)
    }
    public func update(_ dt: Double) {
        let calm = table.isCalm; time += dt
        bar.update(dt, tide: table.tide, isCalm: calm); clock.update(dt, left: table.left, isHighTide: table.isHighTide, isCalm: calm)
        cooks[0].update(dt, chef: table.me, tide: table.tide, isCalm: calm); cooks[1].update(dt, chef: table.rival, tide: -table.tide, isCalm: calm)
        tickets.update(dt, isCalm: calm); for (i, f) in floats.enumerated() { f.update(dt, table.floats[i], isOver: table.arePranksOver, isCalm: calm) }
        countdown.update(dt, isCalm: calm); sign.update(dt, isCalm: calm); lead(dt)
    }
    /// The star sits on the porthole of the one who is ahead and flies over when that changes.
    private func lead(_ dt: Double) {
        let now: Side? = table.tide > 0 ? .me : table.tide < 0 ? .rival : nil; if now != leader { if leader != nil { flight = 0 }; leader = now }
        star.isHidden = now == nil; guard let now else { return }
        flight = min(1, flight + dt / 0.5); func seat(_ s: Side) -> CGPoint { let p = plan.portholes[s == .me ? 0 : 1]; return CGPoint(x: p.at.x + (s == .me ? -39 : 39) * p.unit, y: p.at.y + 34 * p.unit) }
        let a = seat(now.other), b = seat(now), t = CGFloat(Ease.inOut(flight)); star.position = CGPoint(x: a.x + (b.x - a.x) * t, y: a.y - 40 * sin(.pi * t)); star.setScale(plan.portholes[0].unit * (1 + 0.8 * sin(.pi * t))); star.zRotation = (now == .me ? 0.2 : -0.2) + 6.28 * t
    }

    public func moment(_ m: Moment) {
        switch m {
        case .count(let n): count(n)
        case .order(let o, let gold): tickets.begin(o, gold: gold); play("ticket", 0.8)
        case .missing(let row): tickets.miss(row); table.fx.note(table.say(Say.Match.missing), at: tickets.row(row + 1), color: Palette.yellow)
        case .pushed(let s, _, let a, _): bar.kick((s == .me ? 1 : -1) * (0.6 + 3 * a)); clock.nudge(s == .me ? 3 : -3); cooks[s == .me ? 1 : 0].hurt(); cooks[s == .me ? 1 : 0].feel(.panic, for: 0.8); cooks[s == .me ? 0 : 1].feel(.happy, for: 1)
        case .lead(let s): play(s == .me ? "lead_up" : "lead_down")
        case .goldenCalls: sign.show(table.say(Say.Match.golden), .gold); play("golden")
        case .goldenWon(let s): sign.show(table.say(s == .me ? Self.goldMine : Self.goldHis), s == .me ? .gold : .coral); if s == .me { play("golden_won") }
        case .highTide: sign.show(table.say(Say.Match.hightide), .tide); play("horn")
        case .seconds(let n): clock.tick(n); play("tick_\(n % 2)", 0.8)
        case .floatFull(let i, _): floats[i].ring(); play("float_full")
        case .touch(.float(let i), let on): floats[i].press(on)
        case .touch(.menu, let on): menu.run(SKAction.scale(to: plan.menu.unit * (on ? 0.88 : 1), duration: on ? 0.03 : 0.2) { Ease.back($0, 3) })
        case .refused(_, .float(let i)): floats[i].rattle(); play("pick_2", 0.4)
        case .suffered(_, let s): cooks[s == .me ? 0 : 1].feel(.panic, for: 1.2); cooks[s == .me ? 0 : 1].hurt(); cooks[s == .me ? 1 : 0].feel(.happy, for: 1.2)
        default: break
        }
    }
    private static let goldMine = Phrase("金单到手！", "Golden order won!"), goldHis = Phrase("金单被抢走了", "Your friend won the gold")
    private func count(_ n: Int) {
        let text = n > 0 ? "\(n)" : table.say(Say.Match.go), color = [Palette.yellow, Palette.turquoise, Palette.yellow, Palette.coral][max(0, min(3, n))]
        countdown.show(text, color: color, in: table.window, hold: n > 0 ? 0.76 : 0.8); play(n > 0 ? "count_\(3 - n)" : "count_go")
    }
    private func play(_ s: String, _ volume: Double = 1) { table.services.play(s, volume: volume, rate: 1, pan: 0) }

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .float(let i): plan.floats[i].at
        case .ticket: CGPoint(x: plan.ticket.midX, y: plan.ticket.midY)
        case .nextTicket: CGPoint(x: plan.coming.midX, y: plan.coming.midY)
        case .clock: plan.clock.at
        case .porthole(let s): plan.portholes[s == .me ? 0 : 1].at
        case .barBorder: CGPoint(x: plan.bar.at.x + bar.foam * plan.bar.unit, y: plan.bar.at.y)
        case .menu: plan.menu.at
        default: nil
        }
    }
}

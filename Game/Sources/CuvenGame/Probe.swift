import CuvenCore
import SpriteKit

/// Development only: what a test player knows and where it can put its fingers, as JSON. Points from the top left corner of the window.
public enum Probe {
    public static func state(_ stage: Stage) -> String {
        let h = stage.window.height, top = stage.sheets.last ?? stage.screen
        var o: [(String, String)] = [
            ("screen", text(name(stage.screen))), ("sheets", list(stage.sheets.map { text(name($0)) })), ("nodes", "\(stage.nodeCount)"), ("time", number(stage.time)),
            ("buttons", list(top.map { buttons($0, stage, h) } ?? [])),
        ]
        if let m = stage.screen as? MatchScreen, let t = m.table { o.append(("match", match(m, t, h))) }
        return object(o)
    }
    /// Which part of the game runs now, in one word: for whoever counts pictures.
    public static func scene(_ stage: Stage) -> String {
        guard stage.isAtRest else { return stage.wave }
        guard let m = stage.screen as? MatchScreen, let t = m.table else { return name(stage.screen) }
        return m.course.isRunning ? "cooking" : t.clock > 1 ? "ending" : "opening"
    }
    /// My line to the friend in words: a test writes it down whenever it changes.
    public static func line(_ stage: Stage) -> String {
        guard let c = stage.flow.client else { return "none" }
        let state = if case .lost = c.state { "lost" } else { "\(c.state)" }
        guard let r = c.room else { return "\(state) \(c.code ?? "without digits")" }
        let seats = r.seats.map { $0.map { ($0.on ? "here" : $0.isElsewhere ? "elsewhere" : "away") + ($0.rdy ? "+ready" : "") } ?? "empty" }.joined(separator: "/")
        return "\(state) \(r.code) \(r.ph) match \(r.m) seats \(seats) mine \(r.you) wins \(r.wins[0]):\(r.wins[1])" + (r.g?.res.map { " result \($0.why) won by \($0.w)" } ?? "")
    }
    /// In a match with my friend: the seconds on the room's own clock, and what this phone believes right then.
    public static func tide(_ stage: Stage) -> (time: Double, says: String)? {
        guard let c = stage.flow.client, let r = c.room, r.ph == .play, let g = r.g, let t = c.roomTime else { return nil }
        return (t, "tide \(g.tide) serves \(g.serves[0])/\(g.serves[1]) trip \(Int(c.roundTrip ?? -1))")
    }
    private static func name(_ s: Screen?) -> String { s.map { "\(type(of: $0))" } ?? "" }
    private static func number(_ x: Double) -> String { x.isFinite ? "\((x * 1000).rounded() / 1000)" : "null" }
    private static func text(_ s: String) -> String {
        "\"" + s.unicodeScalars.map { $0 == "\"" ? "\\\"" : $0 == "\\" ? "\\\\" : $0.value < 32 ? " " : String($0) }.joined() + "\""
    }
    private static func list(_ l: [String]) -> String { "[" + l.joined(separator: ",") + "]" }
    private static func object(_ o: [(String, String)]) -> String { "{" + o.map { "\"\($0.0)\":\($0.1)" }.joined(separator: ",") + "}" }
    private static func box(_ b: Box) -> String { list([b.x, b.y, b.w, b.h].map(number)) }

    private static func buttons(_ n: SKNode, _ stage: Stage, _ h: CGFloat) -> [String] {
        var out: [String] = []
        if n.isHidden || n.alpha < 0.1 { return [] }
        if let b = n as? Button, b.isAccessibilityElement {                               // a board that is only an ornament does not count
            let a = b.area, c = [CGPoint(x: a.minX, y: a.minY), CGPoint(x: a.maxX, y: a.minY), CGPoint(x: a.minX, y: a.maxY), CGPoint(x: a.maxX, y: a.maxY)].map { b.convert($0, to: stage) }
            let x = c.map(\.x), y = c.map(\.y)
            let r = Box(Double(x.min()!), Double(h - y.max()!), Double(x.max()! - x.min()!), Double(y.max()! - y.min()!))
            out.append(object([("label", text(b.label)), ("box", box(r)), ("on", "\(b.isOn)")]))
        }
        for c in n.children { out += buttons(c, stage, h) }
        return out
    }
    private static func match(_ m: MatchScreen, _ t: Table, _ h: CGFloat) -> String {
        let k = t.kitchen, l = t.layout
        func food(_ f: Food?) -> String { f.map { text(String($0.code)) } ?? "null" }
        var o: [(String, String)] = [
            ("running", "\(m.course.isRunning)"), ("clock", number(t.clock)), ("left", number(t.left)), ("tide", number(t.tide)), ("serves", list(["\(t.serves.me)", "\(t.serves.rival)"])),
            ("number", "\(t.number)"), ("order", k.order.map { text($0.text) } ?? "null"), ("next", t.next.map { text($0.text) } ?? "null"),
            ("golden", t.golden.map { text($0.order.text) } ?? "null"),
            ("spots", list(k.spots.indices.map { i in k.spots[i].map { object([("stage", text("\($0.stage)")), ("flag", number(k.flag(i)))]) } ?? "null" })),
            ("tray", "\(k.tray.count)"), ("layers", list(k.layers.map { food($0.food) })), ("done", "\(k.done)"), ("wanted", food(k.wanted)), ("complete", "\(k.isComplete)"), ("stunned", "\(k.isStunned)"),
            ("load", k.load.map { object([("food", food($0.food)), ("stage", text("\($0.stage)")), ("offset", number($0.offset)), ("age", number($0.age)), ("amount", number($0.amount))]) } ?? "null"),
            ("floats", list(t.floats.map { object([("kind", text("\($0.kind)")), ("fill", number($0.fill)), ("full", "\($0.isFull)")]) })),
            ("boxes", object([("spots", list(l.spots.map(box))), ("tokens", list(l.tokens.map(box))), ("crates", object(zip(Food.crates, l.crates).map { (String($0.code), box($1)) })), ("bell", box(l.bell)), ("burger", box(l.burger)), ("menu", box(l.menu)),
                              ("ticket", box(l.ticket)), ("next", box(l.nextTicket)), ("tray", box(l.tray)), ("bar", box(l.bar)), ("clock", box(l.clock)), ("rival", box(l.rival))])),
        ]
        if let d = t.defence { o.append(("defence", object([("kind", text("\(d.kind)")), ("age", number(d.age)), ("window", number(d.window)), ("progress", number(d.progress)), ("ink", number(d.ink)), ("open", "\(d.outcome == nil)"), ("leg", "\(d.flight.leg)")]))) }
        if let p = m.pranks.point(.intruder) { o.append(("intruder", list([number(Double(p.x)), number(Double(h - p.y))]))) }
        return object(o)
    }
}

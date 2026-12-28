/// How the small messages are worked into the state. Whatever is already known is not told again.
extension RoomClient {
    func work(_ m: Wire.Down) {
        guard let r = room, var g = r.g else { return }
        let old = g
        switch m {
        case .tide(let t):
            guard t.serves[t.seat] > g.serves[t.seat] else { return }                       // a repetition
            (g.tide, g.serves, g.best, g.next, g.hand, g.fill) = (t.tide, t.serves, t.best, t.next, t.hand, t.fill)
            if t.gold == 1 { g.gold.w = t.seat }
            var told = Changes.game(old, g, me: r.you, uncounted)                             // more than one if a message was lost
            if let i = told.lastIndex(where: { if case .tide(let x) = $0 { x.seat == t.seat } else { false } }) { told[i] = .tide(t) }
            events += told
            if t.seat == r.you { uncounted[t.o] = nil }
        case .prank(let f, let hand, let fill):
            guard f.p > lastPrank else { return }
            lastPrank = f.p; g.air.append(f); g.hand = hand; g.fill = fill; events.append(.prank(f))
        case .out(let o):
            guard let i = g.air.firstIndex(where: { $0.p == o.p }) else { return }
            let f = g.air.remove(at: i); g.landed = o.landed; events.append(.answered(o, flight: f))
        default: return
        }
        room?.g = g
    }
    func confirm(_ n: Int, _ no: String?) {
        guard let a = queue.first(where: { $0.n == n }) else { return queue.removeAll { $0.n < n } }
        queue.removeAll { $0.n <= n }
        guard let no else { return }
        if case .serve(_, _, let order, _, _) = a.up { uncounted[order] = nil }
        events.append(.refused(no))
    }
}

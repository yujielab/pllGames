import CuvenCore

/// A match in a room, against my friend or against the computer. Reads the room once per frame, feeds the table,
/// and turns what the room reports into moments: in the right order, and each of them once.
final class RoomCourse: Course {
    weak var match: MatchScreen!
    private let client: RoomClient
    /// The room inside the phone, nil in a match with a friend.
    private let practice: PracticeRoom?
    private var seat = 0, orders: [Order] = [], length = 180.0
    /// Place of the order on my board (`Referee.golden` = the golden one), and of the next one from the list.
    private var place = -1, following = 0
    private enum Gold {
        case silent
        /// My next order.
        case called
        /// On my board, whoever has won it.
        case cooking
        case over
    }
    private var gold: (order: Order, state: Gold)?
    private var count = 4, second = 11, hasTurned = false, hasMusic = false, leader: Side?
    /// What the room has reported and nobody has been told yet; after a break the parcels leave one after the other.
    private var news: [RoomClient.Event] = [], rest = 0.0
    /// Pranks on their way to me that I cannot see yet.
    private var flights: [Wire.Flight] = []
    private var result: Wire.Result?, sinceBell = 0.0, sinceEnd = 0.0, isDone = false, isGone = false

    init(_ c: RoomClient, practice p: PracticeRoom?) { client = c; practice = p }

    private var flow: Flow { match.flow }
    private var rules: Rules { table.kitchen.rules }
    private var now: Int { Int(table.clock * 1000) }
    var isRunning: Bool { table.clock > 0 && table.clock < length && result == nil }
    /// The room's tide belongs to seat 0, mine is seen from my shop.
    private func mine(_ tide: Int) -> Double { Double(seat == 0 ? tide : -tide) / Double(Referee.full) }
    private func side(_ s: Int) -> Side { s == seat ? .me : .rival }

    // MARK: Beginning

    func build() {
        guard let r = client.room, let g = r.g else { return }
        seat = r.you; length = Double(g.dur) / 1000; orders = g.orders.compactMap(Order.init); gold = Order(g.gold.o).map { ($0, g.gold.w < 0 ? .silent : .over) }
        if let p = r.seats[seat] { table.me = Chef(wire: p.ch); if p.aid == 1 { table.kitchen = Kitchen(rules: Rules.standard.withLifeRing) } }
        if let p = r.seats[1 - seat], p.ch >= 0 { table.rival = Chef(wire: p.ch) } else if table.rival == table.me { table.rival = Chef.allCases.first { $0 != table.me } ?? .keel }
        readClock(0)
        if table.clock < 0 { table.kitchen.warmUp() } else { following = client.nextOrder; count = -1 }          // back after the app was closed: the griddle is cold
        flights = g.air.filter { $0.from != seat }
        table.isRivalAway = isFriendAway; if table.isRivalAway { table.patience = Self.patience }
        readRoom(g, isFirst: true); leader = table.tide > 0 ? .me : table.tide < 0 ? .rival : nil
    }

    // MARK: Once per frame

    func update(_ dt: Double) {
        guard result == nil else { return leaveSoon(dt) }
        if case .closed(let why) = client.state { result = Wire.Result(w: -1, why: .away, tide: 0, serves: [0, 0], best: [0, 0], landed: [0, 0]); isGone = true; return flow.explain(why) }
        readClock(dt); tellTime()
        rest -= dt; while rest <= 0, !news.isEmpty, result == nil { hear(news.removeFirst()) }
        guard result == nil, let g = client.room?.g else { return }
        watchLines(dt); callGold(g); readRoom(g); startFlight()
        client.pose(act: act.rawValue, layers: table.kitchen.layers.count, patties: table.kitchen.spots.count { $0 != nil })
        if table.clock >= length { settle(dt) }
        if news.isEmpty, let r = g.res { finish(r) }                                  // the report came before this screen was there
    }
    private func readClock(_ dt: Double) {
        table.clock = client.matchTime.map { $0 / 1000 } ?? table.clock + dt; table.left = max(0, min(length, length - table.clock))
    }
    private func tellTime() {
        let c = Int((-table.clock).rounded(.up))
        if c < count { if table.clock < 0.6 { match.say(.count(max(0, c))) }; count = c }
        if place < 0, table.clock > -3.05 { next() }
        if table.clock >= 0, !hasMusic { hasMusic = true; play(table.clock * 1000 < Double(rules.match.highTide) ? "music_match" : "music_rush") }
        if !hasTurned, now >= rules.match.highTide { hasTurned = true; if table.left > 5 { match.say(.highTide); play("music_rush") } }
        let s = Int(table.left.rounded(.up)); if s < second, s > 0 { second = s; match.say(.seconds(s)) }
    }
    /// The music is as long as the match and changes together with the tide.
    private func play(_ track: String) { table.services.music(track, fade: table.clock < 1 ? 0.02 : 0.15, then: nil) }

    /// Values that are simply there. Tide and burgers wait while reports about them wait.
    private func readRoom(_ g: Wire.Game, isFirst: Bool = false) {
        if news.isEmpty { table.tide = mine(g.tide); table.serves = (g.serves[seat], g.serves[1 - seat]) }
        for i in 0 ... 1 {
            let fill = client.isPending(token: i) ? 0 : g.fill[seat][i], isNew = fill >= 100 && !table.floats[i].isFull
            table.floats[i] = Float2(Prank(rawValue: g.hand[seat][i] - 1) ?? .gull, fill: Double(fill) / 100, isFull: fill >= 100)
            if isNew, !isFirst { match.say(.floatFull(slot: i, table.floats[i].kind)) }
        }
        table.rivalFloats = g.fill[1 - seat].count { $0 >= 100 }; table.pose = client.friendPose; table.ping = client.roundTrip
    }

    // MARK: Orders

    private func order(_ i: Int) -> Order? { orders.isEmpty ? nil : orders[min(i, orders.count - 1)] }
    /// The next order comes to my board: the golden one if it has been called, else the next of the list.
    private func next() {
        let isGold = gold?.state == .called
        if isGold { place = Referee.golden; gold?.state = .cooking } else { place = following; following += 1 }
        guard let o = isGold ? gold?.order : order(place) else { return }
        table.number = following; table.next = order(following)
        if isGold, let g = table.golden { table.golden = (g.order, true) }
        table.kitchen.begin(o); match.say(.order(o, golden: isGold))
    }
    /// The golden order lies at once on an empty board, else it is the next one.
    private func callGold(_ g: Wire.Game) {
        guard isRunning, let call = gold, call.state == .silent, now >= g.gold.at else { return }
        guard g.gold.w < 0 else { gold?.state = .over; return }
        gold?.state = .called; table.golden = (call.order, false); table.next = call.order; match.say(.goldenCalls(call.order))
        let k = table.kitchen; if k.layers.isEmpty, k.load == nil, k.waiting == nil { following = place; next() }
    }
    private func winGold(_ s: Side) {
        guard table.golden != nil || gold?.state == .over else { return }
        if gold?.state == .called { gold?.state = .over; table.next = order(following) }
        table.golden = nil; match.say(.goldenWon(s))
    }
    func served(_ s: Kitchen.Served) {
        client.serve(order: place, quality: s.quality)
        if place == Referee.golden { gold?.state = .over; table.golden = nil }
        if client.state != .online { table.parcels += 1; match.say(.parked) }
        next()
    }

    // MARK: Reports of the room

    func room(_ e: RoomClient.Event) { news.append(e) }
    private func hear(_ e: RoomClient.Event) {
        switch e {
        case .tide(let t): burger(t)
        case .prank(let f): if f.from != seat { flights.append(f) }                    // my own ones are in the air already
        case .answered(let o, flight: let f?) where f.from == seat:
            let k = Prank(rawValue: f.k - 1) ?? .gull; match.say(o.r == 1 ? .countered(k, by: .rival) : .suffered(k, by: .rival))
        case .refused("order"), .refused("fast"):                                       // the room is at another order than I am, and it is right
            if place != Referee.golden, client.nextOrder != place { following = client.nextOrder; next() }
        case .ended(let r): finish(r)
        default: break
        }
    }
    private func burger(_ t: Wire.Tide) {
        let s = side(t.seat)
        if s == .me, table.parcels > 0 { table.parcels -= 1; match.say(.posted); rest = 0.35 }
        table.serves = (t.serves[seat], t.serves[1 - seat]); table.tide = mine(t.tide)
        if t.gold == 1 { winGold(s) }
        match.say(.pushed(by: s, quality: t.q, amount: Double(t.push) / Double(Referee.full), golden: t.gold == 1))
        guard table.tide != 0 else { return }
        let l: Side = table.tide > 0 ? .me : .rival; if l != leader { if leader != nil { match.say(.lead(l)) }; leader = l }
    }

    // MARK: Pranks

    func send(_ i: Int) -> Kitchen.Refusal? {
        guard isRunning, !table.isOffline, !table.isRivalAway else { return .nothing }
        guard Referee.impact(at: now, last: nil, rules) != nil else { return .busy }
        let k = table.floats[i].kind; client.throwPrank(token: i); table.floats[i] = Float2(k); match.say(.thrown(k, by: .me, slot: i, leg: 0)); return nil
    }
    /// One at a time, and none of them is seen before its flight really begins.
    private func startFlight() {
        guard let f = flights.first, table.defence?.outcome != nil || table.defence == nil, now >= f.hit - Referee.flight(leg: f.leg, rules), isRunning else { return }
        flights.removeFirst(); match.face(Defence(f, matchTime: table.clock, rules: rules))
    }
    func answered(_ d: Defence) {
        client.answer(d.flight.p, countered: d.outcome == .countered)
        let leg = d.flight.leg + 1
        if d.kind == .fish, d.outcome == .countered, leg < rules.pranks.fish.legs, Referee.impact(at: now, last: nil, leg: leg, rules) != nil { match.say(.thrown(.fish, by: .me, slot: nil, leg: leg)) }
    }

    // MARK: Somebody is away

    private static let patience = 20.0
    private var isFriendAway: Bool { practice == nil && client.room?.seats[1 - seat]?.on != true }
    private func watchLines(_ dt: Double) {
        guard practice == nil else { return }
        let off = client.state != .online, away = off ? table.isRivalAway : isFriendAway
        if let p = table.patience { table.patience = max(0, p - dt) }
        if off != table.isOffline { table.isOffline = off; table.patience = off || away ? Self.patience : nil; match.say(.away(.me, off)) }
        if away != table.isRivalAway { table.isRivalAway = away; table.patience = away ? Self.patience : nil; match.say(.away(.rival, away)) }
    }

    // MARK: End

    /// The final bell has rung here. The last burgers may still be on their way, at most five seconds.
    private func settle(_ dt: Double) {
        if !isDone { isDone = true; client.done() }
        let before = sinceBell; sinceBell += dt
        if before < 1.2, sinceBell >= 1.2 { table.fx.shout(table.say(Say.Match.settle), at: table.point(.middle), .tide, hold: 3) }
    }
    private func finish(_ r: Wire.Result) {
        guard result == nil else { return }
        result = r; table.defence = nil
        if r.why != .away { table.tide = mine(r.tide); table.serves = (r.serves[seat], r.serves[1 - seat]) }
        switch r.why {
        case .tide: match.say(.knockOut(winner: side(r.w)))
        case .time: match.say(.timeUp(winner: r.w < 0 ? nil : side(r.w)))
        case .left: match.say(.timeUp(winner: side(r.w)))
        case .away: isGone = true; flow.lostMatch(isMine: r.gone == seat)
        }
    }
    /// Three seconds belong to the camera, then comes the result.
    private func leaveSoon(_ dt: Double) {
        table.clock += dt; sinceEnd += dt
        if !isGone, sinceEnd > 3, let r = result { isGone = true; flow.finished(r, me: table.me, rival: table.rival) }
    }

    // MARK: Menu

    private var act: Act {
        if table.defence?.outcome == nil, (table.defence?.age ?? -1) >= 0 { return .defends }
        if let l = table.kitchen.load { return l.stage == .squeezing ? .squeezes : .stacks }
        if table.kitchen.spots.contains(where: { $0?.stage == .pressing }) { return .smashes }
        return table.kitchen.spots.contains { $0?.stage == .flipping } ? .flips : .looks
    }
    func openMenu() {
        guard result == nil, match.stage.sheets.isEmpty else { return }
        pause(true); match.stage.present(MatchMenu(isPractice: practice != nil) { [weak self] in self?.pause(false) })
    }
    /// Nobody can stop a match with a friend.
    private func pause(_ on: Bool) { if let practice { practice.isPaused = on; table.isPaused = on; match.isPaused = on } }
    func active(_ on: Bool) { if !on, practice != nil { openMenu() } }
}

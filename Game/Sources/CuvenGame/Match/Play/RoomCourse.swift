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
        /// It has been announced, in ten seconds it is here.
        case near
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
    /// Two pranks that have met in the air, until both have been reported.
    private var met: (his: Prank?, mine: Prank?, isLate: Bool) = (nil, nil, false)
    /// The order on my friend's board: he works through the same list as I do, and the golden one comes between.
    private var his = (place: -1, isGoldNext: false, isGold: false)
    private(set) var hints: Hints!
    /// Seconds since I have made my last face, and whether my friend is making one right now.
    private var sinceFace = 99.0, isTeased = false
    private var result: Wire.Result?, sinceBell = 0.0, sinceEnd = 0.0, isDone = false, isGone = false
    /// How long the wave and the camera play the end; whoever taps when the winner is clear goes straight to the result.
    private var finale = 3.0
    private static let enough = 2.0

    init(_ c: RoomClient, practice p: PracticeRoom?) { client = c; practice = p }

    var cooks: [Chef] { client.room?.seats.compactMap { $0.map { Chef(wire: $0.ch) } } ?? Chef.allCases }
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
        table.isPractice = practice != nil; seat = r.you; length = Double(g.dur) / 1000; orders = g.orders.compactMap(Order.init); gold = Order(g.gold.o).map { ($0, g.gold.w < 0 ? .silent : .over) }
        if let p = r.seats[seat] { table.me = Chef(wire: p.ch); if p.aid == 1 { table.kitchen = Kitchen(rules: Rules.standard.withLifeRing) } }
        if let p = r.seats[1 - seat], p.ch >= 0 { table.rival = Chef(wire: p.ch) } else if table.rival == table.me { table.rival = Chef.allCases.first { $0 != table.me } ?? .keel }
        readClock(0)
        if table.clock < 0 { table.kitchen.warmUp(); play(nil) } else { following = client.nextOrder; count = -1 }          // back after the app was closed: the griddle is cold
        flights = g.air.filter { $0.from != seat }; table.ducks = (r.seats[seat]?.aid ?? 0, r.seats[1 - seat]?.aid ?? 0)
        table.isRivalAway = isFriendAway; watchPatience()
        hints = Hints(table, flow); match.addChild(hints.speech.node); hints.speech.node.zPosition = 699
        readRoom(g, isFirst: true); leader = table.tide > 0 ? .me : table.tide < 0 ? .rival : nil
    }

    func layout() { hints?.speech.layout() }

    // MARK: Once per frame

    func update(_ dt: Double) {
        hints?.update(dt, isRunning: isRunning)
        guard result == nil else { return leaveSoon(dt) }
        if case .closed(let why) = client.state { return close(why) }
        readClock(dt); tellTime()
        rest -= dt; while rest <= 0, !news.isEmpty, result == nil { hear(news.removeFirst()) }
        guard result == nil, let g = client.room?.g else { return }
        watchLines(); callGold(g); readRoom(g); startFlight()
        sinceFace += dt; client.pose(act: sinceFace < Table.tease ? Self.teases : act.rawValue, layers: table.kitchen.layers.count, patties: table.kitchen.spots.count { $0 != nil })
        if table.clock >= length { settle(dt) }
        if news.isEmpty, let r = g.res { finish(r) }                                  // the report came before this screen was there
    }
    /// Nothing more comes from the room. If I have left it myself (`left`, also the computer's room when my friend comes), the way on is chosen already.
    private func close(_ why: RoomClient.Reason) {
        result = Wire.Result(w: -1, why: .away, tide: 0, serves: [0, 0], best: [0, 0], landed: [0, 0]); isGone = true
        if practice == nil, why != .left { flow.explain(why) }
    }
    private func readClock(_ dt: Double) {
        table.clock = client.matchTime.map { $0 / 1000 } ?? table.clock + dt; table.left = max(0, min(length, length - table.clock))
    }
    private func tellTime() {
        let c = Int((-table.clock).rounded(.up))
        if c < count { if table.clock < 0.6 { match.say(.count(max(0, c))) }; count = c }
        if place < 0, table.clock > -3.05 { next() }
        if table.clock >= 0, !hasMusic { hasMusic = true; play(table.clock * 1000 < Double(rules.match.highTide) ? "music_match" : "music_rush") }
        if !hasTurned, now >= rules.match.highTide { hasTurned = true; table.next = coming; if table.left > 5 { match.say(.highTide); play("music_rush") } }
        if !table.arePranksOver, now > 0, Referee.impact(at: now, last: nil, rules) == nil { table.arePranksOver = true; match.say(.pranksOver) }
        let s = Int(table.left.rounded(.up)); if s < second, s > 0 { second = s; match.say(.seconds(s)) }
    }
    /// The music is as long as the match and changes together with the tide. nil = silence: the countdown and the end of the match belong to the bells.
    private func play(_ track: String?) { table.services.music(track, fade: track == nil ? 0.5 : table.clock < 1 ? 0.02 : 0.15, then: nil) }

    /// Values that are simply there. Tide and burgers wait while reports about them wait.
    private func readRoom(_ g: Wire.Game, isFirst: Bool = false) {
        if news.isEmpty { table.tide = mine(g.tide); table.serves = (g.serves[seat], g.serves[1 - seat]) }
        for i in 0 ... 1 {
            let fill = client.isPending(token: i) ? 0 : g.fill[seat][i], isNew = fill >= 100 && !table.floats[i].isFull
            table.floats[i] = Float2(Prank(rawValue: g.hand[seat][i] - 1) ?? .gull, fill: Double(fill) / 100, isFull: fill >= 100)
            if isNew, !isFirst { match.say(.floatFull(slot: i, table.floats[i].kind)) }
        }
        table.rivalFloats = g.fill[1 - seat].count { $0 >= 100 }; table.pose = client.friendPose; table.ping = client.roundTrip
        if !his.isGold, g.next[1 - seat] != his.place { his.place = g.next[1 - seat]; table.rivalOrder = order(his.place) }
        let teases = table.pose.a == Self.teases; if teases, !isTeased { match.say(.teased(by: .rival)) }; isTeased = teases
    }

    // MARK: Orders

    /// An order of the list as it would come to the board now: short in the high tide.
    private func order(_ i: Int) -> Order? { orders.isEmpty ? nil : Referee.ticket(orders[i % orders.count], begunAt: now, rules) }
    /// What comes after the order on my board.
    private var coming: Order? { gold?.state == .called ? gold?.order : order(following) }
    /// The next order comes to my board: the golden one if it has been called, else the next of the list.
    private func next() {
        let isGold = gold?.state == .called
        if isGold { place = Referee.golden; gold?.state = .cooking } else { place = following; following += 1 }
        guard let o = isGold ? gold?.order : order(place) else { return }
        table.number = following; table.next = coming
        if isGold, let g = table.golden { table.golden = (g.order, true) }
        table.kitchen.begin(o); match.say(.order(o, golden: isGold))
    }
    /// The golden order lies at once on an empty board, else it is the next one.
    private func callGold(_ g: Wire.Game) {
        guard isRunning, let call = gold, call.state == .silent || call.state == .near else { return }
        if call.state == .silent, now >= g.gold.at - rules.golden.notice, now < g.gold.at { gold?.state = .near; match.say(.goldenSoon) }
        guard now >= g.gold.at else { return }
        guard g.gold.w < 0 else { gold?.state = .over; return }
        gold?.state = .called; if table.pose.b == 0 { his.isGold = true; table.rivalOrder = call.order } else { his.isGoldNext = true }
        table.golden = (call.order, false); table.next = coming; match.say(.goldenCalls(call.order))
        let k = table.kitchen; if k.layers.isEmpty, k.load == nil, k.waiting == nil { following = place; next() }
    }
    private func winGold(_ s: Side) {
        guard table.golden != nil || gold?.state == .over else { return }
        if gold?.state == .called { gold?.state = .over; table.next = coming }
        table.golden = nil; match.say(.goldenWon(s))
    }
    func kitchen(_ e: Kitchen.Event) { hints?.hears(e) }
    func served(_ s: Kitchen.Served) {
        hints?.knows(.bell)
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
        case .answered(let o, flight: let f?) where o.r == 2: crash(f)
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
        if s == .rival { table.count(t.q, of: .rival); follow(t) } else if t.gold == 1 { his.isGoldNext = false }
        match.say(.pushed(by: s, quality: t.q, amount: Double(t.push) / Double(Referee.full), golden: t.gold == 1))
        guard table.tide != 0 else { return }
        let l: Side = table.tide > 0 ? .me : .rival; if l != leader { if leader != nil { match.say(.lead(l)) }; leader = l }
    }

    /// My friend has served: what comes to his board now?
    private func follow(_ t: Wire.Tide) {
        his.isGold = his.isGoldNext; his.isGoldNext = false; his.place = t.next[1 - seat]
        table.rivalOrder = his.isGold ? gold?.order : order(his.place)
    }

    // MARK: Pranks

    func send(_ i: Int) -> Kitchen.Refusal? {
        guard isRunning, !table.isOffline, !table.isRivalAway else { return .nothing }
        guard !table.arePranksOver else { return .busy }
        let k = table.floats[i].kind; client.throwPrank(token: i); table.floats[i] = Float2(k); match.say(.thrown(k, by: .me, slot: i, leg: 0)); hints?.knows(.send); return nil
    }
    /// One at a time, and none of them is seen before its flight really begins.
    private func startFlight() {
        guard let f = flights.first, table.defence?.outcome != nil || table.defence == nil, now >= f.hit - Referee.flight(leg: f.leg, rules), isRunning else { return }
        flights.removeFirst(); let d = Defence(f, matchTime: table.clock, rules: rules, ease: flow.profile.pranksEase); hints?.comes(d.kind); match.face(d)
    }
    func strikes() { hints?.strikes() }
    /// They fall into the sea, and nobody has to do anything about them any more. The room reports both, one after the other.
    private func crash(_ f: Wire.Flight) {
        let k = Prank(rawValue: f.k - 1) ?? .gull
        if f.from == seat { met.mine = k }
        else if let i = flights.firstIndex(where: { $0.p == f.p }) { flights.remove(at: i); met.his = k; match.say(.thrown(k, by: .rival, slot: nil, leg: 0)) }      // hit before it was to be seen here
        else if table.defence?.flight.p == f.p, table.defence?.outcome == nil { table.defence = nil; met.his = k }
        else { met.isLate = true }                                                      // over a very slow line his one has been here already: mine is simply gone
        guard let mine = met.mine, met.his != nil || met.isLate else { return }
        if let his = met.his { match.say(.crashed(his: his, mine: mine)); hints?.crashed() } else { match.say(.countered(mine, by: .rival)) }
        met = (nil, nil, false)
    }
    func answered(_ d: Defence) {
        if d.outcome == .countered { hints?.knows(Hint(d.kind)) }
        if let o = d.outcome { flow.profile.pranksEase = Referee.ease(flow.profile.pranksEase, after: o, of: d.kind, rules) }
        client.answer(d.flight.p, countered: d.outcome == .countered)
        let leg = d.flight.leg + 1
        if d.kind == .fish, d.outcome == .countered, leg < rules.pranks.fish.legs, Referee.impact(at: now, last: nil, leg: leg, rules) != nil { match.say(.thrown(.fish, by: .me, slot: nil, leg: leg)) }
    }

    // MARK: Faces

    /// What the other phone is told while a cook makes a face, see `Act`.
    private static let teases = 7
    /// My cook thumbs his nose at my friend, who sees it in his window. A pause between two of them, else they would be one long face over there.
    func tease() {
        guard result == nil, !table.isOffline, !table.isRivalAway, sinceFace > Table.tease + 0.4 else { return }
        sinceFace = 0; match.say(.teased(by: .me))
    }

    // MARK: Somebody is away

    private var isFriendAway: Bool { practice == nil && client.room?.seats[1 - seat]?.on != true }
    private func watchPatience() { table.patience = client.patience; table.isRivalElsewhere = client.room?.seats[1 - seat]?.isElsewhere ?? false }
    /// For players who do not see the sign on the shutter.
    private func tell(_ p: Phrase) { table.services.announce(table.say(p)) }
    private func watchLines() {
        guard practice == nil else { return }
        let off = client.state != .online, away = off ? table.isRivalAway : isFriendAway; watchPatience()
        if off != table.isOffline { table.isOffline = off; match.say(.away(.me, off)); tell(off ? Say.Net.meLost : Say.Net.back) }
        if away != table.isRivalAway { table.isRivalAway = away; match.say(.away(.rival, away)); tell(!away ? Say.Net.back : table.isRivalElsewhere ? Say.Net.friendAway : Say.Net.friendLost) }
    }

    // MARK: End

    /// The final bell has rung here. The last burgers may still be on their way, at most five seconds.
    private func settle(_ dt: Double) {
        if !isDone { isDone = true; client.done(); play(nil) }
        let before = sinceBell; sinceBell += dt
        if before < 1.2, sinceBell >= 1.2 { table.fx.shout(table.say(Say.Match.settle), at: table.point(.middle), .tide, hold: 3) }
    }
    private func finish(_ r: Wire.Result) {
        guard result == nil else { return }
        result = r; table.defence = nil; hints?.speech.hush(); play(nil); match.stage.retireSheets()
        if r.why != .away { table.tide = mine(r.tide); table.serves = (r.serves[seat], r.serves[1 - seat]) }
        switch r.why {
        case .tide: finale = 3.6; match.say(.knockOut(winner: side(r.w)))
        case .time: match.say(.timeUp(winner: r.w < 0 ? nil : side(r.w)))
        case .left: match.say(.timeUp(winner: side(r.w)))
        case .away: isGone = true; flow.lostMatch(gone: r.gone, seat: client.me)
        }
    }
    func touched() { if sinceEnd > Self.enough { finale = Self.enough } }
    private func leaveSoon(_ dt: Double) {
        table.clock += dt; sinceEnd += dt
        if !isGone, sinceEnd > finale, let r = result { isGone = true; flow.finished(r, me: table.me, rival: table.rival) }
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
    private func pause(_ on: Bool) { if let practice { practice.isPaused = on; table.isPaused = on; match.speed = on ? 0 : 1 } }
    func active(_ on: Bool) { if !on, practice != nil { openMenu() } }
}

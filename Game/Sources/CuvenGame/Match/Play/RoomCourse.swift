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
        /// It is here, and waits until nothing of mine is on its way to the burger that has to make room.
        case called
        /// On my board, whoever has won it.
        case cooking
        case over
    }
    private var gold: (order: Order, state: Gold)?
    /// Place of the order that has made room for the golden one. The burger I had begun waits in `Kitchen.parked` with everything on it.
    private var aside: Int?
    /// Two orders change places only while the hands are free: how long that has waited already, nil = nothing is to be exchanged. And for how long the new burger still takes nothing.
    private var due: Double?, settling = 0.0
    /// The longest wait for busy hands, and the seconds after an exchange in which crates, bottles and burger only shake: what was meant for the old burger does not land on the new one.
    private static let patience = 4.0, settles = 0.7
    private var count = 4, second = 11, hasTurned = false, hasMusic = false, isTuned = false, leader: Side?
    /// What the room has reported and nobody has been told yet; after a break the parcels leave one after the other.
    private var news: [RoomClient.Event] = [], rest = 0.0
    /// Pranks on their way to me that I cannot see yet.
    private var flights: [Wire.Flight] = []
    /// Two pranks that have met in the air, until both have been reported.
    private var met: (his: Prank?, mine: Prank?, isLate: Bool) = (nil, nil, false)
    /// The order on my friend's board: he works through the same list as I do, and the golden one comes between.
    private var his = (place: -1, isGold: false)
    private(set) var hints: Hints!
    /// Seconds since I have made my last face, and whether my friend is making one right now.
    private var sinceFace = 99.0, isTeased = false
    private var result: Wire.Result?, sinceBell = 0.0, sinceEnd = 0.0, isDone = false, isGone = false
    /// How long the wave and the camera play the end; whoever taps when the winner is clear goes straight to the result.
    private var finale = 5.0
    private static let enough = 2.0
    /// The bell at zero is heard before the verdict, also when the room is quick. Then the wave looks from one to the other for so long before it falls.
    private static let breath = 0.45, weighs = 1.65
    /// Match time at which the swell of the last burger reaches the other shop, at the latest.
    private var impact = -99.0
    /// Nobody leads before the water has moved so far, and a small swell does not take the lead away again.
    private static let clear = 0.15
    private var coach = Coach()
    /// Seconds until it falls and everybody may see what the last burgers have done to the water. nil = it is seen.
    private var secret: Double?

    init(_ c: RoomClient, practice p: PracticeRoom?) { client = c; practice = p }

    var cooks: [Chef] { client.room?.seats.compactMap { $0.map { Chef(wire: $0.ch) } } ?? Chef.allCases }
    private var flow: Flow { match.flow }
    private var rules: Rules { table.kitchen.rules }
    private var now: Int { Int(table.clock * 1000) }
    var isRunning: Bool { table.clock > 0 && table.clock < length && result == nil }
    /// Seconds until the clock brings the next big word: golden order announced and called, high tide, end of the pranks, last bell.
    private var quiet: Double {
        guard let g = client.room?.g else { return 0 }
        let next = [g.gold.at - rules.golden.notice, g.gold.at, rules.match.highTide, g.dur].filter { $0 > now }.min() ?? now
        return !table.arePranksOver && Referee.impact(at: now + 1000, last: nil, rules) == nil ? 0 : Double(next - now) / 1000
    }
    /// The room's tide belongs to seat 0, mine is seen from my shop.
    private func mine(_ tide: Int) -> Double { Double(seat == 0 ? tide : -tide) / Double(Referee.full) }
    private func side(_ s: Int) -> Side { s == seat ? .me : .rival }

    // MARK: Beginning

    func build() {
        guard let r = client.room, let g = r.g else { return }
        table.isPractice = practice != nil; table.matchNumber = max(1, r.m); seat = r.you; length = Double(g.dur) / 1000; orders = g.orders.compactMap(Order.init); gold = Order(g.gold.o).map { ($0, g.gold.w < 0 ? .silent : .over) }
        if let p = r.seats[seat] { table.me = Chef(wire: p.ch); table.kitchen = Kitchen(rules: Rules.standard.with(ducks: p.aid)) }
        if let p = r.seats[1 - seat], p.ch >= 0 { table.rival = Chef(wire: p.ch) } else if table.rival == table.me { table.rival = Chef.allCases.first { $0 != table.me } ?? .keel }
        readClock(0); table.pitch = seat == 1 && practice == nil ? 0.841 : 1
        if table.clock < 0 { table.kitchen.warmUp(patient: !flow.profile.hasPlayed); play(nil) } else { following = client.nextOrder; count = -1 }          // back after the app was closed: the griddle is cold
        flights = g.air.filter { $0.from != seat }; table.ducks = (r.seats[seat]?.aid ?? 0, r.seats[1 - seat]?.aid ?? 0)
        if let p = r.pile { if p.seat == Wire.Pile.gull { table.gullWears = p.of } else { table.pile = (side(p.seat), p.of) } }
        table.isRivalAway = isFriendAway; watchPatience()
        hints = Hints(table, flow); for n in [hints.hand.node, hints.speech.node] { match.addChild(n); n.zPosition = MatchScreen.overAll }
        readRoom(g, isFirst: true); leader = abs(table.tide) < Self.clear ? nil : table.tide > 0 ? .me : .rival
    }

    func layout() { hints?.speech.layout() }

    // MARK: Once per frame

    func update(_ dt: Double) {
        hints?.update(dt, isRunning: isRunning, quiet: quiet)
        guard result == nil else { return leaveSoon(dt) }
        if case .closed(let why) = client.state { return close(why) }
        readClock(dt); tellTime()
        rest -= dt; while rest <= 0, !news.isEmpty, result == nil { hear(news.removeFirst()) }
        guard result == nil, let g = client.room?.g else { return }
        if isRunning { coach.watch(table.kitchen, dt) }
        watchLines(); callGold(g); exchange(dt); readRoom(g); startFlight(); guide()
        sinceFace += dt; client.pose(act: sinceFace < Table.tease ? Act.teases.rawValue : act.rawValue, layers: table.kitchen.layers.count, patties: table.kitchen.spots.count { $0 != nil })
        if table.clock >= length { settle(dt) }
        if news.isEmpty, let r = g.res, r.why != .time || sinceBell >= Self.breath { finish(r) }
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
        if table.clock > -0.4, !hasMusic { hasMusic = true; playMusic() }
        if !isTuned, hasMusic, table.clock > tide - 3, table.clock < tide - 1 { isTuned = true; playMusic() }          // a frame that took too long is missing on the clock of practice: put right in the last bars, where the water rises and nobody hears it, so that the rush begins with the tide and only once
        if !hasTurned, now >= rules.match.highTide { hasTurned = true; table.next = coming; if table.left > 5 { match.say(.highTide); play("music_rush", at: table.clock - tide) } }
        if !table.arePranksOver, now > 0, client.arePranksOver { table.arePranksOver = true; match.say(.pranksOver) }
        let s = Int(table.left.rounded(.up)); if s < second, s > 0 { second = s; match.say(.seconds(s)) }
    }
    /// Seconds from the opening bell to the high tide.
    private var tide: Double { Double(rules.match.highTide) / 1000 }
    /// The music is as long as the match and changes together with the tide; both phones play the same bar (`at`). nil = silence: the countdown and the end of the match belong to the bells.
    private func play(_ track: String?, then next: String? = nil, at time: Double? = nil) { table.services.music(track, fade: track == nil ? 0.5 : table.clock < 1 ? 0.02 : 0.15, then: next, at: time) }

    /// The piece that belongs to this moment of the match, at its right bar.
    private func playMusic() { if table.clock < tide { play("music_match", then: "music_rush", at: table.clock) } else { play("music_rush", at: table.clock - tide) } }

    /// Values that are simply there. Tide and burgers wait while reports about them wait.
    private func readRoom(_ g: Wire.Game, isFirst: Bool = false) {
        guard !isDone else { return }
        if news.isEmpty { table.tide = mine(g.tide); table.serves = (g.serves[seat], g.serves[1 - seat]) }
        for i in 0 ... 1 {
            let fill = client.isPending(token: i) ? 0 : g.fill[seat][i], isNew = fill >= 100 && !table.floats[i].isFull
            table.floats[i] = Float2(Prank(rawValue: g.hand[seat][i] - 1) ?? .gull, fill: Double(fill) / 100, isFull: fill >= 100)
            if isNew, !isFirst { match.say(.floatFull(slot: i, table.floats[i].kind)) }
        }
        table.rivalFloats = g.fill[1 - seat].count { $0 >= 100 }; table.pose = client.friendPose; table.ping = client.roundTrip
        if !his.isGold, g.next[1 - seat] != his.place { his.place = g.next[1 - seat]; table.rivalOrder = order(his.place) }
        let teases = table.act == .teases; if teases, !isTeased { match.say(.teased(by: .rival)); table.services.feel(.knock) }; isTeased = teases
    }

    // MARK: Orders

    /// An order of the list as it would come to the board now: short in the high tide.
    private func order(_ i: Int) -> Order? { orders.isEmpty ? nil : Referee.ticket(orders[i % orders.count], begunAt: now, rules) }
    /// What comes after the order on my board.
    private var coming: Order? { aside == nil ? order(following) : table.kitchen.parked?.order }
    /// The next order of the list comes to my board.
    private func next() {
        place = following; following += 1
        guard let o = order(place) else { return }
        table.number = following; table.next = coming; table.kitchen.begin(o); match.say(.order(o, golden: false))
    }
    /// After the golden burger: what I had begun before it comes back as it was.
    private func takeUp() {
        guard let p = aside, let o = table.kitchen.parked?.order, table.kitchen.unpark() else { aside = nil; return next() }
        aside = nil; place = p; table.next = coming; match.say(.order(o, golden: false)); match.flush()
    }
    /// The golden order is announced on both boards at once.
    private func callGold(_ g: Wire.Game) {
        guard isRunning, let call = gold, call.state == .silent || call.state == .near else { return }
        if call.state == .silent, now >= g.gold.at - rules.golden.notice, now < g.gold.at { gold?.state = .near; match.say(.goldenSoon) }
        guard now >= g.gold.at else { return }
        guard g.gold.w < 0 else { gold?.state = .over; return }
        gold?.state = .called; due = 0; his.isGold = true; table.rivalOrder = call.order; match.say(.goldenCalls(call.order))
    }
    /// It lies on my board: what I have begun is set aside with everything on it.
    private func bringGold(_ o: Order) {
        gold?.state = .cooking; table.golden = (o, true)
        if table.kitchen.order != nil { aside = place; table.kitchen.park(); match.flush() }
        place = Referee.golden; table.next = coming; table.kitchen.begin(o); match.say(.order(o, golden: true))
    }
    /// The moment for the exchange: no finger is at work, nothing hangs on hook or bottle, and no finished burger waits for its bell.
    private func exchange(_ dt: Double) {
        settling -= dt
        guard let waited = due, isRunning else { return }
        let k = table.kitchen, isGold = gold?.state == .called, isFree = match.hands.isFree && k.load == nil && k.waiting == nil && !k.isComplete
        guard isFree || waited > (isGold ? Self.patience : 1) else { due = waited + dt; return }
        due = nil; settling = Self.settles
        if isGold, let g = gold { bringGold(g.order) } else { takeUp() }
    }
    /// While two burgers change places, and a moment after it, a finger on crates, bottles, burger or bell makes them shake and nothing else. Only a finished burger may be rung at once.
    func allows(_ p: Place) -> Bool {
        guard settling > 0 || due != nil && table.kitchen.order == nil else { return true }
        return switch p { case .crate, .burgerTop: false; case .bell: table.kitchen.isComplete; default: true }
    }
    private func winGold(_ s: Side) {
        guard table.golden != nil || gold?.state == .over || gold?.state == .called else { return }
        if gold?.state == .called { gold?.state = .over; due = nil; if table.kitchen.order == nil { next() } }                  // gone before it lay on my board
        table.golden = nil; match.say(.goldenWon(s))
    }
    func kitchen(_ e: Kitchen.Event) { hints?.hears(e) }
    func served(_ s: Kitchen.Served) {
        hints?.knows(.bell); hints?.served(); coach.served(s)
        client.serve(order: place, quality: s.quality)
        if place == Referee.golden { gold?.state = .over; table.golden = nil }
        if client.state != .online { table.parcels += 1; match.say(.parked) }
        if gold?.state != .called, aside == nil { next() } else { due = due ?? 0 }                       // the hand is still on the bell
    }

    /// Whoever swims with two ducks or more is shown the crate he needs next, and a beginner whatever he does not find by himself.
    private func guide() {
        let k = table.kitchen, isFree = k.load == nil && k.waiting == nil && table.ducks.me >= rules.ducks.hints
        let hint = table.help ?? k.wanted.flatMap { isFree && $0 != .patty ? .crate($0) : nil }; if match.kitchen.hint != hint { match.kitchen.hint = hint }
    }

    // MARK: Reports of the room

    func room(_ e: RoomClient.Event) { news.append(e) }
    private func hear(_ e: RoomClient.Event) {
        switch e {
        case .tide(let t): burger(t)
        case .prank(let f): table.number(f); if f.from != seat { flights.append(f) }     // my own ones are in the air already
        case .answered(let o, flight: let f?) where o.r == 2: crash(f)
        case .answered(let o, flight: let f?) where f.from == seat:
            let k = Prank(rawValue: f.k - 1) ?? .gull; table.deal(f); match.say(o.r == 1 ? .countered(k, by: .rival) : .suffered(k, by: .rival))
        case .refused("order"), .refused("fast"):                                       // the room is at another order than I am, and it is right
            if !isDone, place != Referee.golden, client.nextOrder != place { following = client.nextOrder; next() }
        case .ended(let r): if r.why != .time { finish(r) }                               // else see `update`
        default: break
        }
    }
    private func burger(_ t: Wire.Tide) {
        let s = side(t.seat)
        if s == .me, table.parcels > 0 { table.parcels -= 1; match.say(.posted); rest = 0.35 }
        guard !isDone else { return rest = 0 }                                            // the water tells it when it falls
        let edge = table.brink; table.serves = (t.serves[seat], t.serves[1 - seat]); table.tide = mine(t.tide)
        if t.gold == 1 { winGold(s) }
        if s == .rival {
            table.count(t.q, of: .rival); his.place = t.next[1 - seat]; if t.o == Referee.golden { his.isGold = false }          // one he rang just before the golden call changes nothing on his board
            table.rivalOrder = his.isGold ? gold?.order : order(his.place)
        }
        table.isSaved = edge != nil && table.brink == nil; match.say(.pushed(by: s, quality: t.q, amount: Double(t.push) / Double(Referee.full), golden: t.gold == 1)); table.isSaved = false
        impact = table.clock + KitchenView.toWater + 1.1
        guard abs(table.tide) >= Self.clear else { return }
        let l: Side = table.tide > 0 ? .me : .rival; if l != leader { if leader != nil { match.say(.lead(l)) }; leader = l }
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
        if !isDone { ring() }
        let before = sinceBell; sinceBell += dt
        if before < 2, sinceBell >= 2 { table.fx.shout(table.say(Say.Match.settle), at: table.point(.middle), .tide, hold: 3) }
    }
    /// The whistle. The wave takes what lies on both boards, and my burger counts for what it is.
    private func ring() {
        isDone = true
        let mine = table.kitchen.lastBite(), his = table.rivalOrder?.layers.prefix(table.pose.b).map(Kitchen.Layer.seen) ?? []
        if let mine { client.serve(order: place, quality: mine.quality) }
        client.done(); play(nil); match.flush(); match.say(.zero); match.say(.lastBite(.me, mine?.layers ?? [])); match.say(.lastBite(.rival, his)); table.pose.b = 0
    }
    private func show(_ r: Wire.Result) { table.tide = mine(r.tide); table.serves = (r.serves[seat], r.serves[1 - seat]) }
    private func finish(_ r: Wire.Result) {
        guard result == nil else { return }
        result = r; flow.advise(coach, hasLost: r.w >= 0 && side(r.w) == .rival); table.defence = nil; table.spot.clear(); table.help = nil; hints?.speech.hush(); hints?.hand.hide(); play(nil); match.stage.retireSheets()
        switch r.why {
        case .tide where !isDone: show(r); match.say(.knockOut(winner: side(r.w)))
        case .tide, .time: table.falls = max(Self.weighs, impact + 0.6 - table.clock); secret = table.falls; finale = table.falls + 2.5; match.say(.timeUp(winner: r.w < 0 ? nil : side(r.w)))
        case .left: show(r); table.tide = side(r.w) == .me ? 1 : -1; match.say(.knockOut(winner: side(r.w)))                // whoever gives up goes under
        case .away: isGone = true; flow.lostMatch(gone: r.gone, seat: client.me)
        }
    }
    func touched() { if sinceEnd > Self.enough { finale = Self.enough } }
    private func leaveSoon(_ dt: Double) {
        table.clock += dt; sinceEnd += dt
        if let s = secret { secret = s > dt ? s - dt : nil; if secret == nil, let r = result { show(r) } }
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
    /// Nobody can stop a match with a friend. While practice stands still the band plays its waiting tune; then it comes back in at the right bar.
    private func pause(_ on: Bool) {
        guard let practice else { return }
        practice.isPaused = on; table.isPaused = on; match.speed = on ? 0 : 1
        if on { return table.services.music("music_room", fade: 0.5, then: nil) }
        guard match.stage.isAtRest else { return }                                              // practice is over: the curtain falls, and the next screen brings its own music
        if hasMusic, !isDone, result == nil, table.clock < length { playMusic() } else { play(nil) }
    }
    func active(_ on: Bool) { if !on, practice != nil { openMenu() } }
}

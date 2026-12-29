import Testing
@testable import CuvenCore

/// Coming in, being refused, going away and coming back.
@MainActor @Suite struct RoomClientTests {
    typealias Event = RoomClient.Event
    let room = TestRoom()

    /// Host and guest in one room, nothing has started yet.
    func pair() -> (TestPhone, TestPhone) {
        let a = room.phone(), b = room.phone()
        a.client.open(chef: 0); room.run(1); b.client.join(TestRoom.code, chef: 2); room.run(1)
        return (a, b)
    }
    /// The same, and the opening bell has rung.
    func match() -> (TestPhone, TestPhone) {
        let (a, b) = pair(); a.client.ready(true); b.client.ready(true); room.run(6); return (a, b)
    }

    // MARK: The door

    @Test func openAndJoin() {
        let (a, b) = pair()
        #expect(a.events == [.entered, .friendCame] && b.events == [.entered])
        #expect(a.client.state == .online && a.client.code == "482913" && a.client.me == .host && b.client.me == .guest)
        #expect(a.client.room?.seats[1]?.ch == 2 && a.client.room?.seats[1]?.aid == 0)
        #expect(a.client.token.count == 22 && a.client.token != b.client.token && a.client.token.allSatisfy { $0.isLetter || $0.isNumber || $0 == "-" || $0 == "_" })
        #expect(b.client.ticket == "482913.1.\(b.client.token)")
        #expect((a.client.roundTrip ?? 0) > 30 && (a.client.roundTrip ?? 99) < 80)
    }
    /// The stamp falls with the tap, the match starts when both have tapped, and both hear the bell at the same moment although their clocks are hours apart.
    @Test func ready() {
        let (a, b) = pair(); b.delay = 0.15
        a.client.ready(true); #expect(a.client.isReady && !b.client.isReady)
        room.run(1); #expect(b.events.contains(.friendReady(true)) && a.client.room?.isPlaying == false)
        a.client.ready(false); #expect(!a.client.isReady)
        room.run(1); a.client.ready(true); b.client.ready(true); room.run(1)
        #expect(a.events.last == .starting(match: 1) && b.events.last == .starting(match: 1) && a.client.isReady)
        room.run(1); #expect(abs(a.client.matchTime! - b.client.matchTime!) < 5)
        #expect(a.client.matchTime! < -1000)
    }
    @Test(arguments: [(404, RoomClient.Reason.noRoom), (409, .full), (412, .updateFriend), (426, .updateMine), (429, .slow(60)), (400, .server), (503, .server), (0, .offline)])
    func refusals(status: Int, reason: RoomClient.Reason) {
        room.refuses = { _ in status }
        let b = room.phone(); b.client.join(TestRoom.code, chef: 0); room.run(9)
        #expect(b.client.state == .closed(reason) && b.events == [.closed(reason)])
        #expect(b.tries.count == (status == 503 || status == 0 ? 4 : status == 412 ? 2 : 1))            // it tries again when it may be a matter of luck
    }
    /// A browser sees no status: there the room lets everybody in for a moment and says it with a close code.
    @Test func refusalsInABrowser() {
        let b = room.phone(); b.client.join(TestRoom.code, chef: 0)
        room.run(0.1); room.close(0, code: 4409); room.run(1)
        #expect(b.client.state == .closed(.full))
    }
    @Test func openingWithoutLuck() {
        let a = room.phone(); a.isOffline = true; a.client.open(chef: 0); room.run(5); #expect(a.client.state == .closed(.offline) && a.tries.count == 4)
        let b = room.phone(); b.opens = 429; b.client.open(chef: 0); room.run(1); #expect(b.client.state == .closed(.slow(60)))
        let c = room.phone(); c.isCut = true; c.client.open(chef: 0); room.run(30); #expect(c.client.state == .closed(.offline) && c.tries.count == 2)   // nobody waits longer than about ten seconds
        a.isOffline = false; a.client.open(chef: 0); room.run(1); #expect(a.client.state == .online)
    }
    /// The friend has an old app: he updates, and the door opens by itself.
    @Test func friendHasToUpdate() {
        room.refuses = { _ in 412 }
        let b = room.phone(); b.client.join(TestRoom.code, chef: 0); room.run(60)
        #expect(b.events == [.closed(.updateFriend)] && (11 ... 13).contains(b.tries.count))
        room.refuses = { _ in nil }; room.run(6); #expect(b.client.state == .online && b.events.last == .entered)
        room.refuses = { _ in 412 }; let c = room.phone(); c.client.join(TestRoom.code, chef: 0); room.run(1000); let n = c.tries.count; room.run(60); #expect(c.tries.count == n && n < 190)
    }
    /// Digits typed by hand need an existing room, a link may open it again.
    @Test func reopening() {
        room.isGone = true
        let a = room.phone(), b = room.phone()
        a.client.join(TestRoom.code, chef: 0); room.run(1); #expect(a.client.state == .closed(.noRoom) && room.visits.last?.query["make"] == "0")
        b.client.join(TestRoom.code, chef: 0, reopen: true); room.run(1); #expect(b.client.state == .online && room.visits.last?.query["make"] == "1")
        a.client.join(TestRoom.code, chef: 0); room.run(1); #expect(a.client.state == .online && a.client.me == .guest)
    }

    // MARK: Going and coming back

    @Test func leaving() {
        let (a, b) = match(), n = a.tries.count
        a.client.leave(); #expect(a.client.state == .closed(.left)); room.run(3)
        #expect(room.heard.last { $0.seat == 0 }?.up == .bye && a.tries.count == n)
        guard case .ended(let r) = b.events.first(where: { if case .ended = $0 { true } else { false } }) else { Issue.record("the match goes on"); return }
        #expect(r.w == 1 && r.why == .left && r.gone == 0 && b.events.contains(.friendLeft) && b.client.room?.seats[0] == nil)
    }
    /// Giving a match up does not separate the two: both hear who has won, and both are still there.
    @Test(arguments: [false, true]) func givingUp(inTunnel: Bool) {
        let (a, b) = match(); room.run(1); a.isCut = inTunnel; a.client.giveUp(); a.client.giveUp(); room.run(inTunnel ? 1 : 0.5)
        if inTunnel { #expect(!b.events.contains { if case .ended = $0 { true } else { false } }); a.isCut = false; room.run(1) }
        for p in [a, b] {
            let ends = p.events.compactMap { if case .ended(let r) = $0 { r } else { nil } }
            #expect(ends.count == 1 && ends[0].w == 1 && ends[0].why == .left && ends[0].gone == 0 && p.client.state == .online && p.client.room?.seats.allSatisfy { $0?.on == true } == true)
            #expect(!p.events.contains(.friendLeft) && !p.events.contains { if case .refused = $0 { true } else { false } })
        }
    }
    /// Nobody says that the line is dead; the phone finds out by the silence, and nothing it did meanwhile is lost.
    @Test func silence() {
        let (a, b) = match(); let before = a.events.count
        a.isCut = true; a.client.serve(order: 0, quality: 95)
        #expect(a.client.nextOrder == 1); room.run(2); #expect(a.client.state == .online)
        room.run(1.5); guard case .lost = a.client.state else { Issue.record("not noticed"); return }
        #expect(a.client.patience! < 25 && a.client.patience! > 20)
        a.client.serve(order: 1, quality: 80); room.run(4); #expect(b.client.room?.seats[0]?.on == false && b.events.contains(.friendAway(true)))
        a.isCut = false; room.run(5)
        #expect(a.client.state == .online && Array(a.events.dropFirst(before)).filter { $0 == .lost || $0 == .back } == [.lost, .back] && b.events.last { $0 == .friendAway(false) } != nil)
        #expect(b.client.room?.g?.serves == [2, 0] && a.client.room?.g?.next == [2, 0] && b.client.room?.g?.tide == a.client.room?.g?.tide)
        #expect(tides(a, seat: 0) == [0, 1] && tides(b, seat: 0) == [0, 1])
    }
    /// More than a dozen actions in one tunnel: they arrive in order and without a gap, although not all of them go out at once.
    @Test func aLongTunnel() {
        let (a, b) = match(); a.isDouble = true; room.run(3); a.isCut = true
        for i in 0 ..< 17 { a.client.serve(order: i, quality: 90); room.run(1.25) }
        a.isCut = false; room.run(0.4) { a.client.state == .online }; a.client.serve(order: 17, quality: 90); room.run(6)
        #expect(a.client.state == .online && a.client.queue.isEmpty && b.client.room?.g?.serves == [18, 0] && a.client.room?.g?.next == [18, 0])
        #expect(tides(a, seat: 0) == Array(0 ... 17) && tides(b, seat: 0) == Array(0 ... 17)); #expect(room.gaps == 0)
    }
    /// The line is there again while an attempt still hangs in the tunnel: the next one follows at once.
    @Test func aHangingAttempt() {
        let (a, _) = match(); a.isDead = true; room.run(9); a.isDead = false; let t = room.now; room.run(8) { a.client.state == .online }
        #expect(a.client.state == .online && room.now - t < 5.3)
    }
    /// How long it waits between two tries: a quarter, a half, one, two, four seconds, each a little different on every phone. Never more than two as long as the match waits.
    @Test func patienceOfThePhone() {
        let (a, _) = match(), t0 = room.now; a.isOffline = true; room.close(0, code: 1006); let n = a.tries.count; room.run(130)
        let times = Array(a.tries.dropFirst(n))
        for (i, (last, next)) in zip([t0] + times, times).enumerated() {
            let since = last - t0, ideals: [Double] = i < 4 ? [[0.25, 0.5, 1, 2][i]] : since < 24.9 ? [2] : since > 25.1 ? [4] : [2, 4]      // the match is given up at 25 seconds: a try in that moment may wait either way
            #expect(ideals.contains { next - last > $0 * 0.74 && next - last < $0 * 1.26 + 0.05 }, "try \(i) at \(since), then \(next - last)")
        }
        #expect(times.count > 30 && times.count < 55 && a.client.state == .closed(.offline))                 // after two minutes it stops trying
        #expect(ended(a)?.why == .away && ended(a)?.gone == 0 && ended(a)?.w == -1)
        a.isOffline = false; let ticket = a.client.ticket!; a.client.resume(ticket, chef: 0); room.run(1); #expect(a.client.state == .online && a.client.me == .host)
    }
    /// A look at another app: the line is closed at once, nothing happens while the app sleeps, and it is there again right after the return.
    @Test(arguments: [1.0, 10, 20]) func background(seconds: Double) {
        let (a, b) = match(), n = a.tries.count
        a.isAsleep = true; room.run(0.2); #expect(b.client.room?.seats[0]?.on == false)
        #expect(b.client.patience! > 23); room.run(seconds); #expect(a.tries.count == n)
        a.isAsleep = false; room.run(0.3)
        #expect(a.client.state == .online && b.client.room?.seats[0]?.on == true && ended(a) == nil && ended(b) == nil)
        #expect(abs(a.client.matchTime! - b.client.matchTime!) < 10)
    }
    /// Longer than the match waits: it does not count, and he hears it as soon as he looks, even before the line is there again.
    @Test func awayTooLong() {
        let (a, b) = match(); a.isAsleep = true; room.run(26)
        #expect(ended(b)?.why == .away && ended(b)?.gone == 0)
        room.run(600); a.isOffline = true; a.isAsleep = false; room.run(0.1); #expect(ended(a)?.gone == 0 && ended(a)?.w == -1)
        a.isOffline = false; room.run(6); #expect(a.client.state == .online && a.events.filter { if case .ended = $0 { true } else { false } }.count == 1)
    }
    /// The app was closed in the middle of a match and is started again: only the ticket is left.
    @Test func newApp() {
        let (a, b) = match(); a.client.serve(order: 0, quality: 90); room.run(1)
        let ticket = a.client.ticket!; a.client.active(false); a.restart(); room.run(4)
        a.client.resume(ticket, chef: 0); room.run(1)
        #expect(a.events == [.entered, .starting(match: 1)] && a.client.me == .host && a.client.nextOrder == 1)
        a.client.serve(order: 1, quality: 90); room.run(1); #expect(b.client.room?.g?.serves == [2, 0] && b.client.room?.g?.next == [2, 0])
        a.client.join(TestRoom.code, chef: 0, ticket: ticket); room.run(1); #expect(a.client.me == .host)      // the link into a room where I have a place already
        a.client.join(TestRoom.code, chef: 0, ticket: "111111.0.abc"); room.run(1); #expect(a.client.state == .closed(.full))
    }
    @Test func replacedAndExpired() {
        let (a, b) = pair()
        room.close(0, code: Wire.Close.replaced); room.run(5); #expect(a.client.state == .closed(.replaced) && a.events.last == .closed(.replaced))
        room.isGone = true; room.close(1, code: Wire.Close.expired); room.run(2)
        #expect(b.client.state == .online && b.events.suffix(3) == [.lost, .back, .friendLeft] && room.visits.last?.query["make"] == "1" && b.client.code == TestRoom.code)
    }

    // MARK: Small things

    @Test func readySurvivesABreak() {
        let (a, b) = pair(); a.isDead = true; a.client.ready(true); room.run(11); #expect(a.client.isReady && b.client.room?.seats[0]?.rdy == false)
        a.isDead = false; room.run(8); #expect(b.client.room?.seats[0]?.rdy == true)
        a.client.pick(chef: 3); #expect(!a.client.isReady); room.run(1); #expect(b.client.room?.seats[0] == Wire.Player(ch: 3, on: true, rdy: false))
    }
    /// My own choice is seen at once, does not jump back while an older message arrives, and the room hears of it again after a break.
    @Test func cookAndDucks() {
        let (a, b) = pair(); room.dress { $0.seats[0]?.pond = 2 }; room.tellState(); room.run(0.5); #expect(a.client.room?.seats[0]?.pond == 2)
        a.client.wear(ducks: 3); #expect(a.client.room?.seats[0]?.aid == 0); a.delay = 0.2
        a.client.ready(true); room.run(1); a.client.wear(ducks: 2); #expect(a.client.room?.seats[0]?.aid == 2 && a.client.isReady && room.heard.last?.up != .pick(chef: 0, ducks: 2))
        room.tellState(); room.run(0.25); #expect(a.client.room?.seats[0]?.aid == 2); room.run(1); #expect(room.heard.count { $0.up == .pick(chef: 0, ducks: 2) } == 1)
        room.dress { $0.seats[0]?.aid = 2; $0.seats[0]?.pond = 2 }; room.tellState(); room.run(0.5)
        room.dress { $0.seats[0]?.aid = 1; $0.seats[0]?.pond = 1 }; room.tellState(); room.run(0.5)
        #expect(a.client.room?.seats[0]?.aid == 1 && b.events.suffix(2) == [.friendDucks(2), .friendDucks(1)], "a win takes one away")
        a.isDead = true; a.client.pick(chef: 3); #expect(!a.client.isReady && a.client.room?.seats[0]?.ch == 3); room.run(11); #expect(b.client.room?.seats[0]?.ch == 0)
        a.isDead = false; room.run(8); #expect(a.client.state == .online && b.client.room?.seats[0]?.ch == 3 && room.heard.last { if case .pick = $0.up { true } else { false } }?.up == .pick(chef: 3, ducks: 1))
        let ticket = a.client.ticket!; a.restart(); a.client.resume(ticket, chef: 1); room.run(2); #expect(b.client.room?.seats[0]?.ch == 1, "he has chosen another cook meanwhile")
    }
    /// The winner chooses what the loser gets on his head. The word gets through although the line breaks, exactly once is enough, and without a choice it is the gull's turn.
    @Test func burgerHead() {
        let (a, b) = pair(); func offer(_ until: Double) { room.dress { $0.offer = Wire.Offer(by: 0, of: "TEO", until: Int((self.room.now + until) * 1000)) }; room.tellState() }
        func hats() -> [Wire.Up] { room.heard.map(\.up).filter { if case .hat = $0 { true } else { false } } }
        a.client.choose(layer: 1); offer(8); room.run(0.5); #expect(a.client.isMyChoice && !b.client.isMyChoice && abs(a.client.choiceTime! - 7.5) < 0.1 && abs(b.client.choiceTime! - 7.5) < 0.1)
        b.client.choose(layer: 0); a.client.choose(layer: 3); room.run(0.2); #expect(hats().isEmpty)
        a.isDead = true; a.client.choose(layer: 1); #expect(!a.client.isMyChoice); a.client.choose(layer: 2); room.run(11); a.isDead = false; offer(8); room.run(6)
        #expect(a.client.state == .online && hats() == [.hat(match: 0, 1)] && a.events.last == .back)
        room.dress { $0.pile = Wire.Pile(seat: 1, of: "E") }; room.tellState(); room.run(0.2); #expect(a.events.last == .pile(Wire.Pile(seat: 1, of: "E")) && b.events.last == a.events.last && a.client.choiceTime == nil)
        offer(1); room.run(0.8); #expect(hats().count == 1); room.run(0.5); #expect(hats().last == .hat(match: 0, -1) && hats().count == 2)
    }
    /// Whoever has never chosen a cook takes the one that the room gives him, and does not ask for the first one again.
    @Test func neverTheSameCook() {
        let a = room.phone(), b = room.phone(); a.client.join(TestRoom.code, chef: 0, isAnyChef: true); room.run(1); b.client.join(TestRoom.code, chef: 0, isAnyChef: true); room.run(1)
        #expect(a.client.room?.seats.map { $0?.ch } == [0, 1] && b.client.chef == 1 && !room.heard.contains { if case .pick = $0.up { true } else { false } })
        b.client.pick(chef: 0); room.run(1); #expect(a.client.room?.seats[1]?.ch == 0, "on purpose it is possible")
    }
    @Test func faces() {
        let (a, b) = pair(), n = b.events.count
        #expect(a.client.tease(0) && !a.client.tease(1) && !a.client.tease(4)); room.run(0.6); #expect(a.client.tease(3)); room.run(0.5); #expect(b.events.dropFirst(n) == [.teased(0), .teased(3)])
        #expect(a.client.tease(6)); room.run(0.5); for s in 0 ... 1 { room.say(Wire.Down.tease(Wire.bump).text, to: s) }; room.run(0.5); #expect(b.events.suffix(2) == [.teased(6), .teased(Wire.bump)] && a.events.last == .teased(Wire.bump))
        b.isCut = true; for k in 0 ... 2 { a.client.tease(k); room.run(0.6) }; b.isCut = false; room.run(0.5); #expect(b.events.suffix(1) == [.teased(0)] && b.events.count == n + 5, "not all at once after a tunnel")
        b.isAsleep = true; room.run(1); #expect(!a.client.tease(0), "nobody is there to see it"); b.isAsleep = false; room.run(2)
        a.client.ready(true); b.client.ready(true); room.run(1); let m = a.events.count; #expect(!a.client.tease(0)); room.say(Wire.Down.tease(1).text, to: 0); room.run(0.5); #expect(a.events.count == m)
    }
    /// I ask for another match while my friend is in another app: my wish waits for him, he hears of it as soon as he is back, and one tap of his starts the match.
    @Test func wishWaits() {
        let (a, b) = match(); b.client.giveUp(); room.run(2); b.isAsleep = true; room.run(1); a.client.ready(true); room.run(90)
        #expect(a.client.isReady && a.client.room?.ph == .result && a.client.room?.seats[1]?.on == false)
        let before = b.events.count; b.isAsleep = false; room.run(2)
        #expect(Array(b.events.dropFirst(before)) == [.lost, .back, .friendReady(true)] && b.client.room?.seats[0]?.rdy == true && !b.client.isReady)
        b.client.ready(true); room.run(2); #expect(a.client.room?.isPlaying == true && b.client.room?.isPlaying == true)
    }
    /// Between two matches my friend knows where I am: still at the result, in the room, or in the lesson. During a match nobody asks.
    @Test func places() {
        let (a, b) = pair(); #expect(a.client.friendPlace == .room)
        b.client.learn(true, step: 2, of: 9); room.run(0.5); #expect(a.client.friendPlace == .lesson && a.client.friendPose.b == 2)
        b.client.learn(false); room.run(0.5); #expect(a.client.friendPlace == .room)
        a.client.ready(true); b.client.ready(true); room.run(6); b.client.pose(act: 3, layers: 2, patties: 1); b.client.stand(.room); room.run(0.5); #expect(a.client.friendPose == Wire.Pose(a: 3, b: 2, g: 1))
        a.client.giveUp(); room.run(1); #expect(a.client.friendPlace == .result && b.client.friendPlace == .result)                // nobody has said a word about it yet
        b.client.stand(.result); room.run(0.5); #expect(a.client.friendPlace == .result)
        a.isAsleep = true; room.run(1); b.client.stand(.room); room.run(1); a.isAsleep = false; room.run(2); #expect(a.client.friendPlace == .room)
    }
    /// What lies on the board at the final bell counts as rung at that very moment, although the first frame after it comes a little later. Both do it, one after the other.
    @Test func lastBite() {
        let (a, b) = match(), end = a.client.room?.g?.dur ?? 0
        for p in [a, b] {
            room.run(200) { (p.client.matchTime ?? 0) > Double(end) }
            #expect((p.client.matchTime ?? 0) > Double(end) && p.client.room?.isPlaying == true); p.client.serve(order: 0, quality: 90); p.client.done()
        }
        room.run(2); let at = room.heard.compactMap { if case .serve(_, _, _, _, let at) = $0.up { at } else { nil } }
        #expect(at == [end, end] && a.client.room?.g?.res?.serves == [1, 1] && a.client.room?.g?.res == b.client.room?.g?.res)
    }
    /// A full state names again what is still in the air, after a break even with a later impact. The screens hear of a prank once, and once how it went.
    @Test func fullStates() {
        let (a, b) = match(); room.run(3); for i in 0 ..< 5 { a.client.serve(order: i, quality: 95); room.run(1.3) }
        a.client.throwPrank(token: 0); room.run(0.5); let p = a.client.room?.g?.air.first?.p ?? -1; #expect(p > 0)
        for i in 0 ..< 16 {
            if i == 8 { room.dress { r in if var g = r.g { for k in g.air.indices { g.air[k].hit += 1500 }; r.g = g } } }
            room.tellState(); room.run(0.2)
        }
        #expect(a.client.room?.g?.air.map(\.p) == [p] && b.client.room?.g?.air.map(\.p) == [p])
        b.client.answer(p, countered: true); room.run(0.5); room.tellState(); room.run(0.5)
        for x in [a, b] {
            #expect(x.events.compactMap { if case .prank(let f) = $0 { f.p } else { nil } } == [p] && x.events.compactMap { if case .answered(let o, _) = $0 { [o.p, o.r] } else { nil } } == [[p, 1]])
        }
    }
    /// Two pranks meet in the air, and nobody has to answer them. Afterwards both phones still know exactly how long something can be thrown: for the one who has saved himself
    /// the planned impact counts, for the other one nothing was planned.
    @Test func crash() {
        let (a, b) = match(); room.run(3); for i in 0 ..< 5 { a.client.serve(order: i, quality: 95); b.client.serve(order: i, quality: 95); room.run(1.3) }
        #expect(a.client.room?.g?.fill == [[100, 100], [100, 100]]); let r = Rules.standard, end = Double(r.match.length - r.pranks.last) / 1000
        room.run(200) { a.client.matchTime! / 1000 > end - Double(r.pranks.gap) / 1000 - 1.2 }
        a.client.throwPrank(token: 0); room.run(0.3); #expect(!a.client.room!.g!.air.isEmpty); b.client.throwPrank(token: 0); room.run(0.5)
        #expect(a.client.arePranksOver && !b.client.arePranksOver)
        a.client.throwPrank(token: 1); b.client.throwPrank(token: 1); room.run(0.5); #expect(a.events.contains(.refused("late")) && b.client.room?.g?.fill[1][1] == 0)
        for p in [a, b] {
            let e = p.events.compactMap { if case .answered(let o, let f) = $0 { [o.r, f?.from ?? -1] } else { nil } }
            #expect(e == [[2, 0], [2, 1]] && p.client.room?.g?.air.map(\.from) == [1] && p.client.room?.g?.fill.map { $0[0] } == [0, 0] && p.client.room?.g?.landed == [0, 0])
        }
    }
    /// Who comes in, or comes back, sees at once what his friend is doing: having a lesson, for example.
    @Test func whatAFriendFinds() {
        let a = room.phone(), b = room.phone(); a.client.open(chef: 0); room.run(1); a.client.learn(true); room.run(9)
        b.client.join(TestRoom.code, chef: 1); room.run(1) { b.client.state == .online }; room.run(0.05); #expect(b.client.isFriendLearning)
        let ticket = b.client.ticket!; b.restart(); b.client.resume(ticket, chef: 1); room.run(1) { b.client.state == .online }; room.run(0.05); #expect(b.client.isFriendLearning)
    }
    @Test func whatTheFriendSees() {
        let (a, b) = pair()
        a.client.learn(true); room.run(0.5); #expect(b.client.isFriendLearning); a.client.learn(false); room.run(0.5); #expect(!b.client.isFriendLearning)
        let n = room.heard.count, start = room.now
        for i in 0 ..< 200 { a.client.pose(act: 1 + i % 5, layers: i % 7, patties: 20); room.run(0.02) }
        let perSecond = Double(room.heard.dropFirst(n).count { if case .pose = $0.up { $0.seat == 0 } else { false } }) / (room.now - start); #expect(perSecond > 3 && perSecond <= 4.2)
        room.run(0.5); #expect(b.client.friendPose == Wire.Pose(a: 5, b: 3, g: 15))
        a.client.leave(); room.run(0.5); #expect(b.client.friendPose == Wire.Pose())
    }
    /// The float is empty from the tap on, also in the moment between the confirmation and the news of the throw. Near the end nothing can be thrown.
    @Test func throwing() {
        let (a, b) = match(); a.isDouble = true; room.run(3)                                          // nobody has a burger ready in the first four seconds
        for i in 0 ..< 2 { a.client.serve(order: i, quality: 95); room.run(1.3) }
        #expect(a.client.room?.g?.fill[0][0] == 100 && !a.client.arePranksOver); a.client.throwPrank(token: 0); #expect(a.client.isPending(token: 0))
        room.run(1) { !a.client.isPending(token: 0) }; #expect(a.client.room?.g?.fill[0][0] == 0)
        room.run(1); #expect(b.events.count { if case .prank = $0 { true } else { false } } == 1 && a.events.count { if case .prank = $0 { true } else { false } } == 1)
        room.run(130); #expect(!a.client.arePranksOver); a.client.throwPrank(token: 1); room.run(172 - a.client.matchTime! / 1000 - 3.8); #expect(a.client.arePranksOver)
    }
    /// The loser's phone speaks up at once when his shop is under water, so that nobody waits longer than the rules want.
    @Test func wordOfTheLoser() {
        let (_, b) = match(); room.run(80); let n = room.heard.count
        var t = b.client.room!.g!.at; t = b.client.room!.g!.serves[0]
        room.say(Wire.Down.tide(Wire.Tide(seat: 0, o: 0, q: 100, push: 1000, gold: 0, tide: 1000, serves: [t + 1, 0], best: [100, 0], next: [1, 0], hand: [[1, 2], [1, 2]], fill: [[0, 0], [0, 0]])).text, to: 1)
        room.run(0.07); #expect(room.heard.dropFirst(n).contains { if case .ping = $0.up { $0.seat == 1 } else { false } })
    }
    /// Nobody calls `tick` although messages keep coming: they do not pile up for ever, and later everything is right again.
    @Test func nobodyIsLooking() {
        let (a, b) = match(); a.plays = nil; let c = a.client!
        for i in 0 ..< 3000 { room.say(Wire.Down.pong(c: i, s: i).text, to: 0) }
        #expect(c.state == .online); room.run(3); #expect(a.client.state == .online && a.client.room?.g == b.client.room?.g)
    }

    /// The end of a line and a last word from it arrive within one frame: what an old line says after its end does not count.
    @Test func lateMail() throws {
        let s = Script(), c = RoomClient(server: "https://pier.test", network: s); var r = PracticeReferee(seed: 1, rules: .standard)
        r.enter(0, chef: 0); let hello = LineEvent.text(Wire.Down.room(r.room(for: 0)).text)
        c.join(TestRoom.code, chef: 0); c.tick(0.1); s.say?(hello); c.tick(0.2); #expect(c.state == .online && c.takeEvents() == [.entered])
        s.say?(.closed(status: 0, code: 1006)); s.say?(hello); c.tick(0.3); #expect(c.takeEvents() == [.lost]); c.tick(0.4); #expect(c.takeEvents().isEmpty)
        guard case .lost = c.state else { Issue.record("not lost: \(c.state)"); return }
    }
    /// The news about an older burger comes once more: nothing is told, and the water does not go back.
    @Test func oldNews() {
        let (a, _) = match(); room.run(3); for i in 0 ..< 2 { a.client.serve(order: i, quality: 95); room.run(1.3) }
        guard case .tide(let first)? = a.events.first(where: { if case .tide = $0 { true } else { false } }) else { Issue.record("no burger"); return }
        let before = a.client.room?.g, n = a.events.count; room.say(Wire.Down.tide(first).text, to: 0); room.run(0.5)
        #expect(a.client.room?.g == before && a.events.count == n && before?.serves == [2, 0])
    }

    func ended(_ p: TestPhone) -> Wire.Result? { p.events.lazy.compactMap { if case .ended(let r) = $0 { r } else { nil } }.first }
    func tides(_ p: TestPhone, seat: Int) -> [Int] { p.events.compactMap { if case .tide(let t) = $0, t.seat == seat { t.o } else { nil } } }
}
/// A network that says what the test wants, also several things within one frame.
@MainActor private final class Script: Network, Line {
    var say: (@MainActor (LineEvent) -> Void)?
    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) {}
    func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line { say = event; return self }
    func send(_ text: String) {}
    func close() {}
}

import Testing
@testable import CuvenCore

/// Practice as the screens see it: through the same `RoomClient` that also talks to the real room.
@MainActor @Suite struct PracticeTests {
    /// A phone with somebody in front of it, or nobody.
    @MainActor final class Phone {
        let network: PracticeNetwork, client: RoomClient
        var time = 0.0, events: [RoomClient.Event] = [], person: ComputerCook?, cooksFor = 0
        init(_ skill: PracticeNetwork.Skill = .normal, seed: UInt32 = 7, person: CookSkill? = nil) {
            network = PracticeNetwork(skill: skill, chef: 2, seed: seed); client = RoomClient(server: "", network: network)
            self.person = person.map { ComputerCook($0, seat: 0, seed: seed &+ 99) }
        }
        func run(_ seconds: Double, step: Double = 1.0 / 60) {
            let end = time + seconds
            while time < end - 1e-9 { time += min(step, end - time); network.tick(time); client.tick(time); events += client.takeEvents(); cook() }
        }
        func start() { client.open(chef: 1); run(0.5); client.ready(true); run(0.2) }
        /// The person does what a person does and touches the buttons of the client.
        private func cook() {
            guard person != nil, let r = client.room, let g = r.g, let t = client.matchTime else { return }
            if cooksFor != r.m { cooksFor = r.m; person?.prepare(match: r.m, g) }
            guard t > 0 else { return }
            for u in person?.live(until: t / 1000, g, other: client.friendPose) ?? [] {
                switch u {
                case .serve(_, _, let order, let quality, _): client.serve(order: order, quality: quality)
                case .prank(_, _, let i): client.throwPrank(token: i)
                case .parry(_, _, let p, let c): client.answer(p, countered: c)
                case .done: client.done()
                default: break
                }
            }
        }
        var results: [Wire.Result] { events.compactMap { if case .ended(let r) = $0 { r } else { nil } } }
        var refusals: [String] { events.compactMap { if case .refused(let s) = $0 { s } else { nil } } }
    }

    @Test func theRoomOpensAndTheComputerIsReady() {
        let p = Phone(); p.client.open(chef: 1); p.run(0.5)
        #expect(p.client.state == .online && p.events.contains(.entered) && p.client.room?.seats[0]?.ch == 1 && p.client.room?.seats[1]?.ch == 2 && p.client.room?.seats[1]?.rdy == true)
        p.client.ready(true); p.run(0.2)
        #expect(p.events.contains(.starting(match: 1)) && abs((p.client.matchTime ?? 0) + 4450 - 200) < 40)    // curtain and countdown
    }
    @Test(arguments: PracticeNetwork.Skill.allCases) func aWholeMatch(skill: PracticeNetwork.Skill) {
        let p = Phone(skill, person: .practice(.normal)); p.start(); p.run(190)
        #expect(p.results.count == 1 && p.refusals.isEmpty && p.client.uncounted.isEmpty && p.client.queue.isEmpty)
        guard let r = p.results.first else { return }
        #expect(r.w == (r.tide > 0 ? 0 : r.tide < 0 ? 1 : -1) && r.serves[0] > 3 && r.serves[1] > 3)
        #expect(p.events.count { if case .tide = $0 { true } else { false } } == r.serves[0] + r.serves[1])
    }
    @Test func whoeverDoesNothingLosesButNotAtOnce() {
        let p = Phone(.easy); p.start(); p.run(74 + 4.4); #expect(p.results.isEmpty); p.run(120)
        #expect(p.results.count == 1 && p.results[0].w == 1)
    }
    @Test func theComputerMovesLikeSomebodyWhoCooks() {
        let p = Phone(.normal, person: .practice(.normal)); p.start(); p.run(4.3)
        var seen = Set<Int>(), changes = 0, last = p.client.friendPose, layers = Set<Int>()
        for _ in 0 ..< 600 { p.run(0.1); let q = p.client.friendPose; if q != last { changes += 1; last = q }; seen.insert(q.a); layers.insert(q.b) }
        #expect(seen.isSuperset(of: [Act.looks, .smashes, .flips, .stacks, .squeezes, .rings].map(\.rawValue)) && layers.count >= 4)
        #expect(changes > 60 && changes < 60 * 4)                              // lively, but not more than a real phone would send
    }

    @Test(arguments: PracticeNetwork.Skill.allCases, [1, 2, 3] as [UInt32]) func theComputerMakesFacesButNotAllTheTime(skill: PracticeNetwork.Skill, seed: UInt32) {
        let p = Phone(skill, seed: seed, person: .practice(skill)); p.start(); var begun: [Double] = [], ended: [Double] = [], last = false
        for _ in 0 ..< 1840 {
            p.run(0.1); let isFace = p.client.friendPose.a == Act.teases.rawValue
            if isFace != last { if isFace { begun.append(p.time) } else { ended.append(p.time) }; last = isFace }
        }
        #expect(1 ... 20 ~= begun.count && zip(begun, begun.dropFirst()).allSatisfy { $1 - $0 > 8 }, "\(begun)")
        #expect(zip(begun, ended).allSatisfy { $1 - $0 < 1.5 })                // shorter only when something comes flying
    }
    @Test func whoeverKeepsLosingGetsAnEasierRival() {
        let p = Phone(.easy); p.start(); #expect(p.network.cook.mercy == 0); p.run(190); #expect(p.network.cook.mercy == 1)
        p.client.ready(true); p.run(190); #expect(p.network.cook.mercy == 2)
        var c = ComputerCook(.practice(.easy), seat: 1, seed: 3)
        for (winner, mercy) in [(1, 1), (-1, 1), (1, 2), (1, 3), (1, 3), (0, 2), (0, 1), (0, 0), (0, 0)] { c.remember(winner: winner); #expect(c.mercy == mercy) }
    }

    // MARK: Pause, going away, coming back

    @Test func aPausedMatchStandsStill() {
        let p = Phone(person: .practice(.normal)), q = Phone(person: .practice(.normal))
        for x in [p, q] { x.start(); x.run(40) }
        let before = p.client.matchTime; for _ in 0 ..< 600 { p.network.tick(p.time); p.client.tick(p.time) }       // the clock of a paused match shows the same time again and again
        #expect(p.client.matchTime == before); for x in [p, q] { x.run(150) }
        #expect(p.results == q.results && p.results.count == 1)                // as if nothing had been in between
    }
    @Test func theFriendArrives() {
        let p = Phone(); p.start(); p.run(20); p.network.stop(); p.run(30)
        #expect(p.client.state == .closed(.replaced) && p.events.count { $0 == .closed(.replaced) } == 1 && p.results.isEmpty)
        p.network.stop(); p.run(1); #expect(p.client.state == .closed(.replaced))
    }
    @Test func leavingInTheMiddle() {
        let p = Phone(); p.start(); p.run(20); p.client.leave(); p.run(30); #expect(p.client.state == .closed(.left))
    }
    @Test func theAppGoesToTheBackgroundAndComesBack() {
        let p = Phone(person: .practice(.normal)); p.start(); p.run(60)
        let serves = p.client.room?.g?.serves ?? []; p.client.active(false); p.network.tick(p.time); p.client.tick(p.time); p.client.active(true); p.run(2)
        #expect(p.client.state == .online && p.events.contains(.back) && p.client.room?.m == 1 && p.client.room?.isPlaying == true)
        #expect(zip(p.client.room?.g?.serves ?? [], serves).allSatisfy { $0 >= $1 }); p.run(140)
        #expect(p.results.count == 1 && p.refusals.isEmpty)
        #expect(p.events.count { if case .tide = $0 { true } else { false } } >= (p.results.first?.serves.reduce(0, +) ?? 0) - 2)            // told again as a whole after the break
    }

    // MARK: Once more

    @Test func theComputerWantsToPlayAgainAfterAMoment() {
        let p = Phone(person: .practice(.normal)); p.start(); while p.results.isEmpty, p.time < 200 { p.run(0.1) }
        p.run(4.8); #expect(p.client.room?.seats[1]?.rdy == false); p.run(1.8); #expect(p.client.room?.seats[1]?.rdy == true); p.events = []
        p.client.ready(true); p.run(1); #expect(p.events.contains(.starting(match: 2)) && p.client.room?.g?.serves == [0, 0]); p.run(190)
        #expect(p.results.count == 1)
    }
    @Test func aSlowPhonePlaysTheSameMatch() {
        let p = Phone(.hard, person: .practice(.normal)); p.start(); p.run(190, step: 0.1); #expect(p.results.count == 1 && p.refusals.isEmpty)
    }
    @Test func everySeedIsAnotherMatch() {
        let orders = (1 ... 5 as ClosedRange<UInt32>).map { s in let p = Phone(seed: s); p.start(); return p.client.room?.g?.orders.prefix(6).joined(separator: " ") ?? "" }
        #expect(Set(orders).count == 5 && !orders.contains(""))
    }
}

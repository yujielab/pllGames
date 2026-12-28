import Testing
@testable import CuvenCore

@MainActor @Suite struct PracticeTests {
    @Test func aWholeMatchThroughTheRoomClient() {
        let network = PracticeNetwork(skill: .normal, chef: 2, seed: 7), client = RoomClient(server: "", network: network)
        var t = 0.0, events: [RoomClient.Event] = []
        func run(_ seconds: Double) { let end = t + seconds; while t < end { t += 1.0 / 60; network.tick(t); client.tick(t); events += client.takeEvents() } }
        client.open(chef: 1); run(0.5)
        #expect(client.state == .online && events.contains(.entered))
        #expect(client.room?.seats[1]?.ch == 2 && client.room?.seats[0]?.ch == 1)
        client.ready(true); run(0.5)
        #expect(events.contains(.starting(match: 1)))
        #expect((client.matchTime ?? 0) < -3000)
        run(190)
        var poses = 0, tides = 0, ends: [Wire.Result] = []
        for e in events { if case .tide = e { tides += 1 }; if case .ended(let r) = e { ends.append(r) }; if case .prank = e { poses += 1 } }
        print("tides", tides, "pranks", poses, "ends", ends, "tide", client.room?.g?.tide ?? 0)
        #expect(ends.count == 1)
    }
}

import CuvenCore

/// A match against the computer. Referee and rival sit inside the phone; for the screens it is a room like any other.
public final class PracticeRoom {
    public let client: RoomClient, skill: PracticeNetwork.Skill
    private let network: PracticeNetwork
    /// Stands still while the menu is open.
    public var isPaused = false
    private var clock = 0.0

    /// How far this strength has come by now, 0...3, and whether I have just beaten its last step. True for the match that has ended last.
    var step: Int { network.step }
    var isOutgrown: Bool { network.isOutgrown }

    /// `step` = how far this strength had come when I played it last.
    init(_ s: PracticeNetwork.Skill, step: Int, me: Chef, rival: Chef) {
        skill = s
        network = PracticeNetwork(skill: s, step: step, chef: rival.rawValue, seed: .random(in: 0 ... .max)); client = RoomClient(server: "", network: network)
        client.open(chef: me.rawValue)
    }
    func end() { client.leave(); network.stop() }
    func tick(_ dt: Double) { if !isPaused { clock += dt; network.tick(clock); client.tick(clock) } }
}

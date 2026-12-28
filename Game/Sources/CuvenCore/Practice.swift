/// Practice against the computer: a referee and a second player inside the phone. For the screens it looks exactly like a room on the server.
@MainActor public final class PracticeNetwork: Network {
    public enum Skill: Int, CaseIterable, Sendable { case easy, normal, hard }
    public init(skill: Skill, chef: Int, seed: UInt32, rules: Rules = .standard) {}
    /// Skeleton: the bodies follow.
    public func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) {}
    public func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line { fatalError("not written yet") }
    /// Moves the referee and the computer player on. Same clock as `RoomClient.tick`.
    public func tick(_ now: Double) {}
}

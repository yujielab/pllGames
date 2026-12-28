/// One connection to a room.
@MainActor public protocol Line: AnyObject {
    func send(_ text: String)
    func close()
}
public enum LineEvent: Sendable, Equatable {
    case open
    case text(String)
    /// `status` = HTTP status when the room refused the visit, else 0. `code` = WebSocket close code, 0 when the line simply broke.
    case closed(status: Int, code: Int)
}
/// The two things the room client needs from the outside. The app has the internet behind it, practice has `PracticeNetwork`, tests have their own.
@MainActor public protocol Network: AnyObject {
    /// Status 0 = no connection.
    func post(_ url: String, token: String, answer: @escaping @MainActor (_ status: Int, _ body: String) -> Void)
    func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line
}

/// The phone's side of a room: opens and joins it, keeps the clocks together, repeats what the room has not confirmed, comes back after a break.
/// The screens read `room`, call the actions and empty `events` once per frame.
@MainActor public final class RoomClient {
    public enum State: Equatable, Sendable {
        case idle
        /// Asking the server for a new room, or entering one.
        case opening, joining
        case online
        /// The line broke. `since` is a value of the clock given to `tick`.
        case lost(since: Double)
        case closed(Reason)
    }
    public enum Reason: Equatable, Sendable {
        case noRoom, full
        /// This app is older than the room, or the room is older than this app.
        case updateMine, updateFriend
        /// Too many tries, seconds to wait.
        case slow(Int)
        /// No internet, or the server does not answer.
        case offline, server
        /// The friend closed the room, nobody used it for ten minutes, the same player came in with another device, or I left.
        case friendLeft, expired, replaced, left
    }
    public enum Event: Equatable, Sendable {
        case entered
        case friendCame, friendLeft
        /// The friend's phone does not answer, or it is back.
        case friendAway(Bool)
        case friendReady(Bool)
        /// Both are ready, the countdown runs.
        case starting(match: Int)
        case tide(Wire.Tide)
        case prank(Wire.Flight)
        case answered(Wire.Out, flight: Wire.Flight?)
        case ended(Wire.Result)
        case lost, back
        /// The room did not accept an action: "late", "order", "fast", "none", "away", "old".
        case refused(String)
        case closed(Reason)
    }

    public private(set) var state = State.idle
    /// The newest complete state; small messages are worked in at once.
    public private(set) var room: Wire.Room?
    public private(set) var events: [Event] = []
    /// What the friend is doing right now.
    public private(set) var friendPose = Wire.Pose(a: 0, b: 0, g: 0)
    /// Milliseconds there and back, nil before the first answer.
    public private(set) var roundTrip: Double?
    /// 128 random bits, made for this room only; they prove who I am when I come back.
    public private(set) var token = ""
    public let server: String

    public init(server: String, network: any Network) { self.server = server; self.network = network }
    private let network: any Network

    public var me: Seat { Seat(rawValue: room?.you ?? 0)! }
    public var code: String? { room?.code }
    public func takeEvents() -> [Event] { defer { events = [] }; return events }

    // Skeleton: the bodies follow.
    public func open(chef: Int) {}
    public func join(_ code: String, chef: Int) {}
    /// Comes back to a room after the app was closed.
    public func resume(_ code: String, token: String, chef: Int) {}
    /// Call once per frame with a clock that never jumps back, in seconds.
    public func tick(_ now: Double) {}
    public func leave() {}
    public func pick(chef: Int) {}
    public func ready(_ on: Bool) {}
    /// Milliseconds since the opening bell on the room's clock. Negative during the countdown, nil outside a match.
    public var matchTime: Double? { nil }
    public func serve(order: Int, quality: Int) {}
    public func throwPrank(token: Int) {}
    public func answer(_ prank: Int, countered: Bool) {}
    /// My final bell rang and everything before it has been sent.
    public func done() {}
    public func pose(act: Int, layers: Int, patties: Int) {}
}

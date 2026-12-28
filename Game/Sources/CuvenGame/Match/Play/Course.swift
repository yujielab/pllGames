import CuvenCore

/// Where orders, water and pranks of a match come from: a room (`RoomCourse`), the lesson (`LessonCourse`), or nowhere (`Sandbox`, for pictures and tests).
/// The screen turns fingers into actions and tells all parts what has happened; the course feeds the `Table` and decides what follows.
protocol Course: AnyObject {
    /// Set before anything else is called.
    var match: MatchScreen! { get set }
    /// True from the opening bell to the end: the kitchen works and answers the fingers.
    var isRunning: Bool { get }
    /// Fills the table before its parts are built.
    func build()
    /// The curtain is open.
    func opened()
    func layout()
    /// Once per frame, before the kitchen moves on.
    func update(_ dt: Double)
    /// Something has happened in the kitchen; all parts know it already.
    func kitchen(_ e: Kitchen.Event)
    /// My burger has left the board.
    func served(_ s: Kitchen.Served)
    /// The player sends the full float `i`. The answer says why not, nil = it flies.
    func send(_ i: Int) -> Kitchen.Refusal?
    /// It is decided whether a prank has got me.
    func answered(_ d: Defence)
    /// The lesson lets only one control work at a time.
    func allows(_ p: Place) -> Bool
    /// Something has happened in the room of this match.
    func room(_ e: RoomClient.Event)
    /// The menu button or the back key.
    func openMenu()
    /// The app went to the background, or came back.
    func active(_ on: Bool)
}

extension Course {
    var table: Table { match.table }
    func opened() {}
    func layout() {}
    func kitchen(_ e: Kitchen.Event) {}
    func answered(_ d: Defence) {}
    func allows(_ p: Place) -> Bool { true }
    func room(_ e: RoomClient.Event) {}
    func openMenu() {}
    func active(_ on: Bool) {}
}

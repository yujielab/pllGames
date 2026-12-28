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
    /// A prank has arrived at my kitchen.
    func strikes()
    /// It is decided whether a prank has got me.
    func answered(_ d: Defence)
    /// The cooks who play besides me: their pictures are loaded before the curtain opens.
    var cooks: [Chef] { get }
    /// A finger has come down somewhere.
    func touched()
    /// Asked once for every touch of a control: the lesson lets only one of them work at a time.
    func allows(_ p: Place) -> Bool
    /// The finger has left this crate or bottle. False = it was a mistake, the food goes back.
    func letsGo(_ f: Food) -> Bool
    /// The player has poked the cook over there.
    func tease()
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
    func strikes() {}
    func answered(_ d: Defence) {}
    func touched() {}
    func allows(_ p: Place) -> Bool { true }
    func letsGo(_ f: Food) -> Bool { true }
    func tease() {}
    func room(_ e: RoomClient.Event) {}
    func openMenu() {}
    func active(_ on: Bool) {}
}

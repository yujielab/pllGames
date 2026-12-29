import CuvenCore
import SpriteKit

// The match screen is made of parts that know nothing about each other: the bay with the rival's shop (`World`), my kitchen (`KitchenView`),
// the duel bar, tickets and prank floats (`Hud`), pranks (`PrankView`), effects (`Effects`) and the camera (`Director`).
// All of them read the same `Table` once per frame and hear about the same `Moment`s.

public enum Side: Sendable { case me, rival; public var other: Side { self == .me ? .rival : .me } }

/// Things that happen in a match. The screen tells every part about each of them once, and each part does its own share.
public enum Moment {
    /// The curtain has opened, the countdown is about to begin.
    case opening
    /// 3, 2, 1 and 0 = go.
    case count(Int)
    /// A finger has come down on a control (true) or left it again. Only for the pressed look: what the touch does follows as a moment of its own.
    case touch(Place, Bool)
    /// A finger has touched something that is no control: the cook over there, the wave, a portrait, the clock, a ticket, the tray.
    /// It does nothing for the match, but the thing should start, squeak or giggle. Whoever draws it answers.
    case poked(Place)
    /// A cook makes a face at the other one across the water, for `Table.tease` seconds. By me: it comes right after `poked(.rivalChef)`.
    case teased(by: Side)
    /// Something happened on my griddle, crane or board.
    case kitchen(Kitchen.Event)
    /// A finger asked for something that does not work right now.
    case refused(Kitchen.Refusal, Place)
    /// I rang for an unfinished burger: this row is missing. A second ring serves it anyway.
    case missing(row: Int)
    /// My burger leaves the board.
    case served(Kitchen.Served)
    /// It waits as a parcel beside the bell, because there is no connection. `Table.parcels` has been counted up.
    case parked
    /// The connection is back and one parcel goes on its way. `Table.parcels` has been counted down.
    case posted
    /// An order comes to my board. The first one comes with the count.
    case order(Order, golden: Bool)
    /// The room has counted a burger and the water moves. `amount` = 0...1 of the way to a shop.
    case pushed(by: Side, quality: Int, amount: Double, golden: Bool)
    /// The lead has changed hands.
    case lead(Side)
    /// In ten seconds a golden order comes: time to put two patties on.
    case goldenSoon
    case goldenCalls(Order)
    case goldenWon(Side)
    /// The last thirty seconds begin.
    case highTide
    /// 10 ... 1.
    case seconds(Int)
    /// Nothing can be thrown any more, `Table.arePranksOver` is true from now on.
    case pranksOver
    /// A prank float is full and can be sent.
    case floatFull(slot: Int, Prank)
    /// A prank is in the air, for `Rules.pranks.flight`. `slot` = which of my floats it came from. A fish thrown back is a new `thrown` with a higher leg.
    /// Thrown at me: `Table.defence` is there from now on, its `age` counts up to 0 = impact.
    case thrown(Prank, by: Side, slot: Int?, leg: Int)
    /// Two pranks have met over the water, and both fall into it. Both have been `thrown`, `Table.defence` is empty again; nobody counters and nobody suffers.
    case crashed(his: Prank, mine: Prank)
    /// It has arrived at my kitchen: from now on I can do something about it.
    case strikes(Prank)
    /// `by` = the one it was thrown at.
    case countered(Prank, by: Side)
    /// `by` = the one it was thrown at. For me the damage is done already: patty stolen (`Table.loot`), counter rocking, cook stunned.
    case suffered(Prank, by: Side)
    /// A phone does not answer, or it is back. The seconds that are left run in `Table.patience`.
    case away(Side, Bool)
    /// Only in the lesson: this step was right. The cook over there is the teacher.
    case praised
    /// A shop is under water: the match is over at once.
    case knockOut(winner: Side)
    case timeUp(winner: Side?)
}

/// Something on the screen that effects and hands need to find. `Table.point` gives the position in window points, y up.
public enum Place: Equatable, Sendable {
    case spot(Int), tray, board, burgerTop, hook, crate(Food), bell          // KitchenView
    case float(Int), ticket, nextTicket, clock, porthole(Side), barBorder, menu // Hud
    case rivalChef, rivalShop, bigWave                                        // World
    case intruder                                                              // PrankView: the gull or the fish on my counter
    case middle                                                                // middle of the free window
}

/// One of the two prank floats.
public struct Float2: Equatable, Sendable {
    public var kind: Prank, fill: Double, isFull: Bool
    public init(_ kind: Prank, fill: Double = 0, isFull: Bool = false) { self.kind = kind; self.fill = fill; self.isFull = isFull }
}

/// Everything the parts may read. Only `MatchScreen` writes it.
public final class Table {
    /// How long a face lasts, in seconds.
    public static let tease = 1.1
    public let services: any Services
    public let fx: Effects
    public var window: Window, layout: MatchLayout
    public var me: Chef, rival: Chef
    /// The cook over there is played by the computer (practice, lesson).
    public var isPractice = false
    /// My griddle, crane and board.
    public var kitchen = Kitchen()
    /// Places on the griddle with a finger resting on them: no gull takes that patty.
    public var guarded: Set<Int> = []
    /// Seconds since the opening bell, negative during the countdown.
    public var clock = -4.0
    /// Seconds until the final bell.
    public var left = 180.0
    /// -1...1 seen from me: 1 = the rival's shop is under water, -1 = mine is. Jumps with every burger; the parts smooth it themselves.
    public var tide = 0.0
    public var serves: (me: Int, rival: Int) = (0, 0)
    /// Superb burgers in a row; anything less ends it. Counted before `served` (mine) and before `pushed(by: .rival)` (his) are said.
    public var streak: (me: Int, rival: Int) = (0, 0)
    /// Lucky ducks that swim along with each of us, 0...3.
    public var ducks: (me: Int, rival: Int) = (0, 0)
    /// The burger head: whoever has lost the last match wears it through this one. Letters as in an order, from the bottom up, `^` = the lid.
    public var pile: (on: Side, of: String)?
    /// The order after the current one, and the number of the current one, counted from 1.
    public var next: Order?, number = 1
    /// The golden order while nobody has won it. `isMine` = it lies on my board right now, otherwise it is my next one.
    public var golden: (order: Order, isMine: Bool)?
    public var floats = [Float2(.gull), Float2(.ink)]
    /// The last seconds belong to the kitchen: full floats stay closed.
    public var arePranksOver = false
    /// Full floats on the other side, 0...2.
    public var rivalFloats = 0
    /// What the rival's kitchen looks like: action (`Act`), layers on the bun, patties on the griddle.
    public var pose = Wire.Pose(a: 0, b: 0, g: 0)
    public var act: Act { Act(rawValue: pose.a) ?? .looks }
    /// The order he is cooking, as far as one can know: `pose.b` layers of it lie on his bun.
    public var rivalOrder: Order?
    public var isRivalAway = false, isOffline = false
    /// The friend looks at another app: his line is fine.
    public var isRivalElsewhere = false
    /// Seconds until the match is called off, while one of us is away.
    public var patience: Double?
    /// My burgers that wait at the bell for the connection.
    public var parcels = 0
    /// Milliseconds there and back, when known.
    public var ping: Double?
    /// The prank that is coming at me or has arrived. `age` < 0 = still in the air.
    public var defence: Defence?
    /// What the gull has just got from me, nil = he found nothing. Valid in the moment `suffered(.gull, by: .me)`.
    public var loot: Kitchen.Loot?
    /// The menu of a practice match is open: everything stands still.
    public var isPaused = false
    public var isHighTide: Bool { left <= 30 && clock > 0 }
    /// No camera moves, no shaking, no wipes: the player asked for calm.
    public var isCalm: Bool { services.reduceMotion }
    var parts: [any MatchPart] = []

    public init(services: any Services, window: Window, layout: MatchLayout, me: Chef, rival: Chef) {
        self.services = services; self.window = window; self.layout = layout; self.me = me; self.rival = rival; fx = Effects(services: services)
    }
    public func point(_ p: Place) -> CGPoint {
        for part in parts { if let q = part.point(p) { return q } }
        return p == .menu ? middle(layout.menu) : window.point(window.free.midX, window.free.midY)
    }
    /// Middle of a box of the layout, in window points, y up.
    public func middle(_ b: Box) -> CGPoint { window.point(b.midX, b.midY) }
    public func say(_ p: Phrase) -> String { services.say(p) }
    func count(_ quality: Int, of s: Side) {
        let isSuperb = Referee.grade(quality) == .superb
        if s == .me { streak.me = isSuperb ? streak.me + 1 : 0 } else { streak.rival = isSuperb ? streak.rival + 1 : 0 }
    }
}

/// One part of the match screen. `node` lies in the coordinates of the window: points, origin bottom left.
public protocol MatchPart: AnyObject {
    var node: SKNode { get }
    /// Runs before the first frame and whenever window, layout or handedness change. Must place everything again.
    func layout()
    func update(_ dt: Double)
    func moment(_ m: Moment)
    /// nil = not mine.
    func point(_ p: Place) -> CGPoint?
}

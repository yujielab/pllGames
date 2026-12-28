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
    /// Something happened on my griddle, crane or board.
    case kitchen(Kitchen.Event)
    /// A finger asked for something that does not work right now.
    case refused(Kitchen.Refusal, Place)
    /// I rang for an unfinished burger: this row is missing. A second ring serves it anyway.
    case missing(row: Int)
    /// My burger leaves the board.
    case served(Kitchen.Served)
    /// An order comes to my board. The first one comes with the count.
    case order(Order, golden: Bool)
    /// The room has counted a burger and the water moves. `amount` = 0...1 of the way to a shop.
    case pushed(by: Side, quality: Int, amount: Double, golden: Bool)
    /// The lead has changed hands.
    case lead(Side)
    case goldenCalls(Order)
    case goldenWon(Side)
    /// The last thirty seconds begin.
    case highTide
    /// 10 ... 1.
    case seconds(Int)
    /// A prank float is full and can be sent.
    case floatFull(slot: Int, Prank)
    /// A prank is in the air, for `Rules.pranks.flight`. `slot` = which of my floats it came from. A fish thrown back is a new `thrown` with a higher leg.
    case thrown(Prank, by: Side, slot: Int?, leg: Int)
    /// It has arrived at my kitchen: `Table.defence` is there and I can do something about it.
    case strikes(Prank)
    case countered(Prank, by: Side)
    case suffered(Prank, by: Side)
    /// A phone does not answer, or it is back.
    case away(Side, Bool)
    /// A shop is under water: the match is over at once.
    case knockOut(winner: Side)
    case timeUp(winner: Side?)
}

/// Something on the screen that effects and hands need to find. `Table.point` gives the position in window points, y up.
public enum Place: Equatable, Sendable {
    case spot(Int), tray, board, burgerTop, hook, crate(Food), bell          // KitchenView
    case float(Int), ticket, nextTicket, clock, porthole(Side), barBorder      // Hud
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
    public let services: any Services
    public let fx: Effects
    public var window: Window, layout: MatchLayout
    public var me: Chef, rival: Chef
    /// My griddle, crane and board.
    public var kitchen = Kitchen()
    /// Seconds since the opening bell, negative during the countdown.
    public var clock = -4.0
    /// Seconds until the final bell.
    public var left = 180.0
    /// -1...1 seen from me: 1 = the rival's shop is under water, -1 = mine is. Jumps with every burger; the parts smooth it themselves.
    public var tide = 0.0
    public var serves: (me: Int, rival: Int) = (0, 0)
    /// The order after the current one, and the number of the current one, counted from 1.
    public var next: Order?, number = 1
    /// Seconds left of the golden order while it is open.
    public var golden: (order: Order, isMine: Bool)?
    public var floats = [Float2(.gull), Float2(.ink)]
    /// Full floats on the other side, 0...2.
    public var rivalFloats = 0
    /// What the rival's kitchen looks like: action, layers on the bun, patties on the griddle.
    public var pose = Wire.Pose(a: 0, b: 0, g: 0)
    public var isRivalAway = false, isOffline = false
    /// Milliseconds there and back, when known.
    public var ping: Double?
    public var defence: Defence?
    public var isHighTide: Bool { left <= 30 && clock > 0 }
    /// No camera moves, no shaking, no wipes: the player asked for calm.
    public var isCalm: Bool { services.reduceMotion }
    var parts: [any MatchPart] = []

    public init(services: any Services, window: Window, layout: MatchLayout, me: Chef, rival: Chef) {
        self.services = services; self.window = window; self.layout = layout; self.me = me; self.rival = rival; fx = Effects(services: services)
    }
    public func point(_ p: Place) -> CGPoint {
        for part in parts { if let q = part.point(p) { return q } }
        return window.point(window.free.midX, window.free.midY)
    }
    /// Middle of a box of the layout, in window points, y up.
    public func middle(_ b: Box) -> CGPoint { window.point(b.midX, b.midY) }
    public func say(_ p: Phrase) -> String { services.say(p) }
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

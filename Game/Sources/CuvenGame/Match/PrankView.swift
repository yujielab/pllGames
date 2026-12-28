import CuvenCore
import SpriteKit

/// Pranks in both directions: how they fly over, what they do to my kitchen, how they fail. (First version, the effects designer builds it.)
public final class PrankView: MatchPart {
    public let node = SKNode()
    private let table: Table
    public init(_ t: Table) { table = t }
    public func layout() {}
    public func update(_ dt: Double) {}
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? { nil }
    /// How far a finger may be from the intruder and still hit it, in points.
    public var reach: CGFloat { 90 }
    /// A finger rubs over the glass: from, to in window points.
    public func rub(from a: CGPoint, to b: CGPoint) {}
}

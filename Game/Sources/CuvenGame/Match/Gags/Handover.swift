import CuvenCore
import SpriteKit

/// An animal whose scene could end now. `Table.encore` asks whether a last laugh takes it over right here: then its own exit is left out.
struct Exit {
    let side: Side, kind: Prank, ending: Ending
    /// Its registration point in window points, its size in points per art unit, and which way it looks.
    let place: CGPoint, size: CGFloat, looksRight: Bool
}

/// The biggest blot of ink that is still there: somebody may paint a pair of eyes on it.
struct Stain {
    let node: SKNode
    /// Where a finger has rubbed last, in window points.
    let finger: CGPoint?
}
/// The part that owns the ink.
protocol InkKeeper: AnyObject { func stain(_ side: Side) -> Stain? }

extension Table {
    /// True = a last laugh has taken the animal over, in the same frame and at the same place.
    func encore(_ e: Exit) -> Bool { parts.lazy.compactMap { $0 as? LastLaughs }.first?.takeOver(e) ?? false }
    func stain(_ side: Side) -> Stain? { parts.lazy.compactMap { $0 as? any InkKeeper }.first?.stain(side) }
}

import CuvenCore
import SpriteKit

/// Everything that puffs, splashes, sparkles and flies for a moment and is gone again. Positions are window points, y up.
/// Two layers: `back` lies over the counter and under the boards at the top, `front` over everything. (First version, the effects designer fills it in.)
public final class Effects {
    public enum Burst: Sendable {
        /// Perfect landing, stars round a hit, puff of dust, white puff of steam, dark smoke, grease from the griddle.
        case spark, stars, dust, steam, smoke, grease
        /// Bits of the food itself.
        case crumbs(Food), drops(Food)
        case splash, water, feathers, ink, confetti
        /// Lines running outwards from a hit.
        case impact
    }
    public enum Shout: Sendable { case good, great, bad, prank, golden, tide }

    public let back = SKNode(), front = SKNode()
    let services: any Services
    /// Points per art unit; the match screen sets it with every layout.
    public var unit: CGFloat = 0.6
    public init(services: any Services) { self.services = services }

    /// `power` 1 = the usual size.
    public func burst(_ b: Burst, at p: CGPoint, power: CGFloat = 1, inFront: Bool = false) {}
    /// A word in a comic burst: pops, trembles, goes.
    public func shout(_ text: String, at p: CGPoint, _ look: Shout = .good, hold: Double = 0.8) {}
    /// A small note that rises and fades, "Not yet".
    public func note(_ text: String, at p: CGPoint, color: SKColor = Palette.foam) {}
    /// Moves a node along a high arc and hands it back for the landing. The node must have no parent; it is removed at the end.
    public func fly(_ n: SKNode, from a: CGPoint, to b: CGPoint, height: CGFloat, duration: Double, turns: CGFloat = 0, shrink: CGFloat = 1, then: (@MainActor () -> Void)? = nil) {}
    /// Colour over the whole picture for a blink.
    public func flash(_ c: SKColor = Palette.foam, alpha: CGFloat = 0.6, duration: Double = 0.25) {}
    public func layout(_ w: Window) {}
    public func update(_ dt: Double) {}
    /// Takes everything away at once.
    public func clear() { back.removeAllChildren(); front.removeAllChildren() }
}

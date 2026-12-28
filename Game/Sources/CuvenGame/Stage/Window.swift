import CuvenCore
import SpriteKit

/// The space a screen may use, in points. Layouts are thought out from the top left corner; `point` turns that into SpriteKit's coordinates.
public struct Window: Equatable, Sendable {
    public var size: CGSize
    public var safe: UIEdgeInsets
    public init(size: CGSize, safe: UIEdgeInsets) { self.size = size; self.safe = safe }

    public var width: CGFloat { size.width }
    public var height: CGFloat { size.height }
    /// The part without rounded corners, camera and home indicator, y down.
    public var free: CGRect { CGRect(x: safe.left, y: safe.top, width: width - safe.left - safe.right, height: height - safe.top - safe.bottom) }
    /// Points per art unit when a picture of 1080 units fills the height and at least `frame` units stay visible in the free width.
    public func unit(frame: CGFloat = 1362) -> CGFloat { min(height / 1080, free.width / frame) }
    /// Like the background plates (2350 x 1080): covers the window completely.
    public var cover: CGFloat { max(height / 1080, width / 2350) }
    public func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x, y: height - y) }
}

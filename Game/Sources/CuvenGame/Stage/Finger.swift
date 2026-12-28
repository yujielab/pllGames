import SpriteKit

/// One finger on the glass. The scene turns SpriteKit's touches into these values, so the screens never see a UITouch.
public struct Finger: Sendable {
    public enum Phase: Sendable { case down, move, up, cancel }
    public let id: Int
    public var phase: Phase
    /// Points, y up, like the nodes of a screen.
    public var point: CGPoint
    public let start: CGPoint
    /// Movement since the last event of this finger.
    public var step: CGVector
    /// Seconds since the finger came down.
    public var age: Double
    /// When the glass felt it, on the clock of `Stage.now`. Up to a frame earlier or later than the last picture.
    public var time: Double
    public var travel: CGFloat { hypot(point.x - start.x, point.y - start.y) }
    public var isOver: Bool { phase == .up || phase == .cancel }
}

import SpriteKit

/// The painted background of a screen, alive: clouds, water, light, a camera that breathes. The boards of the screen lie in front of it.
/// (First version: the painting only. The camera designer builds it.)
public final class Backdrop {
    public enum Scene: Sendable { case title, roster, room, result }
    /// Put this into the screen at zPosition 0. Origin = middle of the window.
    public let node = SKNode()
    /// Figures that belong into the painting go here: art units of the 1536 x 1080 frame, origin = middle of the frame, y up. The camera moves them with the painting.
    public let stage = SKNode()
    private let picture: SKSpriteNode
    public init(_ s: Scene, services: any Services) {
        picture = (s == .title ? Sprite.titleBg : s == .roster ? .rosterBg : s == .room ? .roomBg : .resultBg).node()
        node.addChild(picture); picture.addChild(stage)
    }
    /// A point of the approved 1536 x 1080 pictures (y down) in the coordinates of `stage`.
    public static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 768, y: 540 - y) }
    public func layout(_ w: Window) { node.position = CGPoint(x: w.width / 2, y: w.height / 2); picture.setScale(w.cover) }
    public func update(_ dt: Double) {}
    /// A small push towards a point of the stage, for example when the friend comes in.
    public func punch(_ power: Double = 1) {}
}

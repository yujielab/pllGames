import SpriteKit

/// The painted background of a screen, alive: clouds, water, light, a camera that breathes. The boards of the screen lie in front of it.
public final class Backdrop {
    public enum Scene: Sendable { case title, roster, room, result }
    /// Put this into the screen at zPosition 0. Origin = middle of the window.
    public let node = SKNode()
    /// Figures that belong into the painting go here: art units of the 1536 x 1080 frame, origin = middle of the frame, y up.
    /// This plane is in focus and stands still, so that buttons may touch it; only `punch` moves it for a moment.
    public let stage = SKNode()
    private let picture: SKSpriteNode, isCalm: Bool
    private var kick = Spring(0, frequency: 2.4, damping: 0.45), time = 0.0, unit: CGFloat = 1

    public init(_ s: Scene, services: any Services) {
        picture = (s == .title ? Sprite.titleBg : s == .roster ? .rosterBg : s == .room ? .roomBg : .resultBg).node()
        isCalm = services.reduceMotion; stage.zPosition = 50
        node.addChild(picture); node.addChild(stage)
    }
    /// A point of the approved 1536 x 1080 pictures (y down) in the coordinates of `stage`.
    public static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 768, y: 540 - y) }
    /// Points per unit of `stage`.
    public var scale: CGFloat { unit }
    public func layout(_ w: Window) { node.position = CGPoint(x: w.width / 2, y: w.height / 2); unit = w.cover; node.setScale(unit); stage.setScale(1) }
    public func update(_ dt: Double) {
        guard !isCalm else { return }
        time += dt; let k = 1 + 0.03 * CGFloat(kick.step(dt))
        picture.position = CGPoint(x: 7 * sin(time * 0.37), y: 4 * sin(time * 0.29 + 1)); picture.setScale(1.02 * k); stage.setScale(k)
    }
    /// The camera gives a small push, for example when the friend comes in.
    public func punch(_ power: Double = 1) { kick.velocity += 14 * power }
}

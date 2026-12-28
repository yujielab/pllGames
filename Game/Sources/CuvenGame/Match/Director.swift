import CuvenCore
import SpriteKit

/// Decides where the camera looks: opening, big moments, knock-out.
public final class Director: MatchPart {
    public let node = SKNode()
    private let table: Table, rig: CameraRig, counter: SKNode
    /// `rig` carries the world; `counter` is my kitchen in front of it, which must stand still under the thumbs while the match runs.
    public init(_ t: Table, rig: CameraRig, counter: SKNode) { table = t; self.rig = rig; self.counter = counter }
    public func layout() {
        let w = table.window
        rig.node.position = CGPoint(x: w.width / 2, y: w.height / 2); rig.node.setScale(BayFrame(w, table.layout).unit)
    }
    public func update(_ dt: Double) { rig.strength = table.isCalm ? 0 : 1 }
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? { nil }
}

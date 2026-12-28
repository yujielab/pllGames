import CuvenCore
import SpriteKit

/// Decides where the camera looks: opening, big moments, knock-out. (First version, the camera designer builds it.)
public final class Director: MatchPart {
    public let node = SKNode()
    private let table: Table, rig: CameraRig
    /// `rig` carries the world; `counter` is my kitchen in front of it, which must stand still under the thumbs while the match runs.
    public init(_ t: Table, rig: CameraRig, counter: SKNode) { table = t; self.rig = rig }
    public func layout() {}
    public func update(_ dt: Double) {}
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? { nil }
}

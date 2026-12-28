import CuvenCore
import SpriteKit

/// The bay behind my counter: sky, clouds, boat, the rival's shop with its cook, the big wave between us. (First version, the camera designer builds it.)
public final class World: MatchPart {
    public let node = SKNode()
    private let table: Table
    private let sea = SKSpriteNode(color: Palette.dusk, size: .zero)
    public init(_ t: Table) { table = t; sea.anchorPoint = .zero; node.addChild(sea) }
    public func layout() { sea.size = table.window.size }
    public func update(_ dt: Double) {}
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? {
        switch p { case .rivalChef, .rivalShop: table.middle(table.layout.rival); case .bigWave: table.window.point(table.window.width / 2, table.layout.counterTop); default: nil }
    }
}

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

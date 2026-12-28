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

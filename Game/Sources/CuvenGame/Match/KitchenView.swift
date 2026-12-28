import CuvenCore
import SpriteKit

/// My counter: griddle with flags, warm tray, board with the burger, crane, crates, bottles, bell. (First version, the motion designer builds it.)
public final class KitchenView: MatchPart {
    public let node = SKNode()
    private let table: Table
    private var boxes = SKNode()
    public init(_ t: Table) { table = t; node.addChild(boxes) }
    public func layout() {
        boxes.removeAllChildren(); let l = table.layout
        for b in l.spots + l.crates + [l.bell, l.burger, l.tray] { let n = SKShapeNode(rectOf: CGSize(width: b.w - 4, height: b.h - 4), cornerRadius: 8); n.position = table.middle(b); n.fillColor = Palette.hex(0xC98B5A, 0.5); n.strokeColor = Palette.ink; boxes.addChild(n) }
    }
    public func update(_ dt: Double) {}
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? {
        let l = table.layout
        switch p {
        case .spot(let i): return table.middle(l.spots[i])
        case .tray: return table.middle(l.tray)
        case .board: return table.window.point(l.burger.midX, l.burger.maxY)
        case .burgerTop, .hook: return table.window.point(l.burger.midX, l.burger.y)
        case .crate(let f): return Food.crates.firstIndex(of: f).map { table.middle(l.crates[$0]) }
        case .bell: return table.middle(l.bell)
        default: return nil
        }
    }
    /// A finger rests on a crate or a bottle: it stays pressed.
    public func press(_ f: Food?, _ on: Bool) {}
}

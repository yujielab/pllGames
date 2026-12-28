import CuvenCore
import SpriteKit

/// Boards over the picture: duel bar with both faces, clock, order tickets, prank floats, menu button. (First version, the board designer builds it.)
public final class Hud: MatchPart {
    public let node = SKNode()
    private let table: Table, info = Lettering("", size: 16, color: Palette.foam, outline: (Palette.ink, 3))
    public init(_ t: Table) { table = t; node.addChild(info.node) }
    public func layout() { info.node.position = table.middle(table.layout.clock) }
    public func update(_ dt: Double) { let s = Int(table.left.rounded(.up)); let t = "\(s / 60):\(s % 60 < 10 ? "0" : "")\(s % 60)  \(table.kitchen.order?.text ?? "-")  \(Int(table.tide * 100))"; if t != info.text { info.set(t) } }
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? {
        let l = table.layout
        switch p { case .float(let i): return table.middle(l.tokens[i]); case .ticket: return table.middle(l.ticket); case .nextTicket: return table.middle(l.nextTicket); case .clock: return table.middle(l.clock)
        case .porthole(let s): return table.window.point(s == .me ? l.bar.x : l.bar.maxX, l.bar.midY); case .barBorder: return table.middle(l.bar); default: return nil }
    }
}

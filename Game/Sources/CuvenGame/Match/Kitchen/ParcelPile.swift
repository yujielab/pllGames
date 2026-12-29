import CuvenCore
import SpriteKit

/// Burgers that wait beside the bell, wrapped and tied up, until the line to the friend is back.
final class ParcelPile {
    let node = SKNode()
    /// More than these are never drawn; the one on top of the two others tells enough.
    private static let places = [CGPoint(x: 0, y: 0), CGPoint(x: 5, y: 66), CGPoint(x: -4, y: 132)]
    private let parcels = places.map { Sprite.parcel.node(at: $0) }
    private var give = places.map { _ in Spring(0, frequency: 4, damping: 0.28) }, coming = 0, shown = 0, unit: CGFloat = 1

    init() { for (i, n) in parcels.enumerated() { n.isHidden = true; n.zPosition = CGFloat(i) * 0.1; node.addChild(n) } }
    func layout(_ p: KitchenPlan) { node.position = p.parcels.at; unit = p.parcels.unit; node.setScale(unit) }

    func cast(_ s: KitchenShades) { for n in parcels { s.add(.parcel, of: n) } }

    /// Where the next one comes to lie and where the last one lies, window points.
    var next: CGPoint { place(shown + coming) }
    var last: CGPoint { place(max(0, shown - 1)) }
    private func place(_ i: Int) -> CGPoint { let p = Self.places[min(i, 2)]; return CGPoint(x: node.position.x + p.x * unit, y: node.position.y + (p.y + 34) * unit) }
    /// A burger is on its way here; `land` = it has arrived.
    func expect() { coming += 1 }
    func land() { coming = max(0, coming - 1); for i in give.indices where i <= min(shown, 2) { give[i].velocity = i == min(shown, 2) ? -11 : -5 } }

    /// The last one has left.
    func nudge() { for i in give.indices { give[i].velocity += 4 } }

    func update(_ dt: Double, _ count: Int, calm: Bool, rock: Double) {
        shown = max(0, count - coming); node.zRotation = rock
        for (i, n) in parcels.enumerated() {
            give[i].step(dt); n.isHidden = i >= shown; let g = calm ? 0 : give[i].value
            n.yScale = 1 + 0.5 * g; n.xScale = 1 - 0.35 * g
        }
    }
}

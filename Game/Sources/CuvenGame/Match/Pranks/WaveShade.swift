import CuvenCore
import SpriteKit

/// The shadow of the big wave on my counter: the outline of its crest, creeping down from the back edge.
/// It is cut into strips, because griddle and crates stand higher than the planks: on them its edge lies a little further back, like every other shadow there.
final class WaveShade {
    let node = SKNode()
    /// `top` = the upper edge of the thing that this strip climbs over, nil = planks.
    private struct Strip { let piece: SKSpriteNode, top: CGFloat? }
    private var strips: [Strip] = []
    private let s: Scenery

    init(_ s: Scenery) { self.s = s; cut() }

    /// Makes the strips; the window may have changed.
    func cut() {
        strips.forEach { $0.piece.removeFromParent() }; strips = []
        let w = s.table.window, l = s.table.layout, stove = KitchenPlan(l, w).griddle, iron = Sprite.griddle, left = stove.at.x - iron.anchor.x * iron.width * stove.unit
        let crates = (from: CGFloat(l.crates.map(\.x).min() ?? 0), to: CGFloat(l.crates.map(\.maxX).max() ?? 0), top: w.height - CGFloat(l.crates.map(\.y).min() ?? 0))
        let griddle = (from: left, to: left + iron.width * stove.unit, top: stove.at.y + (1 - iron.anchor.y) * iron.height * stove.unit)
        var x: CGFloat = 0
        for thing in [griddle, crates].sorted(by: { $0.from < $1.from }) {
            let a = max(x, thing.from.rounded()), b = min(w.width, thing.to.rounded())
            add(x, a, nil); add(a, b, thing.top); x = max(a, b)
        }
        add(x, w.width, nil)
    }
    /// The part of the picture that belongs over the window between a and b. The picture reaches a little over both edges.
    private func add(_ a: CGFloat, _ b: CGFloat, _ top: CGFloat?) {
        guard b - a >= 1 else { return }
        let picture = Sprite.waveShade, width = s.table.window.width * 1.026, from = (a + 0.013 * s.table.window.width) / width, part = (b - a) / width
        let piece = SKSpriteNode(texture: SKTexture(rect: CGRect(x: from, y: 0, width: part, height: 1), in: picture.texture), size: CGSize(width: b - a, height: picture.height))
        piece.anchorPoint = CGPoint(x: 0, y: picture.anchor.y); piece.color = Palette.hex(0x17284F); piece.colorBlendFactor = 1
        strips.append(Strip(piece: piece, top: top)); node.addChild(piece); piece.position = CGPoint(x: a, y: s.edge)
    }
    /// `reach` = how far it has come, 1 = over the whole counter.
    func lie(_ reach: Double, alpha: Double) {
        let long = s.edge * 1.06 * CGFloat(reach), tip = s.edge - long, u = s.unit
        for t in strips {
            let climbs = t.top.map { Ease.ramp(Double(($0 - tip) / u), 0, 30) } ?? 0
            t.piece.yScale = max(0.001, (long - 18 * u * CGFloat(climbs)) / (Sprite.waveShade.height * Sprite.waveShade.anchor.y))
        }
        node.alpha = CGFloat(alpha)
    }
}

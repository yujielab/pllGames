import SpriteKit

/// A sheet of water that has run up the planks: one strip, side by side as often as the window needs it. It is drawn out and pulled back in depth and drifts along the rope.
final class Swash {
    let node = SKNode()
    /// The strip repeats after so many units: `LAP` in Art/toon/bay/pier/flood.mjs.
    private static let lap: CGFloat = 1176
    private let sprite: Sprite, turn: CGFloat
    private var tiles: [SKSpriteNode] = []
    /// How far down the planks it reaches, 1 = as it is drawn, and how far it has drifted.
    var depth = 0.0 { didSet { node.yScale = max(0.001, depth) } }
    var drift = 0.0 { didSet { let l = Double(Self.lap), d = drift - (drift / l).rounded(.down) * l; for (i, t) in tiles.enumerated() { t.position.x = (CGFloat(d) + CGFloat(i) * Self.lap - first) * turn } } }
    private var first: CGFloat = 0

    /// `isTurned` shows it in a mirror, so that two sheets of the same picture do not look alike.
    init(_ s: Sprite, isTurned: Bool = false) { sprite = s; turn = isTurned ? -1 : 1 }
    /// `half` = half of the window in units of the planks.
    func layout(half: CGFloat) {
        let n = Int((2 * half / Self.lap).rounded(.up)) + 1; first = Self.lap + half
        while tiles.count < n { let t = sprite.node(); t.xScale = turn; node.addChild(t); tiles.append(t) }
        while tiles.count > n { tiles.removeLast().removeFromParent() }
        let d = drift; drift = d
    }
    func tint(_ c: SKColor) { for t in tiles { t.color = c; t.colorBlendFactor = 1 } }
}

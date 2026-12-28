import SpriteKit

/// The water that rises over my own kitchen when my shop goes under. It lies in the coordinates of the window, in points.
final class Flood {
    let node = SKNode()
    private let deep = SKSpriteNode(color: Palette.hex(0x1A779A, 0.82), size: .zero), crest = [Sprite.seaFront.node(z: 1), Sprite.seaFront.node(z: 2)]
    private var level = 0.0, time = 0.0, size = CGSize.zero, unit: CGFloat = 1

    init() { deep.anchorPoint = CGPoint(x: 0.5, y: 1); node.addChild(deep); for c in crest { node.addChild(c) }; node.isHidden = true }
    func layout(_ w: Window) { size = w.size; unit = max(w.height / 1080, w.width / 2350) * 1.15; deep.size = CGSize(width: w.width * 1.3, height: w.height * 1.3); for c in crest { c.setScale(unit) } }
    /// `goal` = height of the surface, 0 = bottom of the window, 1 = top.
    func update(_ dt: Double, goal: Double) {
        time += dt; level += (goal - level) * min(1, dt * 2.2); node.isHidden = level < 0.002; guard !node.isHidden else { return }
        let y = size.height * CGFloat(level)
        for (i, c) in crest.enumerated() { let s = i == 0 ? -1.0 : 1.0; c.position = CGPoint(x: size.width / 2 - 768 * unit + s * 60 * unit * sin(time * 0.9), y: y + (i == 0 ? 498 : 484) * unit + 7 * unit * sin(time * 2.1 + s)); c.alpha = i == 0 ? 0.75 : 0.95 }
        deep.position = CGPoint(x: size.width / 2, y: y - 92 * unit)
    }
}

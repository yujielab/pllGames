import SpriteKit

/// Water on the front glass of the phone: somebody in the picture has shaken himself dry or squirted at the player. The drops hit with a splash, hang there for a moment and run down.
/// They never stand in the way of a finger; a finger wipes them off. Points, y up; put the node in front of everything but the sheets.
final class WetGlass {
    private final class Drop {
        let node = Sprite.glassDrop[0].node(), size: CGFloat, hang = Double.random(in: 0.35 ... 0.75)
        var at: CGPoint, clock: Double, wobble = Spring(0.5, frequency: 4.5, damping: 0.25)
        init(_ p: CGPoint, size s: CGFloat, after: Double) { at = p; size = s; clock = -after; node.isHidden = true; node.zRotation = .random(in: -0.3 ... 0.3) }
    }
    let node = SKNode()
    private var drops: [Drop] = []
    var isWet: Bool { !drops.isEmpty }

    /// `n` drops one shortly after the other, somewhere on the window or most of them round a point. `grow` = size factor of the window.
    func hit(_ n: Int, in w: CGSize, near: CGPoint? = nil, grow: CGFloat = 1) {
        for i in 0 ..< min(n, 14 - drops.count) {
            let far = i == 0 ? 0.0 : 1, spread = CGSize(width: w.width * 0.24 * far, height: w.height * 0.2 * far)
            let p = near.map { CGPoint(x: $0.x + .random(in: -spread.width ... spread.width), y: $0.y + .random(in: -spread.height ... spread.height)) } ?? CGPoint(x: .random(in: w.width * 0.08 ... w.width * 0.92), y: .random(in: w.height * 0.35 ... w.height * 0.92))
            let d = Drop(p, size: (i == 0 ? 110 : .random(in: 46 ... 92)) * grow, after: Double(i) * 0.05); drops.append(d); node.addChild(d.node)
        }
    }
    /// A finger goes over the glass.
    func wipe() { for d in drops { d.node.run(.sequence([.group([.fadeOut(withDuration: 0.14), .moveBy(x: 24, y: -10, duration: 0.14)]), .removeFromParent()])) }; drops = [] }

    func step(_ dt: Double, calm: Bool) {
        for d in drops {
            d.clock += dt; guard d.clock >= 0 else { continue }
            let t = d.clock, run = max(0, t - d.hang), full = d.size / Sprite.glassDrop[1].width; d.node.isHidden = false; d.wobble.step(dt); d.wobble.goal = 0
            if calm { d.node.show(Sprite.glassDrop[1]); d.node.setScale(full); d.node.zRotation = 0; d.node.position = d.at; d.node.alpha = CGFloat(min(1, t * 6, (1.5 - t) * 3)); if t > 1.5 { d.at.y = -1e4 }; continue }
            if t < 0.08 { d.node.setScale(full * CGFloat(0.5 + 9 * t)) } else if run == 0 {
                d.node.show(Sprite.glassDrop[1]); d.node.zRotation *= 0.8; let k = CGFloat(d.wobble.value) * 0.3; d.node.xScale = full * (1 + k); d.node.yScale = full * (1 - k)
            } else { d.node.show(Sprite.glassDrop[2]); d.node.zRotation = 0; d.node.setScale(full); d.at.y -= CGFloat(60 + 900 * run * run) * CGFloat(dt) * d.size / 80; d.at.x += CGFloat(sin(run * 9)) * 0.3 }
            d.node.position = d.at
        }
        drops.removeAll { d in if d.at.y < -200 { d.node.removeFromParent(); return true }; return false }
    }
}

import CuvenCore
import SpriteKit

/// A painted board that swings down from the awning when something important begins, and is pulled up again.
final class SkySign {
    enum Look { case gold, tide, coral }
    let node = SKNode()
    private var board: SKNode?, age = 0.0, hold = 1.5, plan: HudPlan?, high: CGFloat = 0

    func layout(_ p: HudPlan) { plan = p; board?.removeFromParent(); board = nil }
    func show(_ text: String, _ look: Look, hold h: Double = 1.8) {
        guard let p = plan else { return }
        board?.removeFromParent(); let k: CGFloat = p.isRegular ? 0.62 : 0.42, size: CGFloat = p.isRegular ? 25 : 18
        let l = Lettering(text, size: size, color: look == .gold ? Palette.navy : Palette.foam, outline: look == .gold ? nil : (Palette.ink, 2.5), maxWidth: p.sky.width - 60 * k)
        let s = Slices.sign(look == .gold ? .signCream : look == .tide ? .signSea : .signCoral, width: (l.width + 76 * k) / k); s.setScale(k)
        let box = SKNode(); l.node.zPosition = 1; l.node.position.y = 5 * k; box.addChild(s); box.addChild(l.node); node.addChild(box); board = box; age = 0; hold = h; high = 80
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let b = board, let p = plan else { return }
        age += dt; let into = Ease.clamp(age / 0.5), out = Ease.clamp((age - hold - 0.5) / 0.3), y = p.sky.maxY - 34
        b.position = CGPoint(x: p.sky.midX, y: isCalm ? y : y + (p.window.height - y + 60) * CGFloat(1 - Ease.back(into, 1.3) + Ease.into(out))); b.alpha = isCalm ? CGFloat(min(into * 2, 1 - out)) : 1; b.zRotation = isCalm ? 0 : CGFloat(0.05 * sin(age * 5) * exp(-age * 1.5))
        if out >= 1 { b.removeFromParent(); board = nil }
    }
}

import CuvenCore
import SpriteKit

/// Three, two, one, fire! Huge letters that slam onto the picture, one a second.
final class Countdown {
    let node = SKNode()
    private var line: SKNode?, age = 0.0, hold = 0.0, unit: CGFloat = 1

    func show(_ text: String, color: SKColor, in w: Window, hold h: Double) {
        line?.removeFromParent(); let size = min(w.height * (text.count < 2 ? 0.52 : 0.3), w.width * (text.count < 2 ? 0.5 : 0.17))
        let l = Lettering(text, size: size, color: color, outline: (Palette.ink, size * 0.07), shadow: (Palette.ink, CGVector(dx: size * 0.03, dy: -size * 0.06)), maxWidth: w.free.width * 0.8)
        let box = SKNode(); box.addChild(l.node); box.position = CGPoint(x: w.width / 2, y: w.height * 0.5); node.addChild(box); line = box; age = 0; hold = h
    }
    func clear() { line?.removeFromParent(); line = nil }
    func update(_ dt: Double, isCalm: Bool) {
        guard let l = line else { return }
        age += dt; let into = Ease.clamp(age / 0.16), out = Ease.clamp((age - hold) / 0.18)
        l.setScale(isCalm ? 1 : CGFloat((2.6 - 1.6 * Ease.into(into)) * (1 - Ease.into(out)))); l.alpha = isCalm ? CGFloat(1 - out) : CGFloat(Ease.clamp(age / 0.05)); l.zRotation = isCalm ? 0 : CGFloat(-0.05 - 0.2 * (1 - into))
        if out >= 1 { clear() }
    }
}

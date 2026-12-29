import CuvenCore
import SpriteKit

/// Covers the game while its window is too small for two thumbs: on the iPad somebody has pushed it together. The gull is flat already.
final class TinyWindow {
    let node = SKNode()
    private(set) var isOn = false
    private let sea = SKSpriteNode(color: Palette.sea, size: CGSize(width: 1, height: 1))
    /// Where the gull lies; he comes as soon as his picture is there, the words do not wait for him.
    private let bed = SKNode()
    private var gull: SKSpriteNode?, words: Lettering?

    init() { sea.anchorPoint = .zero; node.addChild(sea); bed.zPosition = 1; node.addChild(bed); node.isHidden = true }

    /// True = it has become too small just now.
    @discardableResult func layout(_ w: Window, _ services: any Services) -> Bool {
        let was = isOn; isOn = w.free.width < 584 || w.height < 374; node.isHidden = !isOn
        words?.node.removeFromParent(); words = nil
        guard isOn else { gull?.removeFromParent(); gull = nil; return false }
        sea.size = w.size
        let middle = w.point(w.free.midX, w.free.midY), size = max(11, min(17, w.free.width / 18)), flat = Sprite.gullFlat, k = min(0.4, w.free.width / 900)
        let l = Lettering(services.say(Say.Window.small), size: size, color: Palette.foam, face: .text, outline: (Palette.seaDeep, size * 0.06), wrap: w.free.width * 0.8)
        l.node.position = CGPoint(x: middle.x, y: middle.y - 10); l.node.zPosition = 1; node.addChild(l.node); words = l
        bed.position = CGPoint(x: middle.x, y: middle.y + flat.height * flat.anchor.y * k); bed.setScale(k)
        let isCalm = services.reduceMotion; Textures.shared.prepare([flat.name]) { [weak self] in self?.lieDown(isCalm) }
        return !was
    }
    private func lieDown(_ isCalm: Bool) {
        guard isOn, gull == nil else { return }
        let g = Sprite.gullFlat.node(); g.alpha = 0; g.run(.fadeIn(withDuration: 0.2)); bed.addChild(g); gull = g
        if !isCalm {                                                                 // he still tries to breathe
            g.run(.repeatForever(.sequence([.wait(forDuration: 1.1), .scaleX(to: 1.04, y: 0.9, duration: 0.18), .scaleX(to: 1, y: 1, duration: 0.3), .scaleX(to: 0.98, y: 1.1, duration: 0.2), .scaleX(to: 1, y: 1, duration: 0.24)])))
        }
    }
}

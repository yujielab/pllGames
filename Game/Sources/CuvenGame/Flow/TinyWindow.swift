import CuvenCore
import SpriteKit

/// Covers the game while its window is too small for two thumbs: on the iPad somebody has pushed it together. The gull is flat already.
final class TinyWindow {
    let node = SKNode()
    private(set) var isOn = false
    private let sea = SKSpriteNode(color: Palette.sea, size: CGSize(width: 1, height: 1))
    private var gull: SKSpriteNode?, words: Lettering?

    init() { sea.anchorPoint = .zero; node.addChild(sea); node.isHidden = true }

    /// True = it has become too small just now.
    @discardableResult func layout(_ w: Window, _ services: any Services) -> Bool {
        let was = isOn; isOn = w.free.width < 584 || w.height < 374; node.isHidden = !isOn
        gull?.removeFromParent(); words?.node.removeFromParent(); gull = nil; words = nil
        guard isOn else { return false }
        sea.size = w.size
        let middle = w.point(w.free.midX, w.free.midY), size = max(11, min(17, w.free.width / 18)), flat = Sprite.gullFlat, k = min(0.4, w.free.width / 900)
        let l = Lettering(services.say(Say.Window.small), size: size, color: Palette.foam, face: .text, outline: (Palette.seaDeep, size * 0.06), wrap: w.free.width * 0.8)
        l.node.position = CGPoint(x: middle.x, y: middle.y - 10); l.node.zPosition = 1; node.addChild(l.node); words = l
        let g = flat.node(at: CGPoint(x: middle.x, y: middle.y + flat.height * flat.anchor.y * k), scale: k, z: 1); node.addChild(g); gull = g
        if !services.reduceMotion {                                                  // he still tries to breathe
            g.run(.repeatForever(.sequence([.wait(forDuration: 1.1), .scaleX(to: k * 1.04, y: k * 0.9, duration: 0.18), .scaleX(to: k, y: k, duration: 0.3), .scaleX(to: k * 0.98, y: k * 1.1, duration: 0.2), .scaleX(to: k, y: k, duration: 0.24)])))
        }
        return !was
    }
}

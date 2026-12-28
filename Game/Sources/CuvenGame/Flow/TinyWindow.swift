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
        let middle = w.point(w.free.midX, w.free.midY), size = max(11, min(17, w.free.width / 18))
        let l = Lettering(services.say(Say.Window.small), size: size, color: Palette.foam, face: .text, wrap: w.free.width * 0.8), g = Sprite.gullFlat.node(at: CGPoint(x: middle.x, y: middle.y + 12), scale: min(0.4, w.free.width / 900), z: 1)
        l.node.position = CGPoint(x: middle.x, y: middle.y - 8); l.node.zPosition = 1; node.addChild(l.node); node.addChild(g); gull = g; words = l
        return !was
    }
}

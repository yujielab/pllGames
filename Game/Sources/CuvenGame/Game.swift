import CuvenCore
import SpriteKit

/// Entry points for the app and for the browser preview.
public enum Game {
    public static func firstScreen(_ stage: Stage) -> Screen { ProbeScreen() }
    /// Development only: opens a screen in a chosen state, for pictures and tests.
    public static func debug(_ command: String, _ stage: Stage) {}
}

/// Placeholder until the real screens are here.
final class ProbeScreen: Screen {
    private let title = Lettering("Cuven Hamburger 码头对决", size: 44, color: Palette.yellow, outline: (Palette.ink, 5)), info = Lettering("", size: 20)
    private let ball = SKSpriteNode(color: Palette.coral, size: CGSize(width: 60, height: 60))
    override func build() { [title.node, info.node, ball].forEach(addChild); ball.run(.repeatForever(.sequence([SKAction.moveBy(x: 0, y: 80, duration: 0.5).eased(Ease.out), SKAction.moveBy(x: 0, y: -80, duration: 0.4).eased(Ease.into), .squash()]))) }
    override func layout() {
        title.node.position = CGPoint(x: window.width / 2, y: window.height * 0.7); ball.position = CGPoint(x: window.width / 2, y: window.height * 0.3)
        let s = window.safe; info.set("\(Int(window.width)) x \(Int(window.height))  safe \(Int(s.top)) \(Int(s.left)) \(Int(s.bottom)) \(Int(s.right))"); info.node.position = CGPoint(x: window.width / 2, y: window.height * 0.55)
    }
}

import CuvenCore
import SpriteKit

/// Placeholder until the real screens exist: shows size and safe area of the window.
public final class ProbeScene: SKScene {
    public override func didMove(to view: SKView) {
        backgroundColor = SKColor(red: 0.18, green: 0.53, blue: 0.84, alpha: 1)
        let label = SKLabelNode(text: "Cuven Hamburger  \(Int(size.width))x\(Int(size.height))  rules \(rulesVersion)")
        label.fontSize = 28
        label.position = CGPoint(x: size.width / 2, y: size.height / 2)
        addChild(label)
    }
}

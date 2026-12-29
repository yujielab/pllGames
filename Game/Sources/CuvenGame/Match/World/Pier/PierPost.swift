import CuvenCore
import SpriteKit

/// The mooring post outside my crates, with a ship's lantern on its arm. It burns when the storm comes, so that the lamplight on the planks has a place it comes from. It stands only where nobody works.
final class PierPost {
    let node = SKNode()
    /// Painted wood and brass, for the light of the bay.
    var painted: [SKSpriteNode] { [wood, dark] }

    private let wood = Sprite.deckPost.node(), lamp = SKNode(), dark = Sprite.deckLamp[0].node(), lit = Sprite.deckLamp[1].node(), shine: SKSpriteNode
    private var time = 0.0

    /// `shine` = the pool of light round the lantern.
    init(shine: SKSpriteNode) {
        self.shine = shine; shine.position = CGPoint(x: 0, y: -62); shine.setScale(1.7)
        node.addChild(wood); node.addChild(lamp); lamp.position = CGPoint(x: -46, y: 250); lamp.zPosition = 0.004
        for (i, n) in [shine, dark, lit].enumerated() { n.zPosition = 0.002 * CGFloat(i); lamp.addChild(n) }
    }

    /// Between my crates and the side of the window, its head as high as the rope. Where the strip is too narrow it stays away.
    func layout(_ f: BayFrame, _ w: Window, _ l: MatchLayout) {
        let size = 0.9 * f.near, scale = Double(size * f.unit), things = l.crates + [l.bell], width = Double(w.width)
        let inner = l.isMirrored ? things.map(\.x).min() ?? 0 : things.map(\.maxX).max() ?? width, room = l.isMirrored ? inner : width - inner
        node.isHidden = room < 100 * scale + 6
        // lantern and post together are 104 wide, their middle lies 18 beside the post
        let x = (l.isMirrored ? -1 : 1) * (Double(f.half.width) - max(room / 2, room - 90 * scale) / Double(f.unit) + 18 * Double(size))
        node.position = CGPoint(x: x, y: f.counter - 252 * size); node.setScale(size); node.xScale = l.isMirrored ? -size : size
    }
    /// `storm` = how much of the light is storm, 0...1.
    func update(_ dt: Double, storm s: Double, isCalm: Bool) {
        guard !node.isHidden else { return }
        time += dt; lit.alpha = s; lit.isHidden = s < 0.01; shine.isHidden = lit.isHidden
        shine.alpha = 0.42 * s * (isCalm ? 1 : 1 + 0.05 * sin(time * 9.1) + 0.03 * sin(time * 14.3 + 2))
        lamp.zRotation = isCalm ? 0 : CGFloat((0.012 + 0.07 * s) * sin(time * 1.9))
    }
}

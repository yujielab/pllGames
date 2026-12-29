import CuvenCore
import SpriteKit

/// One picture of the comic in the help: a card with its number and a sentence below it. It is dealt onto the paper, slides with its page and hops under the finger.
/// Units: points, origin = middle of the picture.
final class HelpPanel {
    let node = SKNode(), number: Int
    /// Half of the picture with its frame, for the finger.
    private(set) var half = CGSize.zero
    private let card = SKNode(), badge = SKNode(), text: String
    /// `rest` = the size of the number when it is still: a smaller picture does not make it too small to be read.
    private var words: Lettering?, deal: Deal, rest: CGFloat = 1
    /// Where it belongs on the strip of all pages, and the strip as this card sees it: the cards of a page do not move in step.
    var home = CGPoint.zero
    private var strip = Spring(0, frequency: 6, damping: 0.72)
    var isDown: Bool { deal.isDown }

    init(_ i: Int, _ caption: String, after s: Double) {
        number = i; text = caption; deal = Deal(after: s, number: i)
        let frame = Slices.card(width: 506, height: 410), picture = Sprite.help[i].node(z: 1), digit = Lettering("\(i + 1)", size: 34, color: Palette.foam, face: .digit, outline: (Palette.coralDeep, 2.5))
        badge.addChild(Sprite.dotOn.node(scale: 1.75)); badge.addChild(digit.node); digit.node.zPosition = 1; badge.position = CGPoint(x: -236, y: 184); badge.zPosition = 3
        [frame, picture, badge].forEach { card.addChild($0) }; node.addChild(card); node.alpha = 0
        node.isAccessibilityElement = true; node.accessibilityLabel = caption
    }
    /// `k` = points per unit of the picture. Returns the height of the sentence.
    func layout(_ k: CGFloat, letters: CGFloat, line: CGFloat) -> CGFloat {
        words?.node.removeFromParent(); card.setScale(k); rest = max(1, 14 / (34 * k)); badge.removeAllActions(); badge.setScale(rest); half = CGSize(width: 253 * k, height: 205 * k)
        let w = Lettering(text, size: letters, color: Palette.navy, face: .text, wrap: line); w.node.position.y = -205 * k - letters * 0.45; node.addChild(w.node); words = w
        return w.height
    }
    /// Another window: its page lies there at once.
    func settle(_ s: Double) { strip.jump(to: s) }
    /// True in the frame in which it touches the paper.
    func update(_ dt: Double, strip s: Double, isHeld: Bool, column: Int, calm: Bool) -> Bool {
        let hit = deal.step(dt, calm: calm)
        strip.goal = s; strip.frequency = isHeld ? 16 : 5.6 - 0.7 * Double(s < strip.value ? column : 2 - column); strip.damping = isHeld ? 1 : 0.74
        if calm { strip.jump(to: s) } else { strip.step(dt) }
        deal.apply(to: node); node.zRotation += max(-0.07, min(0.07, -strip.velocity * 0.00006)); node.position = CGPoint(x: home.x + strip.value, y: home.y)
        return hit
    }
    func press(_ on: Bool) { deal.size.goal = on ? 0.95 : 1; if on { deal.size.value = 0.955; deal.size.velocity = 0 } }
    /// The answer to a tap.
    func hop(calm: Bool) { badge.run(.squash(rest), withKey: "nod"); if !calm { deal.hop() } }
    /// Shows the way: one number after the other gives a small nod.
    func nod() { badge.run(.sequence([SKAction.scale(to: 1.25 * rest, duration: 0.12).eased(Ease.out), .pop(to: rest, duration: 0.3)]), withKey: "nod") }
}

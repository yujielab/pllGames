import SpriteKit

/// A speech bubble: a small card with one or two lines. `node` sits at the tip, on the mouth of whoever speaks.
public final class Bubble {
    public let node = SKNode()
    private let body = SKNode()
    public private(set) var size = CGSize.zero
    public private(set) var isOpen = false

    /// `width` = longest line in points. `up` = the bubble lies above the tip, else below it.
    public init(_ text: String, size s: CGFloat = 16, width: CGFloat = 220, up: Bool = true, shift: CGFloat = 0) {
        let words = Lettering(text, size: s, color: Palette.navy, face: .text, wrap: width)
        let w = min(width, words.width) + s * 2.2, h = words.height + s * 1.5, k = s / 26
        let card = Slices.card(width: w / k, height: h / k); card.setScale(k)
        let y = (up ? 1 : -1) * (h / 2 + s * 0.5)
        card.position = CGPoint(x: shift, y: y); words.node.position = CGPoint(x: shift, y: y + words.height / 2); words.node.zPosition = 1
        body.addChild(card); body.addChild(words.node); node.addChild(body); body.setScale(0.001); body.isHidden = true; size = CGSize(width: w, height: h + s * 0.5)
    }
    public func pop() { guard !isOpen else { return }; isOpen = true; body.isHidden = false; body.run(.pop(), withKey: "pop") }
    public func hide() {
        guard isOpen else { return }; isOpen = false
        body.run(.sequence([SKAction.scale(to: 0.001, duration: 0.16).eased { Ease.windUp($0, 2) }, .hide()]), withKey: "pop")
    }
}

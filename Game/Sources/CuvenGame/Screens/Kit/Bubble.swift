import SpriteKit

/// A speech balloon with a tail. `node` sits at the tip of the tail, near the mouth of whoever speaks; the balloon grows out of it and shrinks back into it.
public final class Bubble {
    public let node = SKNode()
    private let body = SKNode()
    public private(set) var size = CGSize.zero
    public private(set) var isOpen = false

    /// `width` = longest line in points. `up` = the balloon lies above the tip, else below it. `shift` = how far its middle lies to the right of the tip.
    public init(_ text: String, size s: CGFloat = 16, width: CGFloat = 220, up: Bool = true, shift: CGFloat = 0) {
        let words = Lettering(text, size: s, color: Palette.navy, face: .text, wrap: width)
        let w = max(words.width + s * 2.4, s * 5), h = max(words.height + s * 1.7, s * 2.9), k = min(s / 28, h / 124), side: CGFloat = shift < 0 ? -1 : 1, rise: CGFloat = up ? 1 : -1
        let card = Slices.balloon(width: w / k, height: h / k); card.setScale(k)
        // The root of the tail stays on the straight part of the edge; if the balloon lies far to the side, the tail grows a little longer.
        let reach = max(0, w / 2 - 80 * k), long = max(1, min(1.45, (abs(shift) - reach) / (56 * k))), root = CGPoint(x: 56 * k * long * side, y: 54 * k * rise), x = max(root.x - reach, min(root.x + reach, shift))
        let tail = Sprite.balloonTail.node(at: root, z: 1); tail.xScale = k * long * side; tail.yScale = k * rise
        card.position = CGPoint(x: x, y: root.y + rise * h / 2); words.node.position = CGPoint(x: x, y: card.position.y + words.height / 2); words.node.zPosition = 2
        for n in [card, tail, words.node] { body.addChild(n) }; node.addChild(body); body.setScale(0.001); body.isHidden = true; size = CGSize(width: w, height: h + 54 * k)
    }
    /// How far the middle of a balloon lies from its tip if it only just does not reach back over it.
    public static func beside(_ width: CGFloat, size s: CGFloat) -> CGFloat { width / 2 + s * 1.2 }

    public func pop(calm: Bool = false) {
        guard !isOpen else { return }; isOpen = true; body.isHidden = false
        if calm { body.setScale(1); body.alpha = 0; body.run(.fadeIn(withDuration: 0.2), withKey: "pop"); return }
        body.zRotation = -0.16; body.run(.group([.pop(duration: 0.34), SKAction.rotate(toAngle: 0, duration: 0.5).eased(Ease.elastic)]), withKey: "pop")
    }
    public func hide(calm: Bool = false) {
        guard isOpen else { return }; isOpen = false
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.2) : SKAction.scale(to: 0.001, duration: 0.17).eased { Ease.windUp($0, 2) }, .hide()]), withKey: "pop")
    }
}

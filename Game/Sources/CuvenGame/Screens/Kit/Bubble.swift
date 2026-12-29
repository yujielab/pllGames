import SpriteKit

/// A speech balloon, inked in one stroke with its tail. `node` sits where the words come from, near the mouth of whoever speaks; the balloon grows out of it and shrinks back into it.
public final class Bubble {
    public let node = SKNode()
    private let body = SKNode()
    public private(set) var size = CGSize.zero
    public private(set) var isOpen = false

    /// `width` = longest line in points. `up` = the balloon lies above the mouth, else below it. `shift` = how far its middle lies to the right of the mouth.
    /// `reach` = how far its far edge has to be from the mouth; the tail makes up for what is missing, as far as it can. Without it the tail has its own length.
    public init(_ text: String, size s: CGFloat = 16, width: CGFloat = 220, up: Bool = true, shift: CGFloat = 0, reach: CGFloat? = nil) {
        let words = Lettering(text, size: s, color: Palette.navy, face: .text, wrap: width)
        let w = max(words.width + s * 2.2, s * 5.4), h = max(words.height + s * 1.6, s * 2.8), k = min(s / 28, h / 146, w / 236), side: CGFloat = shift < 0 ? -1 : 1, rise: CGFloat = up ? 1 : -1
        let card = Slices.balloon(width: w / k, height: h / k); card.setScale(k)
        // The root of the tail stays on the straight part of the edge; if the balloon lies far to the side or far away, the whole tail grows a little.
        let room = max(0, w / 2 - 108 * k), far = max((abs(shift) - room) / (56 * k), reach.map { ($0 - h) / (54 * k) } ?? 0), long = max(reach == nil ? 1 : 0.8, min(1.35, far))
        let root = CGPoint(x: 56 * k * long * side, y: (reach.map { $0 - h } ?? 54 * k * long) * rise), x = max(root.x - room, min(root.x + room, shift))
        // Drawn with the edge from which it grows: the upper line of a balloon is thinner than the lower one.
        let tail = (up ? Sprite.balloonTail : .balloonTailUp).node(at: root, z: 1); tail.xScale = k * long * side; tail.yScale = k * long
        card.position = CGPoint(x: x, y: root.y + rise * h / 2); words.node.position = CGPoint(x: x, y: card.position.y + words.height / 2); words.node.zPosition = 2
        for n in [card, tail, words.node] { body.addChild(n) }; node.addChild(body); body.setScale(0.001); body.isHidden = true; size = CGSize(width: w, height: abs(root.y) + h)
    }
    public func pop(calm: Bool = false) {
        guard !isOpen else { return }; isOpen = true; body.isHidden = false
        if calm { body.setScale(1); body.alpha = 0; body.run(.fadeIn(withDuration: 0.2), withKey: "pop"); return }
        body.zRotation = -0.16; body.run(.group([.pop(duration: 0.34), SKAction.rotate(toAngle: 0, duration: 0.5, curve: Ease.elastic)]), withKey: "pop")
    }
    public func hide(calm: Bool = false) {
        guard isOpen else { return }; isOpen = false
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.2) : SKAction.scale(to: 0.001, duration: 0.17) { Ease.windUp($0, 2) }, .hide()]), withKey: "pop")
    }
}

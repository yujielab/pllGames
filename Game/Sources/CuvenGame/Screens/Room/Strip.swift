import SpriteKit

/// One line of words on a strip of paper. Points; `node` sits in the middle of the strip.
final class Strip {
    let node = SKNode()
    private var body = SKNode()
    private(set) var size = CGSize.zero

    /// `size` = height of the letters, `width` = widest strip; longer words are made smaller.
    func write(_ text: String, size s: CGFloat, width: CGFloat) {
        body.removeFromParent(); body = SKNode(); node.addChild(body)
        let words = Lettering(text, size: s, color: Palette.navy, face: .text, maxWidth: width - s * 1.6), k = s * 1.6 / 52 * 0.42
        let paper = Slices.card(width: (words.width + s * 1.8) / k, height: s * 1.75 / (52 / 1.6) / k * 32.5); paper.setScale(k); words.node.zPosition = 1
        body.addChild(paper); body.addChild(words.node); size = CGSize(width: words.width + s * 1.8, height: s * 1.75)
    }
    /// A small hop, so that new words are seen.
    func hop() { body.run(.squash(amount: 0.3)) }
}

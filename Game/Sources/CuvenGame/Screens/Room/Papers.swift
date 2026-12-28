import SpriteKit

/// A line of words on a strip of paper, or two. Points; `node` sits in the middle of the strip.
final class Strip {
    let node = SKNode()
    private var body = SKNode()
    private(set) var size = CGSize.zero

    /// `size` = height of the letters, `width` = widest strip; longer words are made smaller. With `isTall` they rather take a second line than shrink much.
    func write(_ text: String, size s: CGFloat, width: CGFloat, isTall: Bool = false) {
        body.removeFromParent(); body = SKNode(); node.addChild(body)
        let room = width - s * (isTall ? 1.2 : 1.8), line = Lettering(text, size: s, color: Palette.navy, face: .text), isLong = isTall && line.width * 0.92 > room, k = s / 78
        let words = isLong ? Lettering(text, size: s, color: Palette.navy, face: .text, wrap: room) : line; if !isLong { line.maxWidth = room }
        size = CGSize(width: min(width, words.width + s * 1.8), height: max(s * 1.75, words.height + s))
        let paper = Slices.card(width: size.width / k, height: size.height / k); paper.setScale(k); words.node.position.y = isLong ? words.height / 2 : 0; words.node.zPosition = 1
        body.addChild(paper); body.addChild(words.node)
    }
    /// A small hop, so that new words are seen.
    func hop() { body.run(.squash(amount: 0.3)) }
}

/// A sentence on a card, with a smaller second one below it. Points; `node` sits in the middle of the card.
final class NoteCard {
    let node = SKNode()
    private(set) var size = CGSize.zero

    /// `size` = height of the letters. The card is `width` wide and as high as the words need, but at least `height`.
    func write(_ text: String, detail: String? = nil, size s: CGFloat, width: CGFloat, height: CGFloat = 0) {
        node.removeAllChildren()
        let inner = width - s * 2.4, small = max(11.5, s * 0.8), gap = s * 0.7
        let words = Lettering(text, size: s, color: Palette.navy, face: .text, wrap: inner), more = detail.map { Lettering($0, size: small, color: Palette.brown, face: .text, wrap: inner) }
        let all = words.height + (more.map { gap + $0.height } ?? 0)
        size = CGSize(width: width, height: max(height, all + s * 1.9))
        let k = s / 32, card = Slices.card(width: width / k, height: size.height / k); card.setScale(k); node.addChild(card)
        words.node.position.y = all / 2; words.node.zPosition = 1; node.addChild(words.node)
        if let more { more.node.position.y = all / 2 - words.height - gap; more.node.zPosition = 1; node.addChild(more.node) }
    }
}

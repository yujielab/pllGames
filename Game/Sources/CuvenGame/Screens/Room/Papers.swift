import SpriteKit

/// A line of words on a strip of paper, or two. Points; `node` sits in the middle of the strip.
final class Strip {
    let node = SKNode()
    private var body = SKNode()
    private(set) var size = CGSize.zero, text = ""

    /// A headline and a smaller line below it; both take a second line if they are longer than `width`. Without a headline the small line is all there is.
    func write(headline: String?, below: String, size s: CGFloat, width: CGFloat) {
        guard let headline else { return write(below, size: s, width: width, isTall: true) }
        body.removeFromParent(); body = SKNode(); node.addChild(body); text = headline
        let room = width - s * 1.2, small = max(11, s * 0.8), gap = s * 0.42, k = s / 78
        func line(_ t: String, _ size: CGFloat, _ c: SKColor) -> Lettering { Lettering(t, size: size, color: c, face: .text, wrap: room) }
        let a = line(headline, s * 1.08, Palette.navy), b = line(below, small, Palette.brown), all = a.height + gap + b.height
        size = CGSize(width: min(width, max(a.width, b.width) + s * 1.8), height: all + s)
        let paper = Slices.card(width: size.width / k, height: size.height / k); paper.setScale(k); body.addChild(paper)
        for (l, top) in [(a, all / 2), (b, all / 2 - a.height - gap)] { l.node.position.y = top; l.node.zPosition = 1; body.addChild(l.node) }
    }
    /// `size` = height of the letters, `width` = widest strip; longer words are made smaller. With `isTall` they rather take a second line than shrink much.
    func write(_ text: String, size s: CGFloat, width: CGFloat, isTall: Bool = false) {
        body.removeFromParent(); body = SKNode(); node.addChild(body); self.text = text
        let room = width - s * (isTall ? 1.2 : 1.8), line = Lettering(text, size: s, color: Palette.navy, face: .text), isLong = isTall && Self.isLong(text, size: s, width: width), k = s / 78
        let words = isLong ? Lettering(text, size: s, color: Palette.navy, face: .text, wrap: room) : line; if !isLong { line.maxWidth = room }
        size = CGSize(width: min(width, words.width + s * 1.8), height: max(s * 1.75, words.height + s))
        let paper = Slices.card(width: size.width / k, height: size.height / k); paper.setScale(k); words.node.position.y = isLong ? words.height / 2 : 0; words.node.zPosition = 1
        body.addChild(paper); body.addChild(words.node)
    }
    /// These words take two lines rather than get much smaller.
    static func isLong(_ text: String, size s: CGFloat, width: CGFloat) -> Bool { Lettering(text, size: s, face: .text).width * 0.92 > width - s * 1.2 }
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
        let k = s / 32; size = CGSize(width: width, height: max(height, all + s * 1.9, 121 * k))            // the paper is never drawn lower
        let card = Slices.card(width: width / k, height: size.height / k); card.setScale(k); node.addChild(card)
        words.node.position.y = all / 2; words.node.zPosition = 1; node.addChild(words.node)
        if let more { more.node.position.y = all / 2 - words.height - gap; more.node.zPosition = 1; node.addChild(more.node) }
    }
}

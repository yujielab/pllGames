import SpriteKit

/// What the match is remembered for, on a card that hangs from the banner: the headline with the face of the cook it is about, and the joke below it. Points; `node` sits in the middle of its upper edge.
final class StoryCard {
    let node = SKNode()
    private var body = SKNode()
    private(set) var size = CGSize.zero

    /// `s` = height of the big letters, `width` = widest card, `isFlat` = less paper above, below and between the lines. Without a headline the joke is all there is, and then it is written large.
    func write(headline: String?, face: Sprite?, joke: String?, size s: CGFloat, width: CGFloat, isFlat: Bool = false) {
        body.removeFromParent(); body = SKNode(); node.addChild(body)
        let small = max(12.5, s * 0.74), pad = s * 0.72, room = width - 2 * pad, side = face == nil ? 0 : s * 1.62, air = face == nil ? 0 : s * 0.34, k = max(s, 18) / 78
        /// One line that may shrink a little; what is longer than that takes two.
        func words(_ t: String, _ size: CGFloat, _ look: Face, _ c: SKColor, _ room: CGFloat) -> Lettering {
            let l = Lettering(t, size: size, color: c, face: look); l.maxWidth = room
            if l.node.xScale >= 0.86 { return l }
            return Lettering(t, size: size * 0.92, color: c, face: look, wrap: room)
        }
        let a = headline.map { words($0, s, .hand, Palette.navy, room - side - air) }, b = joke.map { words($0, a == nil ? s * 0.92 : small, .text, a == nil ? Palette.navy : Palette.brown, room) }
        let first = a.map { max($0.height, side * 0.7) } ?? 0, gap = a == nil || b == nil ? 0 : small * (isFlat ? 0.3 : 0.5), all = first + gap + (b?.height ?? 0), row = (a?.width ?? 0) + side + air
        size = CGSize(width: min(width, max(row, b?.width ?? 0) + 2 * pad), height: all + s * (isFlat ? 0.7 : 1.02))
        let paper = Slices.card(width: size.width / k, height: size.height / k); paper.setScale(k); paper.position.y = -size.height / 2; body.addChild(paper)
        /// A paragraph hangs from its upper edge, a line stands around its middle.
        func put(_ l: Lettering, _ x: CGFloat, _ middle: CGFloat, wraps: Bool) { l.node.position = CGPoint(x: x, y: middle + (wraps ? l.height / 2 : 0)); l.node.zPosition = 1; body.addChild(l.node) }
        let top = -s * (isFlat ? 0.34 : 0.5)
        if let a { put(a, (side + air) / 2, top - first / 2, wraps: a.maxWidth == nil) }
        if let b { put(b, 0, top - first - gap - b.height / 2, wraps: b.maxWidth == nil) }
        if let face, a != nil {
            // he looks out of the card a little, tilted towards his line
            let n = face.node(at: CGPoint(x: -row / 2 + side / 2, y: top - first / 2), scale: side / max(face.width, face.height), z: 2); n.zRotation = 0.1; body.addChild(n)
        }
    }
    /// A small hop, so that new words are seen.
    func hop() { body.run(.squash(amount: 0.2)) }
}

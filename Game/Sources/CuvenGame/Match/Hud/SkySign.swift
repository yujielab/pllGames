import CuvenCore
import SpriteKit

/// The one place for news of a match: a card on two ropes falls into the middle of the bay, says one thing and is pulled up again after a second and a half. A golden one for the golden order, one cut like a wave for the high tide.
final class SkySign {
    enum Look { case gold, tide }
    /// The ropes, and the card while it moves, hang behind bar and clock; `front` = above everything that is thrown: as long as the card hangs still, no ink lies on it.
    let node = SKNode(), front = SKNode()
    /// What a card says: enough to write it again. `scale` = of its picture, as it has come.
    private struct News { let look: Look, word: Sprite?, text: String, note: String, picture: SKNode, scale: CGFloat, shines: Bool }
    private final class Board {
        let news: News, node: SKNode, ropes: SKNode, rays: SKNode?, head: SKNode, picture: SKNode, size: CGFloat; var age = 0.0, end: Double, swing = Spring(0, frequency: 0.9, damping: 0.16)
        init(_ s: News, _ n: SKNode, _ o: SKNode, _ e: Double, _ k: CGFloat, _ l: SKNode, _ p: SKNode, _ r: SKNode?) { news = s; node = n; ropes = o; end = e; size = k; head = l; picture = p; rays = r }
    }
    private var boards: [Board] = [], plan: HudPlan?
    /// The card hits the end of its ropes, then the picture lands on it, then the word is there; at the end it leaves.
    private static let fall = 0.25, figure = (from: 0.25, to: 0.4), word = (from: 0.34, to: 0.5), leave = 0.15
    /// How long a card hangs there from its first to its last frame.
    static let news = 1.5, notice = 2.0
    private static let read = 1.35

    var isUp: Bool { !boards.isEmpty }
    /// The window has changed: a card that is still being read hangs there again at once.
    func layout(_ p: HudPlan) {
        let old = boards; plan = p; boards = []; old.forEach { $0.node.removeFromParent(); $0.ropes.removeFromParent() }
        if let b = old.last, b.age < b.end - Self.leave { hang(b.news, in: p, for: b.end); boards.last?.age = max(b.age, Self.word.to) }
    }
    /// `word` = a painted word, `text` = letters in its place when nobody has painted it. `note` = the small line below. `picture` = drawn for the place at the left end of the card. `shines` = golden rays turn behind it.
    func show(_ look: Look, word: Sprite? = nil, text: String = "", note: String, picture: SKNode, shines: Bool = false, for seconds: Double = SkySign.news) {
        guard let p = plan else { return }
        clear(); hang(News(look: look, word: word, text: text, note: note, picture: picture, scale: picture.xScale, shines: shines), in: p, for: seconds)
    }
    private func hang(_ news: News, in p: HudPlan, for seconds: Double) {
        let look = news.look, picture = news.picture, s: Sprite = look == .gold ? .cardGold : .cardTide, k = min(p.news.width / s.width, p.news.height / s.height), n = SKNode(), ropes = SKNode(), head = SKNode(), figure = SKNode(), color = look == .gold ? Palette.hex(0x74300A) : Palette.cream
        n.addChild(s.node(scale: k, z: 1)); func spot(_ name: String) -> Mark { s.mark(name) ?? Mark(0, 0, 0, 360) }
        let a = spot("word"), b = spot("note"), c = spot(look == .gold ? "burger" : "buoy")
        if let word = news.word { head.addChild(word.node(scale: 0.88 * k * min(1, a.width / word.width))) } else { head.addChild(Lettering(news.text, size: 74 * k, color: color, maxWidth: a.width * k).node) }
        let line = Lettering(news.note, size: max(p.isRegular ? 15 : 12, 44 * k), color: color, face: .hand, outline: look == .gold ? nil : (Palette.seaDeep, 1), maxWidth: b.width * k)
        for (l, m, z) in [(head, a, 3), (line.node, b, 2), (figure, c, 4)] as [(SKNode, Mark, CGFloat)] { l.position = CGPoint(x: m.x * k, y: m.y * k); l.zPosition = z; n.addChild(l) }; picture.removeFromParent(); picture.setScale(k * news.scale); figure.addChild(picture); if news.word != nil { head.position.y += 6; line.node.position.y += 2 }; if look == .gold { line.node.position.x += 8 * k }
        // as many pieces of rope as it needs up to the edge of the window
        for m in [spot("rope_left"), spot("rope_right")] { for i in 0 ... Int((p.window.height - p.news.midY) / (196 * k)) { ropes.addChild(Sprite.rope.node(at: CGPoint(x: m.x * k, y: (m.y + 196 * CGFloat(i + 1)) * k), scale: k, z: 0.5)) } }
        let rays: SKNode? = news.shines ? Sprite.rayBurst.node(scale: k * 0.62, z: -1) : nil; if let rays { n.addChild(rays) }
        n.position = CGPoint(x: p.news.midX, y: p.window.height + 200 * k); ropes.position = n.position; node.addChild(ropes); node.addChild(n); boards.append(Board(news, n, ropes, seconds, k, head, figure, rays))
    }
    /// The bay is needed for something else: up with it.
    func clear() { for b in boards { b.end = min(b.end, b.age + Self.leave) } }
    /// Something has taken off over there and needs the bay when it arrives, in 1.8 seconds: whoever is just reading may finish.
    func yields() { for b in boards { b.end = min(b.end, max(b.age, Self.read) + Self.leave) } }

    func update(_ dt: Double, isCalm: Bool) {
        guard let p = plan, !boards.isEmpty else { return }
        for b in boards {
            let t = b.age; b.age += dt; let into = Ease.ramp(b.age, 0, Self.fall), out = Ease.ramp(b.age, b.end - Self.leave, b.end), k = b.size, up = p.window.height - p.news.midY + 200 * k
            if into >= 1, t < Self.fall { b.swing.value = 1; b.swing.velocity = -6 }; b.swing.step(dt)
            b.node.position = CGPoint(x: p.news.midX, y: p.news.midY + (isCalm ? 0 : up * CGFloat(1 - into * into + Ease.into(out)) - 10 * k * CGFloat(into >= 1 ? sin(min(1, (b.age - Self.fall) / 0.16) * .pi) : 0))); b.node.alpha = isCalm ? CGFloat(min(into * 2, 1 - out)) : 1
            b.node.zRotation = isCalm ? 0 : CGFloat(into < 1 ? 0.1 : 0.1 * b.swing.value + 0.008 * sin(b.age * 2.4)); b.rays?.zRotation = isCalm ? 0 : -CGFloat(b.age * 0.17)
            b.ropes.position = b.node.position; b.ropes.zRotation = b.node.zRotation; b.ropes.alpha = b.node.alpha; let place = into >= 1 && out <= 0 ? front : node; if b.node.parent !== place { b.node.removeFromParent(); place.addChild(b.node) }
            for (n, when) in [(b.picture, Self.figure), (b.head, Self.word)] { let e = Ease.ramp(b.age, when.from, when.to); n.isHidden = !isCalm && e <= 0; n.setScale(isCalm ? 1 : CGFloat(max(0.02, Ease.back(e, 3)))) }
            if out >= 1 { b.node.removeFromParent(); b.ropes.removeFromParent() }
        }
        boards.removeAll { $0.node.parent == nil }
    }
}

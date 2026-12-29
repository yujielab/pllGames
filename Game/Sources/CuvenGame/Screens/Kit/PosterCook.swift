import SpriteKit

/// The cook on his poster. He breathes from the belly, leans a little, blinks when he feels like it and moves his mouth while his voice is heard.
/// Units and origin of the poster: the middle between the two nails.
final class PosterCook {
    let node = SKNode()
    /// Where the name band cuts him off: that part stands still, everything above it lives.
    private static let foot = CGPoint(x: 0, y: -446)
    private let body = SKNode(), lids: SKSpriteNode, mouths: [SKSpriteNode]
    private var clock: Double, untilBlink = Double.random(in: 0.6 ... 3), blink = 0.0, isAgain = false
    /// Seconds he goes on talking, and until the mouth takes another shape.
    private var talk = 0.0, beat = 0.0, shape = -1
    private var hop = Spring(0, frequency: 2.7, damping: 0.3), lean = Spring(0, frequency: 1.5, damping: 0.35)
    private let pace: Double
    /// On the small faces the pictures of the open mouth reach up to the eyes: there he only blinks with his mouth shut.
    private let isSmall: Bool
    /// Cuven holds his head low: he hangs a little higher, his hat pokes out over the edge of the paper, and there is room for his balloon.
    static func lift(_ c: Chef) -> CGFloat { c == .cuven ? 28 : 0 }

    init(_ c: Chef) {
        isSmall = c != .cuven; clock = Double(c.rawValue) * 1.7; pace = 2 + 0.23 * Double(c.rawValue)
        let life = c.poster; lids = life.blink.node(z: 0.1); mouths = life.talk.map { $0.node(z: 0.2) }
        node.position = Self.foot; node.addChild(body)
        for n in [life.figure.node(), lids] + mouths { n.position = CGPoint(x: -Self.foot.x, y: Self.lift(c) - Self.foot.y); body.addChild(n) }
        lids.isHidden = true; mouths.forEach { $0.isHidden = true }
    }
    /// Talks for some seconds.
    func speak(_ s: Double) { talk = s; beat = 0 }
    /// Jumps up a little, for example because he was chosen.
    func jump(_ v: Double = 1) { hop.velocity = v; lean.velocity += .random(in: -0.25 ... 0.25) }

    func update(_ dt: Double, calm: Bool, isAwake: Bool) {
        clock += dt; untilBlink -= dt; blink -= dt; talk = max(0, talk - dt)
        if untilBlink <= 0 { blink = 0.1; isAgain = !isAgain && Int.random(in: 0 ..< 4) == 0; untilBlink = isAgain ? 0.24 : .random(in: 1.7 ... 4.8) }     // now and then twice
        if talk > 0 { beat -= dt; if beat <= 0 { beat = .random(in: 0.06 ... 0.12); shape = shape == -1 ? .random(in: 0 ... 1) : shape == 0 ? [-1, 1].randomElement() ?? 1 : 0 } } else { shape = -1 }
        for (i, m) in mouths.enumerated() { m.isHidden = i != shape }
        lids.isHidden = blink <= 0 || isSmall && shape >= 0
        guard !calm else { body.xScale = 1; body.yScale = 1; body.zRotation = 0; return }
        hop.step(dt); lean.goal = 0.011 * sin(clock * 0.83) + (talk > 0 ? 0.02 * sin(clock * 9) : 0); lean.step(dt)
        let breath = sin(clock * pace) * (isAwake ? 0.011 : 0.007)
        body.yScale = 1 + breath + hop.value * 0.5; body.xScale = 1 - breath * 0.6 - hop.value * 0.35; body.zRotation = lean.value
    }
}

extension Chef {
    /// The pictures of the poster: the figure, and the pieces that are laid over it: closed eyes, two shapes of the mouth.
    var poster: (figure: Sprite, blink: Sprite, talk: [Sprite]) {
        switch self {
        case .cuven: (.posterCuven, .posterCuvenBlink, Sprite.posterCuvenTalk)
        case .keel: (.posterKeel, .posterKeelBlink, Sprite.posterKeelTalk)
        case .granny: (.posterGranny, .posterGrannyBlink, Sprite.posterGrannyTalk)
        case .cook: (.posterCook, .posterCookBlink, Sprite.posterCookTalk)
        }
    }
    /// Where the tail of his balloon points: the lower edge of his lip.
    var posterMouth: CGPoint { let p = poster.figure.mark("mouth")?.point ?? CGPoint(x: 0, y: -255); return CGPoint(x: p.x, y: p.y + PosterCook.lift(self)) }
}

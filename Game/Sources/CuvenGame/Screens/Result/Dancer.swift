import SpriteKit

/// The winner. He leaps in from the left, lands with a thud and has eyes for nobody but the loser. Then he dances: four pictures on the beat, and now and then he holds one of them.
/// Art units; the point of the node is the ground between his feet.
final class Dancer {
    let node = SKNode()
    private let chef: Chef, body: SKSpriteNode, frames: [Sprite], still: Int, leap: Int, rim: SKSpriteNode?
    private var shown = 0, flight: (t: Double, from: CGFloat)?, lean = Spring(0, frequency: 2.4, damping: 0.3), squash = Spring(0, frequency: 3.2, damping: 0.3)
    private var up = 0.0, speed = 0.0, clock = 0.0, rest = 0.0, isIn = false
    /// He touches the ground; a drop falls off him (in the coordinates of `node`).
    var landed: @MainActor () -> Void = {}, dropped: @MainActor (CGPoint) -> Void = { _ in }
    /// The burger on his head, if he has worn one through the match.
    let pile = BurgerHead()
    /// He only looks at the loser and does not dance yet.
    var isStill = true
    /// He holds his burger up and waits until somebody has chosen from it.
    var isOffering = false
    /// His phone does not answer: he stands still and goes grey.
    var isAway = false
    private var isCalm = false, grey = Absence(), wet = 0.0, drip = 0.0

    /// Seconds from the edge of the window to his place.
    static let span = 0.3
    /// Height of his chin above the ground.
    static func chin(_ c: Chef) -> CGFloat { switch c { case .cuven: 350; case .keel: 285; case .granny: 340; case .cook: 380 } }
    /// Highest point of hat, hair or hand while he stands still, without the burger.
    static func crest(_ c: Chef) -> CGFloat { switch c { case .cuven: 692; case .keel: 625; case .granny: 711; case .cook: 589 } }
    /// How far he reaches to the left, burger included.
    static func reach(_ c: Chef) -> CGFloat { c.looks.win.map { $0.anchor.x * $0.width }.max() ?? 400 }
    /// Top of the bun in his hand in each of the four pictures. Measured in the pictures.
    private static func buns(_ c: Chef) -> [CGPoint] {
        let p: [(CGFloat, CGFloat)] = switch c {
        case .cuven: [(-244, 726), (-288, 648), (-242, 726), (-272, 654)]
        case .keel: [(-280, 704), (-298, 638), (-292, 714), (-286, 646)]
        case .granny: [(-316, 748), (-324, 822), (-324, 780), (-328, 868)]
        case .cook: [(-202, 562), (-222, 742), (-298, 734), (-284, 542)]
        }
        return p.map { CGPoint(x: $0.0, y: $0.1) }
    }
    /// The picture in which he stands with both feet on the ground, and the one in the air.
    private static func still(_ c: Chef) -> Int { c == .cook ? 0 : 1 }
    static func bun(_ c: Chef) -> CGPoint { buns(c)[still(c)] }
    /// The same right now, in the coordinates of `node`.
    var bun: CGPoint { let p = Self.buns(chef)[shown]; return CGPoint(x: body.position.x + p.x * body.xScale, y: body.position.y + p.y * body.yScale) }
    /// The top of his head, in the coordinates of `node`.
    var crown: CGPoint { CGPoint(x: body.position.x + pile.position.x * body.xScale, y: body.position.y + pile.position.y * body.yScale) }

    /// `light` = colour of the light behind him.
    init(_ c: Chef, light: SKColor) {
        chef = c; frames = c.looks.win; still = Self.still(c); leap = c == .granny ? 3 : 2; body = frames[still].node(); body.isHidden = true; rim = Shade.edge(frames[still], light, alpha: 0.8); if let rim { body.addChild(rim) }
        pile.zPosition = 1; body.addChild(pile); node.addChild(body); show(still)
    }
    private func show(_ i: Int) { shown = i; body.show(frames[i]); Shade.follow(rim, frames[i]); pile.sit(on: frames[i]) }

    // MARK: What happens to him

    /// `left` = how far the edge of the window is away from his place.
    func jumpIn(from left: CGFloat, calm: Bool) {
        isIn = true; body.isHidden = false; body.alpha = 1
        if calm { body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { flight = (0, -(left + 300)); fly(0) }
    }
    private func fly(_ t: Double) {
        guard let f = flight else { return }
        // low and fast over the edge of the pier, head first; before he touches the ground he leans back to brake
        let x = 1 - pow(1 - t, 1.25), y = 250 * 4 * t * (1 - t) + 60 * (1 - t); show(leap)
        body.position = CGPoint(x: f.from * CGFloat(1 - x), y: CGFloat(y)); body.zRotation = CGFloat(-0.24 + 0.36 * Ease.inOut(t)); body.xScale = 1.06; body.yScale = 0.96
    }
    /// His player has left the room: he jumps out of the picture, or comes back.
    func leave(_ on: Bool, from left: CGFloat, calm: Bool) {
        guard on == isIn, flight == nil else { return }
        if !on { return jumpIn(from: left, calm: calm) }
        isIn = false; show(leap); body.zRotation = 0
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.3) : .sequence([.scaleX(to: 1.14, y: 0.8, duration: 0.12), .group([.scaleX(to: 0.86, y: 1.2, duration: 0.1), SKAction.moveBy(x: 0, y: 1500, duration: 0.45).eased(Ease.into)])]), .hide(), .fadeIn(withDuration: 0), .scale(to: 1, duration: 0)]))
    }
    /// Somebody has poked him, or there is a reason to jump for joy. With a burger to choose from in his hand he only bounces.
    func cheer() { guard isIn, flight == nil else { return }; if up <= 0 { speed = isOffering ? 420 : 1150; squash.velocity -= 5; pile.hop() } }
    /// A load of water hits him: he stops dead and drips for a while.
    func soak() { guard isIn, flight == nil, !isCalm else { return }; rest = 0.75; squash.velocity += 8; lean.velocity -= 1.2; wet = 3; show(still) }
    /// He throws something from his burger over to the other one.
    func toss() { guard isIn, flight == nil, !isCalm else { return }; rest = 0.3; lean.velocity = -3.2; squash.velocity -= 6; show(leap) }

    func step(_ dt: Double, calm: Bool) {
        isCalm = calm; guard isIn else { return }
        if var f = flight {
            f.t += dt / Self.span; flight = f
            guard f.t >= 1 else { return fly(f.t) }
            flight = nil; body.position = .zero; body.setScale(1); show(still); lean.value = 0.12; lean.velocity = 0.4; squash.velocity = 9; pile.hop(); landed()
            return
        }
        grey.step(body, isAway, dt); pile.step(dt)
        if wet > 0 { wet -= dt; drip -= dt; if drip <= 0 { drip = .random(in: 0.1 ... 0.32); dropped(CGPoint(x: .random(in: -130 ... 110), y: .random(in: 140 ... 480))) } }
        guard !calm else { return }
        if speed != 0 || up > 0 { up += speed * dt; speed -= 4600 * dt; if up <= 0 { up = 0; speed = 0; squash.velocity += 6 } }
        clock += dt; squash.step(dt); lean.step(dt)
        let knees = isOffering ? 0.018 * abs(sin(clock * 2 * .pi)) : 0
        body.position.y = CGFloat(up); body.yScale = CGFloat(max(0.6, 1 - squash.value * 0.16 - knees)); body.xScale = CGFloat(1 + squash.value * 0.13 + knees * 0.6); body.zRotation = CGFloat(lean.value)
        if rest > 0 { rest -= dt; return }
        if isAway || isStill || isOffering { return show(still) }
        // Four rounds of the dance, then he shows his burger for a moment.
        let round = Int(clock * 8) % 19; show(round < 16 ? round % 4 : still)
    }
}

/// Fades a figure towards grey and back while the phone of its player does not answer. The same grey as in the room.
struct Absence {
    private var tint = 0.0
    mutating func step(_ n: SKSpriteNode, _ isAway: Bool, _ dt: Double) {
        let goal = isAway ? 0.75 : 0.0; guard abs(tint - goal) > 0.01 else { return }
        tint += (goal - tint) * min(1, dt * 6); if abs(tint - goal) <= 0.01 { tint = goal }
        n.color = Palette.hex(0x8C86B8); n.colorBlendFactor = CGFloat(tint)
    }
}

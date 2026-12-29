import SpriteKit

/// The loser on the sign of his own shop. The sign dips into the water, both bob, and he drips until he has shaken himself dry.
/// Art units; the point of the node is his seat.
final class Soaked {
    let node = SKNode()
    private let house: SKSpriteNode, raft = SKNode(), sign: SKSpriteNode, body: SKSpriteNode, water = Sprite.wreckFront.node(z: 14), frames: [Sprite], base: CGFloat, rim: SKSpriteNode?
    /// How far from the middle of the sign he sits, so that everything he holds stays in the picture.
    private let seat: CGFloat
    private var fall: Double?, dip = Spring(0, frequency: 1.5, damping: 0.22), tilt = Spring(0, frequency: 1.1, damping: 0.2), shake = Spring(0, frequency: 6, damping: 0.12), clock = Double.random(in: 0 ... 3), blink = -0.7, drip = 0.5, isIn = false
    /// His phone does not answer: he goes grey.
    var isAway = false
    private var grey = Absence()
    /// He hits the sign; a drop falls off him (in the coordinates of `node`).
    var landed: @MainActor () -> Void = {}, dropped: @MainActor (CGPoint) -> Void = { _ in }
    /// He shakes himself: told with every swing, -1 = the water flies to the left, 1 = to the right. And when he is through with it.
    var sprayed: @MainActor (CGFloat) -> Void = { _ in }, shaken: @MainActor () -> Void = {}
    /// The burger on his head.
    let pile = BurgerHead()
    /// Seconds since he has begun to shake himself; how much water is still in his fur, 1 = soaking wet.
    private var spin: Double?
    var wet = 1.0
    var isShaking: Bool { spin != nil }

    /// Height of his chin above the seat.
    static func chin(_ c: Chef) -> CGFloat { switch c { case .cuven: 190; case .keel: 160; case .granny: 175; case .cook: 178 } }
    private static func size(_ c: Chef) -> CGFloat { c == .granny ? 0.87 : 1 }
    private static func seat(_ c: Chef) -> CGFloat { c == .cuven ? -40 : c == .granny ? -8 : 0 }
    /// How far he reaches to both sides of the middle of his sign.
    static func reach(_ c: Chef) -> (left: CGFloat, right: CGFloat) {
        let l = c.looks.lose, k = size(c)
        return ((l.map { $0.anchor.x * $0.width }.max() ?? 220) * k - seat(c), (l.map { (1 - $0.anchor.x) * $0.width }.max() ?? 220) * k + seat(c))
    }
    /// The top of his head, in the coordinates of `node`.
    var crown: CGPoint { CGPoint(x: seat + pile.position.x * base, y: raft.position.y + pile.position.y * base) }
    /// Size of the figure in its picture.
    var size: CGFloat { base }

    /// `mine` = it is my shop that has gone under.
    init(_ c: Chef, mine: Bool, light: SKColor) {
        frames = c.looks.lose; rim = Shade.edge(c.looks.lose[0], light, alpha: 0.8); base = Self.size(c); seat = Self.seat(c)
        house = (mine ? Sprite.wreckHome : .wreck).node(); sign = (mine ? Sprite.raftHome : .raft).node(z: 12); body = frames[0].node(scale: base, z: 13); body.isHidden = true
        node.addChild(house); raft.addChild(sign); raft.addChild(body); node.addChild(raft); node.addChild(water); pile.zPosition = 1; body.addChild(pile); if let rim { body.addChild(rim) }; show(frames[0])
    }
    private func show(_ s: Sprite) { body.show(s); Shade.follow(rim, s); pile.sit(on: s) }
    /// Things that ride on the sign with him.
    func carry(_ n: SKNode, z: CGFloat) { n.zPosition = z; raft.addChild(n) }

    // MARK: What happens to him

    /// The wave has put him there before the curtain opened.
    func sit() { isIn = true; body.isHidden = false; body.position = CGPoint(x: seat, y: 0); dip.velocity = -170; tilt.velocity = 0.3 }
    /// He comes down from above.
    func plop(calm: Bool) {
        isIn = true; body.isHidden = false; body.alpha = 1
        body.position = CGPoint(x: seat, y: calm ? 0 : 1000)
        if calm { body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { fall = 0 }
    }
    /// His player has left the room: he tips over backwards into the sea, or comes back.
    func leave(_ on: Bool, calm: Bool) {
        guard on == isIn, fall == nil else { return }
        if !on { body.zRotation = 0; return plop(calm: calm) }
        isIn = false; spin = nil; dip.velocity = 260; tilt.velocity = -0.6; show(frames[1])
        let over = SKAction.group([.sequence([SKAction.moveBy(x: 14, y: 70, duration: 0.16).eased(Ease.out), SKAction.moveBy(x: 60, y: -330, duration: 0.3).eased(Ease.into)]), .rotate(byAngle: -0.75, duration: 0.46)])
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.3) : .sequence([over, .call { [weak self] in self?.landed() }, .group([.moveBy(x: 10, y: -160, duration: 0.14), .fadeOut(withDuration: 0.14)])]), .hide(), .fadeIn(withDuration: 0)]))
    }
    /// Poked: he trembles, and what he wears hops.
    func poke() { guard isIn, fall == nil, spin == nil else { return }; shake.velocity += 40; dip.velocity -= 160; tilt.velocity += .random(in: 0 ... 1) > 0.5 ? 0.5 : -0.5; if wet > 0 { drip = 0.05 }; pile.hop() }
    /// Like a wet dog: he ducks, and then the water flies to both sides.
    func shakeDry() { if isIn, fall == nil, spin == nil { spin = 0; body.removeAllActions() } }
    private func stepSpin(_ t: Double, _ dt: Double) {
        // down for an eighth of a second, eight swings a second for half a second, and up again with a stretch
        let low = Ease.ramp(t, 0, 0.1) * (1 - Ease.ramp(t, 0.14, 0.22)), wring = Ease.ramp(t, 0.14, 0.2) * (1 - Ease.ramp(t, 0.6, 0.72)), swing = sin((t - 0.14) * 16 * .pi)
        body.zRotation = CGFloat(swing * wring * 0.14); body.xScale = base * CGFloat(1 + low * 0.12 + abs(swing) * wring * 0.08); body.yScale = base * CGFloat(1 - low * 0.2 + wring * 0.05)
        if wring > 0.4, sin((t - dt - 0.14) * 16 * .pi) * swing <= 0 { sprayed(swing > 0 ? -1 : 1); pile.hop(0.35) }
        spin = t < 0.72 ? t + dt : nil
        if spin == nil { body.zRotation = 0; body.run(.squash(base, amount: 0.16)); dip.velocity -= 120; shaken() }
    }

    func step(_ dt: Double, calm: Bool) {
        clock += dt
        if var t = fall {
            t += dt / 0.32; fall = t; body.position.y = CGFloat(max(0, 1 - t * t)) * 1000
            if t >= 1 { fall = nil; body.position.y = 0; body.run(.squash(base, amount: 0.24)); dip.velocity = -420; tilt.velocity = 0.55; pile.hop(); landed() }
        }
        if !calm {
            dip.step(dt); tilt.step(dt); shake.step(dt)
            raft.position.y = CGFloat(min(9, dip.value + sin(clock * 1.5) * 4 - 1)); raft.zRotation = CGFloat(tilt.value * 0.16 + sin(clock * 1.1 + 1) * 0.011)
            water.position = CGPoint(x: CGFloat(sin(clock * 0.8)) * 7, y: CGFloat(sin(clock * 1.5 + 2)) * 2 + CGFloat(min(0, dip.value)) * 0.12)
        }
        guard isIn, fall == nil else { return }
        body.position.x = seat + CGFloat(shake.value) * 7; grey.step(body, isAway, dt); pile.step(dt)
        if let t = spin { show(frames[1]); return stepSpin(t, dt) }
        blink += dt; if blink > 1.15 { blink = .random(in: -1.2 ... 0) }                    // looks up sadly, closes his eyes now and then
        show(frames[blink > 0.8 ? 1 : 0]); if calm || wet <= 0 { return }
        drip -= dt * (0.4 + wet); if drip <= 0 { drip = .random(in: 0.9 ... 2.2); dropped(CGPoint(x: .random(in: -110 ... 90), y: .random(in: 210 ... 380))) }
    }
}

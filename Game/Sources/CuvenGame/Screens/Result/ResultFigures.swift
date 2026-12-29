import SpriteKit

/// The winner. He comes down onto the pier with a thud and dances: four pictures on the beat, and now and then he holds one of them.
/// Art units; the point of the node is the ground between his feet.
final class Dancer {
    let node = SKNode()
    private let body: SKSpriteNode, frames: [Sprite]
    private var fall: Double?, squash = Spring(0, frequency: 3.2, damping: 0.3), up = 0.0, speed = 0.0, clock = 0.0, rest = 0.0, isIn = false
    /// He touches the ground; a drop falls off him (in the coordinates of `node`).
    var landed: @MainActor () -> Void = {}, dropped: @MainActor (CGPoint) -> Void = { _ in }
    /// The burger on his head, if he has worn one through the match.
    let pile = BurgerHead()
    /// His phone does not answer: he stands still and goes grey.
    var isAway = false
    private var grey = Absence(), wet = 0.0, drip = 0.0
    /// Height of his chin above the ground.
    static func chin(_ c: Chef) -> CGFloat { switch c { case .cuven: 350; case .keel: 285; case .granny: 340; case .cook: 380 } }

    init(_ c: Chef) { frames = c.looks.win; body = frames[1].node(); body.isHidden = true; pile.zPosition = 1; body.addChild(pile); node.addChild(body); show(frames[1]) }
    private func show(_ s: Sprite) { body.show(s); pile.sit(on: s) }
    /// The burger in his hand, in the coordinates of `node`.
    static func burger(_ c: Chef) -> CGPoint { switch c { case .cuven: CGPoint(x: -250, y: 610); case .keel: CGPoint(x: -285, y: 595); case .granny: CGPoint(x: -320, y: 625); case .cook: CGPoint(x: -185, y: 460) } }

    func jumpIn(calm: Bool) {
        isIn = true; body.isHidden = false
        if calm { body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { fall = 0; body.position.y = 900 }
    }
    /// His player has left the room: he jumps out of the picture, or comes back.
    func leave(_ on: Bool, calm: Bool) {
        guard on == isIn, fall == nil else { return }
        if !on { return jumpIn(calm: calm) }
        isIn = false; show(frames[2])
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.3) : .sequence([.scaleX(to: 1.14, y: 0.8, duration: 0.12), .group([.scaleX(to: 0.86, y: 1.2, duration: 0.1), SKAction.moveBy(x: 0, y: 1500, duration: 0.45).eased(Ease.into)])]), .hide(), .fadeIn(withDuration: 0), .scale(to: 1, duration: 0)]))
    }
    /// Somebody has poked him, or there is a reason to jump for joy.
    func cheer() { guard isIn, fall == nil else { return }; if up <= 0 { speed = 1150; squash.velocity -= 5; pile.hop() } }
    /// The top of his head, in the coordinates of `node`.
    var crown: CGPoint { CGPoint(x: body.position.x + pile.position.x * body.xScale, y: body.position.y + pile.position.y * body.yScale) }
    /// A load of water hits him: he stops dead and drips for a while.
    func soak() { guard isIn, fall == nil else { return }; rest = 0.75; squash.velocity += 8; wet = 3; show(frames[1]) }

    func step(_ dt: Double, calm: Bool) {
        guard isIn else { return }
        if var t = fall {
            t += dt / 0.3; fall = t; body.position.y = CGFloat(max(0, 1 - t * t)) * 900; show(frames[2])
            if t >= 1 { fall = nil; body.position.y = 0; show(frames[1]); squash.velocity = 9; rest = 0.22; pile.hop(); landed() }
            return
        }
        grey.step(body, isAway, dt); pile.step(dt)
        if wet > 0 { wet -= dt; drip -= dt; if drip <= 0 { drip = .random(in: 0.1 ... 0.32); dropped(CGPoint(x: .random(in: -130 ... 110), y: .random(in: 140 ... 480))) } }
        guard !calm else { return }
        if speed != 0 || up > 0 { up += speed * dt; speed -= 4600 * dt; if up <= 0 { up = 0; speed = 0; squash.velocity += 6 } }
        squash.step(dt); body.position.y = CGFloat(up); body.yScale = CGFloat(max(0.6, 1 - squash.value * 0.16)); body.xScale = CGFloat(1 + squash.value * 0.13)
        if rest > 0 { rest -= dt; return }
        if isAway { return show(frames[1]) }
        clock += dt
        // Four rounds of the dance, then he shows his burger for a moment.
        let beat = Int(clock * 8), round = beat % 19
        show(frames[round < 16 ? round % 4 : 1])
    }
}

/// The loser on the sign of his own shop. He plops down, the sign dips into the water, and from then on both bob and he drips.
/// Art units; the point of the node is his seat.
final class Soaked {
    let node = SKNode()
    private let house: SKSpriteNode, raft = SKNode(), sign: SKSpriteNode, body: SKSpriteNode, water = Sprite.wreckFront.node(z: 14), frames: [Sprite], base: CGFloat
    /// How far from the middle of the sign he sits, so that everything he holds stays in the picture.
    private let seat: CGFloat
    private var fall: Double?, dip = Spring(0, frequency: 1.5, damping: 0.22), tilt = Spring(0, frequency: 1.1, damping: 0.2), shake = Spring(0, frequency: 6, damping: 0.12), clock = Double.random(in: 0 ... 3), blink = 0.0, drip = 1.6, isIn = false
    /// His phone does not answer: he goes grey.
    var isAway = false
    private var grey = Absence()
    /// Height of his chin above the seat.
    static func chin(_ c: Chef) -> CGFloat { switch c { case .cuven: 190; case .keel: 160; case .granny: 175; case .cook: 145 } }
    /// He hits the sign; a drop falls off him (in the coordinates of `node`).
    var landed: @MainActor () -> Void = {}, dropped: @MainActor (CGPoint) -> Void = { _ in }
    /// He shakes himself: told with every swing, -1 = the water flies to the left, 1 = to the right.
    var sprayed: @MainActor (CGFloat) -> Void = { _ in }
    /// The burger on his head.
    let pile = BurgerHead()
    /// Seconds since he has begun to shake himself.
    private var spin: Double?

    /// `mine` = it is my shop that has gone under.
    init(_ c: Chef, mine: Bool) {
        frames = c.looks.lose; base = c == .granny ? 0.87 : 1
        house = (mine ? Sprite.wreckHome : .wreck).node(); sign = (mine ? Sprite.raftHome : .raft).node(z: 12); body = frames[0].node(scale: base, z: 13); body.isHidden = true
        seat = c == .cuven ? -40 : c == .granny ? -8 : 0
        node.addChild(house); raft.addChild(sign); raft.addChild(body); node.addChild(raft); node.addChild(water); pile.zPosition = 1; body.addChild(pile); show(frames[0])
    }
    private func show(_ s: Sprite) { body.show(s); pile.sit(on: s) }
    /// The top of his head, in the coordinates of `node`.
    var crown: CGPoint { CGPoint(x: seat + pile.position.x * base, y: raft.position.y + pile.position.y * base) }
    /// Size of the figure in its picture.
    var size: CGFloat { base }
    func plop(calm: Bool) {
        isIn = true; body.isHidden = false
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
    /// Poked: he shakes the water off like a wet dog.
    func poke() { guard isIn, fall == nil else { return }; shake.velocity += 40; dip.velocity -= 160; tilt.velocity += .random(in: 0 ... 1) > 0.5 ? 0.5 : -0.5; drip = 0.05; pile.hop() }
    /// Like a wet dog: he ducks, and then the water flies to both sides.
    func shakeDry() { if isIn, fall == nil, spin == nil { spin = 0 } }
    private func stepSpin(_ t: Double, _ dt: Double) {
        // down for a quarter of a second, seven swings a second, and up again with a stretch
        let low = Ease.ramp(t, 0, 0.18) * (1 - Ease.ramp(t, 0.26, 0.36)), wring = Ease.ramp(t, 0.26, 0.38) * (1 - Ease.ramp(t, 0.92, 1.1)), swing = sin((t - 0.26) * 14 * .pi)
        body.zRotation = CGFloat(swing * wring * 0.13); body.xScale = base * CGFloat(1 + low * 0.1 + abs(swing) * wring * 0.07); body.yScale = base * CGFloat(1 - low * 0.17 + wring * 0.05)
        if wring > 0.4, sin((t - dt - 0.26) * 14 * .pi) * swing <= 0 { sprayed(swing > 0 ? -1 : 1); pile.hop(0.35) }
        spin = t < 1.1 ? t + dt : nil
        if spin == nil { body.zRotation = 0; body.run(.squash(base, amount: 0.16)); dip.velocity -= 120 }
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
        show(frames[blink > 0.8 ? 1 : 0]); if calm { return }
        drip -= dt; if drip <= 0 { drip = .random(in: 1.1 ... 2.6); dropped(CGPoint(x: .random(in: -110 ... 90), y: .random(in: 210 ... 380))) }
    }
}

/// Fades a figure towards grey and back while the phone of its player does not answer. The same grey as in the room.
private struct Absence {
    private var tint = 0.0
    mutating func step(_ n: SKSpriteNode, _ isAway: Bool, _ dt: Double) {
        let goal = isAway ? 0.75 : 0.0; guard abs(tint - goal) > 0.01 else { return }
        tint += (goal - tint) * min(1, dt * 6); if abs(tint - goal) <= 0.01 { tint = goal }
        n.color = Palette.hex(0x8C86B8); n.colorBlendFactor = CGFloat(tint)
    }
}

/// The one who always wins: the gull comes flying over the water, drops onto the post and eats fries on his back.
/// Art units; the point of the node is the top of the post.
final class FeastGull {
    let node = SKNode()
    private let body = Sprite.gullFly[0].node(), shadow = Sprite.titleShadow.node(scale: 0.8, z: -1)
    private var flight: Double?, escape: Double?, squash = Spring(0, frequency: 3.6, damping: 0.3), clock = 0.0, chew = 0.0, isIn = false
    var landed: @MainActor () -> Void = {}

    init() { body.isHidden = true; shadow.isHidden = true; shadow.alpha = 0.6; node.addChild(shadow); node.addChild(body) }
    func come(calm: Bool) {
        isIn = true; body.isHidden = false; shadow.isHidden = false
        if calm { body.show(Sprite.scoreboatGull[0]); body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { flight = 0; step(0, calm: false) }
    }
    func poke() { guard isIn, flight == nil, escape == nil else { return }; squash.velocity += 8; chew = 0 }
    /// The post is pulled away under him: he takes off, up and to the right.
    func flee() { if isIn { flight = nil; escape = 0; shadow.isHidden = true } }

    func step(_ dt: Double, calm: Bool) {
        guard isIn else { return }
        clock += dt
        if let t = escape {
            escape = t + dt; body.show(Sprite.gullFly[Int(clock * 16) % 4]); body.setScale(0.8); body.xScale = -0.8; body.zRotation = 0.2
            return body.position = CGPoint(x: 1500 * t * t + 260 * t, y: 40 + 700 * t + 900 * t * t)
        }
        if var t = flight {
            t += dt / 0.62; flight = t; let u = min(1, t), e = Ease.out(u) * 0.35 + u * 0.65
            body.position = CGPoint(x: 1050 * (1 - e), y: 120 + 330 * CGFloat(sin((1 - e) * 1.9)) - 90 * CGFloat(max(0, u - 0.8) / 0.2)); body.zRotation = CGFloat(0.25 * (1 - e)); body.setScale(0.8)
            body.show(Sprite.gullFly[Int(clock * 12) % 4]); shadow.alpha = CGFloat(0.6 * u * u)
            if t >= 1 { flight = nil; body.position = .zero; body.zRotation = 0; body.setScale(1); body.show(Sprite.scoreboatGull[1]); squash.velocity = 9; landed() }
            return
        }
        chew += dt
        if !calm { squash.step(dt); body.yScale = CGFloat(max(0.6, 1 - squash.value * 0.17) + sin(clock * 2.1) * 0.008); body.xScale = CGFloat(1 + squash.value * 0.12) }
        // a new chip, then some seconds of chewing with closed eyes
        let round = chew.truncatingRemainder(dividingBy: 3.4)
        body.show(Sprite.scoreboatGull[round < 1.1 ? 0 : Int(round * 3.6) % 2])
    }
}

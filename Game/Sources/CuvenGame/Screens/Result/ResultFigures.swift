import SpriteKit

/// The winner. He comes down onto the pier with a thud and dances: four pictures on the beat, and now and then he holds one of them.
/// Art units; the point of the node is the ground between his feet.
final class Dancer {
    let node = SKNode()
    private let body: SKSpriteNode, frames: [Sprite]
    private var fall: Double?, squash = Spring(0, frequency: 3.2, damping: 0.3), up = 0.0, speed = 0.0, clock = 0.0, rest = 0.0, isIn = false
    /// He touches the ground.
    var landed: @MainActor () -> Void = {}

    init(_ c: Chef) { frames = c.looks.win; body = frames[1].node(); body.isHidden = true; node.addChild(body) }

    func jumpIn(calm: Bool) {
        isIn = true; body.isHidden = false
        if calm { body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { fall = 0; body.position.y = 900 }
    }
    /// Somebody has poked him, or there is a reason to jump for joy.
    func cheer() { guard isIn, fall == nil else { return }; if up <= 0 { speed = 1150; squash.velocity -= 5 } }

    func step(_ dt: Double, calm: Bool) {
        guard isIn else { return }
        if var t = fall {
            t += dt / 0.3; fall = t; body.position.y = CGFloat(max(0, 1 - t * t)) * 900; body.show(frames[2])
            if t >= 1 { fall = nil; body.position.y = 0; body.show(frames[1]); squash.velocity = 9; rest = 0.22; landed() }
            return
        }
        guard !calm else { return }
        if speed != 0 || up > 0 { up += speed * dt; speed -= 4600 * dt; if up <= 0 { up = 0; speed = 0; squash.velocity += 6 } }
        squash.step(dt); body.position.y = CGFloat(up); body.yScale = CGFloat(max(0.6, 1 - squash.value * 0.16)); body.xScale = CGFloat(1 + squash.value * 0.13)
        if rest > 0 { rest -= dt; return }
        clock += dt
        // Four rounds of the dance, then he shows his burger for a moment.
        let beat = Int(clock * 8), round = beat % 19
        body.show(frames[round < 16 ? round % 4 : 1])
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
    /// He hits the sign; a drop falls off him (in the coordinates of `node`).
    var landed: @MainActor () -> Void = {}, dropped: @MainActor (CGPoint) -> Void = { _ in }

    /// `mine` = it is my shop that has gone under.
    init(_ c: Chef, mine: Bool) {
        frames = c.looks.lose; base = c == .granny ? 0.87 : 1
        house = (mine ? Sprite.wreckHome : .wreck).node(); sign = (mine ? Sprite.raftHome : .raft).node(z: 12); body = frames[0].node(scale: base, z: 13); body.isHidden = true
        seat = c == .cuven ? -40 : c == .granny ? -8 : 0
        node.addChild(house); raft.addChild(sign); raft.addChild(body); node.addChild(raft); node.addChild(water)
    }
    func plop(calm: Bool) {
        isIn = true; body.isHidden = false
        body.position = CGPoint(x: seat, y: calm ? 0 : 1000)
        if calm { body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { fall = 0 }
    }
    /// Poked: he shakes the water off like a wet dog.
    func poke() { guard isIn, fall == nil else { return }; shake.velocity += 40; dip.velocity -= 160; tilt.velocity += .random(in: 0 ... 1) > 0.5 ? 0.5 : -0.5; drip = 0.05 }

    func step(_ dt: Double, calm: Bool) {
        clock += dt
        if var t = fall {
            t += dt / 0.32; fall = t; body.position.y = CGFloat(max(0, 1 - t * t)) * 1000
            if t >= 1 { fall = nil; body.position.y = 0; body.run(.squash(base, amount: 0.24)); dip.velocity = -420; tilt.velocity = 0.55; landed() }
        }
        guard !calm else { return }
        dip.step(dt); tilt.step(dt); shake.step(dt)
        raft.position.y = CGFloat(min(9, dip.value + sin(clock * 1.5) * 4 - 1)); raft.zRotation = CGFloat(tilt.value * 0.16 + sin(clock * 1.1 + 1) * 0.011)
        water.position = CGPoint(x: CGFloat(sin(clock * 0.8)) * 7, y: CGFloat(sin(clock * 1.5 + 2)) * 2 + CGFloat(min(0, dip.value)) * 0.12)
        guard isIn, fall == nil else { return }
        body.position.x = seat + CGFloat(shake.value) * 7
        blink += dt; if blink > 1.15 { blink = .random(in: -1.2 ... 0) }                    // looks up sadly, closes his eyes now and then
        body.show(frames[blink > 0.8 ? 1 : 0])
        drip -= dt; if drip <= 0 { drip = .random(in: 1.1 ... 2.6); dropped(CGPoint(x: .random(in: -110 ... 90), y: .random(in: 210 ... 380))) }
    }
}

/// The one who always wins: the gull comes flying over the water, drops onto the post and eats fries on his back.
/// Art units; the point of the node is the top of the post.
final class FeastGull {
    let node = SKNode()
    private let body = Sprite.gullFly[0].node(), shadow = Sprite.titleShadow.node(scale: 0.8, z: -1)
    private var flight: Double?, squash = Spring(0, frequency: 3.6, damping: 0.3), clock = 0.0, chew = 0.0, isIn = false
    var landed: @MainActor () -> Void = {}

    init() { body.isHidden = true; shadow.isHidden = true; shadow.alpha = 0.6; node.addChild(shadow); node.addChild(body) }
    func come(calm: Bool) {
        isIn = true; body.isHidden = false; shadow.isHidden = false
        if calm { body.show(Sprite.scoreboatGull[0]); body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)) } else { flight = 0; step(0, calm: false) }
    }
    func poke() { guard isIn, flight == nil else { return }; squash.velocity += 8; chew = 0 }

    func step(_ dt: Double, calm: Bool) {
        guard isIn else { return }
        clock += dt
        if var t = flight {
            t += dt / 0.62; flight = t; let u = min(1, t), e = Ease.out(u) * 0.35 + u * 0.65
            body.position = CGPoint(x: 1050 * (1 - e), y: 120 + 330 * CGFloat(sin((1 - e) * 1.9)) - 90 * CGFloat(max(0, u - 0.8) / 0.2)); body.zRotation = CGFloat(0.25 * (1 - e)); body.setScale(0.8)
            body.show(Sprite.gullFly[Int(clock * 12) % 4]); shadow.alpha = CGFloat(0.6 * u * u)
            if t >= 1 { flight = nil; body.position = .zero; body.zRotation = 0; body.setScale(1); body.show(Sprite.scoreboatGull[1]); squash.velocity = 9; landed() }
            return
        }
        guard !calm else { return }
        squash.step(dt); chew += dt
        body.yScale = CGFloat(max(0.6, 1 - squash.value * 0.17) + sin(clock * 2.1) * 0.008); body.xScale = CGFloat(1 + squash.value * 0.12)
        // a new chip, then some seconds of chewing with closed eyes
        let round = chew.truncatingRemainder(dividingBy: 3.4)
        body.show(Sprite.scoreboatGull[round < 1.1 ? 0 : Int(round * 3.6) % 2])
    }
}

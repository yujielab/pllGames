import SpriteKit

/// The one who always wins: the gull drops onto the post like a stone and eats fries on his back. If somebody has worn a whole burger through the match, he comes earlier and carries that one off instead.
/// Art units; the point of the node is the top of the post.
final class FeastGull {
    private enum Act {
        case away, sits
        case drops(Double)
        /// Down to a head, `t` 0...1, and with the burger over to the post.
        case robs(Double, CGPoint), carries(Double, CGPoint)
        /// Seconds since he has begun to eat the burger.
        case dines(Double)
        case flees(Double)
    }
    let node = SKNode()
    private let body = Sprite.gullHover[0].node(), shadow = Sprite.titleShadow.node(scale: 0.8, z: -1)
    private var act = Act.away, loot: BurgerHead?, squash = Spring(0, frequency: 3.6, damping: 0.3), clock = 0.0, chew = 0.0, bites = 0
    /// He lands on the post; he has the burger in his claws; he takes a bite out of it, the last one is number 3.
    var landed: @MainActor () -> Void = {}, grabbed: @MainActor () -> Void = {}, bitten: @MainActor (Int) -> Void = { _ in }
    var isThere: Bool { if case .away = act { return false }; if case .flees = act { return false }; return true }
    /// He lies on the post and has nothing else to do.
    var isAtRest: Bool { if case .sits = act { return true }; return false }
    /// How far his crest sticks out above the post.
    static let high: CGFloat = 240
    /// From the middle of the flying picture down to his feet.
    private static let legs: CGFloat = 138

    init() { body.isHidden = true; shadow.isHidden = true; shadow.alpha = 0; node.addChild(shadow); node.addChild(body) }

    /// Straight down.
    func come(calm: Bool) {
        guard case .away = act else { return }
        appear(); if calm { settle(); body.alpha = 0; return body.run(.fadeIn(withDuration: 0.3)) }
        act = .drops(0); step(0, calm: false)
    }
    /// `head` = the place of the burger that he takes along, in the coordinates of `node`; `size` = its scale there.
    func rob(_ b: BurgerHead, at head: CGPoint, calm: Bool) {
        guard case .away = act else { return }
        appear(); b.zPosition = -0.5; loot = b
        if calm { act = .dines(0); body.alpha = 0; body.run(.fadeIn(withDuration: 0.3)); grab(at: .zero); return }
        act = .robs(0, head); step(0, calm: false)
    }
    private func appear() { body.isHidden = false; body.alpha = 1; shadow.isHidden = false; shadow.alpha = 0.6 }
    private func settle() { act = .sits; body.position = .zero; body.zRotation = 0; body.setScale(1); body.show(Sprite.scoreboatGull[1]) }
    private func grab(at p: CGPoint) { if let loot { loot.removeFromParent(); node.addChild(loot); loot.position = p }; grabbed() }
    func poke() { guard isAtRest else { return }; squash.velocity += 8; chew = 0 }
    /// The post is pulled away under him: he takes off, up and to the right.
    func flee() { if isThere { act = .flees(0); shadow.isHidden = true; loot?.removeFromParent(); loot = nil } }

    private func fly(_ p: CGPoint, tilt: Double, fast: Double = 14) { body.show(Sprite.gullHover[Int(clock * fast) % 2]); body.setScale(0.8); body.position = p; body.zRotation = CGFloat(tilt) }
    private func land() { settle(); squash.velocity = 9; landed() }

    func step(_ dt: Double, calm: Bool) {
        clock += dt; loot?.step(dt)
        switch act {
        case .away: return
        case .drops(var t):
            t += dt / 0.3; act = .drops(t); let u = min(1, t), p = CGPoint(x: 0, y: Self.legs + 900 * CGFloat(1 - u * u)); fly(p, tilt: 0); body.yScale = 0.8 * CGFloat(1 + 0.22 * u); body.xScale = 0.8 * CGFloat(1 - 0.1 * u); shadow.alpha = CGFloat(0.6 * u * u)
            if t >= 1 { land() }
        case .robs(var t, let head):
            t += dt / 0.3; act = .robs(t, head); let u = Ease.inOut(min(1, t)), claws = CGPoint(x: head.x, y: head.y + Self.legs + 70), from = CGPoint(x: claws.x + 700, y: claws.y + 620)
            fly(CGPoint(x: from.x + (claws.x - from.x) * CGFloat(u), y: from.y + (claws.y - from.y) * CGFloat(pow(u, 0.7))), tilt: 0.3 * (1 - u)); shadow.alpha = 0
            if t >= 1 { act = .carries(0, claws); grab(at: head) }
        case .carries(var t, let a):
            // too heavy: he sags first, then he flaps it over
            t += dt / 0.46; act = .carries(t, a); let u = Ease.inOut(min(1, t)), k = CGFloat(u), p = CGPoint(x: a.x * (1 - k), y: a.y * (1 - k) + (Self.legs + 70) * k + CGFloat(sin(u * .pi)) * 90 - CGFloat(sin(min(1, t * 3) * .pi)) * 46)
            fly(p, tilt: a.x > 0 ? 0.16 * sin(u * .pi) : -0.16 * sin(u * .pi), fast: 22); if a.x < 0 { body.xScale = -0.8 }
            loot?.position = CGPoint(x: p.x, y: p.y - Self.legs - 70); shadow.alpha = CGFloat(0.6 * u * u)
            if t >= 1 { act = .dines(0); body.zRotation = 0; body.setScale(1); squash.velocity = 7; bites = 0; landed() }
        case .dines(var t):
            t += dt; act = .dines(t)
            // three bites, then he puts the napkin away and burps
            let bite = Int(t / 0.34); body.show(Sprite.gullDine[0]); body.position = CGPoint(x: 34, y: 80); body.setScale(0.62)
            if bite > bites, bites < 3 { bites = bite; squash.velocity += 8; loot?.hop(0.3); bitten(bites); if bites >= 3 { loot?.removeFromParent(); loot = nil } }
            if let loot { loot.position = CGPoint(x: -84, y: 2); loot.zPosition = 1; loot.setScale(0.56 * CGFloat(1 - 0.24 * Double(bites))) }
            bounce(dt, calm, 0.62); if t > 1.7 { settle(); squash.velocity = 7 }
        case .flees(let t):
            act = .flees(t + dt); body.show(Sprite.gullFly[Int(clock * 16) % 4]); body.setScale(0.8); body.xScale = -0.8; body.zRotation = 0.2
            body.position = CGPoint(x: 1500 * t * t + 260 * t, y: 40 + 700 * t + 900 * t * t)
        case .sits:
            chew += dt; bounce(dt, calm, 1)
            // a new chip, then some seconds of chewing with closed eyes
            let round = chew.truncatingRemainder(dividingBy: 3.4)
            body.show(Sprite.scoreboatGull[round < 1.1 ? 0 : Int(round * 3.6) % 2])
        }
    }
    private func bounce(_ dt: Double, _ calm: Bool, _ k: CGFloat) {
        guard !calm else { return }
        squash.step(dt); body.yScale = k * CGFloat(max(0.6, 1 - squash.value * 0.17) + sin(clock * 2.1) * 0.008); body.xScale = k * CGFloat(1 + squash.value * 0.12)
    }
}

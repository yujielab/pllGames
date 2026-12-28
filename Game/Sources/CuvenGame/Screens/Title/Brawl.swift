import SpriteKit

/// The big cloud of dust in which the two are fighting: puffs that boil, and now and then something that looks out of it.
/// Units: art units, origin = middle of the cloud.
final class Brawl {
    let node = SKNode()
    private let puffs: [SKSpriteNode], guests: [SKSpriteNode]
    private let homes: [CGPoint] = [CGPoint(x: -150, y: -60), CGPoint(x: 150, y: -50), CGPoint(x: -100, y: 70), CGPoint(x: 100, y: 80), CGPoint(x: 0, y: 120), CGPoint(x: 0, y: -80), CGPoint(x: -40, y: 10), CGPoint(x: 60, y: 0)]
    private var size = Spring(0, frequency: 3, damping: 0.4), clock = 0.0, isOpen = false, beat = -1
    private static let burst = 0.4

    init() {
        guests = [Sprite.cuvenFacePanic.node(scale: 2), Sprite.gullDizzy[0].node(scale: 0.95), Sprite.swat[2].node(scale: 0.85), Sprite.stars[0].node(scale: 1.3)]
        puffs = (0 ..< 8).map { _ in Sprite.cloudDust[1].node() }
        for g in guests { g.isHidden = true; node.addChild(g) }
        for p in puffs { p.zPosition = 1; node.addChild(p) }
        node.isHidden = true
    }
    func open(at p: CGPoint) { node.position = p; node.isHidden = false; isOpen = true; clock = 0; beat = -1; size.jump(to: 0.2); size.goal = 1 }
    /// The cloud bursts: its puffs fly apart and get small.
    func close() { isOpen = false; clock = 0; guests.forEach { $0.isHidden = true } }
    func vanish() { isOpen = false; node.isHidden = true }

    func update(_ dt: Double) {
        guard !node.isHidden else { return }
        clock += dt; size.step(dt)
        if !isOpen, clock > Self.burst { node.isHidden = true; return }
        let t = isOpen ? 0 : clock / Self.burst, away = 1 + 1.7 * Ease.out(t)
        for (i, p) in puffs.enumerated() {
            let a = Double(i) * 2.4, h = homes[i]
            p.position = CGPoint(x: h.x * away + 26 * sin(clock * 17 + a) * (1 - t), y: h.y * away + (20 * cos(clock * 21 + a * 1.7) + 60 * t) * (1 - t))
            p.setScale((1.25 + 0.22 * sin(clock * 13 + a * 3)) * (1 - Ease.into(t))); p.zRotation = 0.2 * sin(clock * 9 + a) + (h.x < 0 ? 1.4 : -1.4) * t
        }
        node.setScale(max(0.05, size.value)); node.zRotation = 0.05 * sin(clock * 23)
        guard isOpen else { return }
        let b = Int(clock / 0.3); guard b != beat else { return }
        beat = b; guests.forEach { $0.isHidden = true }
        let g = guests[b % guests.count], side: Double = b % 2 == 0 ? -1 : 1
        let at = [CGPoint(x: -120, y: 60), CGPoint(x: 110, y: 70), CGPoint(x: -60, y: 100), CGPoint(x: 0, y: 230)][b % guests.count]
        g.isHidden = false; g.position = at; g.zRotation = side * 0.25
        g.run(.sequence([SKAction.moveBy(x: at.x * 0.5, y: 120, duration: 0.1).eased(Ease.out), .wait(forDuration: 0.09), SKAction.moveBy(x: -at.x * 0.5, y: -140, duration: 0.1).eased(Ease.into)]), withKey: "peep")
    }
}

import SpriteKit

/// The big cloud of dust in which the two are fighting. Somebody looks out of it now and then, and every blow is heard in the frame in which he is fully out.
/// The last one who looks out is a fish that was never in this fight. Then the cloud holds its breath, and bursts.
/// Units: art units, origin = middle of the cloud.
final class Brawl {
    let node = SKNode()
    /// Who looks out, and what that sounds like.
    private struct Guest { let node: SKSpriteNode, sound: String, volume: Double, rate: Double }
    /// One look out of the cloud: when it begins, who, and where.
    private struct Peep { let start: Double, guest: Int, at: CGPoint; var isHeard = false }
    private let puffs: [SKSpriteNode], guests: [Guest], services: any Services
    private let homes: [CGPoint] = [CGPoint(x: -150, y: -60), CGPoint(x: 150, y: -50), CGPoint(x: -100, y: 70), CGPoint(x: 100, y: 80), CGPoint(x: 0, y: 120), CGPoint(x: 0, y: -80), CGPoint(x: -40, y: 10), CGPoint(x: 60, y: 0)]
    /// `boil` is the clock of the puffs: it stands still while the cloud holds its breath.
    private var size = Spring(0, frequency: 3, damping: 0.4), clock = 0.0, boil = 0.0, isOpen = false, plan: [Peep] = [], shown = -1
    private static let burst = 0.4, out = 0.1
    /// Seconds from the opening until nobody looks out any more, and until it bursts.
    static let breath = 1.44, bang = 1.7

    init(_ s: any Services) {
        services = s
        guests = [
            Guest(node: Sprite.cuvenFacePanic.node(scale: 2), sound: "press_0", volume: 0.45, rate: 1.2), Guest(node: Sprite.gullDizzy[0].node(scale: 0.95), sound: "gull_swat", volume: 0.45, rate: 1.1),
            Guest(node: Sprite.swat[2].node(scale: 0.85), sound: "press_1", volume: 0.45, rate: 1.1), Guest(node: Sprite.stars[0].node(scale: 1.3), sound: "press_0", volume: 0.45, rate: 1.35),
            Guest(node: Sprite.fishFly[0].node(scale: 0.8), sound: "fish_slap", volume: 0.5, rate: 1.2),
        ]
        puffs = (0 ..< 8).map { _ in Sprite.cloudDust[1].node() }
        for g in guests { g.node.isHidden = true; node.addChild(g.node) }
        for p in puffs { p.zPosition = 1; node.addChild(p) }
        node.isHidden = true
    }
    func open(at p: CGPoint) {
        node.position = p; node.isHidden = false; isOpen = true; clock = 0; boil = 0; shown = -1; size.jump(to: 0.2); size.goal = 1
        // The first four change places, the blows come faster and faster, the fish is always last.
        let left = CGPoint(x: -120, y: 60), right = CGPoint(x: 110, y: 70), top = CGPoint(x: 0, y: 190), order = [0, 1, 2, 3].shuffled()
        plan = zip([0.12, 0.42, 0.68, 0.9], order).enumerated().map { i, p in Peep(start: p.0, guest: p.1, at: p.1 == 3 ? top : i % 2 == 0 ? left : right) }
        plan += [Peep(start: 1.08, guest: order[3] == 0 ? 1 : 0, at: right), Peep(start: 1.24, guest: 4, at: CGPoint(x: -20, y: 130))]
    }
    /// The cloud bursts: its puffs fly apart and get small.
    func close() { isOpen = false; clock = 0; guests.forEach { $0.node.isHidden = true } }
    func vanish() { isOpen = false; node.isHidden = true }

    func update(_ dt: Double) {
        guard !node.isHidden else { return }
        clock += dt; size.step(dt); if !isOpen || clock < Self.breath { boil += dt }
        if !isOpen, clock > Self.burst { node.isHidden = true; return }
        let t = isOpen ? 0 : clock / Self.burst, away = 1 + 1.7 * Ease.out(t)
        for (i, p) in puffs.enumerated() {
            let a = Double(i) * 2.4, h = homes[i]
            p.position = CGPoint(x: h.x * away + 26 * sin(boil * 17 + a) * (1 - t), y: h.y * away + (20 * cos(boil * 21 + a * 1.7) + 60 * t) * (1 - t))
            p.setScale((1.25 + 0.22 * sin(boil * 13 + a * 3)) * (1 - Ease.into(t))); p.zRotation = 0.2 * sin(boil * 9 + a) + (h.x < 0 ? 1.4 : -1.4) * t
        }
        node.setScale(max(0.05, size.value)); node.zRotation = 0.05 * sin(boil * 23)
        guard isOpen, let i = plan.lastIndex(where: { clock >= $0.start }) else { return }
        let p = plan[i], g = guests[p.guest], side: Double = p.at.x < 0 ? -1 : 1
        if i != shown {
            guests.forEach { $0.node.isHidden = true }; shown = i
            g.node.isHidden = false; g.node.position = p.at; g.node.zRotation = side * 0.25; g.node.removeAllActions()
            g.node.run(.sequence([SKAction.moveBy(x: p.at.x * 0.5, y: 110, duration: Self.out).eased(Ease.out), .wait(forDuration: 0.05), SKAction.moveBy(x: -p.at.x * 0.5, y: -130, duration: 0.07).eased(Ease.into), .hide()]))
        }
        if !p.isHeard, clock >= p.start + Self.out { plan[i].isHeard = true; services.play(g.sound, volume: g.volume, rate: g.rate, pan: 0) }
    }
}

import CuvenCore
import SpriteKit

/// The rival's shop: five pictures from dry to drowned. It stands on stilts until the water lifts it; from then on it bobs and leans, until the big wave takes it.
final class BayShop {
    let node = SKNode()
    let cook: BayCook, shutter = BayShutter(), spray = Splashes()
    /// His own burger in his face. What flies off when the house breaks, and one hears it crack.
    let splat = Splat(), bits = Splinters()
    final var cracks: () -> Void = {}
    /// The burger he is building, and his lucky ducks on the other half of the sill.
    let sill = BaySill(), ducks = BayDucks()
    /// All painted pictures of the house: they take their colour from the light on the pier.
    var walls: [SKSpriteNode] { houses + ledges + shutter.walls }
    /// 0 dry ... 4 only roof and window above the water.
    private(set) var stage = 0
    private let hull = SKNode(), houses = [Sprite.shop[0].node(), Sprite.shop[0].node(z: 0.1)], ledges = [Sprite.shopLedge[0].node(z: 3), Sprite.shopLedge[0].node(z: 3.1)]
    private let smoke = Chimney()
    /// Seconds since the water fell below the picture that is shown. The sea remembers: it comes at once and goes late. But when it is on my side of the bay he is soon dry.
    private var ebb = 0.0
    /// The next picture comes when the splash stands highest: how long that still takes, and which one it is.
    private var next: (after: Double, stage: Int)?, isCalm = false
    /// How far the next picture has come over the old one, in the calm version.
    private var change = 1.0, time = 0.0, afloat = Spring(0, frequency: 0.6, damping: 0.8), bob = Spring(0, frequency: 1.25, damping: 0.2), lean = Spring(0, frequency: 0.95, damping: 0.18), depth = Spring(0, frequency: 0.7, damping: 0.6)
    /// It lies in the mouth of the big wave.
    private var isCaught = false

    init(_ c: Chef) {
        cook = BayCook(c); node.addChild(smoke.node); node.addChild(hull); node.addChild(spray.node); node.addChild(bits.node); smoke.node.zPosition = -1; spray.node.zPosition = 6; bits.node.zPosition = 6.5
        for n in houses + ledges { hull.addChild(n) }; for n in [houses[1], ledges[1]] { n.isHidden = true }
        cook.node.zPosition = 1; hull.addChild(cook.node); splat.node.zPosition = 1.5; hull.addChild(splat.node); shutter.node.zPosition = 2; hull.addChild(shutter.node); sill.node.zPosition = 3.5; hull.addChild(sill.node); ducks.node.zPosition = 3.4; hull.addChild(ducks.node); cook.spill.zPosition = 4; hull.addChild(cook.spill); shutter.dress(.shop[0])
    }
    /// The colour of the hour, for the water at his window.
    var light = SKColor.white { didSet { spray.light = light; cook.spill.color = light; cook.spill.colorBlendFactor = 1 } }
    /// Something hits the house: a swell, a splash, a prank.
    func hit(_ power: Double) { bob.velocity += 46 * power; lean.velocity += (Bool.random() ? 1 : -1) * 0.2 * power }
    /// The shutter goes down or up. The cook ducks first, and comes back when there is room for him.
    func shut(_ on: Bool) { shutter.close(on); if on { cook.isDucked = true } }
    /// Water shoots up along its front, `x` from -1 to 1.
    func splash(_ x: CGFloat, scale: CGFloat, after d: Double = 0) { spray.play(at: CGPoint(x: x * 290, y: Self.surface[stage] - 36), scale: scale, after: d) }
    /// The mouth of the big wave comes up round it and lifts the wreck out of the water.
    func scoop() { isCaught = true; shutter.close(false); cook.isDucked = false; wear(.shopWreck, nil); bob.value = -34; bob.velocity = 420 }
    /// The last water comes at once: it lies there up to its roof, or stands dry. Whoever calls this hides the change behind a splash.
    func settle(isWreck: Bool) { let s = isWreck ? 4 : 0; if s != stage { breaks(to: s) } }
    /// From one frame to the next: a jolt and not a fade. When the water takes a part of the house with it, wood cracks and bits of it fly.
    private func breaks(to s: Int) {
        let isUp = s > stage; stage = s; next = nil; ebb = 0; wear(.shop[s], .shopLedge[s]); guard isUp, s > 1 else { return }
        cracks(); if !isCalm { hit(1.4); bits.fly() }
    }
    private func wear(_ house: Sprite, _ ledge: Sprite?) {
        change = 1; for n in houses { n.show(house); n.alpha = 1 }; for n in ledges { if let l = ledge { n.show(l) }; n.alpha = 1 }; ledges[0].isHidden = ledge == nil; houses[1].isHidden = true; ledges[1].isHidden = true; shutter.dress(house)
    }
    /// The mouth is shut.
    func leave() { hull.isHidden = true; smoke.node.isHidden = true; shutter.hung.isHidden = true }

    /// Upper limits of the stages. The water must pass one clearly before the picture changes.
    private static let steps = [0.1, 0.32, 0.56, 0.8]
    /// Height of the water at the front wall, above the sill.
    private static let surface: [CGFloat] = [-70, -31, -13, 19, 42]

    func update(_ dt: Double, tide: Double, heave: Double, act: Act, isCalm: Bool) {
        time += dt; self.isCalm = isCalm; if !isCaught { flow(dt, tide) }; bits.update(dt)
        let low = stage == 0 ? 0 : Self.steps[stage - 1], high = stage == 4 ? 1 : Self.steps[stage]
        afloat.goal = [0, 0.18, 0.55, 0.85, 1][stage]; depth.goal = stage < 2 ? 0 : 9 * Ease.ramp(tide, low, high); let f = afloat.step(dt) * heave, d = depth.step(dt)
        let rock = isCalm ? 0 : f * (3.4 * sin(time * 1.45) + 1.8 * sin(time * 2.7 + 1)) + bob.step(dt), turn = isCalm ? 0 : f * 0.013 * sin(time * 0.95 + 0.6) + 0.03 * lean.step(dt)
        hull.position.y = rock - d; hull.zRotation = turn; shutter.hung.position = hull.position; shutter.hung.zRotation = turn
        if !shutter.isDown, shutter.closed < 0.3 { cook.isDucked = false }
        cook.isWet = stage >= 2; cook.update(dt, act: act, isCalm: isCalm); cook.node.zPosition = cook.isOutside ? 3.6 : 1
        let half: CGFloat = cook.plate.at.x < 0 ? -1 : 1, sea = stage > 2 ? Self.surface[stage] : nil
        for n in [sill.node, ducks.node] { n.position.x = (n === sill.node ? 104 : -58) * half; n.isHidden = shutter.closed > 0.6 }; sill.update(dt, water: sea, isCalm: isCalm); ducks.update(dt, side: -half, water: sea, isCalm: isCalm); cook.spill.isHidden = cook.spill.isHidden || isCaught || shutter.closed > 0.6; cook.node.isHidden = shutter.closed > 0.6
        shutter.update(dt, isCalm: isCalm); spray.update(dt); splat.update(dt)
        smoke.update(dt, at: hull.convert(Self.pipe[stage], to: node), isOn: !isCaught && shutter.closed == 0)
    }
    private static let pipe = [CGPoint(x: 216, y: 336), CGPoint(x: 216, y: 336), CGPoint(x: 212, y: 338), CGPoint(x: 242, y: 312), CGPoint(x: 161, y: 376)]

    // MARK: Rising water

    private func flow(_ dt: Double, _ tide: Double) {
        if let n = next { next?.after -= dt; if n.after <= dt { breaks(to: n.stage) }; return }
        let up = Self.steps.count { tide > $0 + 0.025 }, down = Self.steps.count { tide > $0 - 0.025 }
        if change >= 1 {
            let goal = max(up, min(down, stage)); ebb = goal < stage ? ebb + dt : 0
            if goal > stage { turn(to: stage + 1) } else if ebb > (tide < -0.12 ? 0.9 : 8) { ebb = 0; turn(to: stage - 1) }
        }
        guard change < 1 else { return }
        // the calm version: the new picture comes over the old one, then the old one goes, so that the sky never shines through
        change = min(1, change + dt / 0.6); let a = Ease.ramp(change, 0, 0.55), b = 1 - Ease.ramp(change, 0.5, 1); houses[1].alpha = a; ledges[1].alpha = a; houses[0].alpha = b; ledges[0].alpha = b
        if change == 1 { houses[0].show(.shop[stage]); ledges[0].show(.shopLedge[stage]); for n in houses + ledges { n.alpha = 1 }; houses[1].isHidden = true; ledges[1].isHidden = true }
    }
    private func turn(to s: Int) {
        guard isCalm else { next = (0.12, s); hit(1.1); splash(-0.6, scale: 0.6); splash(0.02, scale: 0.66, after: 0.02); splash(0.6, scale: 0.56, after: 0.05); return }
        stage = s; change = 0; houses[1].show(.shop[s]); ledges[1].show(.shopLedge[s]); for n in [houses[1], ledges[1]] { n.isHidden = false; n.alpha = 0 }
        shutter.dress(.shop[s])
    }
}

/// Small clouds from the stove pipe. They grow and drift away with the wind.
final class Chimney {
    let node = SKNode()
    private var puffs: [(node: SKSpriteNode, time: Double, from: CGPoint)] = [], wait = 0.0
    private static let life = 3.4
    init() { for i in 0 ..< 4 { let n = Sprite.cloud[i % 3].node(); n.isHidden = true; node.addChild(n); puffs.append((n, Self.life, .zero)) } }
    func update(_ dt: Double, at p: CGPoint, isOn: Bool) {
        wait -= dt; if isOn, wait <= 0, let i = puffs.firstIndex(where: { $0.time >= Self.life }) { wait = .random(in: 0.7 ... 1.3); puffs[i].time = 0; puffs[i].from = p }
        for i in puffs.indices where puffs[i].time < Self.life {
            puffs[i].time += dt; let q = puffs[i], t = q.time / Self.life, n = q.node; n.isHidden = t >= 1
            n.position = CGPoint(x: q.from.x + 70 * t * t + 6 * sin(q.time * 2 + Double(i)), y: q.from.y + 8 + 62 * Ease.out(t)); n.setScale(0.045 + 0.15 * Ease.out(t)); n.alpha = min(1, t * 9) * (1 - Ease.ramp(t, 0.45, 1)) * 0.9
        }
    }
}

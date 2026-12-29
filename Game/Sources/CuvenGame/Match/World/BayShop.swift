import CuvenCore
import SpriteKit

/// The rival's shop: five pictures from dry to drowned. It stands on stilts until the water lifts it; from then on it bobs, leans and sinks.
final class BayShop {
    let node = SKNode()
    let cook: BayCook, shutter = BayShutter(), spray = Splashes()
    /// His own burger in his face.
    let splat = Splat()
    /// 0 dry ... 4 only roof and window above the water.
    private(set) var stage = 0
    private let hull = SKNode(), houses = [Sprite.shop[0].node(), Sprite.shop[0].node(z: 0.1)], ledges = [Sprite.shopLedge[0].node(z: 3), Sprite.shopLedge[0].node(z: 3.1)]
    /// For the end stage 4 comes in two parts, so that the house can go down behind the water.
    private let wreck = Wreck(), flood = Sprite.shopFlood.node(z: 5), smoke = Chimney(), breath = Bubbles()
    private var change = 1.0, time = 0.0, afloat = Spring(0, frequency: 0.6, damping: 0.8), bob = Spring(0, frequency: 1.25, damping: 0.2), lean = Spring(0, frequency: 0.95, damping: 0.18), depth = Spring(0, frequency: 0.7, damping: 0.6)
    /// Seconds since it was lost.
    private var lost: Double?

    init(_ c: Chef) {
        cook = BayCook(c); node.addChild(smoke.node); node.addChild(hull); node.addChild(flood); node.addChild(breath.node); node.addChild(spray.node); smoke.node.zPosition = -1; breath.node.zPosition = 5.5; spray.node.zPosition = 6
        for n in houses + ledges + [wreck.node] { hull.addChild(n) }; for n in [houses[1], ledges[1], wreck.node, flood] { n.isHidden = true }
        cook.node.zPosition = 1; hull.addChild(cook.node); splat.node.zPosition = 1.5; hull.addChild(splat.node); shutter.node.zPosition = 2; hull.addChild(shutter.node); cook.spill.zPosition = 4; hull.addChild(cook.spill); shutter.dress(.shop[0])
    }
    /// Something hits the house: a swell, a splash, a prank.
    func hit(_ power: Double) { bob.velocity += 46 * power; lean.velocity += (Bool.random() ? 1 : -1) * 0.2 * power }
    /// The shutter goes down or up. The cook ducks first, and comes back when there is room for him.
    func shut(_ on: Bool) { shutter.close(on); if on { cook.isDucked = true } }
    /// Water shoots up along its front, `x` from -1 to 1.
    func splash(_ x: CGFloat, scale: CGFloat, after d: Double = 0) { spray.play(at: CGPoint(x: x * 290, y: Self.surface[stage] - 36), scale: scale, after: d) }
    /// The end: it goes down behind the water, in three gulps, until only the chimney looks out.
    func goDown() {
        lost = 0; stage = 4; change = 1; shutter.close(false); cook.isDucked = false
        for n in houses + ledges { n.isHidden = true }; wreck.node.isHidden = false; flood.isHidden = false
    }

    /// Upper limits of the stages. The water must pass one clearly before the picture changes.
    private static let steps = [0.1, 0.32, 0.56, 0.8]
    /// Height of the water at the front wall, above the sill.
    private static let surface: [CGFloat] = [-70, -31, -13, 19, 42]

    func update(_ dt: Double, tide: Double, heave: Double, act: Act, isCalm: Bool) {
        time += dt; if lost == nil { flow(dt, tide, isCalm) }
        let low = stage == 0 ? 0 : Self.steps[stage - 1], high = stage == 4 ? 1 : Self.steps[stage]
        afloat.goal = [0, 0.18, 0.55, 0.85, 1][stage]; depth.goal = stage < 2 ? 0 : 9 * Ease.ramp(tide, low, high); let f = afloat.step(dt) * heave, d = depth.step(dt)
        let rock = isCalm ? 0 : f * (3.4 * sin(time * 1.45) + 1.8 * sin(time * 2.7 + 1)) + bob.step(dt), turn = isCalm ? 0 : f * 0.013 * sin(time * 0.95 + 0.6) + 0.03 * lean.step(dt)
        hull.position.y = rock - d; hull.zRotation = turn
        if !shutter.isDown, shutter.closed < 0.3 { cook.isDucked = false }
        cook.isWet = stage >= 2; cook.update(dt, act: act, isCalm: isCalm); cook.spill.isHidden = cook.spill.isHidden || shutter.closed > 0.6; cook.node.isHidden = shutter.closed > 0.6
        shutter.update(dt, isCalm: isCalm); spray.update(dt); splat.update(dt); breath.update(dt)
        smoke.update(dt, at: hull.convert(Self.pipe[stage], to: node), isOn: lost == nil && shutter.closed == 0)
        if let t = lost { lost = t + dt; sink(t, rock) }
    }
    private static let pipe = [CGPoint(x: 216, y: 336), CGPoint(x: 216, y: 336), CGPoint(x: 212, y: 338), CGPoint(x: 242, y: 312), CGPoint(x: 161, y: 376)]

    // MARK: Rising water

    private func flow(_ dt: Double, _ tide: Double, _ isCalm: Bool) {
        let up = Self.steps.count { tide > $0 + 0.025 }, down = Self.steps.count { tide > $0 - 0.025 }
        if change >= 1 { let next = max(up, min(down, stage)); if next != stage { turn(to: next > stage ? stage + 1 : stage - 1, isCalm) } }
        guard change < 1 else { return }
        // quickly, under the splashes: the new picture comes over the old one, then the old one goes, so that the sky never shines through
        change = min(1, change + dt / (isCalm ? 0.6 : 0.26)); let a = Ease.ramp(change, 0, 0.55), b = 1 - Ease.ramp(change, 0.5, 1); houses[1].alpha = a; ledges[1].alpha = a; houses[0].alpha = b; ledges[0].alpha = b
        if change == 1 { houses[0].show(.shop[stage]); ledges[0].show(.shopLedge[stage]); for n in houses + ledges { n.alpha = 1 }; houses[1].isHidden = true; ledges[1].isHidden = true }
    }
    private func turn(to s: Int, _ isCalm: Bool) {
        stage = s; change = 0; houses[1].show(.shop[s]); ledges[1].show(.shopLedge[s]); for n in [houses[1], ledges[1]] { n.isHidden = false; n.alpha = 0 }
        shutter.dress(.shop[s]); if isCalm { return }
        hit(1.1); splash(-0.62, scale: 0.46); splash(0.5, scale: 0.4, after: 0.07); if s == 2 { splash(0, scale: 0.42, after: 0.03) }
    }

    // MARK: Going down

    private func sink(_ t: Double, _ rock: CGFloat) {
        let gulps = 52 * Ease.back(Ease.ramp(t, 0.16, 0.5), 1.2) + 56 * Ease.back(Ease.ramp(t, 0.72, 1.1), 1.2) + 78 * Ease.inOut(Ease.ramp(t, 1.3, 2.1)), last = Ease.ramp(t, 1.2, 2.2)
        hull.position = CGPoint(x: 5 * sin(t * 9) * (1 - Ease.ramp(t, 0.2, 1)), y: rock * 0.5 - gulps); hull.zRotation = 0.05 * sin(t * 2.4) * (1 - last) - 0.09 * Ease.inOut(last); wreck.dive(gulps)
        flood.position.y = 2.5 * sin(t * 2.6); breath.isOn = t > 0.3; breath.reach = 0.35 + 0.65 * last
    }
}

/// The house in slices. A slice that is far enough under water is taken away, because the painted water is not quite opaque.
private final class Wreck {
    let node = SKNode()
    private var slices: [(node: SKSpriteNode, top: CGFloat)] = []
    init() {
        let s = Sprite.shopWreck, foot = s.anchor.y * s.height, cuts = [0, foot + 26, foot + 90, foot + 160, s.height]
        for i in 0 ..< 4 {
            let y = cuts[i], h = cuts[i + 1] - y, n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0, y: y / s.height, width: 1, height: h / s.height), in: s.texture), size: CGSize(width: s.width, height: h))
            n.anchorPoint = CGPoint(x: s.anchor.x, y: 0); n.position.y = y - foot; node.addChild(n); slices.append((n, cuts[i + 1] - foot))
        }
    }
    func dive(_ depth: CGFloat) { for s in slices { s.node.isHidden = s.top - depth < -26 } }
}

/// Small clouds from the stove pipe. They grow and drift away with the wind.
private final class Chimney {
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

/// Air that comes up where the shop goes down.
private final class Bubbles {
    let node = SKNode()
    var isOn = false, reach = 0.4
    private var list: [(node: SKSpriteNode, time: Double, life: Double)] = []
    init() { for _ in 0 ..< 14 { let n = Sprite.bubble.node(); n.isHidden = true; node.addChild(n); list.append((n, -.random(in: 0 ... 0.6), 0.6)) } }
    func update(_ dt: Double) {
        guard isOn else { return }
        for i in list.indices {
            list[i].time += dt; let l = list[i], n = l.node
            if l.time > l.life { list[i].time = -.random(in: 0 ... 0.35); list[i].life = .random(in: 0.35 ... 0.8); n.position = CGPoint(x: .random(in: -150 ... 150) * reach, y: .random(in: -40 ... 6)); n.setScale(.random(in: 0.3 ... 0.95)) }
            n.isHidden = l.time < 0 || l.time > l.life; n.position.y += 52 * dt
        }
    }
}

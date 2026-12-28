import CuvenCore
import SpriteKit

/// One of the four places on the iron: patty, fat, steam, flagpole and the gloved hand that smashes and flips.
/// It draws whatever the kitchen says about this place; only bouncing and swinging is its own.
final class GriddleSpot {
    let node = SKNode()
    /// The hand lies over all four places.
    let hand = Sprite.spatulaFlip[0].node(z: 14)
    private let shadow = Sprite.meatShadow.node(z: 1), meat = Sprite.meatRaw.node(z: 2), crust = Sprite.meatSear.node(z: 2.1)
    private let fat = Sprite.sizzle[0].node(z: 2.2), steam = Sprite.steam[0].node(at: CGPoint(x: 0, y: 36), z: 8)
    private let pole = Sprite.pole.node(at: CGPoint(x: 116, y: -34), z: 5), pennant = Sprite.pennant[0].node(z: 5.2), star = Sprite.starHit.node(z: 5.1)
    private var time: Double, squash = Spring(1, frequency: 4.2, damping: 0.32), slap = Spring(0, frequency: 5, damping: 0.25), glow = Spring(0, frequency: 3, damping: 0.7), lean = Spring(0, frequency: 6, damping: 0.2)
    private var before: Kitchen.Patty.Stage?, leaving = 0.0

    init(seed: Double) {
        time = seed
        for n in [shadow, meat, crust, fat, steam, pole, star, pennant] { node.addChild(n) }
        star.position = CGPoint(x: 91, y: 43)
    }

    // MARK: Answers to events

    /// The flag has reached the star.
    func call() { glow.goal = 1; glow.velocity = 14; slap.velocity = 26 }
    /// The finger came too early or too late.
    func refuse() { lean.velocity = 5; squash.velocity = 1.6 }

    // MARK: Every frame

    func update(_ dt: Double, _ patty: Kitchen.Patty?, _ g: Rules.Griddle) {
        time += dt
        for s in [\GriddleSpot.squash, \.slap, \.glow, \.lean] { self[keyPath: s].step(dt) }
        if patty?.stage != before { changed(to: patty?.stage) }
        flag(patty, g)
        leaving = max(0, leaving - dt)
        hand.isHidden = true; meat.isHidden = patty == nil; shadow.isHidden = patty == nil; crust.isHidden = true; fat.isHidden = true; steam.isHidden = true
        guard let p = patty else { return }
        meat.position = .zero; meat.zRotation = lean.value * 0.16; shadow.setScale(1); shadow.alpha = 1
        switch p.stage {
        case .pressing: press(p.age / (Double(g.press) / 1000))
        case .flipping: flip(p.age)
        case .first, .second: cook(p, g)
        case .charcoal: meat.show(.meatBurnt); smoke(1)
        }
        meat.xScale = 2 - squash.value; meat.yScale = squash.value
        crust.position = meat.position; crust.zRotation = meat.zRotation; crust.xScale = meat.xScale; crust.yScale = meat.yScale
        if leaving > 0 { let t = 1 - leaving / 0.16; hand.isHidden = false; hand.show(Sprite.spatulaFlip[4]); hand.position = CGPoint(x: node.position.x - 150 * t, y: node.position.y - 110 * t); hand.alpha = 1 - t * t }
    }
    private func changed(to s: Kitchen.Patty.Stage?) {
        if before == .pressing, s == .first { squash.value = 0.78; squash.velocity = 2; leaving = 0.16 }
        if before == .flipping, s == .second { squash.value = 0.7; squash.velocity = 3; leaving = 0.16 }
        if s != .first, s != .second { glow.goal = 0 }
        before = s
    }
    /// A ball drops, the turner comes down on it. `t` 0...1.
    private func press(_ t: Double) {
        if t < 0.26 { let f = t / 0.26; meat.show(.meatBall); meat.position.y = 210 * (1 - f * f); shadow.setScale(0.5 + 0.5 * f); shadow.alpha = f; return }
        meat.isHidden = true; shadow.isHidden = true
        hand.isHidden = false; hand.alpha = 1; hand.position = node.position
        hand.show(Sprite.spatulaPress[t < 0.4 ? 0 : t < 0.52 ? 1 : t < 0.88 ? 2 : 3])
    }
    /// The hand throws the patty up; it turns over and slaps down 0.42 s after the tap.
    private func flip(_ age: Double) {
        let t = Ease.clamp((age - 0.08) / 0.34), up = 4 * t * (1 - t)
        meat.show(Sprite.meatFlip[min(4, Int(t * 5))]); meat.position.y = 170 * up
        shadow.setScale(1 - 0.35 * up); shadow.alpha = 1 - 0.5 * up
        hand.isHidden = age > 0.42; hand.alpha = 1; hand.position = node.position; hand.show(Sprite.spatulaFlip[min(4, Int(age * 12))])
    }
    private func cook(_ p: Kitchen.Patty, _ g: Rules.Griddle) {
        let side = Double(g.side) / 1000, f = p.age / side, isFirst = p.stage == .first
        let late = isFirst ? Ease.ramp(p.age, side + 0.6, side + Double(g.dark) / 1000) : Ease.ramp(p.age, side + Double(g.rest) / 1000, side + Double(g.burnt) / 1000)
        meat.show(late > 0 ? (isFirst ? .meatSear : .meatDone) : isFirst ? .meatRaw : .meatTurned)
        crust.isHidden = false; crust.show(late > 0 ? .meatDark : isFirst ? .meatSear : .meatDone); crust.alpha = late > 0 ? min(1, late * 1.6) : Ease.ramp(f, 0.35, 0.86)
        fat.isHidden = false; fat.show(Sprite.sizzle[Int(time * 12) % 4]); fat.alpha = 0.55 + 0.45 * Ease.ramp(f, 0.1, 0.7)
        if late > 0.5 { smoke(late) } else if f > 0.45 { steam.isHidden = false; steam.show(Sprite.steam[Int(time * 6) % 4]); steam.setScale(1); steam.alpha = 0.85 * Ease.ramp(f, 0.45, 0.8) }
    }
    private func smoke(_ strength: Double) { steam.isHidden = false; steam.show(Sprite.smoke[Int(time * 8) % 4]); steam.alpha = Ease.ramp(strength, 0.45, 0.8); steam.setScale(0.8 + 0.2 * strength) }
    /// The pennant climbs to the star, waits there as long as nothing is lost, then goes on to the top of the pole.
    private func flag(_ p: Kitchen.Patty?, _ g: Rules.Griddle) {
        var level = 0.0
        if let p, p.stage == .first || p.stage == .second {
            let side = Double(g.side) / 1000, hold = Double(p.stage == .first ? g.perfect : g.rest) / 1000, end = Double(p.stage == .first ? g.dark : g.burnt) / 1000
            level = 0.66 * min(1, p.age / side) + 0.34 * Ease.ramp(p.age, side + hold, side + end)
            if p.age > side + hold { glow.goal = 0 }
        }
        pennant.position = CGPoint(x: 116, y: -34 + 24 + 80 * level)
        pennant.show(Sprite.pennant[Int(time * (level > 0 ? 9 : 4)) % 4]); pennant.zRotation = slap.value * 0.09 - (level > 0 ? 0 : 0.5); pennant.xScale = 1 + abs(slap.value) * 0.05
        let g = max(0, glow.value); star.isHidden = g < 0.02; star.alpha = min(1, g); star.setScale((0.4 + 0.6 * g) * (1 + 0.06 * sin(time * 16) * g))
    }
}

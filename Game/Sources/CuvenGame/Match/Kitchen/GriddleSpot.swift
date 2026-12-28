import CuvenCore
import SpriteKit

/// One of the four places on the iron: patty, fat, steam and smoke, its flag, and the hands that smash, flip and take off.
/// What lies here and how far it is comes from the kitchen in every frame; only bouncing, trembling and fading belong to this class.
final class GriddleSpot {
    /// What can be heard and felt here, said in the frame of contact.
    enum Cue { case drop, press, smash, scrape, slap, toss, ash }
    let node = SKNode(), flag: Flagpole
    /// The hands lie over all four places.
    let hands = [CookHand(), CookHand()]
    var cue: (Cue) -> Void = { _ in }
    private let shadow = Sprite.meatShadow.node(z: 1), halo = Sprite.floatGlow.node(z: 0.5), meat = Sprite.meatRaw.node(z: 2), crust = Sprite.meatSear.node(z: 2.1), fat = Sprite.sizzle[0].node(z: 2.2)
    private let steam = Sprite.steam[0].node(at: CGPoint(x: 0, y: 36), z: 8), fume = Sprite.smoke[0].node(at: CGPoint(x: 0, y: 30), z: 8.1)
    private var time: Double, squash = Spring(1, frequency: 4.4, damping: 0.26), lean = Spring(0, frequency: 6, damping: 0.18), hop = Faller(gravity: 2600, bounce: 0.3), nextHop = 0.0
    private var hot = Spring(0, frequency: 1.2, damping: 1), sooty = Spring(0, frequency: 1.2, damping: 1), bright = Spring(0, frequency: 2, damping: 0.8)
    /// The lesson wants the player to look here.
    var isWanted = false
    /// There is no fire under it any more.
    var isCold = false
    private var stage: Kitchen.Patty.Stage?, last = -1.0, age = 0.0, ghost: (picture: Sprite, left: Double)?

    init(seed: Double) {
        time = seed; flag = Flagpole(seed: seed)
        flag.node.position = CGPoint(x: 116, y: -34); flag.node.zPosition = 5
        for n in [halo, shadow, meat, crust, fat, steam, fume, flag.node] { node.addChild(n) }; halo.isHidden = true
    }

    // MARK: Answers to events

    /// The flag has reached the star: the patty hops, the cloth cracks.
    func call() { flag.strike(); hop.speed = 330; nextHop = 0.9 }
    /// The finger came at the wrong time.
    func refuse() { lean.velocity = lean.value > 0 ? -9 : 9; squash.velocity -= 2.4; flag.remind() }
    /// Something heavy has hit the iron elsewhere.
    func jolt(_ power: Double) { flag.jolt(power); if hop.isDown { hop.speed = 190 * power } }
    /// The hand throws the finished patty off the iron. It is seen here until it flies.
    func toss(_ beef: Kitchen.Beef) { ghost = (beef.look == .dark ? .meatDark : .meatDone, CookHand.Toss.up); work(.toss); cue(.scrape) }
    /// Somebody else has the patty now.
    func rob() { hands.forEach { $0.leave() }; flag.jolt(1) }

    private func work(_ a: CookHand.Act, slow: Double = 1) { (hands.first(where: \.isFree) ?? hands[0]).start(a, slow: slow) }
    /// The age of the patty has just passed this mark.
    private func hits(_ t: Double) -> Bool { last < t && age >= t }

    // MARK: Every frame

    func update(_ dt: Double, _ patty: Kitchen.Patty?, _ g: Rules.Griddle, calm: Bool) {
        time += dt; squash.step(dt); lean.step(dt); if hop.step(dt), !calm { squash.velocity -= 1.6 }
        if patty?.stage != stage { stage = patty?.stage; last = -1; if stage == .pressing { work(.press, slow: Double(g.press) / 450); hop = Faller(gravity: 2600, bounce: 0.3) }; if stage == .flipping { work(.flip, slow: Double(g.flip) / 450); cue(.scrape) } }
        age = patty?.age ?? 0
        for n in [shadow, meat, crust, fat] { n.isHidden = true }
        meat.position = .zero; meat.zRotation = 0; meat.alpha = 1; hot.goal = 0; sooty.goal = 0
        // on the turner and in the air it lies above the hand and the flags
        meat.zPosition = patty == nil && ghost != nil || stage == .flipping && age * 450 / Double(g.flip) < CookHand.Flip.slap ? 19.5 : 2; crust.zPosition = meat.zPosition + 0.1
        if let p = patty {
            shadow.isHidden = false; shadow.setScale(1); shadow.alpha = 1; meat.isHidden = false
            switch p.stage {
            case .pressing: press(age * 450 / Double(g.press), calm)
            case .flipping: flip(age * 450 / Double(g.flip), p, calm)
            case .first, .second: cook(p, g, dt, calm)
            case .charcoal: burn(calm)
            }
        } else if let h = ghost {
            shadow.isHidden = false; meat.isHidden = false; meat.show(h.picture); squash.goal = 0.9
            if h.left <= dt { ghost = nil; meat.isHidden = true; shadow.isHidden = true; squash.goal = 1; if hands.contains(where: { $0.act == .toss }) { cue(.toss) } } else { ghost?.left -= dt }
        }
        if patty != nil { ghost = nil; squash.goal = 1 }
        meat.xScale *= 1 + (1 - squash.value) * 0.75; meat.yScale *= squash.value; meat.zRotation += lean.value * 0.05
        crust.position = meat.position; crust.zRotation = meat.zRotation; crust.xScale = meat.xScale; crust.yScale = meat.yScale
        raise(flagOf(patty, g), dt, calm); vapour(dt); shine(dt, calm)
        for h in hands { h.update(dt, at: node.position, calm: calm) }
        last = age
    }

    /// A ball of meat drops onto the iron and is smashed flat. While the hand presses, the meat is part of its picture.
    private func press(_ t: Double, _ calm: Bool) {
        typealias P = CookHand.Press
        if hits(P.drop) { cue(.drop) }; if hits(P.touch) { cue(.press) }; if hits(P.smash) { cue(.smash) }
        if t < P.drop {
            let f = t / P.drop, near = calm ? 1 : f * f
            meat.show(.meatBall); meat.position.y = calm ? 0 : 230 * (1 - near) + 8; meat.alpha = calm ? f : min(1, f * 5)
            meat.xScale = 1 - (calm ? 0 : 0.16 * f); meat.yScale = 1 + (calm ? 0 : 0.24 * f); shadow.setScale(0.35 + 0.65 * near); shadow.alpha = near; squash.jump(to: 1)
        } else if t < P.touch {
            let k = calm ? 1 : 0.66 + 0.24 * (t - P.drop) / (P.touch - P.drop); meat.show(.meatBall); meat.yScale = k; meat.xScale = 1 + (1 - k) * 0.8
        } else {
            meat.isHidden = true; shadow.isHidden = true; meat.setScale(1); squash.jump(to: calm ? 1 : 0.8); squash.velocity = calm ? 0 : 1.5
        }
    }
    /// The hand slides under the patty and throws it up; it turns over and slaps down on its raw side.
    private func flip(_ t: Double, _ p: Kitchen.Patty, _ calm: Bool) {
        typealias F = CookHand.Flip
        meat.setScale(1)
        if hits(F.slap) { squash.jump(to: calm ? 1 : 0.7); cue(.slap) }
        if t < F.up {
            // while it is lifted its brown edge slips out of sight
            let k = t / F.up; meat.show(Sprite.pattyTurn[0]); squash.jump(to: 1 - 0.1 * k)
            crust.isHidden = false; crust.show(p.firstLook == .pale ? .meatRaw : p.firstLook == .dark ? .meatDark : .meatSear); crust.alpha = 1 - Ease.ramp(k, 0.3, 1)
            meat.position = CGPoint(x: 5 * k, y: -7 * k); meat.zRotation = -0.05 * k
        } else if t < F.slap {
            let k = (t - F.up) / (F.slap - F.up), up = 4 * k * (1 - k); squash.jump(to: 1)
            meat.show(Sprite.pattyTurn[min(11, Int(k * 12))]); meat.position = CGPoint(x: 8 + 14 * sin(k * .pi), y: (calm ? 40 : 188) * up)
            let long = calm ? 0 : 0.16 * abs(1 - 2 * k); meat.xScale = 1 - long * 0.5; meat.yScale = 1 + long
            shadow.setScale(1 - 0.42 * up); shadow.alpha = 1 - 0.55 * up
        } else { meat.show(.meatTurned) }
        tint(p)
    }
    /// It sizzles. Brown creeps over it until the star, then it gets darker the longer it is forgotten.
    private func cook(_ p: Kitchen.Patty, _ g: Rules.Griddle, _ dt: Double, _ calm: Bool) {
        let side = Double(g.side) / 1000, f = age / side, isFirst = p.stage == .first
        let free = side + Double(g.perfect + (isFirst ? 0 : g.rest)) / 1000, late = Ease.ramp(age, free, side + Double(isFirst ? g.dark : g.burnt) / 1000)
        let base: Sprite = late > 0 ? (isFirst ? .meatSear : .meatDone) : isFirst ? .meatRaw : .meatTurned, over: Sprite = late > 0 ? .meatDark : isFirst ? .meatSear : .meatDone
        let shake = calm ? 0 : 0.7 + 1.9 * late, brown = Ease.ramp(f, 0.3, 0.84)
        meat.show(base); meat.position = CGPoint(x: shake * sin(time * 41), y: hop.height + shake * 0.6 * sin(time * 53))
        meat.xScale = 1.03 - 0.05 * min(1, f); meat.yScale = 0.97 + 0.06 * min(1, f); shadow.setScale(1 - hop.height / 200)
        crust.isHidden = false; crust.show(over); crust.alpha = late > 0 ? min(1, late * 1.5) : brown * brown * (3 - 2 * brown)
        fat.isHidden = hop.height > 3; fat.show(Sprite.sizzle[Int(time * 12) % 4]); fat.alpha = 0.5 + 0.5 * Ease.ramp(f, 0.05, 0.6)
        hot.goal = late > 0.3 ? 0 : Ease.ramp(f, 0.42, 0.75) * 0.9; sooty.goal = late > 0 ? 0.45 + 0.55 * late : 0
        // on time: an invitation every now and then
        if f >= 1, late == 0 { nextHop -= dt; if nextHop <= 0, !calm { hop.speed = 240; nextHop = 0.95 } }
        if isFirst || late > 0 { meat.colorBlendFactor = 0 } else { tint(p) }
    }
    /// A first side that stayed on too long stays black after the flip.
    private func tint(_ p: Kitchen.Patty) {
        let isDark = p.firstLook == .dark; meat.color = SKColor(red: 0.5, green: 0.44, blue: 0.46, alpha: 1); meat.colorBlendFactor = isDark ? 1 : 0
    }
    /// Charcoal glows for a moment, then it crumbles.
    private func burn(_ calm: Bool) {
        meat.show(.meatBurnt); meat.colorBlendFactor = 0; meat.setScale(1); sooty.goal = 1
        if last < 0 { squash.jump(to: calm ? 1 : 1.3) }
        let end = Ease.ramp(age, 0.98, 1.2); if hits(0.98) { cue(.ash) }
        meat.yScale = 1 - 0.75 * end; meat.xScale = 1 + 0.12 * end; meat.alpha = 1 - Ease.ramp(end, 0.5, 1); shadow.alpha = 1 - end
        meat.position.x = calm ? 0 : sin(time * 60) * 2.2 * (1 - end)
    }
    /// How far the flag has to be: to the star exactly with the kitchen; it waits there as long as nothing is lost, then goes on to the top.
    private func flagOf(_ p: Kitchen.Patty?, _ g: Rules.Griddle) -> (level: Double, mood: Flagpole.Mood) {
        guard let p, p.stage == .first || p.stage == .second else { return (0, .rests) }
        let side = Double(g.side) / 1000, isFirst = p.stage == .first, free = side + Double(g.perfect + (isFirst ? 0 : g.rest)) / 1000, end = side + Double(isFirst ? g.dark : g.burnt) / 1000
        let late = Ease.ramp(p.age, free, end)
        return (Flagpole.star * min(1, p.age / side) + (1 - Flagpole.star) * late, late > 0 ? .warns : p.age >= side ? .calls : .climbs)
    }
    private func shine(_ dt: Double, _ calm: Bool) {
        bright.goal = isWanted ? 1 : 0; bright.step(dt); let b = max(0, bright.value), beat = calm ? 0 : sin(time * 7)
        halo.isHidden = b < 0.02; halo.alpha = min(1, b) * (0.8 + 0.2 * beat); halo.xScale = 1.1 + 0.05 * beat; halo.yScale = 0.86 + 0.04 * beat
    }
    private func raise(_ f: (level: Double, mood: Flagpole.Mood), _ dt: Double, _ calm: Bool) { flag.update(dt, level: f.level, mood: f.mood, calm: calm) }
    private func vapour(_ dt: Double) {
        if isCold { hot.goal = 0; sooty.goal = 0; fat.isHidden = true }
        hot.step(dt); sooty.step(dt)
        steam.isHidden = hot.value < 0.02; steam.alpha = hot.value; steam.show(Sprite.steam[Int(time * 6) % 4]); steam.position.y = 36 + hop.height
        fume.isHidden = sooty.value < 0.02; fume.alpha = min(1, sooty.value); fume.show(Sprite.smoke[Int(time * 8) % 4]); fume.setScale(0.62 + 0.38 * sooty.value)
    }
}

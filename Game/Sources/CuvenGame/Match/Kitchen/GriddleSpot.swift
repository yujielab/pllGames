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
    private let shadow = Sprite.meatShadow.node(z: 1), halo = Sprite.glowSun.node(z: 0.5), meat = Sprite.meatRaw.node(z: 2), crust = Sprite.meatSear.node(z: 2.1), fat = Sprite.sizzle[0].node(z: 2.2)
    private let steam = Sprite.steam[0].node(at: CGPoint(x: 0, y: 36), z: 8), fume = Sprite.smoke[0].node(at: CGPoint(x: 0, y: 30), z: 8.1)
    private var time: Double, squash = Spring(1, frequency: 4.4, damping: 0.26), lean = Spring(0, frequency: 6, damping: 0.18), hop = Faller(gravity: 2600, bounce: 0.3), nextHop = 0.0
    private var hot = Spring(0, frequency: 1.2, damping: 1), sooty = Spring(0, frequency: 1.2, damping: 1), isBurning = false, bright = Spring(0, frequency: 2, damping: 0.8)
    /// The lesson wants the player to look here.
    var isWanted = false
    /// Nothing cooks here: the fire is out, or time stands still.
    var isCold = false
    /// The patty is ready right now: nothing else on the counter asks for attention.
    private(set) var isCalling = false
    /// Meat in the air is nearer to our eyes than the prank rings that hang over the iron, but still behind the gull. Counted from here.
    private static let air: CGFloat = 270
    private let soul = Soul(), rim = GoldRim(), outline = Sprite.placeOutline.node(z: 0.6)
    /// How this patty is turned.
    var trick = Surprises.Flip.plain
    /// Seconds since the outline has begun to breathe, seconds one breath takes (there are two), seconds a patty stands on its edge.
    private var breath = 9.0
    private static let breathing = 0.9, standing = 0.18
    private var calls = 0, stage: Kitchen.Patty.Stage?, last = -1.0, age = 0.0, ghost: (beef: Kitchen.Beef, left: Double)?
    /// How black the meat is, 0...1. What has once been burnt stays so until the patty is taken off.
    private var black = 0.0
    /// Something was lost on the first side: whatever happens now, this patty will not be perfect any more.
    private(set) var isSpoiled = false

    /// `foot` = where the pole stands, seen from the place.
    init(seed: Double, foot: CGPoint) {
        time = seed; flag = Flagpole(seed: seed)
        flag.node.position = foot; flag.node.zPosition = 5
        for n in [halo, outline, shadow, meat, crust, fat, steam, fume, flag.node, soul.node] { node.addChild(n) }; halo.isHidden = true; outline.isHidden = true
    }

    // MARK: Answers to events

    /// The flag has reached the star: the patty hops, the cloth cracks. How often this side has called before.
    func call() -> Int { flag.strike(); hop.speed = isSpoiled ? 190 : 330; nextHop = 0.9; defer { calls += 1 }; return calls }
    /// The finger came at the wrong time.
    func refuse() { lean.velocity = lean.value > 0 ? -9 : 9; squash.velocity -= 2.4; flag.remind() }
    /// Something heavy has hit the iron elsewhere.
    func jolt(_ power: Double) { flag.jolt(power); if hop.isDown { hop.speed = 190 * power } }
    /// The hand throws the finished patty off the iron. It is seen here until it flies.
    func toss(_ beef: Kitchen.Beef) { ghost = (beef, CookHand.Toss.up); work(.toss); cue(.scrape) }
    /// Turned right on the star, and the star has just landed on it.
    func gild() { if !meat.isHidden { rim.flash(round: meat, shape: .meatTurned); squash.velocity -= 2 } }
    /// Middle of the star on its pole, seen from the place.
    var star: CGPoint { CGPoint(x: flag.node.position.x, y: flag.node.position.y + Flagpole.tip) }
    /// This place should not be empty.
    func breathe() { breath = 0 }
    /// Somebody else has the patty now.
    func rob() { hands.forEach { $0.leave() } }

    private func work(_ a: CookHand.Act, slow: Double = 1) { (hands.first(where: \.isFree) ?? hands[0]).start(a, slow: slow) }
    /// The age of the patty has just passed this mark.
    private func hits(_ t: Double) -> Bool { last < t && age >= t }

    // MARK: Every frame

    func update(_ dt: Double, _ patty: Kitchen.Patty?, _ g: Rules.Griddle, calm: Bool) {
        time += dt; squash.step(dt); lean.step(dt); if hop.step(dt), !calm { squash.velocity -= 1.6 }
        if patty?.stage != stage { stage = patty?.stage; last = -1; calls = 0; judge(patty); if stage == .pressing { work(.press, slow: Double(g.press) / 450); hop = Faller(gravity: 2600, bounce: 0.3) }; if stage == .flipping { work(.flip, slow: Double(g.flip) / 450); cue(.scrape) } }
        age = patty?.age ?? 0
        for n in [shadow, meat, crust, fat] { n.isHidden = true }; singe(crust, 0)
        meat.position = .zero; meat.zRotation = 0; meat.alpha = 1; hot.goal = 0; sooty.goal = 0; isBurning = false
        meat.zPosition = high(patty, g); crust.zPosition = meat.zPosition + 0.1
        if let p = patty {
            shadow.isHidden = false; shadow.setScale(1); shadow.alpha = 1; meat.isHidden = false
            switch p.stage {
            case .pressing: press(age * 450 / Double(g.press), calm)
            case .flipping: flip(age * 450 / Double(g.flip), p, calm)
            case .first, .second: cook(p, g, dt, calm)
            case .charcoal: burn(calm)
            }
        } else if let h = ghost {
            shadow.isHidden = false; meat.isHidden = false; show(finished: h.beef); squash.goal = 0.9
            if h.left <= dt { ghost = nil; meat.isHidden = true; shadow.isHidden = true; squash.goal = 1; if hands.contains(where: { $0.act == .toss }) { cue(.toss) } } else { ghost?.left -= dt }
        }
        if patty != nil { ghost = nil; squash.goal = 1 }
        meat.xScale *= 1 + (1 - squash.value) * 0.75; meat.yScale *= squash.value; meat.zRotation += lean.value * 0.05
        crust.position = meat.position; crust.zRotation = meat.zRotation; crust.xScale = meat.xScale; crust.yScale = meat.yScale
        let f = flagOf(patty, g); isCalling = f.mood == .calls; flag.update(dt, level: f.level, mood: f.mood, isUp: patty.map { $0.stage == .pressing ? hasPassed(CookHand.Press.smash, g) : $0.stage != .charcoal } ?? false, calm: calm)
        vapour(dt); shine(dt, calm); soul.update(dt, calm); rim.update(dt, calm); invite(dt, isEmpty: patty == nil && ghost == nil, calm)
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
        // once in a hundred times it lands on its edge, thinks about it, and falls over
        let slap = trick == .onEdge ? F.slap - Self.standing : F.slap
        if hits(F.slap) { squash.jump(to: calm ? 1 : 0.7); cue(.slap) }
        if t < F.up {
            // while it is lifted its brown edge slips out of sight
            let k = t / F.up; meat.show(Sprite.pattyTurn[0]); squash.jump(to: 1 - 0.1 * k)
            crust.isHidden = false; crust.show(p.firstLook == .pale ? .meatRaw : p.firstLook == .dark ? .meatDark : .meatSear); crust.alpha = 1 - Ease.ramp(k, 0.3, 1); if p.firstLook == .good { singe(crust, black) }
            meat.position = CGPoint(x: 5 * k, y: -7 * k); meat.zRotation = -0.05 * k
        } else if t < slap {
            let k = (t - F.up) / (slap - F.up), up = 4 * k * (1 - k); squash.jump(to: 1)
            meat.show(Sprite.pattyTurn[min(11, Int(k * 12))]); meat.position = CGPoint(x: 8 + 14 * sin(k * .pi), y: (calm ? 40 : 188) * up)
            let long = calm ? 0 : 0.16 * abs(1 - 2 * k); meat.xScale = 1 - long * 0.5; meat.yScale = 1 + long
            if trick == .onEdge { meat.show(Sprite.pattyTurn[min(5, Int(k * 6))]) }
            // once in twenty times it turns three times instead of once
            if trick == .twice { let n = Int(k * 3), part = k * 3 - Double(n); meat.show(Sprite.pattyTurn[min(11, Int((n == 1 ? 1 - part : part) * 12))]); if n == 1 { meat.yScale = -meat.yScale }; meat.position.y *= 1.12 }
            shadow.setScale(1 - 0.42 * up); shadow.alpha = 1 - 0.55 * up
        } else if t < F.slap {
            let k = (t - slap) / Self.standing, over = Ease.ramp(k, 0.7, 1); meat.show(Sprite.pattyTurn[5 + Int(over * 6)]); meat.zRotation = 0.07 * sin(k * 11) * (1 - over); meat.position.y = 24 * (1 - over * over)
        } else { turned(p) }
        singe(meat, black)
    }
    /// It sizzles. Brown creeps over it until the star. In the moment the star is over it shudders, a good third of the black that lies below shows through at once, and it smokes grey; from there on it gets darker the longer it is forgotten.
    private func cook(_ p: Kitchen.Patty, _ g: Rules.Griddle, _ dt: Double, _ calm: Bool) {
        let side = Double(g.side) / 1000, f = age / side, isFirst = p.stage == .first
        let free = side + Double(g.perfect + (isFirst ? 0 : g.rest)) / 1000, late = Ease.ramp(age, free, side + Double(isFirst ? g.dark : g.burnt) / 1000), over = age - free; isBurning = late > 0
        let isStill = calm || isCold, shake: Double = isStill ? 0 : 0.7 + 1.9 * late, fright: Double = isStill || over < 0 ? 0 : max(0, 1 - over / 0.4), done = Ease.ramp(f, 0.3, 0.84)
        let shiver: Double = shake * sin(time * 41) + 13 * fright * fright * sin(over * 75)
        if hits(free), !calm { squash.velocity -= 4.5; flag.jolt(1) }
        let char = late > 0 ? Ease.ramp(over, 0, 0.15) * (0.38 + 0.62 * min(1, late * 1.5)) : 0, brown = done * done * (3 - 2 * done)
        if isFirst { black = char; first(brown, isLate: late > 0) } else { second(p, brown, char, isLate: late > 0) }
        meat.position = CGPoint(x: shiver, y: hop.height + shake * 0.6 * sin(time * 53))
        meat.xScale = 1.03 - 0.05 * min(1, f); meat.yScale = 0.97 + 0.06 * min(1, f); shadow.setScale(1 - hop.height / 200)
        fat.isHidden = hop.height > 3; fat.show(Sprite.sizzle[Int(time * 12) % 4]); fat.alpha = 0.5 + 0.5 * Ease.ramp(f, 0.05, 0.6)
        hot.goal = late > 0 ? 0 : Ease.ramp(f, 0.42, 0.75) * 0.9; sooty.goal = late > 0 ? 0.75 + 0.25 * late : 0
        // on time: an invitation every now and then
        if f >= 1, late == 0, !isCold { nextHop -= dt; if nextHop <= 0, !calm { hop.speed = isSpoiled ? 140 : 240; nextHop = 0.95 } }
    }
    /// What the first side has become when the hand turns it.
    private func judge(_ p: Kitchen.Patty?) {
        guard let p else { return }
        let isTurned = p.stage == .flipping || p.stage == .second
        isSpoiled = isTurned && p.firstLoss > 0; flag.isQuiet = isSpoiled; if !isTurned { black = 0 } else if p.firstLook == .dark { black = 1 }
    }
    /// From raw to brown; when it is late, black shows through.
    private func first(_ brown: Double, isLate: Bool) {
        meat.show(isLate ? .meatDark : .meatRaw); singe(meat, 0); crust.isHidden = false; crust.show(.meatSear); crust.alpha = isLate ? 1 - black : brown
    }
    /// It only glistens when nothing was lost on the first side. Black stays black, a little too dark stays dull, raw stays pink, whatever the flag says.
    private func second(_ p: Kitchen.Patty, _ brown: Double, _ char: Double, isLate: Bool) {
        black = max(black, char); turned(p); singe(meat, black); if p.firstLook == .pale { return singe(crust, black) }
        crust.isHidden = false
        if p.firstLook == .dark { crust.show(.meatDark); crust.alpha = brown; return }
        if isLate { meat.show(.meatDark); singe(meat, 0); crust.show(.meatLate); crust.alpha = 1 - black } else { crust.show(isSpoiled ? .meatLate : .meatDone); singe(crust, black); crust.alpha = brown }
    }
    /// The finished side is on top, the other one still pink below it. Turned too early the top is pink as well.
    private func turned(_ p: Kitchen.Patty) {
        meat.show(.meatTurned); guard p.firstLook == .pale else { return }
        crust.isHidden = false; crust.show(.meatRaw); crust.alpha = 0.5
    }
    /// Taken off it looks as it did on the iron, and as it will on the burger.
    private func show(finished b: Kitchen.Beef) {
        singe(meat, 0)
        switch b.look {
        case .dark: meat.show(.meatDark)
        case .pale: meat.show(.meatTurned); crust.isHidden = false; crust.show(.meatRaw); crust.alpha = 0.5
        case .good: meat.show(b.loss > 0 ? .meatLate : .meatDone); singe(meat, black)
        }
    }
    /// Darker by `k`: 1 = as black as a side that has burnt.
    private func singe(_ n: SKSpriteNode, _ k: Double) { n.color = SKColor(red: 0.5, green: 0.44, blue: 0.46, alpha: 1); n.colorBlendFactor = k }
    /// Charcoal glows for a moment, then it crumbles.
    private func burn(_ calm: Bool) {
        meat.show(.meatBurnt); meat.colorBlendFactor = 0; meat.setScale(1); sooty.goal = 1
        if last < 0 { squash.jump(to: calm ? 1 : 1.3) }
        let end = Ease.ramp(age, 0.98, 1.2); if hits(0.98) { cue(.ash); soul.leave() }
        meat.yScale = 1 - 0.75 * end; meat.xScale = 1 + 0.12 * end; meat.alpha = 1 - Ease.ramp(end, 0.5, 1); shadow.alpha = 1 - end
        meat.position.x = calm ? 0 : sin(time * 60) * 2.2 * (1 - end)
    }
    /// How far the flag has to be: to the star exactly with the kitchen, and there it stays, shining as long as nothing is lost, singed when it is too late.
    private func flagOf(_ p: Kitchen.Patty?, _ g: Rules.Griddle) -> (level: Double, mood: Flagpole.Mood) {
        guard let p, p.stage == .first || p.stage == .second else { return (0, .rests) }
        let side = Double(g.side) / 1000, free = side + Double(g.perfect + (p.stage == .first ? 0 : g.rest)) / 1000
        return (min(1, p.age / side), p.age > free ? .warns : p.age >= side ? .calls : .climbs)
    }
    /// Two breaths: the outline of the patty that could lie here.
    private func invite(_ dt: Double, isEmpty: Bool, _ calm: Bool) {
        breath += dt; outline.isHidden = !isEmpty || breath > 2 * Self.breathing; guard !outline.isHidden else { return }
        let a = pow(sin(.pi * breath / Self.breathing), 2); outline.alpha = 0.7 * a; outline.setScale(calm ? 1 : 0.94 + 0.08 * a)
    }
    private func shine(_ dt: Double, _ calm: Bool) {
        bright.goal = isWanted ? 1 : 0; bright.step(dt); let b = max(0, bright.value), beat = calm ? 0 : sin(time * 7)
        halo.isHidden = b < 0.02; halo.alpha = min(1, b) * (0.8 + 0.2 * beat); halo.xScale = 1.24 + 0.05 * beat; halo.yScale = 0.98 + 0.04 * beat; halo.zRotation = calm ? 0 : -time * 0.14
    }
    private func hasPassed(_ mark: Double, _ g: Rules.Griddle) -> Bool { age * 450 / Double(g.press) >= mark }
    /// On the turner it lies above the hand and the flags, in the air above everything.
    private func high(_ p: Kitchen.Patty?, _ g: Rules.Griddle) -> CGFloat {
        guard let p else { return ghost == nil ? 2 : 19.5 }
        switch p.stage {
        case .pressing: return hasPassed(CookHand.Press.drop, g) ? 2 : Self.air
        case .flipping: let t = age * 450 / Double(g.flip); return t >= CookHand.Flip.slap ? 2 : t < CookHand.Flip.up ? 19.5 : Self.air
        default: return 2
        }
    }
    private func vapour(_ dt: Double) {
        if isCold { hot.goal = 0; sooty.goal = 0; fat.isHidden = true }
        // white steam makes way for grey smoke at once; when the meat has gone both fade slowly
        hot.frequency = isBurning ? 5 : 1.2; sooty.frequency = hot.frequency; hot.step(dt); sooty.step(dt)
        steam.isHidden = hot.value < 0.02; steam.alpha = hot.value; steam.show(Sprite.steam[Int(time * 6) % 4]); steam.position.y = 36 + hop.height
        fume.isHidden = sooty.value < 0.02; fume.alpha = min(1, sooty.value); fume.show(Sprite.smoke[Int(time * 8) % 4]); fume.setScale(0.62 + 0.38 * sooty.value)
    }
}

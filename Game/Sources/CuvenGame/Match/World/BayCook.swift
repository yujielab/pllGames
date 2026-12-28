import CuvenCore
import SpriteKit

/// The rival's cook in his window. He does what the other phone tells about its kitchen, and shows what he thinks of everything else.
final class BayCook {
    /// `loses` and `stares` are for the end: he hides behind his sill, or looks across the water without a word.
    enum Mood { case cooks, serves, cheers, gloats, hurts, loses, stares }
    /// Registration point of all pictures: middle of the sill, where this node lies.
    let node = SKNode()
    /// Water that runs over the sill when he stands in it. The shop puts it in front of its ledge.
    let spill = SKSpriteNode(texture: nil, size: .zero)
    /// The water has reached his window: he goes under for a moment and comes up with goggles. When it runs off he shakes himself dry.
    var isWet = false { didSet { if isWet != oldValue { isWet ? feel(.hurts, for: 0.4) : feel(.cheers, for: 0.9) } } }
    /// The shutter comes down: he pulls his head in behind the sill. Afterwards he pops up again and is glad to be back.
    var isDucked = false { didSet { if !isDucked, oldValue { feel(.cheers, for: 1.1) } } }
    private(set) var mood = Mood.cooks
    /// Where the burger lies that he holds up with the bell in his other hand, in the units of the bay.
    var plate: CGPoint { CGPoint(x: looks.looksRight ? -88 : 88, y: 152) }
    private let picture = SKSpriteNode(texture: nil, size: .zero)
    private var chef: Chef, looks: Chef.Looks, shown: Sprite, low = 0.0, left = 0.0, since = 0.0, time = Double.random(in: 0 ... 9), frame = 0.0, wait = 0.6, thump = 0.0
    /// Seconds until he blinks. Below zero the eyes are shut.
    private var blink = 1.4
    private var stretch = Spring(0, frequency: 4.2, damping: 0.32), lean = Spring(0, frequency: 2.4, damping: 0.4)

    init(_ c: Chef) { chef = c; looks = c.looks; shown = c.looks.cook[0]; node.addChild(picture); node.setScale(0.76); spill.setScale(0.76); picture.show(shown); spill.isHidden = true }

    func become(_ c: Chef) { if c != chef { chef = c; looks = c.looks } }
    /// A mood lasts for some seconds, then he cooks on. A new one replaces the old one at once.
    func feel(_ m: Mood, for seconds: Double) {
        if mood != m { stretch.velocity += m == .hurts || m == .loses ? -7 : 5; frame = 0; since = 0 }
        mood = m; left = seconds
    }

    func update(_ dt: Double, act: Act, isCalm: Bool) {
        time += dt; left -= dt; since += dt; if left <= 0, mood != .cooks { mood = .cooks; frame = 0; wait = 0.3; stretch.velocity += 2 }
        var turn = 0.012 * sin(time * 1.3), isSoaked = false, slide = 0.0
        let shudder = isCalm ? 0 : 9 * sin(time * 85) * max(0, 1 - since * 1.8)
        switch mood {
        case .cooks where act == .rings: show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cooks where isWet: rage(dt); isSoaked = true; turn += 0.02 * sin(time * 2.6)
        case .cooks: cook(act, dt); if act == .squeezes { turn += 0.03 * sin(time * 7) }; if act == .stacks { lean.goal = looks.looksRight ? -0.05 : 0.05 } else { lean.goal = 0 }
        case .serves: show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cheers: if loop(looks.cheer, 6, dt) { stretch.velocity += 1.6 }
        case .gloats:
            // Minnow giggles behind her hand before she laughs out loud
            if chef == .cook, frame < 6 { frame += dt * 8; show(Sprite.cookGiggle[Int(frame) % 2]) } else if loop(looks.gloat, 5.5, dt) { stretch.velocity += 1.3 }
        case .hurts: show(looks.ouch); turn -= 0.05
        case .loses:
            // down behind the sill in shame, and after a while only his eyes come up again
            blinks(dt); show(isWet && since > 0.5 ? looks.soaked[1] : since < 1.2 ? looks.ouch : blink < 0 ? chef.blink : looks.cook[0])
            slide = 0.96 * Ease.into(Ease.ramp(since, 0.55, 0.95)) - 0.5 * Ease.back(Ease.ramp(since, 1.4, 1.9), 1.3); turn = 0
        case .stares: blinks(dt); show(blink < 0 ? chef.blink : looks.cook[0]); lean.goal = looks.looksRight ? -0.04 : 0.04
        }
        // the soaked pictures bring their own water, for all others it is laid over him
        spill.isHidden = !isWet; if isSoaked { spill.show(looks.spill[Int(frame) % looks.spill.count]) } else if isWet { spill.show(Sprite.swash[Int(time * 6) % 2]) }
        low = max(0, min(1, low + (isDucked ? dt / 0.26 : -dt / 0.3))); let d = isCalm ? 0 : low == 0 ? slide : isDucked ? Ease.windUp(low, 1.4) : 1 - Ease.back(1 - low, 1.6); if d > 0 { sink(min(0.96, d)) }; picture.alpha = isCalm ? 1 - low : 1
        let s = (isCalm ? 0 : stretch.step(dt)) + max(0, -d), breath = 0.011 * sin(time * 2.3)
        picture.yScale = 1 + 0.32 * s + breath; picture.xScale = 1 - 0.2 * s - breath * 0.6; picture.zRotation = isCalm ? 0 : turn + lean.step(dt); picture.position.x = mood == .hurts || mood == .loses ? shudder : 0
    }
    private func show(_ s: Sprite) { shown = s; picture.show(s) }
    /// The picture slides down behind the sill by a part of its height. What would come out below is cut off.
    private func sink(_ part: Double) {
        let s = shown, h = s.height * (1 - part); picture.setScale(1)
        picture.texture = SKTexture(rect: CGRect(x: 0, y: part, width: 1, height: 1 - part), in: s.texture); picture.size = CGSize(width: s.width, height: h); picture.anchorPoint.y = s.anchor.y * s.height / h
    }
    /// True whenever the picture changes.
    @discardableResult private func loop(_ list: [Sprite], _ fps: Double, _ dt: Double) -> Bool {
        let old = Int(frame); frame += dt * fps; show(list[Int(frame) % list.count]); return Int(frame) != old
    }
    /// Up to the chest in water he shakes his fist: a few quick ones, then he holds it and glares.
    private func rage(_ dt: Double) {
        if wait > 0 { wait -= dt; show(looks.soaked[Int(frame) % looks.soaked.count]); return }
        if loop(looks.soaked, 7, dt) { stretch.velocity += 0.9; if Int(frame) % 2 == 0, .random(in: 0 ... 1) < 0.3 { wait = .random(in: 0.4 ... 1.1) } }
    }
    private func blinks(_ dt: Double) { blink -= dt; if blink < -0.12 { blink = .random(in: 0 ... 1) < 0.2 ? 0.14 : .random(in: 1.2 ... 3.8) } }
    /// Tosses the patty: wind-up, up, turn, catch, and then a pause that is never the same.
    private func cook(_ act: Act, _ dt: Double) {
        let old = Int(frame)
        if old % 4 == 0, wait > 0 {
            wait -= dt; blinks(dt)
            show(blink < 0 ? chef.blink : looks.cook[0])
            if act == .smashes { thump += dt; if thump > 0.42 { thump = 0; stretch.velocity -= 5 } }
            return
        }
        frame += dt * 8; let i = Int(frame) % 4; show(looks.cook[i])
        if Int(frame) != old {
            if i == 1 { stretch.velocity += 2.4 }
            if i == 0 { stretch.velocity -= 3.2; wait = act == .flips ? .random(in: 0.12 ... 0.3) : act == .looks ? .random(in: 0.5 ... 1.7) : .random(in: 0.3 ... 0.9) }
        }
    }
}

private extension Chef {
    /// The first picture of the toss with the eyes shut.
    var blink: Sprite { switch self { case .cuven: .cuvenBlink; case .keel: .keelBlink; case .granny: .grannyBlink; case .cook: .cookBlink } }
}

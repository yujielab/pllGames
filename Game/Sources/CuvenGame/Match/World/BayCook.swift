import CuvenCore
import SpriteKit

/// The rival's cook in his window. He does what the other phone tells about its kitchen, and shows what he thinks of everything else.
final class BayCook {
    enum Mood { case cooks, serves, cheers, gloats, hurts, ducks }
    /// Registration point of all pictures: middle of the sill, where this node lies.
    let node = SKNode()
    /// Water that runs over the sill when he stands in it. The shop puts it in front of its ledge.
    let spill = SKSpriteNode(texture: nil, size: .zero)
    /// The water has reached his window: he goes under for a moment and comes up with goggles. When it runs off he shakes himself dry.
    var isWet = false { didSet { if isWet != oldValue, mood != .ducks { isWet ? feel(.hurts, for: 0.4) : feel(.cheers, for: 0.9) } } }
    private(set) var mood = Mood.cooks
    /// Where the burger lies that he holds up with the bell in his other hand, in the units of the bay.
    var plate: CGPoint { CGPoint(x: looks.looksRight ? -88 : 88, y: 152) }
    private let picture = SKSpriteNode(texture: nil, size: .zero)
    private var chef: Chef, looks: Chef.Looks, left = 0.0, time = Double.random(in: 0 ... 9), frame = 0.0, wait = 0.6, thump = 0.0
    /// Seconds until he blinks. Below zero the eyes are shut.
    private var blink = 1.4
    private var stretch = Spring(0, frequency: 4.2, damping: 0.32), lean = Spring(0, frequency: 2.4, damping: 0.4), height = Spring(1, frequency: 3, damping: 0.5)

    init(_ c: Chef) { chef = c; looks = c.looks; node.addChild(picture); node.setScale(0.76); spill.setScale(0.76); picture.show(looks.cook[0]); spill.isHidden = true }

    func become(_ c: Chef) { if c != chef { chef = c; looks = c.looks } }
    /// A mood lasts for some seconds, then he cooks on. A new one replaces the old one at once.
    func feel(_ m: Mood, for seconds: Double) {
        if mood != m { stretch.velocity += m == .hurts ? -7 : 5; frame = 0 }
        mood = m; left = seconds
    }
    /// Pulls his head in while the shutter is down.
    func duck(_ on: Bool) { if on { feel(.ducks, for: .infinity) } else { feel(.cheers, for: 1.1) } }

    func update(_ dt: Double, act: Act, isCalm: Bool) {
        time += dt; left -= dt; if left <= 0, mood != .cooks { mood = .cooks; frame = 0; wait = 0.3; stretch.velocity += 2 }
        var turn = 0.012 * sin(time * 1.3), shift = 0.0, isSoaked = false
        switch mood {
        case .cooks where act == .rings: picture.show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cooks where isWet: rage(dt); isSoaked = true; turn += 0.02 * sin(time * 2.6)
        case .cooks: cook(act, dt); if act == .squeezes { turn += 0.03 * sin(time * 7) }; if act == .stacks { lean.goal = looks.looksRight ? -0.05 : 0.05 } else { lean.goal = 0 }
        case .serves: picture.show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cheers: if loop(looks.cheer, 6, dt) { stretch.velocity += 1.6 }
        case .gloats:
            // Minnow giggles behind her hand before she laughs out loud
            if chef == .cook, frame < 6 { frame += dt * 8; picture.show(Sprite.cookGiggle[Int(frame) % 2]) } else if loop(looks.gloat, 5.5, dt) { stretch.velocity += 1.3 }
        case .hurts: picture.show(looks.ouch); shift = isCalm ? 0 : 9 * sin(time * 85) * max(0, min(1, left * 2.5)); turn -= 0.05
        case .ducks: picture.show(looks.cook[0])
        }
        // the soaked pictures bring their own water, for all others it is laid over him
        spill.isHidden = !isWet; if isSoaked { spill.show(looks.spill[Int(frame) % looks.spill.count]) } else if isWet { spill.show(Sprite.swash[Int(time * 6) % 2]) }
        height.goal = mood == .ducks ? 0.45 : 1
        let s = isCalm ? 0 : stretch.step(dt), h = height.step(dt), breath = 0.011 * sin(time * 2.3)
        picture.yScale = h * (1 + 0.32 * s + breath); picture.xScale = (1 - 0.2 * s - breath * 0.6) * (1 + 0.25 * (1 - h)); picture.zRotation = isCalm ? 0 : turn + lean.step(dt); picture.position.x = shift
    }
    /// True whenever the picture changes.
    @discardableResult private func loop(_ list: [Sprite], _ fps: Double, _ dt: Double) -> Bool {
        let old = Int(frame); frame += dt * fps; picture.show(list[Int(frame) % list.count]); return Int(frame) != old
    }
    /// Up to the chest in water he shakes his fist: a few quick ones, then he holds it and glares.
    private func rage(_ dt: Double) {
        if wait > 0 { wait -= dt; picture.show(looks.soaked[Int(frame) % looks.soaked.count]); return }
        if loop(looks.soaked, 7, dt) { stretch.velocity += 0.9; if Int(frame) % 2 == 0, .random(in: 0 ... 1) < 0.3 { wait = .random(in: 0.4 ... 1.1) } }
    }
    /// Tosses the patty: wind-up, up, turn, catch, and then a pause that is never the same.
    private func cook(_ act: Act, _ dt: Double) {
        let old = Int(frame)
        if old % 4 == 0, wait > 0 {
            wait -= dt; blink -= dt; if blink < -0.12 { blink = .random(in: 0 ... 1) < 0.2 ? 0.14 : .random(in: 1.2 ... 3.8) }
            picture.show(blink < 0 ? chef.blink : looks.cook[0])
            if act == .smashes { thump += dt; if thump > 0.42 { thump = 0; stretch.velocity -= 5 } }
            return
        }
        frame += dt * 8; let i = Int(frame) % 4; picture.show(looks.cook[i])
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

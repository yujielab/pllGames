import CuvenCore
import SpriteKit

/// The rival's cook in his window. He does what the other phone tells about its kitchen, and shows what he thinks of everything else.
final class BayCook {
    /// `looks`: something is in the air, and the patty stays in the ladle. `tosses`: one quick toss. `fears`: he has seen it, and trembles. `blown`: the wind of a burp. `whistles`: he calls one of his animals. `robbed`, `slapped` and `drips`: the gull, the fish and the roller have been there. `starts` and `fumes`: somebody has poked him, or he is angry.
    /// `loses`, `stares`, `hangs`: he hides behind his sill, looks across the water without a word, or hangs over the sill.
    enum Mood { case cooks, looks, blinks, tosses, serves, cheers, gloats, teases, whistles, fears, blown, hurts, robbed, slapped, drips, starts, fumes, loses, stares, hangs }
    /// Registration point of all pictures: middle of the sill, where this node lies.
    let node = SKNode()
    /// Water that runs over the sill when he stands in it. The shop puts it in front of its ledge.
    let spill = SKSpriteNode(texture: nil, size: .zero)
    /// The water has reached his window: he goes under for a moment and comes up with goggles. When it runs off he shakes himself dry.
    var isWet = false { didSet { if isWet != oldValue, mood == .cooks { isWet ? feel(.hurts, for: 0.4) : feel(.cheers, for: 0.9) } } }
    /// The shutter comes down: he pulls his head in behind the sill. Afterwards he pops up again and is glad to be back.
    var isDucked = false { didSet { if !isDucked, oldValue { feel(.cheers, for: 1.1) } } }
    private(set) var mood = Mood.cooks
    /// Where the wind of a burp comes from: 1 = from the left.
    var wind: CGFloat = 1
    /// His arms hang over the front of the sill: he belongs in front of the ledge.
    var isOutside: Bool { mood == .hangs && !isDucked }
    /// Where the burger lies that he holds up with the bell in his other hand, in the units of the bay, and how wide it is there.
    var plate: (at: CGPoint, width: CGFloat) { looks.serve.mark("plate").map { (CGPoint(x: $0.x * 0.76, y: $0.y * 0.76), $0.width * 0.76) } ?? (CGPoint(x: looks.looksRight ? -88 : 88, y: 152), 70) }
    private let picture = SKSpriteNode(texture: nil, size: .zero)
    /// What sits on his face goes wherever his face goes: two rings of ink round the eyes, and the print of a fin on the cheek.
    private let face = SKNode(), rings = Sprite.ringPanda.node(), fin = Sprite.finPrint.node()
    /// If he has lost the last match he wears it: a burger on his head.
    let hat = BurgerHead()
    /// The last prank that has left a mark on him, and for how long one still sees it.
    private var trace: (Prank, left: Double)?, slid: CGFloat = 0
    private var chef: Chef, looks: Chef.Looks, shown: Sprite, low = 0.0, left = 0.0, since = 0.0, time = Double.random(in: 0 ... 9), frame = 0.0, wait = 0.6, thump = 0.0
    /// Seconds until he blinks. Below zero the eyes are shut.
    private var blink = 1.4
    /// How often he has been poked in a row, the seconds since the last time, and how long he still hides from it.
    private var pokes = 0, sincePoke = 9.0, hides = 0.0
    private var stretch = Spring(0, frequency: 4.2, damping: 0.32), lean = Spring(0, frequency: 2.4, damping: 0.4), bend = 0.0

    init(_ c: Chef) { chef = c; looks = c.looks; shown = c.looks.cook[0]; node.addChild(picture); node.setScale(0.76); spill.setScale(0.76); picture.show(shown); spill.isHidden = true; face.zPosition = 0.1; picture.addChild(face); hat.zPosition = 0.2; picture.addChild(hat); for n in [rings, fin] { n.isHidden = true; face.addChild(n) } }

    func become(_ c: Chef) { if c != chef { chef = c; looks = c.looks } }
    /// A mood lasts for some seconds, then he cooks on. A new one replaces the old one at once. `lean` = towards the big wave.
    func feel(_ m: Mood, for seconds: Double, lean: Double = 0) {
        if m == .hurts || m == .cheers || m == .blown, mood != m { hat.hop(m == .cheers ? 0.7 : 1) }
        if mood != m { stretch.velocity += m == .hurts || m == .loses ? -7 : m == .looks || m == .blinks || m == .tosses ? 0 : 5; frame = 0; since = 0 }
        mood = m; left = seconds; bend = lean
    }
    /// A prank has hit him: for three seconds one can see what it was, whatever he does.
    func mark(_ p: Prank) { trace = (p, 3) }
    /// He has lost and says that it was not his fault: he shakes his head over so much injustice, and then he sinks a little deeper, deeply hurt.
    func protest() { protests = 0; stretch.velocity += 4; hat.hop(0.4) }
    private var protests: Double?
    /// He pulls his head in, or he is pushed.
    func duck(_ power: Double) { stretch.velocity -= power; hat.hop(0.12 * power) }

    /// A finger has touched him: he jumps. Who goes on gets a fist to see, and then he hides for a moment. Returns how often in a row, 0 = he has other things on his mind.
    func poke() -> Int {
        guard !isDucked, hides <= 0, [.cooks, .starts, .fumes, .stares].contains(mood), mood != .stares || left < 5 else { return 0 }
        pokes = sincePoke < 2.4 ? pokes + 1 : 1; sincePoke = 0; let n = pokes
        if isWet || n == 2 || n == 3 { wait = 0; feel(.fumes, for: 0.85) } else if n == 1 { feel(.starts, for: 0.45) } else { pokes = 0; hides = 1.35; feel(.stares, for: 2.1) }
        stretch.velocity += 5; return n
    }

    func update(_ dt: Double, act: Act, isCalm: Bool) {
        sincePoke += dt; hides -= dt
        time += dt; left -= dt; since += dt; if left <= 0, mood != .cooks { mood = .cooks; frame = 0; wait = 0.3; stretch.velocity += 2 }
        var turn = 0.012 * sin(time * 1.3), isSoaked = false, slide = 0.0, reach = 0.0, side: CGFloat = 1
        let shudder = isCalm ? 0 : 9 * sin(time * 85) * max(0, 1 - since * 1.8)
        switch mood {
        case .cooks where act == .rings: show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cooks where isWet: rage(dt); isSoaked = true; turn += 0.02 * sin(time * 2.6)
        case .cooks: cook(act, dt); if act == .squeezes { turn += 0.03 * sin(time * 7) }; if act == .stacks { lean.goal = looks.looksRight ? -0.05 : 0.05 } else { lean.goal = 0 }
        case .looks: show(isWet ? looks.soaked[1] : looks.cook[0]); isSoaked = isWet; lean.goal = bend * Double(wind)
        case .blinks: show(chef.blink)
        case .tosses: show(looks.cook[[1, 2, 3, 0][min(3, Int(since / 0.075))]]); lean.goal = 0
        case .serves: show(looks.serve); turn += 0.035 * sin(time * 19)
        case .cheers: if loop(looks.cheer, 6, dt) { stretch.velocity += 1.6 }
        case .gloats:
            // Two of them point at whom they laugh at. While they cook that is my kitchen; after the end I swim on the other side of his shop.
            side = left == .infinity && [Chef.keel, .granny].contains(chef) ? -1 : 1
            // Minnow giggles behind her hand before she laughs out loud
            if chef == .cook, frame < 6 { frame += dt * 8; show(Sprite.cookGiggle[Int(frame) % 2]) } else if loop(looks.gloat, 5.5, dt) { stretch.velocity += 1.3 }
        case .teases:
            // he leans out of his window, and nose and tongue wobble
            show(chef.tease); turn += 0.035 * sin(time * 17); reach = 0.09 * Ease.back(Ease.ramp(since, 0, 0.2), 1.6) * (1 - Ease.ramp(-left, -0.12, 0)); if Int(since * 7) != Int((since - dt) * 7) { stretch.velocity += 1.5 }
        case .whistles: show(chef.whistle); turn -= 0.03
        case .hangs: show(chef.stunned); lean.goal = 0
        case .blown: show(chef.blown); side = wind; turn -= wind * (0.03 + 0.012 * sin(time * 60)); lean.goal = 0
        case .hurts: show(looks.ouch); turn -= 0.05
        case .robbed: show(chef.empty); turn += 0.02 * sin(time * 1.9)
        case .slapped:
            // left, right, left
            show(looks.ouch); side = Int(since / 0.12) % 2 == 0 ? -1 : 1; turn += side * 0.12
        case .drips: loop(looks.soaked, 6, dt); turn += 0.02 * sin(time * 2.6)
        case .starts: show(isWet ? looks.soaked[0] : chef.start); isSoaked = isWet; lean.goal = 0
        case .fears: show(chef.start); lean.goal = 0
        case .fumes where isWet: rage(dt); isSoaked = true
        case .fumes: if loop(chef.fist, 9, dt) { stretch.velocity += 1.2 }
        case .loses:
            // down behind the sill in shame, and before the curtain falls his eyes come up again. In the water small and tall ones all look out equally far.
            blinks(dt); let isUp = since > 0.4; show(!isUp ? looks.ouch : isWet ? looks.soaked[1] : blink < 0 ? chef.blink : looks.cook[0]); isSoaked = isWet && isUp
            let rest = isSoaked ? shown.mark("crown").map { Double(($0.y - 157) / shown.height) } ?? 0.32 : 0.32
            slide = 0.96 * Ease.into(Ease.ramp(since, 0.06, 0.3)) - (0.96 - rest) * Ease.back(Ease.ramp(since, 0.46, 0.76), 1.3); turn = 0
            if let p = protests { protests = p + dt; turn = 0.13 * sin(p * 16) * (1 - Ease.ramp(p, 0.45, 1)); slide += 0.055 * Ease.inOut(Ease.ramp(p, 0.85, 1.15)) }
        case .stares: blinks(dt); show(blink < 0 ? chef.blink : looks.cook[0]); lean.goal = looks.looksRight ? -0.04 : 0.04
        }
        // the soaked pictures bring their own water, for all others it is laid over him
        spill.isHidden = !isWet; if isSoaked { spill.show(looks.spill[Int(frame) % looks.spill.count]) } else if isWet { spill.show(Sprite.swash[Int(time * 6) % 2]) }
        let down = isDucked || hides > 0.6; low = max(0, min(1, low + (down ? dt / 0.26 : hides > 0 && low <= 0.9 ? 0 : -dt / 0.3))); let d = isCalm ? 0 : low == 0 ? slide : down ? Ease.windUp(low, 1.4) : 1 - Ease.back(1 - low, 1.6); if d > 0 { sink(min(0.96, d)) }; picture.alpha = isCalm ? 1 - low : 1
        let s = (isCalm ? 0 : stretch.step(dt)) + max(0, -d), breath = 0.011 * sin(time * 2.3)
        picture.yScale = (1 + 0.32 * s + breath) * (1 + reach); picture.xScale = (1 - 0.2 * s - breath * 0.6) * (1 + reach) * (isCalm ? 1 : side); picture.zRotation = isCalm ? 0 : turn + lean.step(dt); picture.position.x = mood == .hurts || mood == .loses ? shudder : mood == .fears && !isCalm ? 3 * sin(time * 70) : 0; wear(dt); hat.isCalm = isCalm; hat.step(dt)
    }
    /// The marks of a prank stay on his face, whatever he does. In the end they shrink to nothing.
    private func wear(_ dt: Double) {
        rings.isHidden = true; fin.isHidden = true; guard let t = trace else { return }; trace?.left -= dt; if t.left <= 0 { trace = nil; return }
        let n = t.0 == .ink ? rings : fin, k = CGFloat(Ease.back(Ease.ramp(3 - t.left, 0, 0.16), 2) * Ease.ramp(t.left, 0, 0.16)); face.position.y = -slid
        guard t.0 == .ink || t.0 == .fish, let m = shown.mark(t.0 == .ink ? "eyes" : "cheek") else { return }
        n.isHidden = false; n.position = m.point; n.zRotation = m.angle; n.setScale(k * (t.0 == .ink ? m.width / 40 : 1))
    }
    private func show(_ s: Sprite) { shown = s; slid = 0; picture.show(s); hat.sit(on: s) }
    /// The picture slides down behind the sill by a part of its height. What would come out below is cut off.
    private func sink(_ part: Double) {
        let s = shown, h = s.height * (1 - part); picture.setScale(1); slid = s.height * part; hat.position.y -= slid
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
    /// Poked: he jumps, and he shakes his fist.
    var start: Sprite { switch self { case .cuven: .cuvenStart; case .keel: .keelStart; case .granny: .grannyStart; case .cook: .cookStart } }
    /// He thumbs his nose at me, he whistles, and he hangs over his sill.
    var tease: Sprite { switch self { case .cuven: .cuvenTease; case .keel: .keelTease; case .granny: .grannyTease; case .cook: .cookTease } }
    var whistle: Sprite { switch self { case .cuven: .cuvenWhistle; case .keel: .keelWhistle; case .granny: .grannyWhistle; case .cook: .cookWhistle } }
    /// A burp blows him flat, and he looks for the patty that does not come down again.
    var blown: Sprite { switch self { case .cuven: .cuvenBlown; case .keel: .keelBlown; case .granny: .grannyBlown; case .cook: .cookBlown } }
    var empty: Sprite { switch self { case .cuven: .cuvenEmpty; case .keel: .keelEmpty; case .granny: .grannyEmpty; case .cook: .cookEmpty } }
    var stunned: Sprite { switch self { case .cuven: .cuvenStunned; case .keel: .keelStunned; case .granny: .grannyStunned; case .cook: .cookStunned } }
    var fist: [Sprite] { switch self { case .cuven: Sprite.cuvenFist; case .keel: Sprite.keelFist; case .granny: Sprite.grannyFist; case .cook: Sprite.cookFist } }
}

extension BurgerHead {
    /// Every topping lies in an atlas of its own: only what he wears is fetched, and then he puts it on.
    func fetch(_ of: String) {
        let all: [Character: Sprite] = ["L": .pileLettuce, "T": .pileTomato, "O": .pileOnion, "P": .pilePickles, "C": .pileCheddar, "E": .pileEgg, "^": .pileLid]
        Textures.shared.prepare(of.compactMap { all[$0]?.name }) { [weak self] in self?.wear(of) }
    }
}

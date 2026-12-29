import CuvenCore
import SpriteKit

/// One of the two big cooks of the room, nose first. Art units; `node` belongs into the stage of the backdrop.
/// He stands on his hips below the picture: leaning, squashing and stretching turn round that point. The head turns on its neck and does the acting.
final class DuelCook {
    let node = SKNode()
    let side: Side
    private(set) var chef: Chef
    /// Nobody is there: only a dark shape with two eyes.
    private(set) var isShape = false
    /// Distance from the place nose to nose, in art units outwards. 1000 = outside the picture.
    var distance: CGFloat = 1000 { didSet { out.goal = distance } }
    var isReady = false, isCalm = false
    /// The face he makes as long as nothing happens: `grin` blinks and glares now and then, `wait` gets bored and yawns, `oh` is for bad news.
    var rest = DuelMood.grin { didSet { if rest != oldValue { habit = rest; pause = rest == .wait ? .random(in: 5 ... 7) : 1.2 } } }
    /// The shape sleeps: its player has only stepped out for a moment. An unknown one is awake and looks about.
    var isAsleep = false
    /// Smaller than in the painting, and how much lower he stands.
    var zoom: CGFloat = 1 { didSet { node.yScale = zoom; node.xScale = side == .me ? zoom : -zoom } }
    var sink: CGFloat = 0
    /// He has begun to yawn.
    var yawned: @MainActor () -> Void = {}
    /// The burger on his head: he has lost the last match.
    let pile = BurgerHead()
    /// The low sun behind them: a warm rim on the side that looks to the middle, and everything white takes its colour.
    private var rims: [SKSpriteNode?] = []
    private static let sun = Palette.hex(0xFFC27A), light = Palette.hex(0xFFF0E0)

    private let hip = SKNode(), trunk: SKSpriteNode, neck = SKNode(), head: SKSpriteNode, eyes = Sprite.shadowEyes[0].node(z: 1)
    private var out = Spring(1000, frequency: 2.1, damping: 0.62), lean = Spring(0, frequency: 2.6, damping: 0.34), squash = Spring(0, frequency: 3.4, damping: 0.3), duck = Spring(0, frequency: 2.6, damping: 0.5), nod = Spring(0, frequency: 2.8, damping: 0.32), look = Spring(0, frequency: 3.4, damping: 0.8)
    private var clock = Double.random(in: 0 ... 5), fade = 0.0, change: (chef: Chef, isShape: Bool, after: Double)?
    /// The face of the moment, what he does on his own, and the seconds until he does something else.
    private var face: (mood: DuelMood, left: Double)?, habit = DuelMood.grin, pause = 2.0, shown = DuelMood.grin
    /// Hips seen from the tip of the nose.
    private static let hips = CGPoint(x: -320, y: -610)
    /// Tips of the two noses in the approved picture.
    static func nose(_ s: Side) -> CGPoint { s == .me ? Backdrop.at(748, 480) : Backdrop.at(792, 484) }

    init(_ c: Chef, side: Side, isShape shape: Bool = false) {
        chef = c; self.side = side; trunk = (shape ? c.duel.shadow : c.duel.body).node(at: CGPoint(x: -Self.hips.x, y: -Self.hips.y)); head = shape ? SKSpriteNode(texture: nil) : c.duel.grin.node()
        hip.position = Self.hips; neck.zPosition = 1; neck.addChild(head); pile.zPosition = 0.5; head.addChild(pile)
        for n in [trunk, neck, eyes] as [SKNode] { hip.addChild(n) }
        node.addChild(hip); node.xScale = side == .me ? 1 : -1
        put(c, shape)
    }
    private func put(_ c: Chef, _ shape: Bool) {
        chef = c; isShape = shape; let l = c.duel, at = trunk.position
        if !shape, rims.isEmpty {
            rims = [Shade.edge(l.body, Self.sun, alpha: 0.8), Shade.edge(l.grin, Self.sun, alpha: 0.8)]
            for (n, r) in [(trunk, rims[0]), (head, rims[1])] { n.color = Self.light; n.colorBlendFactor = 1; if let r { n.addChild(r) } }
        }
        trunk.show(shape ? l.shadow : l.body); trunk.colorBlendFactor = shape ? 0 : 1; if shape { rims.first??.isHidden = true } else { Shade.follow(rims[0], l.body) }; neck.isHidden = shape; eyes.isHidden = !shape
        if let m = l.body.mark("neck") { neck.position = CGPoint(x: at.x + m.x, y: at.y + m.y) } else { neck.position = at }
        if let m = l.shadow.mark("eyes") { eyes.position = CGPoint(x: at.x + m.x, y: at.y + m.y) }
        face = nil; pause = 1.4; if !shape { show(rest) }                                             // a shape touches no picture but its own: the others may not be in memory
    }
    private func show(_ m: DuelMood) { let s = chef.duel.head(m); shown = m; head.show(s); Shade.follow(rims[1], s); pile.sit(on: s) }

    // MARK: Coming and going

    /// The dark shape dives away; whoever has come runs in from outside.
    func dive() { change = nil; if isCalm { out.goal = 1200 } else { duck.goal = -1; duck.velocity = -9 } }
    func enter(as c: Chef, isShape shape: Bool) { awaited = nil; wish += 1; change = nil; duck.jump(to: 0); put(c, shape); out.jump(to: 1200) }
    /// All pictures of a cook weigh 50 MB and more. Nobody is put up before they are in memory: until then whoever stands there stays. The last wish counts.
    private(set) var awaited: Chef?
    private var wish = 0
    func fetch(_ c: Chef, then go: @escaping @MainActor () -> Void) {
        awaited = c; wish += 1; let n = wish
        Textures.shared.prepare(c.duel.all.map(\.name)) { [weak self] in guard let self, wish == n else { return }; awaited = nil; go() }
    }
    /// Another cook takes the place: this one dives, the next one shoots up.
    func become(_ c: Chef, isShape shape: Bool = false, atOnce: Bool = false) {
        guard c != (awaited ?? change?.chef ?? chef) || shape != (awaited == nil ? change?.isShape ?? isShape : false) else { return }
        if shape { awaited = nil; wish += 1; turn(c, true, atOnce) } else { fetch(c) { [weak self] in self?.turn(c, false, atOnce) } }
    }
    private func turn(_ c: Chef, _ shape: Bool, _ atOnce: Bool) {
        if atOnce { change = nil; duck.jump(to: 0); put(c, shape) } else { change = (c, shape, 0.15); if !isCalm { duck.goal = -1; duck.velocity = -9 } }
    }
    /// Runs to his place, head down.
    func charge() { out.velocity = out.value > 900 ? -5200 : -1400; lean.velocity = -1.6; squash.velocity -= 4; nod.velocity -= 1.5; make(.glare, 0.6) }
    /// How far he is from the place where the noses touch, in art units.
    var gap: Double { out.value }
    /// The window has changed, and with it the place where he stands: he is there at once and does not walk.
    func moved(from old: CGFloat) { out.value += Double(distance - old) }

    // MARK: Acting

    /// A face for a moment.
    func make(_ m: DuelMood, _ seconds: Double) { face = (m, seconds) }
    var isMaking: Bool { face != nil }
    /// One of the three faces for the friend: he throws himself into it.
    func tease(_ m: DuelMood) {
        make(m, m == .tongue ? 1.3 : 1.5); guard !isCalm else { return }
        squash.velocity -= 4.5; lean.velocity += m == .proud ? 1.1 : -1.1; nod.velocity += m == .proud ? 2 : -1.6
    }
    /// A finger in his cheek: the head rocks. The shape of somebody who is not here shuts its eyes tight.
    func poke() {
        if isShape { eyes.show(Sprite.shadowEyes[1]); pause = 0.4 } else { make(.poked, 0.6) }
        guard !isCalm else { return }; nod.velocity += 3.4; squash.velocity += 2.6; lean.velocity += 0.8; pile.hop(0.8)
    }
    /// The second poke: he shows his teeth. The third one: he fills his cheeks and squirts; `spits` is told when the water leaves his mouth.
    func growl() { node.run(.sequence([.wait(forDuration: 0.32), .call { [weak self] in self?.make(.glare, 0.9); if self?.isCalm == false { self?.squash.velocity -= 3 } }]), withKey: "answer") }
    func squirt(_ spits: @escaping @MainActor () -> Void) {
        let puff = SKAction.call { [weak self] in guard let self else { return }; make(.glare, 0.5); if !isCalm { squash.velocity -= 8; nod.velocity += 2 } }
        node.run(.sequence([.wait(forDuration: 0.3), puff, .wait(forDuration: 0.42), .call { [weak self] in guard let self else { return }; make(.oh, 0.6); if !isCalm { nod.velocity -= 4; lean.velocity -= 1.6; squash.velocity += 6 }; spits() }]), withKey: "answer")
    }
    /// His mouth, in the coordinates of `node`.
    var mouth: CGPoint { CGPoint(x: -60, y: -90) }
    /// Where the finger hits, in the coordinates of `node`.
    var cheek: CGPoint { CGPoint(x: -150, y: -20) }
    /// A finger rests on him for a moment.
    func pat() { if !isCalm { squash.velocity += 2.4 } }
    /// Gets a knock on the nose.
    func hit(_ power: Double = 1) { lean.velocity += 2.6 * power; squash.velocity += 5 * power; out.velocity += 900 * power; nod.velocity += 3 * power; pile.hop(power); if power > 0.5 { make(.poked, 0.35) } }
    /// He has run into the other one: stops dead and bounces back a little.
    func recoil() { out.value = 0; out.velocity = 700; squash.velocity = 7; lean.velocity = 1.4; nod.velocity = 2.4; pile.hop(); make(.blink, 0.25) }
    /// His burger flies away over his head: mouth open, the nose follows it.
    func gape() { make(.oh, 1.6); if !isCalm { nod.velocity += 2.8; squash.velocity -= 3.5 } }
    /// Nothing holds the noses apart any more: he falls forward.
    func tumble() { out.velocity = -640; lean.velocity -= 1.2; squash.velocity += 3 }
    /// Makes himself big for a moment.
    func puff() { squash.velocity -= 6; lean.velocity -= 1.2 }

    /// What he does on his own.
    private func idle(_ dt: Double) -> DuelMood {
        pause -= dt; guard pause <= 0 else { return habit }
        switch rest {
        case .grin:
            habit = habit != .grin ? .grin : Double.random(in: 0 ... 1) < 0.65 ? .blink : .glare
            pause = habit == .blink ? 0.13 : habit == .glare ? .random(in: 0.7 ... 1.5) : .random(in: 1.4 ... 3.4)
        case .wait:
            habit = habit == .yawn ? .wait : .yawn; pause = habit == .yawn ? 1.7 : .random(in: 7 ... 12); if habit == .yawn { yawned() }
        default: habit = rest; pause = 1
        }
        return habit
    }
    /// How far the head leans back for a face, in radians; the artists have drawn the neck for 8 degrees either way.
    private func pose(_ m: DuelMood) -> Double {
        switch m {
        case .yawn: 0.1
        case .proud: 0.08
        case .laugh: 0.04 + abs(sin(clock * 13)) * 0.05
        case .tongue: -0.02 + sin(clock * 17) * 0.03
        case .hello: 0.05
        case .poked: 0.07
        case .oh: -0.05 + sin(clock * 1.6) * 0.012
        case .wait: 0.02 + sin(clock * 0.7) * 0.035
        case .glare: -0.025
        default: sin(clock * 1.15) * 0.016
        }
    }

    /// `push` = the noses wander together to the left (-) or right (+), in art units.
    func step(_ dt: Double, push: Double) {
        clock += dt; squash.step(dt)
        if isCalm {
            // no rushing about: he fades away and stands in his new place, or somebody else does
            let isThere = abs(out.value - out.goal) < 1 && change == nil; fade = Ease.clamp(fade + (isThere ? dt : -dt) * 4)
            if !isThere, fade <= 0 { out.jump(to: out.goal); if let c = change { change = nil; put(c.chef, c.isShape) } }
            node.alpha = CGFloat(fade)
        } else { out.step(dt) }
        if !isCalm, var c = change { c.after -= dt; change = c; if c.after <= 0 { change = nil; put(c.chef, c.isShape); duck.value = -1; duck.velocity = 0; duck.goal = 0; squash.velocity -= 3 } }
        duck.step(dt)
        let own = side == .me ? 1.0 : -1
        // whoever is pushed leans back; a cook who waits alone sways slowly
        lean.goal = (rest == .oh ? -0.02 : 0) - own * push * 0.0011 + (isCalm ? 0 : sin(clock * 1.3 + own) * 0.009) + (isReady ? -0.012 : 0)
        lean.step(dt)
        let n = Self.nose(side), breath = isCalm ? 0 : sin(clock * (isAsleep ? 1.4 : 2.3)) * (isAsleep ? 0.011 : 0.006), proud = isReady && !isCalm ? abs(sin(clock * 5.2)) * 0.014 : 0
        node.position = CGPoint(x: n.x + CGFloat(push - own * out.value), y: n.y - sink + CGFloat(max(-1.1, min(0.04, duck.value))) * 900)
        hip.zRotation = CGFloat(lean.value); hip.xScale = CGFloat(1 + squash.value * 0.16 - breath); hip.yScale = CGFloat(1 - squash.value * 0.16 + breath + proud)
        if isShape { return stepShape(dt) }
        if let f = face { face = f.left > dt ? (f.mood, f.left - dt) : nil }
        let m = face?.mood ?? idle(dt); if m != shown { show(m) }; pile.step(dt)
        guard !isCalm else { return }
        nod.goal = pose(m); nod.step(dt); neck.zRotation = CGFloat(max(-0.13, min(0.14, nod.value)))
    }
    /// Two eyes in the dark look about and blink. The eyes of somebody who has stepped out stay shut.
    private func stepShape(_ dt: Double) {
        let at = trunk.position, home = chef.duel.shadow.mark("eyes") ?? Mark(-140, 60)
        pause -= dt
        if isAsleep { eyes.show(Sprite.shadowEyes[1]); look.goal = 0 } else if pause <= 0 {
            let isShut = eyes.texture === Sprite.shadowEyes[1].texture; eyes.show(Sprite.shadowEyes[isShut ? 0 : 1]); pause = isShut ? .random(in: 0.5 ... 3.2) : 0.12
            if isShut, !isCalm { look.goal = [-1, 0, 0, 1].randomElement() ?? 0 }
        }
        look.step(dt); eyes.position = CGPoint(x: at.x + home.x + CGFloat(look.value) * 13, y: at.y + home.y)
    }
}

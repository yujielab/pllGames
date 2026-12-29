import CuvenCore
import SpriteKit

/// The running gag of the title: Cuven behind the gull who has stolen the burger. Now and then he almost has him; every ten seconds or so something else goes wrong (`Gags.swift`).
/// Units: art units of the backdrop's stage. The two run on the spot, their world runs past them as dust and crumbs.
final class Chase {
    /// One step of a script: seconds to wait, then what happens.
    struct Cue {
        let wait: Double, act: @MainActor (Chase) -> Void
        init(_ wait: Double, _ act: @escaping @MainActor (Chase) -> Void) { self.wait = wait; self.act = act }
    }
    let node = SKNode()
    let cuven = Runner(Sprite.titleCuven, upset: Sprite.titleCuvenFlee, wake: Sprite.titleCuvenTrail, phase: 0, shadow: 1, crown: CGPoint(x: 60, y: 452), ground: -464)
    let gull = Runner(Sprite.titleGull, upset: Sprite.titleGullCross, wake: Sprite.titleGullTrail, phase: 1, shadow: 0.9, crown: CGPoint(x: 90, y: 400), ground: -444)
    let services: any Services
    /// Without wild movement: both run on the spot, nobody dashes, jumps or turns round. Follows the switch of the player at once.
    private(set) var calm: Bool
    /// Where the two belong, how far they may roam, and where they are out of sight.
    private(set) var cuvenHome = -434.0, gullHome = 98.0, room = 40.0, leftExit = -1200.0, rightExit = 1200.0
    /// Where Cuven runs while the big wave comes up, and where he ends when he shies from it, both seen from his home.
    private(set) var shy = (from: -20.0, to: -80.0)
    /// Little things in the air and on the ground.
    let bits = Bits()
    let brawl: Brawl, fish = Sprite.fishFly[0].node(scale: 2.1)
    /// A small fish that comes out of the brawl.
    private let stray = Sprite.fishFlop[0].node(scale: 0.72, z: 7)
    /// The big wave; its node belongs into the panorama, behind the pier. And the ring of foam that it burps.
    let guest = SeaGuest()
    private let ring = Sprite.titleWaveRing.node(z: 9)
    /// The gag that is running, nil = the ordinary chase.
    private(set) var isGag = false
    private var untilGag = 6.5, last = -1, crumb = 0.0, dust = 0.0, step = 0, hasEntered = false
    /// Effects of the house, at a place in the coordinates of `node`.
    var burst: (@MainActor (Effects.Burst, CGPoint, CGFloat) -> Void)?
    /// Something very heavy has come down on the planks at this x.
    var thud: (@MainActor (Double) -> Void)?

    init(_ s: any Services) {
        services = s; calm = s.reduceMotion; brawl = Brawl(s)
        gull.node.zPosition = 2; cuven.node.zPosition = 6; brawl.node.zPosition = 8; bits.node.zPosition = 10; fish.zPosition = 9; fish.isHidden = true; ring.isHidden = true; stray.isHidden = true
        [gull.node, cuven.node, brawl.node, bits.node, fish, ring, stray].forEach { node.addChild($0) }
        pace()
    }
    private func pace() { cuven.speed = calm ? 7 : 11; gull.speed = calm ? 7 : 11 }
    /// `zone` = from the left edge of the window to the signpost; `edge` = both edges of the window, in stage units.
    /// `sea` = only in an upright window: the middle of the free water, where the big wave comes up. There the two run along the front edge of the pier, so small that nobody hides the foot of the signpost.
    func layout(zone: ClosedRange<Double>, edge: ClosedRange<Double>, sea: Double?) {
        let isTall = sea != nil, wide = zone.upperBound - zone.lowerBound, k = isTall ? min(0.62, (wide - 64) / 1070) : min(1.04, (wide - 90) / 1070), slack = wide / k - 1070, middle = (zone.lowerBound + zone.upperBound) / 2 / k
        room = min(130, slack * 0.45); cuvenHome = middle + 220 - 434 - min(60, slack * 0.12); gullHome = middle + 220 + 98 + min(90, slack * 0.12)
        node.setScale(k); node.position.y = (k - 1) * 464 - (isTall ? 42 : 0)
        guest.node.position = CGPoint(x: sea ?? k * (gullHome + 58), y: -240); guest.node.setScale((isTall ? 1.2 : 1.04) * k)
        // In an upright window there is hardly any room behind Cuven.
        shy = isTall ? (30, -5) : (-20, -80); leftExit = edge.lowerBound / k - 420; rightExit = edge.upperBound / k + 420
        // The window has changed: whatever was going on is over.
        let new = [zone.lowerBound, zone.upperBound, edge.lowerBound, edge.upperBound]; guard new != measures else { return }
        let isFirst = measures.isEmpty; measures = new; guard hasEntered else { return }
        // The first layout only tells the two from where they come in.
        if isFirst, !calm { cuven.x = leftExit; gull.x = leftExit } else { settle() }
    }
    private var measures: [Double] = []
    /// Nobody has seen a gag since the app was started.
    private static var isNew = true
    /// Ends whatever is going on and takes up the ordinary chase.
    private func settle() {
        node.removeAction(forKey: "script"); brawl.vanish(); fish.removeAllActions(); fish.isHidden = true; ring.removeAllActions(); ring.isHidden = true; stray.removeAllActions(); stray.isHidden = true; guest.vanish(); isGag = false
        cuven.reset(at: cuvenHome, speed: calm ? 7 : 11); gull.reset(at: gullHome, speed: calm ? 7 : 11); if !calm { cruise() }
    }

    // MARK: The ordinary chase

    /// Both come in from the left, the thief first.
    func enter(after s: Double) {
        hasEntered = true
        guard !calm else { cuven.x = cuvenHome; gull.x = gullHome; node.alpha = 0; node.run(.sequence([.wait(forDuration: s), .fadeIn(withDuration: 0.4)])); return }
        cuven.x = leftExit; gull.x = leftExit; isGag = true
        play([Cue(s) { $0.gull.go(to: $0.gullHome + 60, 0.75, Ease.out); $0.gull.stretch.velocity = 2 }, Cue(0.24) { $0.cuven.go(to: $0.cuvenHome + 40, 0.8, Ease.out); $0.cuven.stretch.velocity = 2; $0.services.play("gull_call_0", volume: 0.3, rate: 1.1, pan: 0) }, Cue(0.8) { $0.cruise(); $0.untilGag = 2.6 }])
    }
    /// Back to the ordinary chase.
    func cruise() { isGag = false; untilGag = .random(in: 8 ... 11); almost(after: 0.9) }
    /// He falls back, he comes near, he reaches out: gone.
    private func almost(after s: Double) {
        play([
            Cue(s) { $0.cuven.go(to: $0.cuvenHome - $0.room * 0.5, 1.3); $0.gull.go(to: $0.gullHome, 1.5) },
            Cue(Double.random(in: 1.2 ... 1.9)) { $0.cuven.lean.goal = -0.05; $0.cuven.go(to: $0.cuvenHome + 14, 0.75, Ease.into); $0.gull.go(to: $0.gullHome - 18, 0.7) },
            Cue(0.72) { $0.cuven.lean.goal = 0; $0.cuven.stretch.velocity = 2.6; $0.gull.jump(46, 0.3); $0.gull.stretch.velocity = 2.4; $0.gull.go(to: $0.gullHome + $0.room * 0.5, 0.34, Ease.out)
                $0.bits.feather(from: CGPoint(x: $0.gull.x - 170, y: -300)); $0.bits.puff(CGPoint(x: $0.gull.x - 60, y: -430), 0.9, drift: -420) },
            Cue(0.7) { $0.almost(after: 0.3) },
        ])
    }
    /// A script: wait, then do. A new one replaces the old one.
    func play(_ script: [Cue]) {
        node.run(.sequence(script.flatMap { b in [SKAction.wait(forDuration: b.wait), .call { [weak self] in if let self { b.act(self) } }] }), withKey: "script")
    }
    func begin(gag: @MainActor (Chase) -> Void) { isGag = true; gag(self) }
    /// A point of the wave's drawing in the coordinates of `node`.
    func mouth(_ p: CGPoint) -> CGPoint { node.convert(p, from: guest.node) }
    /// The burp on its way to the left: a ring of foam that grows until it is torn apart.
    func blow(from p: CGPoint) {
        ring.removeAllActions(); ring.position = p; ring.xScale = -0.4; ring.yScale = 0.4; ring.alpha = 1; ring.isHidden = false
        ring.run(.sequence([.group([SKAction.moveBy(x: -980, y: -60, duration: 0.62).eased(Ease.out), .scaleX(to: -1.8, y: 1.8, duration: 0.62, curve: Ease.out), .sequence([.wait(forDuration: 0.42), .fadeOut(withDuration: 0.2)])]), .hide()]))
    }
    /// The fish that was never in this fight lies there, nobody looks at him, and he hops over the front edge of the pier.
    func strand(at x: Double) {
        stray.removeAllActions(); stray.position = CGPoint(x: x, y: -458); stray.zRotation = 0; stray.isHidden = false; stray.run(.loop(Sprite.fishFlop, fps: 9), withKey: "flop")
        stray.run(.sequence([
            .wait(forDuration: 0.3), .call { [weak self] in self?.services.play("fish_flop_0", volume: 0.35, rate: 1.1, pan: 0) }, .wait(forDuration: 0.75),
            .tween(0.5, { $0 }) { _ in { n, t in n.position = CGPoint(x: x + 90 * t, y: -458 + 640 * t - 940 * t * t); n.zRotation = -1.7 * t } },
            .on { $0.isHidden = true; $0.removeAction(forKey: "flop") }, .call { [weak self] in self?.services.play("drop_wet", volume: 0.5, rate: 1.1, pan: 0) },
        ]))
    }
    /// The curtain has started on the right, and the gull is the only one who hears it: over Cuven's head and away, burger and all. Cuven brakes, sees it, and that is the last one sees of him.
    func scatter() {
        guard !calm else { return }
        guest.sink(); if gull.isThrown { gull.node.isHidden = true }; isGag = true
        play([
            Cue(0.04) { $0.gull.isUpset = true; $0.gull.face(-1); $0.gull.jump(300, 0.3); $0.gull.go(to: $0.leftExit, 0.3, { $0 }); $0.services.play("gull_call_1", volume: 0.6, rate: 1.25, pan: 0.1) },
            Cue(0.06) { $0.cuven.speed = 0; $0.cuven.lean.goal = 0.14; $0.bits.puff(CGPoint(x: $0.cuven.x + 150, y: -455), 1.3, drift: 300) },
            Cue(0.06) { $0.cuven.isUpset = true; $0.cuven.stretch.velocity = -3 },
        ])
    }

    // MARK: Fingers

    /// The gull jumps and scolds, Cuven gets a fright. False = nobody was hit. `p` in stage units.
    func poke(_ p: CGPoint) -> Bool {
        let q = CGPoint(x: p.x / node.xScale, y: (p.y - node.position.y) / node.yScale)
        guard q.y < 90, q.y > -500, !node.isHidden else { return false }
        if !gull.node.isHidden, abs(q.x - gull.x - 20) < 170 {
            gull.startle(0.6); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.6, rate: .random(in: 0.95 ... 1.1), pan: 0); services.feel(.soft)
            if !calm { gull.jump(120, 0.42); gull.stretch.velocity = -3; bits.feather(from: CGPoint(x: gull.x - 60, y: -200)); bits.feather(from: CGPoint(x: gull.x + 40, y: -160)) }
            return true
        }
        if !cuven.node.isHidden, abs(q.x - cuven.x) < 230 {
            cuven.startle(0.55); services.play("flip_\(Int.random(in: 0 ... 1))", volume: 0.5, rate: 1, pan: 0); services.feel(.soft)
            if !calm { cuven.jump(110, 0.38); cuven.stretch.velocity = -3; bits.puff(CGPoint(x: cuven.x - 150, y: -455), 1.2, drift: -500) }
            return true
        }
        if guest.contains(guest.node.convert(p, from: node.parent ?? node)) { guest.jolt(3); services.play("jelly", volume: 0.6, rate: .random(in: 0.8 ... 0.95), pan: 0.2); services.feel(.soft); return true }
        return false
    }
    /// Something has hit the planks: whoever is on the ground hops.
    func quake() {
        guard !calm, !isGag else { return }
        cuven.jump(34, 0.22); gull.jump(46, 0.26)
    }

    func update(_ dt: Double) {
        if calm != services.reduceMotion { calm.toggle(); if hasEntered { settle() } }
        [cuven, gull].forEach { $0.update(dt) }; bits.update(dt); brawl.update(dt); guest.update(dt)
        dust -= dt; crumb -= dt
        if dust <= 0 { dust = calm ? 0.42 : 0.17; step += 1; let r = step % 2 == 0 ? cuven : gull; if r.height < 5, abs(r.x) < 1400, !r.node.isHidden, r.speed > 6 { bits.puff(CGPoint(x: r.x - 130 * r.facing, y: r.node.position.y + 6), .random(in: 0.42 ... 0.62), drift: (calm ? -260 : -640) * r.facing) } }
        guard !calm else { return }
        if crumb <= 0 { crumb = .random(in: 0.5 ... 1.1); if !gull.node.isHidden, gull.speed > 6 { bits.crumb(from: CGPoint(x: gull.x + 90 * gull.facing, y: -250 + gull.height), drift: -520 * gull.facing) } }
        guard !isGag else { return }
        untilGag -= dt
        if untilGag <= 0 {
            // The very first one is the hero of the match, after that whatever comes.
            let count = Self.gags.count; var i = Self.isNew ? count - 1 : Int.random(in: 0 ..< count); if i == last { i = (i + 1) % count }
            Self.isNew = false; last = i; begin(gag: Self.gags[i])
        }
    }
}

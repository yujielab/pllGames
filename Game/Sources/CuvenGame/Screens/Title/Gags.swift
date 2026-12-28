import SpriteKit

/// The things that go wrong during the chase. Each gag is a short script that starts from the ordinary chase and ends in it.
extension Chase {
    /// Out of sight: both turn round and are again what they were.
    private func calmDown() { for r in [gull, cuven] { r.face(1); r.isUpset = false; r.speed = 11 } }

    static let gags: [@MainActor (Chase) -> Void] = [fight, turnabout, bigFish, leapfrog]

    /// He has him! A cloud of dust, boots, feathers. The gull comes out in front, burger and all.
    static func fight(_ c: Chase) {
        let spot = c.gullHome - 60
        c.play([
            Cue(0) { $0.cuven.stretch.goal = -0.14; $0.cuven.lean.goal = 0.1; $0.cuven.go(to: $0.cuvenHome - 60, 0.3, Ease.out); $0.gull.go(to: spot, 0.5) },
            Cue(0.34) { $0.cuven.stretch.goal = 0.2; $0.cuven.lean.goal = -0.1; $0.cuven.go(to: spot - 60, 0.2, Ease.into) },
            Cue(0.18) { $0.brawl.open(at: CGPoint(x: spot, y: -300)); $0.burst?(.impact, CGPoint(x: spot, y: -280), 1.5); $0.services.play("stun", volume: 0.5, rate: 1, pan: 0); $0.services.play("gull_call_1", volume: 0.4, rate: 1.2, pan: 0) },
            Cue(0.08) { $0.cuven.node.isHidden = true; $0.gull.node.isHidden = true; $0.cuven.stretch.goal = 0; $0.cuven.lean.goal = 0 },
            Cue(0.4) { $0.bits.toss(.feather[0], from: CGPoint(x: spot, y: -200), CGVector(dx: 260, dy: 720)); $0.bits.toss(.crumb[1], from: CGPoint(x: spot, y: -200), CGVector(dx: -340, dy: 640)); $0.services.play("press_0", volume: 0.4, rate: 1.2, pan: 0) },
            Cue(0.4) { $0.bits.toss(.feather[1], from: CGPoint(x: spot, y: -200), CGVector(dx: -200, dy: 800)); $0.bits.toss(.starLead, from: CGPoint(x: spot, y: -160), CGVector(dx: 420, dy: 700), size: 1.6); $0.services.play("gull_swat", volume: 0.4, rate: 1.1, pan: 0) },
            Cue(0.4) { $0.bits.toss(.confetti[3], from: CGPoint(x: spot, y: -200), CGVector(dx: 180, dy: 860)); $0.bits.toss(.starLead, from: CGPoint(x: spot, y: -160), CGVector(dx: -420, dy: 620), size: 1.3); $0.services.play("press_1", volume: 0.4, rate: 1.1, pan: 0) },
            Cue(0.45) { $0.gull.node.isHidden = false; $0.gull.x = spot; $0.gull.stretch.value = 0.35; $0.gull.jump(90, 0.35); $0.gull.go(to: $0.gullHome + $0.room, 0.4, Ease.out); $0.services.play("gull_call_0", volume: 0.5, rate: 1, pan: 0.2) },
            Cue(0.3) { $0.brawl.close(); $0.cuven.node.isHidden = false; $0.cuven.x = spot - 120; $0.cuven.dazed(0.95); $0.cuven.lean.value = 0.12; $0.services.play("puff", volume: 0.4, rate: 1, pan: 0) },
            Cue(0.45) { $0.cuven.lean.velocity = 2; $0.cuven.stretch.velocity = 1.5 },
            Cue(0.45) { $0.cuven.isUpset = false; $0.cuven.speed = 14; $0.cuven.jump(70, 0.28) },
            Cue(0.26) { $0.cuven.speed = 11; $0.cuven.go(to: $0.cuvenHome, 1, Ease.inOut); $0.gull.go(to: $0.gullHome, 1.1) },
            Cue(0.4) { $0.cruise() },
        ])
    }

    /// The gull stops, turns round and scolds: now Cuven runs. Out on the left, and back in the right order.
    static func turnabout(_ c: Chase) {
        c.play([
            Cue(0) { $0.gull.stretch.goal = -0.16; $0.gull.lean.goal = 0.16; $0.gull.speed = 3; $0.bits.puff(CGPoint(x: $0.gull.x + 60, y: -430), 1.1, drift: 260); $0.services.play("slip", volume: 0.35, rate: 1.2, pan: 0) },
            Cue(0.32) { $0.gull.face(-1); $0.gull.isUpset = true; $0.gull.stretch.goal = 0; $0.gull.lean.goal = -0.08; $0.gull.speed = 13; $0.gull.jump(50, 0.24); $0.services.play("gull_call_1", volume: 0.6, rate: 0.9, pan: 0) },
            Cue(0.06) { $0.cuven.isUpset = true; $0.cuven.jump(130, 0.42); $0.cuven.stretch.velocity = -4; $0.cuven.speed = 0 },
            Cue(0.24) { $0.cuven.face(-1) },
            Cue(0.18) { $0.cuven.speed = 15; $0.cuven.stretch.velocity = 3; $0.cuven.go(to: $0.leftExit, 0.75, Ease.into); $0.gull.go(to: $0.leftExit, 1.15, Ease.into) },
            Cue(1.5) { $0.calmDown(); $0.gull.lean.goal = 0; $0.gull.go(to: $0.gullHome + 40, 0.7, Ease.out); $0.services.play("ui_whoosh", volume: 0.25, rate: 1.4, pan: -0.5) },
            Cue(0.22) { $0.cuven.go(to: $0.cuvenHome + 20, 0.75, Ease.out) },
            Cue(0.8) { $0.cruise() },
        ])
    }

    /// Both out on the right. A moment of peace. Then they come back, and behind them the biggest fish of the bay.
    static func bigFish(_ c: Chase) {
        c.fish.isHidden = true
        c.play([
            Cue(0) { $0.gull.stretch.velocity = 3; $0.gull.go(to: $0.rightExit, 0.65, Ease.into) },
            Cue(0.12) { $0.cuven.stretch.velocity = 3; $0.cuven.go(to: $0.rightExit, 0.75, Ease.into) },
            Cue(1.25) { $0.gull.face(-1); $0.cuven.face(-1); $0.cuven.isUpset = true; $0.gull.speed = 15; $0.cuven.speed = 15; $0.gull.go(to: $0.leftExit, 1.5, { $0 }); $0.services.play("gull_call_1", volume: 0.6, rate: 1.2, pan: 0.5) },
            Cue(0.25) { $0.cuven.go(to: $0.leftExit, 1.5, { $0 }) },
            Cue(0.35) { c in
                c.fish.isHidden = false; c.fish.position = CGPoint(x: c.rightExit + 160, y: -330); c.services.play("fish_fly", volume: 0.5, rate: 0.8, pan: 0.4)
                c.fish.run(.loop(Sprite.fishFly, fps: 10), withKey: "swim")
                c.fish.run(.sequence([.moveTo(x: c.leftExit - 160, duration: 1.7), .hide(), .on { $0.removeAllActions() }]))
                // So heavy that everything on the pier shakes each time it comes down.
                c.fish.run(.repeatForever(.sequence([SKAction.moveTo(y: -130, duration: 0.22).eased { sin($0 * .pi / 2) }, SKAction.moveTo(y: -330, duration: 0.2).eased { 1 - cos($0 * .pi / 2) }, .on { [weak c] n in c?.thud?(n.position.x) }])))
            },
            Cue(1.9) { $0.calmDown(); $0.gull.go(to: $0.gullHome + 40, 0.75, Ease.out) },
            Cue(0.24) { $0.cuven.go(to: $0.cuvenHome + 20, 0.8, Ease.out) },
            Cue(0.8) { $0.cruise() },
        ])
    }

    /// He jumps, the gull jumps higher and is suddenly behind him.
    static func leapfrog(_ c: Chase) {
        c.play([
            Cue(0) { $0.cuven.stretch.goal = -0.16; $0.cuven.lean.goal = 0.08; $0.cuven.go(to: $0.cuvenHome - 40, 0.28, Ease.out) },
            Cue(0.3) { $0.cuven.stretch.goal = 0.22; $0.cuven.go(to: $0.gullHome + 60, 0.42, Ease.into); $0.cuven.jump(60, 0.4) },
            Cue(0.06) { $0.gull.stretch.velocity = -5; $0.gull.jump(430, 0.85); $0.gull.go(to: $0.cuvenHome - 20, 0.85, Ease.inOut); $0.gull.speed = 16; $0.services.play("gull_flap", volume: 0.5, rate: 1.2, pan: 0) },
            Cue(0.4) { $0.cuven.stretch.goal = 0; $0.cuven.lean.goal = 0.14; $0.cuven.speed = 0; $0.cuven.isUpset = true; $0.cuven.go(to: $0.gullHome + 130, 0.4, Ease.out); $0.bits.puff(CGPoint(x: $0.cuven.x + 150, y: -455), 1.2, drift: 240); $0.services.play("slip", volume: 0.4, rate: 1, pan: 0.2) },
            Cue(0.45) { $0.gull.face(-1); $0.services.play("gull_call_0", volume: 0.5, rate: 1.15, pan: -0.2) },
            Cue(0.12) { $0.gull.go(to: $0.leftExit, 0.7, Ease.into); $0.cuven.jump(70, 0.3); $0.cuven.lean.goal = 0 },
            Cue(0.2) { $0.cuven.face(-1); $0.cuven.isUpset = false; $0.cuven.speed = 14; $0.cuven.stretch.velocity = 3; $0.cuven.go(to: $0.leftExit, 0.95, Ease.into) },
            Cue(1.5) { $0.calmDown(); $0.gull.go(to: $0.gullHome + 40, 0.75, Ease.out) },
            Cue(0.24) { $0.cuven.go(to: $0.cuvenHome + 20, 0.8, Ease.out) },
            Cue(0.8) { $0.cruise() },
        ])
    }
}

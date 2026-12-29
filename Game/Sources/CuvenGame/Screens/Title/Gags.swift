import SpriteKit

/// The things that go wrong during the chase. Each gag is a short script that starts from the ordinary chase and ends in it.
extension Chase {
    /// Out of sight: both turn round and are again what they were.
    private func calmDown() { for r in [gull, cuven] { r.face(1); r.isUpset = false; r.speed = 11 } }

    static let gags: [@MainActor (Chase) -> Void] = [fight, turnabout, bigFish, leapfrog, hungry]

    /// The big wave of the match has smelt the burger. It swallows the gull, gets him down the wrong way and burps him out again, straight at Cuven.
    static func hungry(_ c: Chase) {
        c.play([
            Cue(0) { $0.guest.rise(); $0.services.play("tide_0", volume: 0.5, rate: 1.1, pan: 0.2); $0.cuven.lean.goal = 0; $0.cuven.go(to: $0.cuvenHome + $0.shy.from, 0.9); $0.gull.go(to: $0.gullHome, 0.9) },
            Cue(0.85) { $0.guest.show(.right); $0.services.play("sniff", volume: 0.6, rate: 0.8, pan: 0.2) },
            Cue(0.6) { $0.guest.show(.lick, push: 2.2); $0.services.play("slurp", volume: 0.55, rate: 0.85, pan: 0.2) },
            // Cuven is the first who sees it.
            Cue(0.6) { $0.guest.show(.right, push: 0.8); $0.cuven.isUpset = true; $0.cuven.speed = 0; $0.cuven.lean.goal = 0.14; $0.cuven.go(to: $0.cuvenHome + $0.shy.to, 0.45, Ease.out); $0.bits.puff(CGPoint(x: $0.cuven.x + 150, y: -455), 1.3, drift: 260); $0.services.play("slip", volume: 0.35, rate: 1, pan: -0.3); $0.services.play("voice_cuven_3", volume: 0.6, rate: 1, pan: -0.3) },
            // The gull wonders why nobody follows him.
            Cue(0.5) { $0.gull.stretch.goal = -0.12; $0.gull.lean.goal = 0.1; $0.gull.speed = 0; $0.gull.face(-1); $0.services.play("gull_call_0", volume: 0.4, rate: 0.85, pan: 0.1) },
            Cue(0.42) { $0.guest.show(.open, push: -2.6); $0.services.play("tide_2", volume: 0.4, rate: 1.2, pan: 0.2) },
            Cue(0.34) { $0.gull.isUpset = true; $0.gull.lean.goal = 0; $0.gull.jump(60, 0.22); $0.services.play("gull_call_1", volume: 0.6, rate: 1.25, pan: 0.1) },
            // A jump the wrong way.
            Cue(0.3) { c in
                let p = c.mouth(SeaGuest.mouth); c.gull.stretch.goal = 0; c.gull.isThrown = true; c.gull.jump(430, 0.62); c.gull.go(to: p.x, 0.62, Ease.inOut); c.services.play("gull_flap", volume: 0.6, rate: 1.3, pan: 0.1)
                c.gull.node.run(.group([SKAction.scale(to: 0.42, duration: 0.62).eased(Ease.into), SKAction.moveTo(y: p.y - 92, duration: 0.62).eased(Ease.inOut)]), withKey: "throw")
            },
            Cue(0.6) { c in
                let p = c.mouth(SeaGuest.mouth); c.gull.node.isHidden = true; c.guest.show(.gulp, push: 5); c.services.play("gulp_0", volume: 0.8, rate: 0.9, pan: 0.2); c.thud?(c.gullHome)
                c.burst?(.water, CGPoint(x: p.x + 60, y: p.y), 1.3); c.bits.toss(.feather[0], from: p, CGVector(dx: -240, dy: 620)); c.bits.toss(.feather[1], from: p, CGVector(dx: 200, dy: 700))
            },
            Cue(0.42) { $0.guest.show(.chew); $0.cuven.lean.goal = 0.05; $0.services.play("chew", volume: 0.6, rate: 0.9, pan: 0.2) },
            Cue(0.62) { $0.bits.toss(.feather[0], from: $0.mouth(CGPoint(x: 130, y: 60)), CGVector(dx: -120, dy: 560)); $0.guest.jolt(1.4); $0.services.play("chew", volume: 0.5, rate: 1.05, pan: 0.2) },
            // Three kicks from inside.
            Cue(0.6) { $0.guest.show(.full, push: -3); $0.cuven.lean.goal = 0.12; $0.services.play("gurgle", volume: 0.7, rate: 1, pan: 0.2) },
            Cue(0.26) { $0.guest.jolt(-2.4) }, Cue(0.2) { $0.guest.jolt(-2.8); $0.services.play("gull_call_1", volume: 0.15, rate: 0.7, pan: 0.2) }, Cue(0.18) { $0.guest.jolt(-3.2) },
            Cue(0.24) { c in
                c.guest.show(.burp, isTurned: true, push: 4); c.services.play("burp_big_0", volume: 0.85, rate: 1, pan: 0); c.services.feel(.burp); c.thud?(c.cuven.x + 60)
                let p = c.mouth(SeaGuest.burper); c.blow(from: p); c.burst?(.water, p, 1.5)
                c.gull.x = p.x; c.gull.node.position.y = p.y - 60; c.gull.node.isHidden = false; c.gull.jump(150, 0.5); c.gull.stretch.velocity = 4; c.gull.go(to: c.leftExit, 0.62, { $0 })
                c.gull.node.run(.group([SKAction.scale(to: 1, duration: 0.24).eased(Ease.out), SKAction.moveTo(y: -400, duration: 0.5).eased(Ease.into)]), withKey: "throw")
                c.cuven.isThrown = true; c.cuven.lean.goal = 0.5; c.cuven.jump(210, 0.6); c.cuven.stretch.velocity = 4; c.cuven.go(to: c.leftExit, 0.6, Ease.into)
                for i in 0 ..< 3 { c.bits.toss(.feather[i % 2], from: p, CGVector(dx: -420 - 160 * Double(i), dy: 260 + 170 * Double(i))) }
            },
            Cue(0.85) { $0.guest.show(.pardon, isTurned: true); $0.services.play("hic_0", volume: 0.7, rate: 0.85, pan: 0.1) },
            Cue(0.95) { $0.guest.sink(); $0.services.play("tide_back_0", volume: 0.4, rate: 1.1, pan: 0.2); for r in [$0.gull, $0.cuven] { r.reset(at: $0.leftExit, speed: 11) } },
            Cue(0.2) { $0.gull.go(to: $0.gullHome + 40, 0.75, Ease.out); $0.gull.stretch.velocity = 2; $0.services.play("ui_whoosh", volume: 0.25, rate: 1.4, pan: -0.5) },
            Cue(0.24) { $0.cuven.go(to: $0.cuvenHome + 20, 0.8, Ease.out); $0.cuven.stretch.velocity = 2 },
            Cue(0.8) { $0.cruise() },
        ])
    }

    /// He has him! A cloud of dust, boots, feathers. It holds its breath and bursts: the gull comes out in front, burger and all, and between the two lies somebody who was never in this fight.
    static func fight(_ c: Chase) {
        let spot = c.gullHome - 60, heap = CGPoint(x: spot, y: -200)
        c.play([
            Cue(0) { $0.cuven.stretch.goal = -0.14; $0.cuven.lean.goal = 0.1; $0.cuven.go(to: $0.cuvenHome - 60, 0.3, Ease.out); $0.gull.go(to: spot, 0.5) },
            Cue(0.34) { $0.cuven.stretch.goal = 0.2; $0.cuven.lean.goal = -0.1; $0.cuven.go(to: spot - 60, 0.2, Ease.into) },
            Cue(0.18) { $0.brawl.open(at: CGPoint(x: spot, y: -300)); $0.burst?(.impact, CGPoint(x: spot, y: -280), 1.5); $0.services.play("stun", volume: 0.5, rate: 1, pan: 0); $0.services.play("gull_call_1", volume: 0.4, rate: 1.2, pan: 0) },
            Cue(0.08) { $0.cuven.node.isHidden = true; $0.gull.node.isHidden = true; $0.cuven.stretch.goal = 0; $0.cuven.lean.goal = 0 },
            Cue(0.44) { $0.bits.toss(.feather[0], from: heap, CGVector(dx: 260, dy: 720)); $0.bits.toss(.crumb[1], from: heap, CGVector(dx: -340, dy: 640)) },
            Cue(0.38) { $0.bits.toss(.feather[1], from: heap, CGVector(dx: -200, dy: 800)); $0.bits.toss(.starLead, from: heap, CGVector(dx: 420, dy: 700), size: 1.6) },
            Cue(0.28) { $0.bits.toss(.confetti[3], from: heap, CGVector(dx: 180, dy: 860)); $0.bits.toss(.starLead, from: heap, CGVector(dx: -420, dy: 620), size: 1.3) },
            Cue(Brawl.bang - 1.18) {
                $0.brawl.close(); $0.services.play("puff", volume: 0.5, rate: 1, pan: 0); $0.services.play("gull_call_0", volume: 0.5, rate: 1, pan: 0.2); $0.strand(at: spot - 30)
                $0.gull.node.isHidden = false; $0.gull.x = spot; $0.gull.stretch.value = 0.35; $0.gull.jump(90, 0.35); $0.gull.go(to: $0.gullHome + $0.room, 0.4, Ease.out)
                $0.cuven.node.isHidden = false; $0.cuven.x = spot - 250; $0.cuven.dazed(1.0); $0.cuven.lean.value = 0.12
            },
            Cue(0.5) { $0.cuven.lean.velocity = 2; $0.cuven.stretch.velocity = 1.5 },
            Cue(0.55) { $0.cuven.isUpset = false; $0.cuven.speed = 14; $0.cuven.jump(70, 0.28) },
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

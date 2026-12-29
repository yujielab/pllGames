import CuvenCore
import SpriteKit

/// The end of a match. The big wave swallows whoever has gone under and gives back what it does not like. When the time is up it looks from one to the other and drops on the loser.
/// Nobody's face knows the winner before the water has hit.
extension World {
    private func hush(_ on: Bool) { table.services.loop("harbour_loop", volume: on ? 0 : 0.8, rate: 1) }

    // MARK: A knock-out

    func knockOut(_ winner: Side) {
        // nothing is on its way any more
        rolling = [:]; bite = nil; for t in tosses { t.stop() }; if isShut { shop.shut(false) }; end = 0; isOver = true; acting.close(); hush(true); light.goOut(); shop.cook.feel(winner == .me ? .fears : .stares, for: .infinity); winner == .me ? swallowHim() : swallowMe()
        // the bite stands alone: no music, and stoves and cranes are hardly heard
        table.services.music(nil, fade: 0.06, then: nil); after(0.01) { [unowned self] in table.services.hush(1.2) }
        after(Last.laughs - Last.still) { [unowned self] in if winner == .me { laugh(1) } else { shop.cook.feel(.gloats, for: .infinity); speak(1) } }
    }
    /// The mouth shuts, on both telephones in the same moment. It is the loudest of the whole match.
    private func bites() { rig?.shake(0.7); table.services.feel(.bite) }

    /// The mouth comes up round his shop, lifts it out of the water, and shuts.
    private func swallowHim() {
        after(0.01) { [unowned self] in sea.wave.devour(.rival, at: .zero, scale: 1, closed: { [unowned self] in shop.leave(); shop.node.zPosition = 20; lamp.burn(); bites(); isShown = true; rig?.still = frame.cut }, burp: { [unowned self] in giveBack() }) }
        after(0.02) { [unowned self] in shop.splash(0.1, scale: 1.5); after(0.1) { [unowned self] in shop.settle(isWreck: true) } }; after(0.4) { [unowned self] in shop.node.zPosition = 45; shop.scoop() }
        // the splash that hid the wreck is a puddle by then, and nothing of it may lie over the mouth
        after(0.43) { [unowned self] in shop.spray.node.isHidden = true }; clearTheAir(in: 0.4)
    }
    private func giveBack() { hush(false); light.comeBack(); rig?.shake(0.4); table.services.feel(.thud)
        // every third time the gull comes to drink the sea (LastLaughs). Whoever has been taken for a burger always flies out himself
        if table.pile?.on == .rival || table.matchNumber % 3 == 1 { openAsUsual() } else if table.matchNumber % 3 == 0 { hatsOff() }
    }

    /// Where he comes down, right of the big wave. Without camera moves my counter is still there, and he must stay above it; upright the near water stands higher in the picture.
    private func lands(_ x: CGFloat) -> CGPoint { CGPoint(x: (table.isCalm ? 262 : x) * (frame.isMirrored ? -1 : 1), y: sea(in: frame)) }
    private func sea(in f: BayFrame) -> CGFloat { table.isCalm ? -4 : f.half.height > f.half.width ? -46 : -112 }
    /// The window has changed in the middle of it.
    func turned(from old: BayFrame) {
        let y = sea(in: frame) - sea(in: old); if y != 0 { jetsam.rise(by: y); gentleman?.node.position.y += y }
        if isSpat { hideWave(frame.half.width < 500) }; if isShown { rig?.still = frame.cut }; lieDown()
    }
    private func lieDown() { if let t = lived { let p = WavePath(table.window, table.layout), x = -p.toRival * p.at(t).x; beside = p.toRival * max(0, x - 400) } }
    /// Points per unit out there when the camera has come to rest: what the gentleman says is written as large in every window.
    var spoken: CGFloat { frame.unit * 1.08 * (table.isCalm ? frame.cut.zoom : frame.embrace) }
    /// Only his hat comes back, and it is quiet for a moment.
    private func hatsOff() {
        let side: CGFloat = frame.isMirrored ? -1 : 1, hat = table.rival.endHat.node()
        jetsam.spit(hat, .init(from: sea.wave.mouth, to: lands(340), scale: 0.79, height: 300, turns: side, after: 0.05, duration: 0.6, isGone: true), isCalm: table.isCalm) { [unowned self] in
            let g = Gentleman(table.rival, words: table.say(Say.Curtain.hats), unit: spoken, isMirrored: frame.isMirrored) { [weak self] in self?.play($0, 0.8) }
            // in front of the foam that falls when the wave rolls on: his face is the last thing one sees
            let at = lands(340); g.node.position = at; g.node.zPosition = 4; jetsam.node.addChild(g.node); gentleman = g; play("drop_soft"); sea.spray.play(at: CGPoint(x: at.x, y: at.y - 24), scale: 0.4)
        }
    }
    /// First his door, and he hangs over it as over his window sill. Then his pan falls on his head (not in the calm version). Last comes the sign of his shop, and it lands round his neck.
    private func openAsUsual() {
        let side: CGFloat = frame.isMirrored ? -1 : 1, from = sea.wave.mouth, calm = table.isCalm, cook = shop.cook, at = { [unowned self] (x: CGFloat, y: CGFloat) in let p = lands(366); return CGPoint(x: p.x + x * side, y: p.y + y) }
        let raft = SKNode(), door = SKNode(), plank = Sprite.gulletDoor.node(scale: 1.25), lace = Sprite.foam[0].node(at: CGPoint(x: 0, y: -26), scale: 1.25, z: -1); plank.zRotation = .pi / 2; door.addChild(plank); door.yScale = 0.42; door.position.y = -12; door.zPosition = 3
        cook.node.removeFromParent(); for n in [cook.node, door, lace] { raft.addChild(n) }; cook.feel(.starts, for: 9)
        jetsam.spit(raft, .init(from: from, to: at(0, 0), scale: 1, height: 230, turns: side, after: 0.06, duration: 0.52), isCalm: calm) { [unowned self] in
            sea.spray.play(at: at(0, -24), scale: 0.8); play("drop_wet"); play("splat_cloth", 0.5); cook.feel(.stares, for: 9)
        }
        let pan = panNode()
        if !calm { jetsam.spit(pan, .init(from: from, to: at(0, 168), scale: 1, height: 250, turns: -2 * side, after: 0.3, duration: 0.6, lean: 0.3 * side, isGone: true), isCalm: calm) { [unowned self] in
            play("clash", 0.8); table.services.feel(.tap); cook.feel(.hangs, for: 0.64); after(0.62) { cook.feel(.stares, for: 9) }; let head = at(0, 168); table.fx.burst(.stars, at: window(x: head.x, y: head.y), power: 0.7, inFront: true)
            let twin = panNode(); jetsam.spit(twin, .init(from: head, to: at(196, 8), scale: 1, height: 70, turns: -side, duration: 0.42, lean: -0.2 * side, isWhole: true), isCalm: calm) { [unowned self] in sea.spray.play(at: at(196, -16), scale: 0.4); play("drop_wet", 0.5) }
        } }
        // whoever has been taken for a burger is told so by the wave: no second word then
        guard table.pile?.on != .rival else { return }
        let worn = sign(), neck: CGFloat = 72; worn.isHidden = true; worn.position.y = neck; worn.zPosition = 4; raft.addChild(worn)
        jetsam.spit(sign(), .init(from: from, to: at(0, neck), scale: 1, height: 300, turns: side, after: 0.52, duration: 0.7, isGone: true), isCalm: calm) { [unowned self] in
            worn.isHidden = false; if !calm { worn.run(.sequence([.rotate(toAngle: 0.3 * side, duration: 0.12, curve: Ease.out), .rotate(toAngle: 0, duration: 1.1, curve: Ease.elastic)])) }
            jetsam.nudge(); play("hat_on"); play("drop_soft", 0.8); cook.feel(.stares, for: 9); speak(3)
        }
    }
    /// His pan. Its handle always points away from him, or it would lie across his sign.
    private func panNode() -> SKNode { let n = SKNode(), p = Sprite.gulletPan.node(scale: 0.55); if frame.isMirrored { p.xScale = -p.xScale }; n.addChild(p); return n }
    /// The sign of his shop on its string. Origin = the collar of whoever wears it.
    private func sign() -> SKNode {
        let n = Sprite.gulletSign.node(scale: 1.1), m = Sprite.gulletSign.mark("text") ?? Mark(2, -88, 4, 150), words = table.say(Say.Curtain.open).split(separator: " ").map(String.init), isLong = words.count > 1
        // three words stand on two lines, or nobody could read them on a phone
        let w = Lettering(isLong ? words.dropLast().joined(separator: " ") + "\n" + words[words.count - 1] : words.joined(), size: isLong ? 27 : 42, color: Palette.hex(0x74300A), maxWidth: 118).node
        // the seaweed hangs over the left end of the board
        w.position = CGPoint(x: m.x + 17, y: m.y + 1); w.zRotation = m.angle; w.zPosition = 0.1; n.addChild(w); return n
    }
    /// It takes me. What one sees of that from inside is the business of the Director.
    private func swallowMe() {
        let wave = sea.wave; isLost = true; edge.flood.end(); clearTheAir(after: 0.25 - Last.still, in: Last.inside - 0.25)
        after(0.01) { [unowned self] in wave.devour(.me, at: CGPoint(x: -frame.sill.x, y: -frame.sill.y - 156), scale: 1.2, closed: { [unowned self] in bites() }, burp: { [unowned self] in isSpat = true; hideWave(frame.half.width < 500); hush(false); light.comeBack(); rig?.shake(0.4); table.services.feel(.thud); shop.cook.feel(.stares, for: .infinity) }) }
        after(Last.inside - Last.still) { [unowned self] in hideWave(true) }
    }
    /// Smoke and steam over my griddle do not belong to the bay: they leave the picture together with my kitchen, or they would hang before the face of the wave. Without camera moves the kitchen stays, and so do they.
    private func clearTheAir(after s: Double = 0, in seconds: Double) {
        let fx = table.fx, down = -1.3 * table.window.height; guard !table.isCalm else { return }
        after(s) { fx.back.run(.moveBy(x: 0, y: down, duration: seconds, curve: Ease.into)) }
        after(s + seconds + 0.02) { fx.air.clear(); fx.back.position = .zero }
    }
    private func hideWave(_ on: Bool) { sea.wave.node.isHidden = on; if on { sea.wave.behind.isHidden = true } }

    // MARK: The time is up

    private var him: CGPoint { CGPoint(x: 0, y: 118) }
    private var me: CGPoint { bay(CGPoint(x: table.window.width / 2, y: CGFloat(table.layout.counterTop) - 30)) }

    /// The whistle. What he has built so far jumps into the open mouth, finished or not. If there is nothing, his empty plate does. The wave opens its mouth for it by itself.
    func timeIsUp() {
        guard !isOver else { return }
        isOver = true; weighing = 0; acting.close(); let cook = shop.cook, wave = sea.wave, s = shop.sill.node.position, from = CGPoint(x: s.x, y: s.y + 26)
        guard !isShut else { return }                                               // nobody is at home over there
        cook.feel(cook.isWet ? .fumes : .robbed, for: 0.8)
        tosses[0].fly(Toss.Way(from: { from }, to: { wave.mouth }, start: 0.6, end: 0.36, height: 210, duration: 0.45, turns: 1, swells: 0.62), load: shop.sill.jump() ?? Sprite.tray.node()) {}
    }
    /// Whoever the big wave looks at is frightened: at the edge of the last bite, and while it chews after the whistle. If the water stands at his window he keeps his goggles on until it has hit him.
    func fear(_ dt: Double) {
        if let t = weighing { weighing = t + dt; if t > 0.6, !hasFallen { let isHe = sea.wave.suspect == .rival, isWet = shop.cook.isWet; shop.cook.feel(isHe ? isWet ? .starts : .fears : isWet ? .looks : .stares, for: .infinity) } }
        else if !isOver, table.brink == .rival, rolling.isEmpty, !acting.isOn { shop.cook.feel(.fears, for: 0.2) }
    }

    /// The verdict. When the last swell has hit, the big wave drops on the loser. In a draw it bursts over both.
    func timeUp(_ winner: Side?) {
        timeIsUp(); if isShut { shop.shut(false) }
        let (loser, other) = winner == .rival ? (me, him) : (him, me), drop = winner.map { $0 == .me ? CGPoint(x: frame.isMirrored ? 50 : -50, y: -60) : CGPoint(x: me.x, y: me.y - 90) }
        if winner == .me, !table.isCalm { lived = water.value; lieDown() }
        let falls = sea.wave.judge(looks: [loser, other], drop: drop, scale: winner == .me ? 1.5 : 2.1, after: table.falls) { [unowned self] in decided(winner) }
        rig?.fall = falls; if winner == .me { clearTheAir(after: falls - 0.26, in: 0.46) }
        guard winner == .rival, !table.isCalm else { return }
        // the near water goes while the wave comes up: nothing stands between the open mouth and the glass. Behind the water that falls it comes back
        clearTheAir(after: falls - 0.36, in: 0.36); after(falls - 0.46) { [unowned self] in sea.front.run(.fadeAlpha(to: 0, duration: 0.12)) }; after(falls + 0.2) { [unowned self] in sea.front.removeAllActions(); sea.front.alpha = 1 }
    }
    private func decided(_ winner: Side?) {
        rig?.fall = 0; hasFallen = true; rig?.shake(0.8); play("tide_2"); table.services.feel(.blow, strength: 1); verdict = winner.map { $0 == .me ? 1 : -1 }; light.comeBack(isDraw: winner == nil); let cook = shop.cook
        if winner != .rival { for (d, x, s) in [(0, 0.3, winner == nil ? 1.1 : 2), (0.05, -0.7, 0.8), (0.1, 0.75, 0.8)] { shop.splash(x, scale: s, after: d) }; shop.hit(3) }
        // from one frame to the next, behind the splash, or while the water covers the lens
        if let w = winner { after(w == .me ? 0.12 : 0.18) { [unowned self] in shop.settle(isWreck: w == .me); if w == .rival { isSpat = true; hideWave(frame.half.width < 500) } } }
        if winner != .me { for (d, x, p) in [(0, -0.35, 1.4), (0.1, 0.2, 1.3), (0.24, 0.6, 1.1)] { edge.slap(at: frame.half.width * x, power: p, after: d) } }
        switch winner {
        case .me: cook.feel(.hurts, for: 0.34); after(0.34) { cook.feel(.loses, for: .infinity) }; after(0.35) { [unowned self] in laugh(1) }; after(Self.complains) { [unowned self] in complain() }
        case .rival: after(0.35) { [unowned self] in cook.feel(.gloats, for: .infinity); speak(1) }
        case nil: cook.feel(.hangs, for: .infinity)
        }
    }
}

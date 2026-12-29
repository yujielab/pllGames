import CuvenCore
import SpriteKit

/// The end of a match. The big wave swallows whoever has gone under and gives back what it does not like. When the time is up it looks from one to the other and drops on the loser.
extension World {
    /// Nothing is on its way any more.
    private func clear() { end = 0; rolling = [:]; bite = nil; for t in tosses { t.stop() }; if isShut { shop.shut(false) } }

    // MARK: A knock-out

    func knockOut(_ winner: Side) { clear(); winner == .me ? swallowHim() : swallowMe() }

    /// The mouth comes up round his shop, lifts it out of the water, and shuts.
    private func swallowHim() {
        let wave = sea.wave, cook = shop.cook; cook.feel(.starts, for: 9)
        after(0.01) { [self] in
            play("tide_2"); wave.devour(.rival, at: .zero, scale: 1, closed: { [self] in shop.leave(); shop.node.zPosition = 20; rig?.shake(0.6); table.services.feel(.heavy) }, burp: { [self] in giveBack() })
        }
        after(0.4) { [self] in shop.node.zPosition = 45; shop.scoop(); cook.feel(.starts, for: 9) }
    }
    private func giveBack() { rig?.shake(0.4); table.matchNumber % 2 == 0 && table.pile?.on != .rival ? hatsOff() : openAsUsual() }

    /// Only his hat comes back, and it is quiet for a moment.
    private func hatsOff() {
        let side: CGFloat = frame.isMirrored ? -1 : 1, at = CGPoint(x: 340 * side, y: -112), hat = table.rival.endHat.node()
        jetsam.spit(hat, .init(from: sea.wave.mouth, to: at, scale: 0.79, height: 300, turns: side, after: 0.05, duration: 0.6, isGone: true), isCalm: table.isCalm) { [self] in
            let g = Gentleman(table.rival, words: table.say(Say.Curtain.hats), unit: frame.unit * 1.32, isMirrored: frame.isMirrored) { [weak self] in self?.play($0, 0.8) }
            g.node.position = at; jetsam.node.addChild(g.node); gentleman = g; play("drop_soft"); sea.spray.play(at: CGPoint(x: at.x, y: at.y - 24), scale: 0.4)
        }
    }
    /// First his door, and he hangs over it as over his window sill. Then his pan falls on his head. Last comes the sign of his shop, and it lands round his neck.
    private func openAsUsual() {
        let side: CGFloat = frame.isMirrored ? -1 : 1, from = sea.wave.mouth, at = CGPoint(x: 366 * side, y: -112), calm = table.isCalm, cook = shop.cook
        let raft = SKNode(), door = SKNode(), plank = Sprite.gulletDoor.node(scale: 1.25), lace = Sprite.foam[0].node(at: CGPoint(x: 0, y: -26), scale: 1.25, z: -1); plank.zRotation = .pi / 2; door.addChild(plank); door.yScale = 0.42; door.position.y = -12; door.zPosition = 3
        cook.node.removeFromParent(); for n in [cook.node, door, lace] { raft.addChild(n) }; cook.feel(.starts, for: 9)
        jetsam.spit(raft, .init(from: from, to: at, scale: 1, height: 230, turns: side, after: 0.06, duration: 0.52), isCalm: calm) { [self] in
            sea.spray.play(at: CGPoint(x: at.x, y: at.y - 24), scale: 0.95); play("drop_wet"); play("splat_cloth", 0.5); cook.feel(.stares, for: 9)
        }
        let pan = Sprite.gulletPan.node(scale: 0.55), head = CGPoint(x: at.x, y: at.y + 168)
        jetsam.spit(pan, .init(from: from, to: head, scale: 1, height: 250, turns: -2 * side, after: 0.3, duration: 0.6, lean: 0.3 * side, isGone: true), isCalm: calm) { [self] in
            play("clash", 0.8); table.services.feel(.tap); cook.feel(.hangs, for: 0.62); table.fx.burst(.stars, at: window(x: head.x, y: head.y), power: 0.7, inFront: true)
            let twin = Sprite.gulletPan.node(scale: 0.55); jetsam.spit(twin, .init(from: head, to: CGPoint(x: at.x + 236 * side, y: at.y + 14), scale: 1, height: 70, turns: -side, duration: 0.42, lean: -0.2 * side, isWhole: true), isCalm: calm) { [self] in sea.spray.play(at: CGPoint(x: at.x + 236 * side, y: at.y - 16), scale: 0.4); play("drop_wet", 0.5) }
        }
        // whoever has been taken for a burger is told so by the wave: no second word then
        guard table.pile?.on != .rival else { return }
        let worn = sign(), neck: CGFloat = 72; worn.isHidden = true; worn.position.y = neck; worn.zPosition = 5; raft.addChild(worn)
        jetsam.spit(sign(), .init(from: from, to: CGPoint(x: at.x, y: at.y + neck), scale: 1, height: 300, turns: side, after: 0.52, duration: 0.7, isGone: true), isCalm: calm) { [self] in
            worn.isHidden = false; if !calm { worn.run(.sequence([.rotate(toAngle: 0.3 * side, duration: 0.12, curve: Ease.out), .rotate(toAngle: 0, duration: 1.1, curve: Ease.elastic)])) }
            jetsam.nudge(); play("hat_on"); play("drop_soft", 0.8); cook.feel(.stares, for: 9); speak(3)
        }
    }
    /// The sign of his shop on its string. Origin = the collar of whoever wears it.
    private func sign() -> SKNode {
        let n = Sprite.gulletSign.node(scale: 1.1), m = Sprite.gulletSign.mark("text") ?? Mark(2, -88, 4, 150), w = Lettering(table.say(Say.Curtain.open), size: 42, color: Palette.hex(0x74300A), maxWidth: m.width - 4).node
        w.position = m.point; w.zRotation = m.angle; w.zPosition = 0.1; n.addChild(w); return n
    }
    /// It takes me. What one sees of that from inside is the business of the Director.
    private func swallowMe() {
        let wave = sea.wave; isLost = true; shop.cook.feel(.gloats, for: .infinity); edge.flood.end()
        after(0.01) { [self] in play("sink"); speak(1); wave.devour(.me, at: CGPoint(x: -frame.sill.x, y: -frame.sill.y - 156), scale: 1.2, closed: {}, burp: { [self] in hideWave(false) }) }
        after(Last.inside - Last.still) { [self] in hideWave(true) }
    }
    private func hideWave(_ on: Bool) { sea.wave.node.isHidden = on; if on { sea.wave.behind.isHidden = true } }

    // MARK: The time is up

    /// It looks at the loser and then, if it was close, at the winner. Then it drops on the loser. In a draw it bursts over both.
    func timeUp(_ winner: Side?) {
        clear(); let cook = shop.cook, him = CGPoint(x: 0, y: 118), me = bay(CGPoint(x: table.window.width / 2, y: CGFloat(table.layout.counterTop) - 30))
        let (loser, other) = winner == .rival ? (me, him) : (him, me); cook.feel(.stares, for: .infinity)
        let drop = winner.map { $0 == .me ? CGPoint(x: 0, y: -60) : CGPoint(x: me.x, y: me.y - 90) }
        after(0.01) { [self] in sea.wave.judge(looks: [loser, other], drop: drop, scale: winner == .me ? 1.5 : 2.1) { [self] in decided(winner) } }
        // while it looks at him he swallows hard
        if winner == .me || winner == nil { after(0.36) { cook.feel(.starts, for: 0.3) }; after(0.7) { cook.feel(.stares, for: .infinity) } }
    }
    private func decided(_ winner: Side?) {
        rig?.isDecided = true; rig?.shake(0.8); play("tide_2"); table.services.feel(.heavy); verdict = winner.map { $0 == .me ? 1 : -1 }
        if winner != .rival { for (d, x, s) in [(0, 0.05, 1.1), (0.05, -0.7, 0.8), (0.1, 0.75, 0.8)] { shop.splash(x, scale: s, after: d) }; shop.hit(3) }
        if winner != .me { for (d, x, p) in [(0, -0.35, 1.4), (0.1, 0.2, 1.3), (0.24, 0.6, 1.1)] { edge.slap(at: frame.half.width * x, power: p, after: d) } }
        switch winner {
        case .me: shop.cook.feel(.hurts, for: 0.5); after(0.5) { [self] in shop.cook.feel(.loses, for: .infinity) }
        case .rival: shop.cook.feel(.cheers, for: .infinity); speak(1)
        case nil: shop.cook.feel(.hangs, for: .infinity)
        }
    }
}

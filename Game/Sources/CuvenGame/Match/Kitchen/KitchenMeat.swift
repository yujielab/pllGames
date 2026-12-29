import CuvenCore
import SpriteKit

/// The patties: what is heard and seen when a hand works on the iron, and their way to the burger or to the warm tray.
extension KitchenView {
    /// The hand has touched, smashed, slapped: sound, shake and fat in the frame of contact.
    func cook(_ i: Int, _ c: GriddleSpot.Cue) {
        let p = Place.spot(i), at = point(p) ?? .zero
        switch c {
        case .drop: voice.play("drop_meat", 0.5, rate: 1.15, at: p); voice.feel(.tap)
        case .press: voice.play(oneOf: 3, "press", at: p)
        case .smash: griddle.jolt(i, 1); voice.play("sizzle_start", 0.9, at: p); voice.feel(.smash); table.fx.burst(.grease, at: at)
        case .scrape:
            voice.play(oneOf: 3, "flip", at: p); voice.feel(.tap)
            // turned with nothing lost: the star comes along and lands on the patty right after the slap
            griddle.spots[i].trick = .plain; guard let q = table.kitchen.spots[i], q.stage == .flipping, q.firstLoss == 0 else { return }
            let trick = surprises.flip(table); griddle.spots[i].trick = trick; if trick == .twice { voice.play("ui_whoosh", 0.3, rate: 1.4, at: p) }
            award(i, to: CGPoint(x: at.x, y: at.y + 18 * plan.griddle.unit), long: 0.48) { [weak self] in self?.griddle.spots[i].gild() }
        case .slap:
            let m = table.kitchen.mark(loss: table.kitchen.spots[i]?.firstLoss ?? 0); griddle.jolt(i, 0.7); voice.climb(m, at: p); voice.feel(mark: m); table.fx.burst(.grease, at: at)
            if m == .flaw { voice.play("sizzle_start", 0.6, rate: 0.8, at: p); table.fx.burst(.smoke, at: at, power: 0.6) } else { voice.play("sizzle_start", 0.8, rate: 1.1, at: p); table.fx.burst(.steam, at: at, power: 0.8) }
        case .toss: toss(i)
        case .ash: voice.play("puff", 0.4, rate: 1.4, at: p); voice.play("soul", 0.6, vary: 0.02, at: p); table.fx.burst(.dust, at: at, power: 0.7)
        }
    }
    func lift(_ i: Int, _ b: Kitchen.Beef, _ toTray: Bool) {
        let k = table.kitchen, hurry = isDue(k); if hurry, !toTray { chain.begin() }
        tosses[i] = (b, toTray, hurry); griddle.spots[i].toss(b); if toTray { tray.expect() } else { burger.expect(k) }
    }
    /// A layer has waited for the beef and comes down right behind it.
    func isDue(_ k: Kitchen) -> Bool { k.load.map { $0.stage == .falling || $0.stage == .squeezing } ?? false }
    private func toss(_ i: Int) {
        guard let t = tosses.removeValue(forKey: i), let from = point(.spot(i)) else { return }
        let start = plan.griddle.unit * 0.72
        if t.toTray {
            let n = flyer(t.beef, 0.28, start), to = CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + (tray.top + 10) * plan.tray.unit)
            table.fx.fly(n, from: from, to: to, height: 150 * plan.griddle.unit, duration: 0.28, shrink: plan.tray.unit * tray.size / start) { [weak self] in self?.tray.land(); self?.voice.play("drop_meat", 0.8, at: .tray); self?.answer(t.beef, at: .tray) }
            if t.beef.loss == 0 { award(i, to: to, long: 0.35) { [weak self] in self?.tray.gild() } }
        } else {
            let long = t.hurry ? 0.1 : 0.25; throwOnBurger(flyer(t.beef, long, start), from: from, scale: start, long: long, new: t.beef)
            if t.beef.loss == 0 { award(i, to: burger.goal, long: long + 0.07) { [weak self] in self?.burger.gildBeef() } }
        }
    }
    /// A patty has been taken off and has just come down: it says how well it was done, on both sides together.
    private func answer(_ b: Kitchen.Beef, at p: Place) {
        let m = table.kitchen.mark(loss: b.loss); voice.climb(m, at: p); voice.feel(mark: m)
        if m == .flaw { table.fx.burst(b.look == .dark ? .smoke : .puff, at: table.point(p), power: 0.5) }
    }
    /// Nothing has been lost: the star jumps off its pole and lands on the patty.
    private func award(_ i: Int, to p: CGPoint, long: Double, then: @escaping @MainActor () -> Void) {
        let s = griddle.spots[i], u = plan.griddle.unit, n = Sprite.starTurn[0].node(scale: 0.62 * u); s.flag.giveStar(); if !table.isCalm { n.run(.loop(Sprite.starTurn, fps: 22)) }
        table.fx.fly(n, from: node.convert(s.star, from: s.node), to: p, height: 170 * u, duration: long, shrink: 0.9, then: then)
    }
    /// A finished patty in the air, rocking like a leaf.
    private func flyer(_ b: Kitchen.Beef, _ long: Double, _ scale: CGFloat) -> SKSpriteNode {
        guard b.look == .good, !table.isCalm else { return Food.patty.loose(b.look, scale: scale) }
        let n = Sprite.fallPatty[0].node(scale: scale); n.run(.frames(Sprite.fallPatty, fps: 6 / long)); return n
    }
    /// `new` = it comes from the iron and has not been praised yet.
    private func throwOnBurger(_ n: SKNode, from: CGPoint, scale: CGFloat, long: Double, new beef: Kitchen.Beef? = nil) {
        let number = burgers; flying = n
        table.fx.fly(n, from: from, to: burger.goal, height: 190 * plan.board.unit, duration: long, shrink: burger.scale / scale) { [weak self] in
            guard let self, number == burgers else { return }
            flying = nil; burger.land(); voice.play("drop_meat", at: .board); if let beef { answer(beef, at: .burgerTop) } else { voice.feel(.soft) }
            if !table.kitchen.isComplete { table.fx.burst(.steam, at: burger.top, power: 0.8) }
        }
    }
    /// A patty that has waited on the tray jumps onto the burger by itself.
    func hop(_ b: Kitchen.Beef) {
        let k = table.kitchen, hurry = isDue(k), scale = plan.tray.unit * tray.size, long = hurry ? 0.16 : 0.28; if hurry { chain.begin() }
        tray.pull(); burger.expect(k); voice.play(oneOf: 3, "flip", 0.45, rate: 1.5, at: .tray)
        throwOnBurger(flyer(b, long, scale), from: CGPoint(x: plan.tray.at.x, y: plan.tray.at.y + 14 * plan.tray.unit), scale: scale, long: long)
    }
}

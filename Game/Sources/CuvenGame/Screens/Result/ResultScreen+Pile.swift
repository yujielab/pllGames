import CuvenCore
import SpriteKit

/// The burger on the head of whoever has lost. It jumps over to the new loser, the winner chooses its next layer, the third one is the lid:
/// then he is a burger for one whole match, and after that the gull eats it off his head.
extension ResultScreen {
    enum Crowning {
        /// The numbers come first.
        case waiting
        case open
    }
    /// What was on whose head when these two were last seen between two matches: this is what they have worn through the match.
    static var lastWorn: RoomState.Pile?
    private var isLoserMe: Bool { story.outcome != .win }

    /// Both come in with what they have worn through the match.
    func dress() {
        worn = Self.lastWorn ?? state.pile.map { $0.of.last == "^" ? RoomState.Pile(isMine: $0.isMine, of: String($0.of.dropLast())) : $0 }
        for mine in [true, false] { let h = head(isMine: mine); h?.isCalm = calm; h?.wear(worn?.isMine == mine ? worn?.of ?? "" : "") }
    }
    private func head(isMine: Bool) -> BurgerHead? {
        if !duel.isEmpty { return duel[isMine ? 0 : 1].pile }
        return isMine == isLoserMe ? soaked?.pile : dancer?.pile
    }
    /// A point of a figure in the stage of the backdrop, and in the window.
    private func inStage(_ p: CGPoint, of n: SKNode) -> CGPoint { backdrop.stage.convert(p, from: n) }

    /// Compares the heads with what the room says, one thing after the other.
    func stepPile(_ dt: Double) {
        busy -= dt; Self.lastWorn = state.pile
        guard crowning == .open, busy <= 0, !state.isStarting, state.friend != nil, soaked != nil, dancer != nil else { return }
        let now = state.pile
        if let w = worn, w.of.last == "^", w != now { return eat(w) }
        if let w = worn, w.isMine != isLoserMe { return pass(w) }
        if let now, now.isMine == isLoserMe, now != worn, now.of.count >= worn?.of.count ?? 0 { return put(now) }
        if let o = state.offer, o.isOpen, o.isMine != isLoserMe { if !choice.isOpen { offer(o) } } else if choice.isOpen { choice.clear(); writeStrip() }
        // in pictures nobody is there to choose
        if preview != nil, choice.isOpen, !choice.isMine, choice.age > 2.6, let c = choice.letter(1) { preview?.offer = nil; preview?.pile = .init(isMine: isLoserMe, of: (worn?.of ?? "") + String(c)) }
    }
    private func offer(_ o: RoomState.Offer) {
        var chosen: (@MainActor (Int) -> Void)?
        if o.isMine { chosen = { [weak self] i in self?.choose(i) } }
        choice.open(o.of, on: self, from: plan.trophy, around: plan.choice, calm: calm, chosen: chosen)
        writeStrip(); strip.hop(); services.play("pop", volume: 0.8, rate: 1, pan: -0.3); services.announce(strip.text)
    }
    /// My choice; -1 = the gull shall do it. The topping flies at once, the room hears of it on the way.
    func choose(_ i: Int) {
        guard let o = state.offer, o.isMine, o.isOpen else { return }
        let c = i < 0 ? o.of.randomElement() : choice.letter(i), next = c.map { RoomState.Pile(isMine: false, of: (worn?.of ?? "") + String($0)) }
        if preview != nil { preview?.offer = nil; if i < 0 || !choice.isOpen { preview?.pile = next } } else { flow.arena?.choose(layer: i) }
        if i >= 0, let next { put(next); if preview != nil { preview?.pile = next } }
    }

    /// One layer more on the loser's head: it flies over from the choice, or it falls from the sky.
    private func put(_ p: RoomState.Pile) {
        guard let soaked, let h = head(isMine: p.isMine), let c = p.of.last else { return }
        worn = p; busy = 1.3
        let size = h.xScale * soaked.size, beak = inStage(CGPoint(x: 0, y: 120), of: gull.node)
        let isFlying = choice.take(c, to: inStage(soaked.crown, of: soaked.node), size: size, beak: beak, calm: calm, landed: { [weak self] in h.wear(p.of); self?.squelch(p) }, eaten: { [weak self] in
            self?.gull.poke(); self?.services.play("crunch", volume: 0.7, rate: .random(in: 0.95 ... 1.1), pan: 0)
        })
        if isFlying { services.play("throw", volume: 0.8, rate: 1.1, pan: 0); writeStrip(); strip.hop() }
        else if calm { h.wear(p.of); squelch(p) } else { h.landed = { [weak self] in h.landed = {}; self?.squelch(p) }; h.wear(p.of, falling: true); services.play("ui_whoosh", volume: 0.6, rate: 0.8, pan: 0.4) }
    }
    private func squelch(_ p: RoomState.Pile) {
        guard let soaked, let c = p.of.last else { return }
        let top = convert(soaked.crown, from: soaked.node), isLid = c == "^"; soaked.poke()
        services.play("splat_cloth", volume: 1, rate: 1, pan: 0.4); services.play("hat_on", volume: 0.8, rate: 1, pan: 0.4); services.feel(.heavy)
        if let f = Food(code: c) { fx.burst(.crumbs(f), at: top, power: 1.3, inFront: true) } else { fx.burst(.bun, at: top, power: 1.3, inFront: true) }
        guard isLid else { return mumble() }
        fx.shout(services.say(Self.burgerHead), at: CGPoint(x: top.x, y: top.y + 70 * plan.unit), .golden, hold: 1.6); services.play("crown", volume: 0.8, rate: 1, pan: 0.3); services.announce(services.say(Self.burgerHead)); hush()
    }
    private static let burgerHead = Phrase("汉堡头！", "Burger head!")

    /// The winner has worn it through the match and has won all the same: it jumps over to the other one.
    private func pass(_ w: RoomState.Pile) {
        guard let soaked, let dancer, let from = head(isMine: w.isMine), let to = head(isMine: !w.isMine) else { return }
        let next = RoomState.Pile(isMine: !w.isMine, of: w.of); worn = next; busy = 0.9
        let n = BurgerHead(); n.wear(w.of); n.setScale(from.xScale * plan.winnerScale * plan.unit); from.wear(""); dancer.cheer(); services.play("pop", volume: 0.9, rate: 0.9, pan: -0.4)
        fx.fly(n, from: convert(dancer.crown, from: dancer.node), to: convert(soaked.crown, from: soaked.node), height: 150 * plan.unit, duration: 0.55, turns: 1) { [weak self] in to.wear(w.of); self?.squelch(next) }
    }
    /// Worn for one whole match with its lid on: Nabs has been waiting for it.
    private func eat(_ w: RoomState.Pile) {
        worn = nil; busy = 1.5
        guard let from = head(isMine: w.isMine), let figure = w.isMine == isLoserMe ? soaked?.node : dancer?.node else { return }
        let k = w.isMine == isLoserMe ? soaked?.size ?? 1 : plan.winnerScale, top = w.isMine == isLoserMe ? soaked?.crown : dancer?.crown
        let n = BurgerHead(); n.wear(w.of); n.setScale(from.xScale * k * plan.unit); from.wear(""); gull.poke(); services.play("gull_steal", volume: 0.9, rate: 1, pan: 0)
        fx.fly(n, from: convert(top ?? .zero, from: figure), to: convert(CGPoint(x: 0, y: 120), from: gull.node), height: 170 * plan.unit, duration: 0.6, turns: -1, shrink: 0.6) { [weak self] in
            guard let self else { return }
            gull.poke(); services.play("crunch", volume: 1, rate: 0.95, pan: 0); fx.burst(.bun, at: convert(CGPoint(x: 0, y: 130), from: gull.node), power: 1.2, inFront: true); fx.burst(.feathers, at: convert(CGPoint(x: 20, y: 100), from: gull.node), power: 0.6)
            run(.sequence([.wait(forDuration: 0.35), .call { [weak self] in self?.gull.poke(); self?.services.play("gulp_1", volume: 0.8, rate: 1.1, pan: 0) }]))
        }
    }
}

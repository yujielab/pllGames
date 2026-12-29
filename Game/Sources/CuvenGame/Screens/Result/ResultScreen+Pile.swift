import CuvenCore
import SpriteKit

/// What the loser takes with him into the next match. The burger on his head jumps over to every new loser, the winner chooses its next layer, the third one is the lid:
/// then he is a burger for one whole match, and after that the gull takes it off his head. And his lucky ducks, if he wants them.
extension ResultScreen {
    /// What was on whose head when these two were last seen between two matches: this is what they have worn through the match.
    static var lastWorn: RoomState.Pile?

    /// Both come in with what they have worn through the match.
    func dress() {
        worn = (story.isPractice && preview == nil ? nil : Self.lastWorn) ?? (isGullCrowned ? nil : state.pile).map { $0.of.last == "^" ? RoomState.Pile(isMine: $0.isMine, of: String($0.of.dropLast())) : $0 }
        for mine in [true, false] { let h = head(isMine: mine); h?.isCalm = calm; h?.wear(worn?.isMine == mine ? worn?.of ?? "" : "") }
    }
    private func head(isMine: Bool) -> BurgerHead? {
        if !duel.isEmpty { return duel[isMine ? 0 : 1].pile }
        return isMine == isLoserMe ? soaked?.pile : dancer?.pile
    }
    /// A point of a figure in the layer in which all of them play.
    private func inStage(_ p: CGPoint, of n: SKNode) -> CGPoint { actors.convert(p, from: n) }

    /// Compares the heads with what the room says, one thing after the other.
    func stepPile(_ dt: Double) {
        let now = isGullCrowned ? nil : state.pile; busy -= dt; if !story.isPractice || preview != nil { Self.lastWorn = now }
        guard let soaked, let dancer else { return }
        dancer.isOffering = choice.isOpen
        guard isCrowning, busy <= 0, !state.isStarting, state.friend != nil else { return }
        // the winner is in the room already: what he chooses there falls from the sky here
        let isOpen = state.offer?.isOpen == true && !(isNextDoor && isLoserMe)
        if let w = worn, w.of.last == "^", w != now { return eat(w) }
        if let w = worn, w.isMine != isLoserMe { return pass(w, from: dancer, to: soaked) }
        if isGullCrowned, !hasCrownedGull { if gull.isAtRest { crownGull(worn, on: soaked) }; return }
        if let now, now.isMine == isLoserMe, now != worn, now.of.count >= worn?.of.count ?? 0 { if clock >= 0.95 || choice.isOpen { put(now) }; return }
        if isOpen, let o = state.offer, o.isMine != isLoserMe { if !choice.isOpen { offer(o, from: dancer) } } else if choice.isOpen { choice.clear() }
        // in pictures nobody is there to choose
        if preview != nil, choice.isOpen, !choice.isMine, choice.age > 3.4, let c = choice.letter(1) { preview?.offer = nil; preview?.pile = .init(isMine: isLoserMe, of: (worn?.of ?? "") + String(c)) }
    }
    /// Three toppings pop out of the burger in the winner's hand.
    private func offer(_ o: RoomState.Offer, from dancer: Dancer) {
        let isMine = o.isMine; var chosen: (@MainActor (Int) -> Void)?
        if isMine { chosen = { [weak self] i in self?.choose(i) } }
        choice.popped = { [weak self] i in self?.sound("pick_\(min(2, i))", isMine ? 0.8 : 0.5, 1, pan: Self.winner); if isMine { self?.services.feel(.tick) } }
        choice.open(o.of, on: self, from: inStage(dancer.bun, of: dancer.node), to: plan.toppings, width: plan.topping, ceiling: plan.ceiling, calm: calm, chosen: chosen)
        sound("pop", 0.7, 1.1, pan: Self.winner); if isMine { services.announce(services.say(Self.pick)) }
    }
    /// My choice. The topping flies at once, the room hears of it on the way.
    func choose(_ i: Int) {
        guard let o = state.offer, o.isMine, o.isOpen, let c = choice.letter(i) else { return }
        let next = RoomState.Pile(isMine: false, of: (worn?.of ?? "") + String(c))
        if preview == nil { flow.arena?.choose(layer: i) }
        put(next); if preview != nil { preview?.offer = nil; preview?.pile = next }
    }

    /// One layer more on the loser's head: it flies over from the choice, or it falls from the sky.
    private func put(_ p: RoomState.Pile) {
        guard let soaked, let dancer, let h = head(isMine: p.isMine), let c = p.of.last else { return }
        // he is in the room already: it flies after him, out of the picture
        let isAfter = isNextDoor && !isLoserMe; worn = p; if isAfter, !choice.isOpen { return }
        busy = 1.3; closeBoast(); hush()
        let size = h.xScale * soaked.size, isFed = gull.isAtRest, rest = isFed ? inStage(CGPoint(x: 0, y: 120), of: gull.node) : inStage(dancer.bun, of: dancer.node)
        let isFlying = choice.take(c, to: isAfter ? CGPoint(x: window.width / 2 / plan.unit + 200, y: inStage(soaked.crown, of: soaked.node).y) : inStage(soaked.crown, of: soaked.node), size: size, rest: rest, calm: calm, landed: { [weak self] in h.wear(p.of); self?.squelch(p) }, eaten: { [weak self] in
            guard isFed else { self?.services.play("pop", volume: 0.4, rate: 0.8, pan: Self.winner); return }
            self?.gull.poke(); self?.services.play("crunch", volume: 0.7, rate: .random(in: 0.95 ... 1.1), pan: 0)
        })
        if isFlying { dancer.isOffering = false; dancer.toss(); services.play("throw", volume: 0.8, rate: 1.1, pan: 0) }
        else if calm { h.wear(p.of); squelch(p) } else { h.landed = { [weak self] in h.landed = {}; self?.squelch(p) }; h.wear(p.of, falling: true); services.play("ui_whoosh", volume: 0.6, rate: 0.8, pan: Self.loser) }
    }
    private func squelch(_ p: RoomState.Pile) {
        guard let soaked, let c = p.of.last else { return }
        if isNextDoor, !isLoserMe { return services.play("splat_cloth", volume: 0.5, rate: 0.9, pan: Self.loser) }
        let top = convert(soaked.crown, from: soaked.node), isLid = c == "^"; soaked.poke()
        services.play("splat_cloth", volume: 1, rate: 1, pan: Self.loser); services.play("hat_on", volume: 0.8, rate: 1, pan: Self.loser); services.feel(.heavy)
        if let f = Food(code: c) { fx.burst(.crumbs(f), at: top, power: 1.3, inFront: true) } else { fx.burst(.bun, at: top, power: 1.3, inFront: true) }
        // his answer comes a moment later, when he has understood what it is
        guard isLid else { if clock > 3 { excuseAt = clock + 0.5 }; return }
        fx.shout(services.say(Self.burgerHead), at: belly, .golden, hold: 1.6); services.play("crown", volume: 0.8, rate: 1, pan: 0.3); services.announce(services.say(Self.burgerHead)); hush()
    }
    private static let burgerHead = Phrase("汉堡头！", "Burger head!")

    /// The lid never falls twice in a row on one head: this time it lands on the gull, and the loser is rid of everything he had on.
    private var isGullCrowned: Bool { state.isLidOnGull }
    private func crownGull(_ w: RoomState.Pile?, on soaked: Soaked) {
        hasCrownedGull = true; worn = nil; busy = 1.4
        if let w, let from = head(isMine: w.isMine) {
            let n = BurgerHead(), end = convert(CGPoint(x: 300, y: -90), from: soaked.node); n.wear(w.of); n.setScale(from.xScale * soaked.size * plan.unit); from.wear(""); soaked.poke(); services.play("pop", volume: 0.7, rate: 0.8, pan: Self.loser)
            fx.fly(n, from: convert(soaked.crown, from: soaked.node), to: end, height: 60 * plan.unit, duration: 0.6, turns: -1, shrink: 0.7) { [weak self] in self?.fx.burst(.splash, at: end, power: 0.8); self?.services.play("drop_wet", volume: 0.9, rate: 0.9, pan: Self.loser) }
        }
        gull.crowned = { [weak self] in
            guard let self else { return }
            gull.crowned = {}; services.play("hat_on", volume: 0.9, rate: 1, pan: 0); services.play("gull_call_0", volume: 0.8, rate: 1.1, pan: 0); services.feel(.thud); let words = services.say(Self.mine)
            let b = speak(Self.mine, at: { $0.convert(CGPoint(x: -20, y: 140), from: $0.gull.node) }, width: 110); run(.sequence([.wait(forDuration: 1.7), .call { [weak self] in self?.burst(b) }])); fx.burst(.bun, at: convert(CGPoint(x: -72, y: 230), from: gull.node), power: 0.8); services.announce(words)
        }
        gull.crown(calm: calm)
    }
    private static let mine = Phrase("归我了！", "It’s mine!")

    /// The winner has worn it through the match and has won all the same: it jumps over to the other one.
    private func pass(_ w: RoomState.Pile, from dancer: Dancer, to soaked: Soaked) {
        guard let from = head(isMine: w.isMine), let to = head(isMine: !w.isMine) else { return }
        let next = RoomState.Pile(isMine: !w.isMine, of: w.of); worn = next; busy = 0.6
        let n = BurgerHead(); n.wear(w.of); n.setScale(from.xScale * plan.winnerScale * plan.unit); from.wear(""); services.play("pop", volume: 0.9, rate: 0.9, pan: Self.winner)
        fx.fly(n, from: convert(dancer.crown, from: dancer.node), to: convert(soaked.crown, from: soaked.node), height: 150 * plan.unit, duration: 0.5, turns: 1) { [weak self] in to.wear(w.of); self?.squelch(next) }
    }
    /// Worn for one whole match with its lid on: Nabs has been waiting for it.
    private func eat(_ w: RoomState.Pile) {
        worn = nil; busy = 0.4
        let isLoser = w.isMine == isLoserMe
        guard let soaked, let dancer, let from = head(isMine: w.isMine) else { return }
        let figure = isLoser ? soaked.node : dancer.node, crown = isLoser ? soaked.crown : dancer.crown, k = isLoser ? soaked.size : plan.winnerScale
        if gull.isThere { from.wear(""); gull.poke(); services.play("gulp_1", volume: 0.8, rate: 1, pan: 0); return }
        let n = BurgerHead(); n.isCalm = calm; n.wear(w.of); n.setScale(from.xScale * k / gullSize)
        gull.grabbed = { [weak self] in
            from.wear(""); guard let self else { return }
            services.play("gull_steal", volume: 0.9, rate: 1, pan: isLoser ? Self.loser : Self.winner); services.feel(.soft); if isLoser { soaked.poke() }
            fx.burst(.feathers, at: convert(crown, from: figure), power: 0.8, inFront: true)
        }
        gull.rob(n, at: gull.node.convert(crown, from: figure), calm: calm); sound("gull_flap", 0.8, 1.1)
    }

    // MARK: Lucky ducks

    private var luckless: RoomState.Cook? { isLoserMe ? state.me : state.friend }
    /// They come as soon as the room has said how many there are, and leave with him.
    func buildDucks() {
        if isFriendGone || isNextDoor && !isLoserMe { ducks?.remove(); ducks = nil; sag.goal = 0; return }
        guard ducks == nil, let soaked, let n = luckless?.pond, n > 0 else { return }
        let d = RaftDucks(n, on: self, board: rematch.node, label: services.say(duckWords)) { [weak self] in self?.tapDucks() }
        soaked.carry(d.nest, z: 15); ducks = d; placeDucks()
        d.hit = { [weak self] i in
            guard let self else { return }
            // the board gives way under them and stays a little askew
            props["again"]?.kick(0, -340); sag.velocity += i == 1 ? -0.9 : 1.6; sag.goal = i == 1 ? 0 : 0.028
            services.play("land_\(i)", volume: 0.7, rate: 1.15, pan: 0); services.feel(i == 1 ? .soft : .thud)
        }
    }
    func placeDucks() { guard let p = plan else { return }; ducks?.layout(at: p.duck, width: p.duckWidth, unit: p.unit, board: p.againSize) }
    /// Where a balloon of the loser may begin: right of his ducks, as long as they sit there and wait for a finger.
    func duckEdge(right x: CGFloat) -> CGFloat { guard let soaked, let d = ducks, !d.isAboard, x > convert(CGPoint(x: plan.duck.x, y: 0), from: soaked.node).x else { return -1e4 }; return convert(CGPoint(x: plan.duck.x + plan.duckWidth * d.reach, y: 0), from: soaked.node).x }
    /// They are on the board once a finger has taken them, or when he says yes and still wears them from the last match. On the other phone they only make a noise about it.
    func showDucks() {
        guard let l = luckless, let d = ducks else { return }
        let on = isLoserMe && hasTakenDucks || l.ducks > 0 && (l.isReady || hasTakenDucks)
        if isLoserMe { if !on, d.isAboard { sag.goal = 0 }; d.leap(aboard: on, calm: calm) } else if on, !isDuckProud { isDuckProud = true; d.quack(); sound("duck_0", 0.6, 1, pan: Self.loser) } else if !on { isDuckProud = false }
    }
    /// Mine: all of them come along; whether I play again is another question. His: they quack.
    func tapDucks() {
        guard let d = ducks else { return }
        services.play("duck_0", volume: 0.9, rate: .random(in: 0.97 ... 1.04), pan: Self.loser); d.quack()
        if !isExplaining { explainDucks(isAsked: true) }
        guard isLoserMe, state.line == .fine, !state.isStarting, !isFriendGone else { return }
        hasTakenDucks = true; if preview != nil { preview?.me.ducks = state.me.pond } else { flow.arena?.wear(ducks: state.me.pond) }
        showDucks(); services.announce(services.say(duckWords))
    }
    /// The first ducks this phone has ever seen: whoever sits beside them says once what they are for. When somebody interrupts him he says it again, until it has stood there for three seconds.
    func explainDucks(isAsked: Bool = false) {
        guard preview != nil ? isNovice : !flow.profile.hints.contains("ducks") else { return }
        if explained >= 3 { isNovice = false; flow.profile.hints.insert("ducks"); return }
        guard isAsked || excuse == nil && clock >= 3.2, let d = ducks, !state.isStarting, isLoserMe || canFriendTalk else { return }
        let who = story.loser; hush(); isExplaining = true; if !isAsked { d.quack(); services.announce(services.say(duckWords)) }
        excuse = (speak(duckWords, at: { $0.plan.mumble }, width: 136) { [weak self] in self?.services.play("voice_\(who)_2", volume: 0.5, rate: 0.95, pan: Self.loser) }, 6)
    }
    /// What they are for. On the winner's phone his friend says it: they help nobody but him.
    private var duckWords: Phrase { isLoserMe ? Self.myDucks : Self.hisDucks }
    private static let myDucks = Phrase("幸运小鸭：|带上它，出餐更有劲", "Lucky duck!|Tap it for stronger pushes"), hisDucks = Phrase("我的幸运小鸭！|下一局我更有劲", "My lucky duck!|Stronger pushes for me")
}

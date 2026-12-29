import CuvenCore
import SpriteKit

/// The end of a match: the winner dances on the pier, the loser drips on the sign of his drowned shop, and the gull eats the fries.
/// First the laugh, then the choices: the headline, the numbers, the loser shakes himself dry and has an excuse, and then the winner puts a topping on his head.
/// The running order is in `Result/ResultScreen+Show.swift`, the burger on the loser's head in `Result/ResultScreen+Pile.swift`.
public final class ResultScreen: Screen {
    public override var pictures: [String] {
        let isMine = story.outcome == .win || story.outcome == .draw, w = isMine ? story.me : story.rival, l = isMine ? story.rival : story.me
        var all: [Sprite] = [isMine ? .pier : .pierRival, isMine ? .wreck : .wreckHome, isMine ? .raft : .raftHome, .wreckFront, story.outcome == .win ? .ribbon : .ribbonGrey, .scorePost, .titleShadow, .ferryTicket]
        if story.outcome == .draw { all += w.duel.all; all += l.duel.all; all += Sprite.shadowEyes; all += Sprite.duelSpark; all += Sprite.duelGull; all.append(.duelBurger) } else { all += w.looks.win; all += l.looks.lose }
        for c in [w, l] { all += [c.looks.happy, c.looks.wet, c.looks.calm] }
        for more in [Sprite.scoreRow, Sprite.scoreboatGull, Sprite.gullFly, Sprite.gullGrab, Sprite.burst, Sprite.cloudDust, Sprite.feather, Sprite.starTurn, Array(ToppingChoice.pictures.values)] { all += more }
        if let s = stage as Stage?, let word = story.drawnTitle(s.services.language) { all.append(word) }
        return Backdrop.pictures(.result) + ["hud", "fx"] + all.map(\.name)
    }
    let story: ResultStory
    private let tally: (me: Int, friend: Int)?
    /// The room as it is now; `preview` replaces it in pictures and tests.
    private(set) var state: RoomState
    var preview: RoomState?
    private(set) var plan: ResultPlan!, backdrop: Backdrop!, fx: Effects!, rain: Effects!, ribbon: ResultRibbon!
    private(set) var dancer: Dancer?, soaked: Soaked?, duel: [DuelCook] = [], rows: [ScoreRow] = [], heads: ScoreHeads?
    let gull = FeastGull(), post = SKNode(), strip = Strip(), choice = ToppingChoice()
    /// After a draw: the burger that nobody gets, and the one who eats it.
    let prize = Sprite.duelBurger.node(), nabs = DuelGull(), sparks = [Sprite.duelSpark[0].node(), Sprite.duelSpark[2].node()]
    private let tag = Strip(), note = NoteCard()
    private(set) var rematch: RematchSign!, second: SignButton!, home: SignButton!, leave: SignButton!, ticket: TallyTicket?
    private(set) var props: [String: Prop] = [:]
    /// What the friend says, and what the loser mumbles.
    private var bubble: Bubble?
    var excuse: (bubble: Bubble, left: Double)?, mumbled = 0
    /// What is still to come, in order. A touch plays everything up to the next stop at once.
    var cues: [(at: Double, play: @MainActor () -> Void)] = [], isHurried = false
    var clock = 0.0, isOver = false
    private var nudge = 9.0
    /// What the two wear on their heads, and when the next thing may happen to it.
    var worn: RoomState.Pile?, crowning = Crowning.waiting, busy = 0.0
    /// When the water of the loser has hit the others.
    var soakedAt = -9.0
    var calm: Bool { services.reduceMotion }
    /// How many matches these two have played this evening: jokes and excuses go by it.
    private(set) var number = 0

    /// `tally` = matches won in this room, this one included; nil when there is no friend.
    public convenience init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat, isPractice: Bool = false, tally: (me: Int, friend: Int)? = nil) {
        self.init(ResultStory(r, me: me, rival: rival, seat: seat, isPractice: isPractice), tally: tally)
    }
    init(_ s: ResultStory, tally: (me: Int, friend: Int)?, preview: RoomState? = nil) {
        story = s; self.tally = tally; self.preview = preview; state = preview ?? RoomState(line: .fine, me: .init(chef: s.me), friend: .init(chef: s.rival)); super.init()
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    // MARK: Building

    public override func build() {
        let o = story.outcome, stage: SKNode; if let now = newest { state = now }
        number = tally.map { max(0, $0.me + $0.friend - 1) } ?? flow.arena?.room?.m ?? 0
        backdrop = Backdrop(.result, services: services); addChild(backdrop.node); stage = backdrop.stage
        let mine = o != .lose && o != .close, pier = (mine ? Sprite.pier : .pierRival).node(at: Backdrop.at(336, 1022), z: 1); stage.addChild(pier)
        ribbon = ResultRibbon(services.say(story.title), drawn: story.drawnTitle(services.language), isGrey: o != .win); ribbon.node.zPosition = 10; stage.addChild(ribbon.node)
        ribbon.clicked = { [weak self] in self?.sound("ui_key", 0.45, 0.9 + Double($0) * 0.07) }
        post.zPosition = 20; stage.addChild(post); post.addChild(Sprite.scorePost.node())
        switch o {
        case .win, .lose, .close:
            let w = Dancer(mine ? story.me : story.rival), l = Soaked(mine ? story.rival : story.me, mine: !mine)
            w.node.zPosition = 18; l.node.zPosition = 2; stage.addChild(l.node); stage.addChild(w.node); dancer = w; soaked = l; gull.node.zPosition = 8; post.addChild(gull.node)
        case .draw:
            duel = [DuelCook(story.me, side: .me), DuelCook(story.rival, side: .rival)]
            for (i, d) in duel.enumerated() { d.isCalm = calm; d.node.zPosition = CGFloat(12 + i * 3); stage.addChild(d.node) }
            for s in sparks { s.isHidden = true; s.zPosition = 34; stage.addChild(s) }
            prize.zPosition = 6; prize.isHidden = true; post.addChild(prize); let m = Sprite.duelBurger.mark("gull")?.point ?? CGPoint(x: 3, y: 218); nabs.node.position = m; nabs.node.zPosition = 1; prize.addChild(nabs.node)
        }
        choice.node.zPosition = 60; stage.addChild(choice.node)
        buildRows()

        let isBeaten = o == .lose || o == .close, score = tally.map { [$0.me, $0.friend] } ?? state.wins
        rematch = RematchSign(self, boast: isBeaten && score[1] > 0 ? Say.Loser.again(mine: score[0], his: score[1]) : nil) { [weak self] in self?.ask($0) }
        second = SignButton(services.say(secondWord), .cream, icon: story.isPractice ? .iconRobot : .iconCap) { [weak self] in self?.goOn() }; add(second)
        home = SignButton(services.say(homeWord), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; home.sound = "ui_back"; add(home)
        leave = SignButton(services.say(Say.Net.toRoom), .coral) { [weak self] in self?.flow.backToRoom() }; add(leave)
        for (k, n, z) in [("again", rematch.node, 220.0), ("second", second!, 221), ("leave", leave!, 221), ("home", home!, 222), ("strip", strip.node, 210), ("note", note.node, 219), ("tag", tag.node, 230)] { if n.parent == nil { addChild(n) }; n.zPosition = z; props[k] = Prop(n) }
        if let t = tally {
            let old = [t.me - (o == .win ? 1 : 0), t.friend - (isBeaten ? 1 : 0)].map { max(0, $0) }
            let k = TallyTicket(services, cooks: story.leftFirst([story.me, story.rival]), before: story.leftFirst(old), after: story.leftFirst([t.me, t.friend]), mine: story.isMineLeft ? 0 : 1); k.node.zPosition = 215; addChild(k.node); ticket = k; props["ticket"] = Prop(k.node)
        }
        fx = Effects(services: services); fx.back.zPosition = 180; fx.front.zPosition = 300; addChild(fx.back); addChild(fx.front)
        // paper falls behind the figures and the boards, so that it never hides a number (bits lie 80 above their layer, the painting begins at 50)
        rain = Effects(services: services); rain.front.zPosition = 56 - 80; addChild(rain.front)
        services.music(story.music.first, fade: 0.2, then: story.music.then)
        dress(); write()
    }
    private func buildRows() {
        let both = story.leftFirst([story.me, story.rival]), list: [(Phrase, [Int], CGFloat)] = [(Say.Result.served, story.served, 1), (Say.Result.best, story.best, -0.6), (Say.Result.pranks, story.pranks, 0.6)]
        rows = list.enumerated().map { i, e in
            let r = ScoreRow(services.say(e.0), story.leftFirst(e.1), isMineLeft: story.isMineLeft, tilt: e.2 * .pi / 180, hasStar: i == 1)
            r.node.zPosition = CGFloat(i) + 1; post.addChild(r.node)
            r.ticked = { [weak self] in self?.sound("tick_\(Int($0 * 40) % 2)", 0.5, 0.9 + $0 * 0.5) }
            r.done = { [weak self] in self?.counted(i) }
            return r
        }
        if story.outcome != .draw { let h = ScoreHeads(winner: both[0], loser: both[1]); h.node.position.y = -ScoreHeads.high; h.node.zPosition = 0.5; post.addChild(h.node); heads = h }
    }

    // MARK: Places

    public override func layout() {
        plan = ResultPlan(window, story, isLatin: services.language == .en); let p = plan!, w = window
        backdrop.layout(w); fx.unit = max(0.4, p.unit); fx.layout(w); rain.unit = fx.unit; rain.layout(w)
        dancer?.node.position = p.winner; dancer?.node.setScale(p.winnerScale); soaked?.node.position = p.wreck; post.position = p.post; post.setScale(p.boards); gull.node.setScale(p.gull / p.boards); ribbon.node.position = p.ribbon
        prize.setScale(0.62 / p.boards)
        for (i, r) in rows.enumerated() { r.node.position.y = -p.rows[i] }; duel.forEach { $0.sink = p.sink; $0.zoom = p.bust }; for (i, s) in sparks.enumerated() { s.position = p.sparks[i]; s.setScale(0.42); s.xScale = i == 0 ? 0.42 : -0.42 }
        func set(_ k: String, _ at: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = at; q.outside = from; q.scale = scale; q.tilt = tilt }
        let low = -90 * p.grow
        rematch.resize(p.againSize); set("again", p.again, from: CGPoint(x: p.again.x, y: low))
        second.resize(width: p.secondSize.width, height: p.secondSize.height); set("second", p.second, from: CGPoint(x: p.second.x, y: low))
        home.resize(width: p.homeSize.width, height: p.homeSize.height); set("home", p.home, from: CGPoint(x: -p.homeSize.width, y: p.home.y))
        leave.resize(width: p.againSize.width, height: p.againSize.height); set("leave", p.leave, from: CGPoint(x: p.leave.x, y: low))
        writeStrip(); set("ticket", p.ticket, from: CGPoint(x: w.width + 200 * p.grow, y: p.ticket.y), scale: p.ticketScale, tilt: -0.05)
        writeNote(); set("note", p.note, from: CGPoint(x: p.note.x, y: low)); showFriend()
        if clock > 1 { props.values.forEach { if $0.isIn { $0.settle() } } }
    }
    /// The headline and the joke below it; while the winner chooses, what there is to do.
    func writeStrip() {
        guard let p = plan else { return }
        let ask = choice.isOpen ? choice.isMine ? Self.pick : story.isPractice ? Phrase("\(story.rival.name.zh)在挑，给你扣头上", "\(story.rival.name.en) picks one for your head") : Self.hePicks : nil
        if let ask { strip.write(services.say(ask), size: p.stripSize * 1.08, width: p.stripWidth, isTall: true) }
        else { strip.write(headline: story.headline.map(services.say), below: services.say(story.joke(number)), size: p.stripSize, width: p.stripWidth) }
        // it hangs from the banner: more lines grow downwards
        guard let q = props["strip"] else { return }
        q.home = CGPoint(x: p.strip.x, y: p.strip.y - (strip.size.height - p.stripSize * 1.75) / 2); q.outside = CGPoint(x: p.strip.x, y: window.height + 60); q.tilt = 0.012
    }
    private static let pick = Phrase("挑一样，扣他头上！", "Pick one for his head!"), hePicks = Phrase("朋友在挑，给你扣头上", "Your friend picks one for your head")
    /// The friend has gone, or the line for good: what to do about it.
    private var goneWords: Phrase { switch state.line { case .closed(.offline): Say.Net.none; case .closed(.server): Say.Net.server; default: Say.Result.friendLeft } }
    private func writeNote() {
        note.write(services.say(goneWords), size: max(12, 13 * plan.grow), width: plan.noteWidth, height: plan.secondSize.height)
    }

    // MARK: Rematch

    var isFriendGone: Bool { if case .closed = state.line { return true }; return state.friend == nil }
    private var secondWord: Phrase { story.isPractice ? Say.Practice.title : Say.Result.chef }
    /// Practice while my own room waits for a friend: the way back leads there.
    private var homeWord: Phrase { story.isPractice && flow.client != nil ? Say.Net.toRoom : Say.Result.home }
    private func goOn() { if story.isPractice { flow.choosePractice() } else { flow.backToRoom() } }
    /// Whoever wants to go on at once leaves the topping to the gull.
    private func ask(_ on: Bool) {
        guard state.line == .fine else { return rematch.waiting.face.run(.wiggle(0.03, times: 2)) }
        if on, state.offer?.isMine == true { choose(-1) }
        if preview != nil { preview?.me.isReady = on } else { flow.ready(on) }
    }

    /// Boards and words that depend on the friend and on the line.
    func refresh() {
        guard isOver else { return }
        let isOpen = !isFriendGone && !state.isStarting                                              // when the next match starts the boards leave first
        props["again"]?.show(isOpen); props["second"]?.show(isOpen, after: 0.08); props["ticket"]?.show(true, after: 0.05); props["home"]?.show(!state.isStarting, after: 0.12); props["note"]?.show(isFriendGone); props["leave"]?.show(isFriendGone, after: 0.08)
        second.set(services.say(secondWord)); home.set(services.say(homeWord))
        rematch.turn(to: state.line == .lost ? .lost : state.me.isReady && !story.isPractice ? .waiting : .ask, calm: calm); showFriend()
    }
    /// He has said yes and waits for me.
    private func wants(_ s: RoomState) -> Bool { !story.isPractice && s.line == .fine && s.friend?.isReady == true && s.friend?.isHere == true && !s.me.isReady }
    /// His words: the excuse he has just pressed if he has lost, else he dares me.
    private var call: Phrase { story.outcome == .win && state.wins[0] > 0 ? Say.Loser.says(Say.Loser.again(mine: state.wins[1], his: state.wins[0])) : story.call }
    /// Next to the friend's figure: his question in a balloon, or a strip of paper that says where he is.
    private func showFriend() {
        let f = state.friend, isAway = isOver && state.line == .fine && f?.isHere == false, g = plan.grow
        if isOver { if story.outcome == .win { soaked?.leave(f == nil, calm: calm) } else if let dancer { dancer.leave(f == nil, calm: calm) } else { duel.last?.distance = f == nil ? 1000 : plan.apart } }
        dancer?.isAway = isAway && story.outcome != .win; soaked?.isAway = isAway && story.outcome == .win; if let d = duel.last { d.isAsleep = isAway; d.become(story.rival, isShape: isAway) }
        if isAway {
            tag.write(services.say(f?.isElsewhere == true ? Say.Room.friendAway : Say.Net.friendLost), size: max(12, 13 * g), width: 168 * g, isTall: true)
            let q = props["tag"], x = min(plan.chin.x, plan.right - tag.size.width / 2); q?.home = CGPoint(x: x, y: plan.chin.y - 44 * g); q?.outside = CGPoint(x: x, y: -60 * g)
        }
        props["tag"]?.show(isAway)
        if let b = bubble { bubble = nil; burst(b) }
        guard isOver, wants(state) else { return }
        if story.outcome == .win { hush() }
        bubble = speak(call, at: plan.chin, width: story.outcome == .win ? 124 : 104)
    }
    /// A balloon that hangs from a chin. `width` = its longest line for a window of normal size.
    func speak(_ p: Phrase, at chin: CGPoint, width: CGFloat) -> Bubble {
        let g = plan.grow, b = Bubble(services.say(p), size: max(13, 15 * g), width: width * g, up: false, shift: min(0, plan.right - (width / 2 + 22) * g - chin.x)); b.node.position = chin; b.node.zPosition = 230; addChild(b.node); b.pop(calm: calm); return b
    }
    func burst(_ b: Bubble) { b.hide(calm: calm); b.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()])) }
    private func change(from old: RoomState, to new: RoomState) {
        state = new; if isFriendGone { writeNote() }; refresh()
        guard isOver else { return }
        if new.isStarting, !old.isStarting {
            [rematch.again, rematch.waiting, second, home].forEach { $0?.isListening = false }
            services.play("ui_stamp", volume: 1, rate: 1, pan: 0); services.feel(.heavy); dancer?.cheer(); soaked?.poke(); hush(); choice.clear()
            clearStage(); fx.shout(services.say(RoomWords.start), at: CGPoint(x: plan.post.x * plan.unit + window.width / 2, y: window.height * 0.46), .great, hold: 1); services.announce(services.say(RoomWords.start))
        } else if wants(new), !wants(old) {
            rematch.beckon(); services.play("ui_join", volume: 0.9, rate: 1, pan: story.outcome == .win ? 0.4 : -0.4); services.feel(.success)
            if story.outcome == .win { soaked?.poke() } else if let dancer { dancer.cheer() } else { duel.last?.hit(0.8) }
            services.announce("\(services.say(call)) \(services.say(Say.Result.friendWants))")
        } else if new.me.isReady, !old.me.isReady { if story.outcome == .win { dancer?.cheer() } else if let soaked { soaked.poke() } else { duel.first?.puff() } }
        if new.line == .lost, old.line != .lost { services.announce(services.say(RoomWords.lostLong)) }
        if isFriendGone, old.friend != nil { services.play("ui_back", volume: 0.8, rate: 0.85, pan: 0); services.announce(services.say(goneWords)) }
        if new.friend?.isHere == false, old.friend?.isHere == true { services.announce(services.say(new.friend?.isElsewhere == true ? Say.Room.friendAway : Say.Net.friendLost)) }
    }

    // MARK: Time and fingers

    public override func appeared() {
        let count = tally.map { services.say(Say.Result.tally.with(["a": String($0.me), "b": String($0.friend)])) } ?? ""
        services.announce("\(services.say(story.spoken(number))) \(count)")
    }
    private var newest: RoomState? { preview ?? flow.arena.map { RoomState($0, mine: story.me) } }
    public override func update(_ dt: Double) {
        clock += dt
        while let c = cues.first, clock >= c.at { cues.removeFirst(); c.play() }
        if let now = newest, now != state { change(from: state, to: now) }
        stepPile(dt); if let e = excuse { excuse?.left = e.left - dt; if e.left <= dt { hush() } }
        backdrop.update(dt); ribbon.step(dt, calm: calm); dancer?.step(dt, calm: calm); soaked?.step(dt, calm: calm); gull.step(dt, calm: calm)
        rows.forEach { $0.step(dt, calm: calm) }; heads?.step(dt, calm: calm); rematch.step(dt, calm: calm); choice.step(dt, calm: calm)
        stepDuel(dt); props.values.forEach { $0.step(dt, calm: calm) }; fx.update(dt); rain.update(dt)
        nudge -= dt; if nudge <= 0 { nudge = 7; if isOver, !state.me.isReady, !calm, !choice.isOpen { rematch.beckon() } }
        // Nobody can decide: after three minutes both go back to the room.
        if clock > 180, !story.isPractice, preview == nil, flow.client != nil { clock = -1e6; flow.backToRoom() }
    }
    public override func touch(_ f: Finger) { feel(f) }
    public override func back() -> Bool { flow.leave(); return true }
}

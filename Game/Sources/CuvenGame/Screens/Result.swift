import CuvenCore
import SpriteKit

/// The end of a match: the winner dances on the pier, the loser drips on the sign of his drowned shop, and the gull eats the fries.
/// Three boards count what both have done; below them both can ask for a rematch. A tap after the first moment shows everything at once.
public final class ResultScreen: Screen {
    private let story: ResultStory, tally: (me: Int, friend: Int)?
    /// The room as it is now; `preview` replaces it in pictures and tests.
    private var state: RoomState, preview: RoomState?
    private var plan: ResultPlan!, backdrop: Backdrop!, fx: Effects!, rain: Effects!, ribbon: ResultRibbon!
    private var dancer: Dancer?, soaked: Soaked?, duel: [DuelCook] = [], rows: [ScoreRow] = []
    private let gull = FeastGull(), post = SKNode(), strip = Strip(), sparks = Sprite.duelSpark[0].node(), note = SKNode()
    private var rematch: RematchSign!, second: SignButton!, home: SignButton!, ticket: TallyTicket?, bubble: Bubble?
    private var props: [String: Prop] = [:]
    /// What is still to come, in order. A tap plays all of it at once.
    private var cues: [(at: Double, play: @MainActor () -> Void)] = [], isHurried = false
    private var clock = 0.0, nudge = 9.0, isOver = false
    private var calm: Bool { services.reduceMotion }
    /// Taps are ignored at first: the thumbs are still cooking.
    private static let deaf = 0.7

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
        let o = story.outcome, stage: SKNode
        backdrop = Backdrop(.result, services: services); addChild(backdrop.node); stage = backdrop.stage
        let mine = o != .lose && o != .close, pier = (mine ? Sprite.pier : .pierRival).node(at: Backdrop.at(336, 1022), z: 1); stage.addChild(pier)
        ribbon = ResultRibbon(services.say(story.title), isGrey: !mine); ribbon.node.zPosition = 10; stage.addChild(ribbon.node)
        ribbon.clicked = { [weak self] in self?.sound("ui_key", 0.45, 0.9 + Double($0) * 0.07) }
        switch o {
        case .win, .lose, .close:
            let w = Dancer(mine ? story.me : story.rival), l = Soaked(mine ? story.rival : story.me, mine: !mine)
            w.node.zPosition = 18; l.node.zPosition = 2; stage.addChild(l.node); stage.addChild(w.node); dancer = w; soaked = l
        case .draw:
            duel = [DuelCook(story.me, side: .me), DuelCook(story.rival, side: .rival)]
            for (i, d) in duel.enumerated() { d.isCalm = calm; d.node.zPosition = CGFloat(12 + i * 3); stage.addChild(d.node) }
            sparks.isHidden = true; sparks.zPosition = 40; stage.addChild(sparks)
        }
        post.zPosition = 20; stage.addChild(post); post.addChild(Sprite.scorePost.node()); gull.node.zPosition = 8; post.addChild(gull.node)
        buildRows()

        rematch = RematchSign(self) { [weak self] in self?.ask($0) }
        second = SignButton(services.say(secondWord), .cream, icon: story.isPractice ? .iconRobot : .iconCap) { [weak self] in self?.goOn() }; add(second)
        home = SignButton(services.say(Say.Result.home), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; home.sound = "ui_back"; add(home)
        for (k, n, z) in [("again", rematch.node, 220.0), ("second", second!, 221), ("home", home!, 222), ("strip", strip.node, 210), ("note", note, 219)] { if n.parent == nil { addChild(n) }; n.zPosition = z; props[k] = Prop(n) }
        if let t = tally {
            let old = [t.me - (o == .win ? 1 : 0), t.friend - (o == .lose || o == .close ? 1 : 0)].map { max(0, $0) }
            let k = TallyTicket(services, me: story.me, friend: story.rival, before: old, after: [t.me, t.friend]); k.node.zPosition = 215; addChild(k.node); ticket = k; props["ticket"] = Prop(k.node)
        }
        fx = Effects(services: services); fx.back.zPosition = 180; fx.front.zPosition = 300; addChild(fx.back); addChild(fx.front)
        // paper falls behind the figures and the boards, so that it never hides a number (bits lie 80 above their layer, the painting begins at 50)
        rain = Effects(services: services); rain.front.zPosition = 56 - 80; addChild(rain.front)
        services.music(story.music.first, fade: 0.2, then: story.music.then)
        write()
    }
    private func buildRows() {
        let versus = services.say(Phrase("对", "to"))
        let list: [(Phrase, [Int], CGFloat, CGFloat)] = [(Say.Result.served, story.served, 698, 1), (Say.Result.best, story.best, 781, -0.6), (Say.Result.pranks, story.pranks, 864, 0.6)]
        rows = list.enumerated().map { i, e in
            let r = ScoreRow(services.say(e.0), e.1, tilt: e.3 * .pi / 180, versus: versus, isBest: i == 1, heads: [story.me, story.rival])
            r.node.position = CGPoint(x: 0, y: 652 - e.2); r.node.zPosition = CGFloat(i); post.addChild(r.node)
            r.ticked = { [weak self] in self?.sound("tick_\(Int($0 * 40) % 2)", 0.5, 0.9 + $0 * 0.5) }
            r.done = { [weak self] best in self?.counted(i, best) }
            return r
        }
    }

    // MARK: The show

    /// Writes down who comes when.
    private func write() {
        func cue(_ t: Double, _ f: @escaping @MainActor () -> Void) { cues.append((t, f)) }
        cue(0.25) { [self] in ribbon.fall(calm: calm); sound("ui_whoosh", 0.5, 0.9) }
        cue(0.45) { [self] in props["home"]?.show(true) }
        let isMine = story.outcome == .win
        if let dancer, let soaked {
            // whatever happened to me comes first
            dancer.landed = { [weak self] in self?.thud() }; soaked.landed = { [weak self] in self?.splash() }; soaked.dropped = { [weak self] in self?.drip($0) }
            cue(isMine ? 0.3 : 0.95) { [self] in dancer.jumpIn(calm: calm); if calm { cheer() } }
            cue(isMine ? 0.95 : 0.3) { [self] in soaked.plop(calm: calm) }
        } else if !duel.isEmpty {
            cue(0.35) { [self] in duel.forEach { $0.distance = plan.apart }; sound("ui_whoosh", 0.6, 1.2) }
            cue(0.75) { [self] in duel.forEach { $0.hit(0.8) }; backdrop.punch(0.7); sound("clash", 0.8, 1); services.feel(.heavy) }
        }
        gull.landed = { [weak self] in self?.perch() }
        cue(0.95) { [self] in gull.come(calm: calm); if !calm { sound("gull_flap", 0.6, 1) } }
        cue(1.1) { [self] in props["strip"]?.show(true) }
        for (i, r) in rows.enumerated() { cue(1.6 + Double(i) * 0.5) { [self] in r.open(calm: calm); sound("ui_page", 0.8, 0.94 + Double(i) * 0.06) } }
        let end = 3.2
        cue(end) { [self] in isOver = true; refresh() }
        cue(end + 0.3) { [self] in ticket?.punch(calm: calm); if ticket != nil, story.outcome != .draw { sound("ticket", 0.8, 1) } }
    }
    private func hurry() {
        guard !cues.isEmpty else { return }
        isHurried = true; let all = cues; cues = []; all.forEach { $0.play() }; rows.forEach { $0.finish() }; isHurried = false
        services.play("ui_page", volume: 0.8, rate: 1.1, pan: 0)
    }
    /// Sounds of the show; silent while it is played all at once.
    private func sound(_ name: String, _ volume: Double, _ rate: Double, pan: Double = 0) { if !isHurried { services.play(name, volume: volume, rate: rate, pan: pan) } }

    private func thud() {
        sound("land_3", 0.9, 0.9, pan: -0.4); services.feel(.heavy); backdrop.punch(0.8)
        let feet = convert(CGPoint(x: 0, y: 8), from: dancer!.node); for d in [-150.0, 150] { fx.burst(.dust, at: CGPoint(x: feet.x + d * plan.unit, y: feet.y), power: 1.5) }
        cheer()
    }
    private func cheer() { if story.outcome == .win { rain.burst(.confetti, at: .zero) } }
    private func splash() {
        sound("sink", 0.7, 1.2, pan: 0.4); services.feel(.thud)
        for d in [-190.0, 200] { fx.burst(.splash, at: convert(CGPoint(x: d, y: -60), from: soaked!.node), power: 1.1) }
    }
    private func drip(_ p: CGPoint) { if !calm { fx.burst(.water, at: convert(p, from: soaked!.node), power: 0.35) } }
    private func perch() {
        sound("gull_call_\(Int.random(in: 0 ... 1))", 0.7, 1); let p = convert(CGPoint(x: 0, y: 60), from: post)
        fx.burst(.feathers, at: p, power: 1.1, inFront: true); fx.burst(.dust, at: convert(CGPoint(x: 0, y: 6), from: post), power: 1.4)
    }
    /// A board stands: the better number hops, the best burger gets its stars and a bell.
    private func counted(_ i: Int, _ best: Bool) {
        sound(best ? "bell" : "plate", best ? 0.6 : 0.7, 1 + Double(i) * 0.06); services.feel(best ? .success : .soft)
        guard !calm, !isHurried else { return }
        let p = convert(CGPoint(x: best ? 104 : 62, y: 0), from: rows[i].node); fx.burst(best ? .stars : .spark, at: p, power: best ? 0.8 : 0.5, inFront: true)
        if i == 2, story.outcome == .win { rain.burst(.confetti, at: .zero); dancer?.cheer() }
    }

    // MARK: Places

    public override func layout() {
        plan = ResultPlan(window, dancer: dancer == nil ? nil : story.outcome == .win ? story.me : story.rival, isLatin: services.language == .en); let p = plan!, w = window
        backdrop.layout(w); fx.unit = max(0.4, p.unit); fx.layout(w); rain.unit = fx.unit; rain.layout(w)
        dancer?.node.position = p.winner; dancer?.node.setScale(p.winnerScale); soaked?.node.position = p.wreck; post.position = p.post; post.setScale(p.boards); gull.node.setScale(p.gull / p.boards); ribbon.node.position = p.ribbon
        sparks.position = CGPoint(x: p.post.x, y: p.post.y + 300); sparks.setScale(0.8)
        func set(_ k: String, _ at: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = at; q.outside = from; q.scale = scale; q.tilt = tilt }
        let low = -90 * p.grow
        rematch.resize(p.againSize); set("again", p.again, from: CGPoint(x: p.again.x, y: low))
        second.resize(width: p.secondSize.width, height: p.secondSize.height); set("second", p.second, from: CGPoint(x: p.second.x, y: low))
        home.resize(width: p.homeSize.width, height: p.homeSize.height); set("home", p.home, from: CGPoint(x: -p.homeSize.width, y: p.home.y))
        strip.write(services.say(story.reason), size: p.stripSize, width: p.stripWidth); set("strip", p.strip, from: CGPoint(x: p.strip.x, y: w.height + 60), tilt: 0.012)
        set("ticket", p.ticket, from: CGPoint(x: w.width + 200 * p.grow, y: p.ticket.y), scale: p.ticketScale, tilt: -0.05)
        writeNote(); set("note", p.note, from: CGPoint(x: p.note.x, y: low))
        if clock > 1 { props.values.forEach { if $0.isIn { $0.settle() } } }
    }
    /// The friend has gone: what to do about it.
    private func writeNote() {
        note.removeAllChildren()
        let s = max(12, 13 * plan.grow), l = Lettering(services.say(Say.Result.friendLeft), size: s, color: Palette.navy, face: .text, wrap: plan.noteWidth - s * 2.6), k = s / 26
        let card = Slices.card(width: plan.noteWidth / k, height: max(plan.secondSize.height, l.height + s * 1.6) / k); card.setScale(k); l.node.position.y = l.height / 2; l.node.zPosition = 1; note.addChild(card); note.addChild(l.node)
    }

    // MARK: Rematch

    private var isFriendGone: Bool { if case .closed = state.line { return true }; return state.friend == nil }
    private var secondWord: Phrase { isFriendGone ? Say.Net.toRoom : story.isPractice ? Say.Practice.title : Say.Result.chef }
    private func goOn() { if story.isPractice { flow.choosePractice() } else { flow.backToRoom() } }
    private func ask(_ on: Bool) { if preview != nil { preview?.me.isReady = on } else { flow.ready(on) } }

    /// Boards and words that depend on the friend and on the line.
    private func refresh() {
        guard isOver else { return }
                props["again"]?.show(!isFriendGone); props["second"]?.show(true, after: 0.08); props["ticket"]?.show(true, after: 0.05); props["note"]?.show(isFriendGone)
        second.set(services.say(secondWord))
        rematch.turn(state.me.isReady && !story.isPractice); rematch.again.isEnabled = state.line == .fine
    }
    private func change(from old: RoomState, to new: RoomState) {
        state = new; refresh()
        guard isOver else { return }
        if new.isStarting, !old.isStarting {
            hush(); [rematch.again, rematch.waiting, second, home].forEach { $0?.isListening = false }
            services.play("ui_stamp", volume: 1, rate: 1, pan: 0); services.feel(.heavy); dancer?.cheer(); soaked?.poke()
            fx.shout(services.say(RoomWords.start), at: CGPoint(x: window.width / 2, y: window.height * 0.52), .great, hold: 1)
        } else if new.friend == nil || new.line != old.line, new.line != .fine { hush(); if new.line == .lost { tell(RoomWords.lost) } }
        else if new.friend?.isHere == false, old.friend?.isHere == true { tell(Say.Room.friendAway) }
        else if new.friend?.isReady == true, !new.me.isReady, old.friend?.isReady != true, !story.isPractice { tell(Say.Result.friendWants); rematch.beckon(); services.play("ui_join", volume: 0.9, rate: 1, pan: 0.2); services.feel(.success); (story.outcome == .win ? soaked?.poke() : dancer?.cheer()) }
        else if new.friend?.isReady != true, new.friend?.isHere != false, new.line == .fine { hush() }
    }
    private func tell(_ p: Phrase) { say(p, at: plan.bubble, width: 200 * plan.grow); services.announce(services.say(p)) }
    private func say(_ p: Phrase, at: CGPoint, width: CGFloat) {
        hush(); let b = Bubble(services.say(p), size: max(13, 15 * plan.grow), width: width); b.node.position = at; b.node.zPosition = 230; addChild(b.node); b.pop(); bubble = b
    }
    private func hush() { guard let b = bubble else { return }; bubble = nil; b.hide(); b.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()])) }

    // MARK: Time and fingers

    public override func appeared() { services.announce(services.say(story.spoken)) }
    public override func update(_ dt: Double) {
        clock += dt
        while let c = cues.first, clock >= c.at { cues.removeFirst(); c.play() }
        let now = preview ?? flow.arena.map { RoomState($0, mine: story.me) } ?? state
        if now != state { change(from: state, to: now) }
        backdrop.update(dt); ribbon.step(dt, calm: calm); dancer?.step(dt, calm: calm); soaked?.step(dt, calm: calm); gull.step(dt, calm: calm)
        rows.forEach { $0.step(dt, calm: calm) }; rematch.step(dt, calm: calm)
        duel.forEach { $0.step(dt, push: 0) }
        if !duel.isEmpty { sparks.isHidden = clock < 0.9; sparks.show(Sprite.duelSpark[Int(clock * 12) % 4]) }
        props.values.forEach { $0.step(dt, calm: calm) }; fx.update(dt); rain.update(dt)
        nudge -= dt; if nudge <= 0 { nudge = 7; if isOver, !state.me.isReady, !calm { rematch.beckon() } }
        // Nobody can decide: after three minutes both go back to the room.
        if clock > 180, !story.isPractice, preview == nil, flow.client != nil { clock = -1e6; flow.backToRoom() }
    }
    public override func touch(_ f: Finger) {
        guard f.phase == .down, clock > Self.deaf else { return }
        if !cues.isEmpty { return hurry() }
        func spot(_ n: SKNode?, _ r: CGRect) -> Bool { guard let n else { return false }; return r.contains(n.convert(f.point, from: self)) }
        services.feel(.tap)
        if let r = rows.first(where: { spot($0.node, CGRect(x: -220, y: -42, width: 440, height: 84)) }) { r.poke(); services.play("ui_page", volume: 0.6, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        else if spot(gull.node, CGRect(x: -200, y: 0, width: 430, height: 250)) { gull.poke(); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0); fx.burst(.feathers, at: f.point, power: 0.7) }
        else if spot(dancer?.node, CGRect(x: -210, y: 0, width: 420, height: 760)) { dancer?.cheer(); services.play("land_\(Int.random(in: 0 ... 2))", volume: 0.6, rate: 1.2, pan: -0.4); fx.burst(.stars, at: f.point, power: 0.8) }
        else if spot(soaked?.node, CGRect(x: -240, y: -80, width: 480, height: 500)) { soaked?.poke(); services.play("drop_wet", volume: 0.8, rate: .random(in: 0.9 ... 1.1), pan: 0.4); fx.burst(.water, at: f.point, power: 1) }
        else if spot(ribbon.node, CGRect(x: -290, y: -120, width: 580, height: 250)) { ribbon.pull(f.point.x > window.width / 2 ? 1 : -1); services.play("ui_whoosh", volume: 0.4, rate: 1.4, pan: 0) }
        else { services.play("drop_wet", volume: 0.4, rate: .random(in: 1.1 ... 1.3), pan: 0); fx.burst(.water, at: f.point, power: 0.6) }
    }
    public override func back() -> Bool { flow.leave(); return true }

    /// result <name> [practice] [friend state]: shows a result of `ResultStory.sample`. A second command `result state <name>` changes the friend on the same screen: here, wants, asked, start, away, gone, lost.
    public static func debug(_ words: [String], _ stage: Stage) {
        func friend(_ name: String, _ s: ResultStory) -> RoomState {
            var r = RoomState(line: .fine, code: "482913", me: .init(chef: s.me), friend: .init(chef: s.rival))
            switch name {
            case "wants": r.friend?.isReady = true
            case "asked": r.me.isReady = true
            case "start": r.me.isReady = true; r.friend?.isReady = true
            case "away": r.friend?.isHere = false
            case "gone": r.friend = nil
            case "lost": r.line = .lost
            default: break
            }
            return r
        }
        if words.first == "state", let r = stage.screen as? ResultScreen { r.preview = friend(words.last ?? "", r.story); return }
        let isPractice = words.contains("practice"), s = ResultStory.sample(words.first ?? "win", me: stage.flow.profile.chef, isPractice: isPractice)
        stage.put(ResultScreen(s, tally: isPractice ? nil : (s.outcome == .win ? 4 : 3, s.outcome == .win || s.outcome == .draw ? 2 : 3), preview: friend("here", s))); stage.screen?.appeared()
    }
}

import CuvenCore
import SpriteKit

/// Nose to nose over the burger. While I wait: the ferry ticket with the code, the board that sends it to the friend, and a dark shape where he will stand.
/// When he comes, he storms in, the noses meet, the burger drops between them, and both can choose a cook and say that they are ready.
/// The screen compares the state of the room from frame to frame and plays what has changed. Fingers and ways out: `Room/RoomScreen+Fingers.swift`.
public final class RoomScreen: Screen {
    public override var music: String? { "music_room" }
    public override var pictures: [String] { Backdrop.pictures(.room) + ["hud", "fx"] + (Chef.allCases.flatMap(\.looks.duel) + Sprite.burst + Sprite.cloudDust + Sprite.starTurn).map(\.name) }
    private(set) var state: RoomState
    /// Replaces the real room in pictures and tests.
    var preview: RoomState?
    private(set) var plan: RoomPlan!
    private var backdrop: Backdrop!, head: RoomHeadline!, props: [String: Prop] = [:], plates: [RoomPlate] = []
    private(set) var fx: Effects!, mine: DuelCook!, his: DuelCook!, ticket: RoomTicket!, hint: RoomHint!
    private(set) var share: SignButton!, warm: SignButton!, ready: SignButton!, leave: SignButton!, arrows: [IconButton] = []
    private let burger = Sprite.duelBurger.node(), sparks = Sprite.duelSpark[0].node(), card = NoteCard()
    /// The room is closed to me: why, for how long already, and the boards that lead on.
    private(set) var notice: RoomNotice?
    private var closedFor = 0.0, lastCount = -1, ways: [SignButton] = []
    /// Height of the burger above its barrel, seconds until it may fall, strength of the sparks.
    var drop = Spring(1300, frequency: 2.3, damping: 0.42)
    private var dropWait = 0.0, zap = 0.0, clock = 0.0, wiggle = 4.0
    /// One of us is coming in: the time until he starts to run, then he runs until the noses touch.
    private var arrival: (isMine: Bool, left: Double)?
    /// The room whose greeting has been played already.
    private static var met = ""
    /// Seconds until a newcomer is asked whether he wants the lesson first.
    private var offer: Double?
    /// "Ready" is shown at once; the room confirms it a moment later.
    var wish: (isReady: Bool, left: Double)?
    var calm: Bool { services.reduceMotion }

    /// `preview` = a state for pictures and tests, without any room.
    public init(preview: RoomState? = nil) { self.preview = preview; state = preview ?? RoomState(me: .init(chef: .cuven)); super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    private var newest: RoomState {
        var s = preview ?? flow.client.map { RoomState($0, mine: flow.profile.chef) } ?? state
        if let wish { s.me.isReady = wish.isReady }
        return s
    }

    // MARK: Building

    public override func build() {
        state.me.chef = flow.profile.chef; state = newest; notice = RoomNotice(state)
        backdrop = Backdrop(.room, services: services); addChild(backdrop.node)
        mine = DuelCook(state.me.chef, side: .me); his = DuelCook(state.friend?.chef ?? guess, side: .rival)
        if state.friend?.isKnown != true { his.become(guess, isShape: true, atOnce: true) }
        burger.position = Backdrop.at(768, 830)
        for (i, n) in [burger, his.node, mine.node, sparks].enumerated() { n.zPosition = CGFloat(10 + i * 10); backdrop.stage.addChild(n) }

        plates = [RoomPlate(.me, services: services), RoomPlate(.rival, services: services)]
        head = RoomHeadline(); hint = RoomHint(services)
        ticket = RoomTicket(services) { [weak self] in self?.copyCode() }; ticket.clicked = { [weak self] in self?.services.play("ui_key", volume: 0.7, rate: 1 + Double($0) * 0.05, pan: 0) }
        share = SignButton(services.say(Say.Room.share), .coral, icon: .iconShare) { [weak self] in self?.send() }
        warm = SignButton(services.say(Say.Room.warmup), .cream, icon: .iconRobot) { [weak self] in self?.flow.warmUp() }
        ready = SignButton(services.say(Say.Room.ready), .coral, icon: .iconBurger) { [weak self] in self?.toggleReady() }
        leave = SignButton(services.say(Say.Room.leave), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; leave.sound = "ui_back"
        arrows = [-1, 1].map { d in IconButton(.iconBack, label: services.say(d < 0 ? RoomWords.previous : RoomWords.next), isFlipped: d > 0) { [weak self] in self?.nextCook(d) } }
        ways = (0 ..< 3).map { i in SignButton("", i == 0 ? .coral : .cream) { [weak self] in self?.go(i) } }

        prop("head", head.node, z: 220); prop("ticket", ticket.button, z: 230); prop("hint", hint.strip.node, z: 225); prop("card", card.node, z: 226)
        for (k, b) in [("share", share!), ("warm", warm!), ("ready", ready!), ("leave", leave!), ("left", arrows[0]), ("right", arrows[1]), ("way0", ways[0]), ("way1", ways[1]), ("way2", ways[2])] { prop(k, b, z: 240) }
        for (i, p) in plates.enumerated() { prop("plate\(i)", p.plate, z: 210); prop("tag\(i)", p.tag, z: 212); p.stamp.zPosition = 214; addChild(p.stamp) }
        fx = Effects(services: services); fx.back.zPosition = 260; fx.front.zPosition = 300; addChild(fx.back); addChild(fx.front)
        ticket.show(state.code); if state.code != nil { ticket.settle() }
        if let f = state.friend, f.isHere, Self.met != state.code { arrival = (true, 1) } else if state.friend != nil { offerLesson(after: 1.6) }
        arrange(first: true)
    }
    private func prop(_ key: String, _ n: SKNode, z: CGFloat) {
        n.zPosition = z; if let b = n as? Button { add(b) } else { addChild(n) }
        props[key] = Prop(n)
    }
    /// The dark shape changes now and then: who will it be?
    private var guess: Chef { Chef.allCases[(max(0, Int(clock / 2.4)) + 1) % 4] }

    // MARK: Places

    public override func layout() {
        plan = RoomPlan(window); let p = plan!, w = window
        backdrop.layout(w); fx.unit = max(0.45, p.unit); fx.layout(w)
        let low = -160 * p.grow, high = w.height + 160 * p.grow
        set("head", p.headline, from: CGPoint(x: p.middle, y: high), scale: p.headlineScale, tilt: 0.02)
        set("hint", p.hint, from: CGPoint(x: p.middle, y: low)); hint.fit(width: p.shareSize.width * 1.5, size: 14 * p.grow)
        for (k, b, at, s) in [("share", share!, p.share, p.shareSize), ("warm", warm!, p.warm, p.warmSize), ("ready", ready!, p.ready, p.readySize)] { b.resize(width: s.width, height: s.height); set(k, at, from: CGPoint(x: at.x, y: low)) }
        leave.resize(width: p.leaveSize.width, height: p.leaveSize.height); set("leave", p.leave, from: CGPoint(x: -p.leaveSize.width, y: p.leave.y))
        for i in 0 ... 1 {
            arrows[i].resize(p.arrowSize); set(i == 0 ? "left" : "right", p.arrows[i], from: CGPoint(x: p.arrows[i].x, y: low))
            plates[i].room = p.sideWidth; set("plate\(i)", p.plates[i], from: CGPoint(x: p.plates[i].x, y: low), scale: p.plateScale, tilt: i == 0 ? 0.06 : -0.05)
            set("tag\(i)", p.tags[i], from: CGPoint(x: p.tags[i].x, y: low)); plates[i].stamp.position = p.stamps[i]; plates[i].setStamp(plates[i].isStamped, scale: p.stampScale, tilt: i == 0 ? 0.14 : -0.12, atOnce: true)
        }
        mine.sink = p.sink; his.sink = p.sink; his.limit = (w.width - w.safe.right - 8 - w.width / 2) / p.unit
        placeTicket(); writeNotice(); speak(atOnce: true); arrange(first: false); props.values.forEach { if $0.isIn && clock > 1 { $0.settle() } }
    }
    private func set(_ k: String, _ home: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = home; q.outside = from; q.scale = scale; q.tilt = tilt }
    private func placeTicket() {
        let isSmall = state.friend != nil || notice != nil, p = plan!
        set("ticket", isSmall ? p.corner : p.ticket, from: CGPoint(x: p.middle, y: window.height + 200), scale: isSmall ? p.cornerScale : p.ticketScale, tilt: isSmall ? -0.05 : ticket.tilt)
    }
    /// The card and the boards of a closed room.
    private func writeNotice() {
        guard let n = notice, let p = plan else { return }
        if case .closed(.slow(let s)) = state.line { lastCount = max(0, Int((Double(s) - closedFor).rounded(.up))) }
        card.write(services.say(n.text.with(["n": String(lastCount)])), detail: n.detail.map(services.say), size: 16 * p.grow, width: p.cardWidth)
        let at = p.closed(card: card.size.height, ways: n.ways.count)
        set("card", at.card, from: CGPoint(x: p.middle, y: window.height + 200 * p.grow), tilt: 0.014)
        for (i, w) in ways.enumerated() { w.resize(width: p.waySize.width, height: p.waySize.height); if i < n.ways.count { w.set(services.say(n.ways[i].word)); set("way\(i)", at.ways[i], from: CGPoint(x: p.middle, y: -160 * p.grow)) } }
    }

    // MARK: What is on the screen in which state

    private func arrange(first: Bool) {
        let two = state.friend != nil, t = first ? 0.25 : 0, isOpen = state.line == .fine || state.line == .lost
        func show(_ k: String, _ on: Bool, _ after: Double) { props[k]?.show(on, after: on ? after : 0) }
        show("head", true, t); show("leave", true, t + 0.1); show("ticket", notice == nil || state.door == .mineIsOld, t + 0.1); show("card", notice != nil, t + 0.15)
        show("hint", !two && isOpen && notice == nil, t + 0.3); show("share", !two && isOpen && notice == nil, t + 0.25); show("warm", !two && notice == nil, t + 0.35)
        for i in 0 ..< 3 { show("way\(i)", i < notice?.ways.count ?? 0, t + 0.25 + Double(i) * 0.07) }
        show("plate0", true, t + 0.2); show("tag0", true, t + 0.3); show("plate1", true, t + 0.25); show("tag1", true, t + 0.35)
        show("ready", two && arrival == nil && !state.isStarting && state.friend?.isHere == true && state.line == .fine, t + (dropWait > 0 ? 0.9 : 0.2)); for (i, k) in ["left", "right"].enumerated() { show(k, !state.me.isReady && notice == nil, t + 0.3 + Double(i) * 0.05) }
        ready.set(services.say(state.me.isReady ? Say.Room.unready : Say.Room.ready), state.me.isReady ? .cream : .coral)
        stand()
        head.isCalm = calm; for c in [mine!, his!] { c.isCalm = calm; c.isAsking = notice == nil }
        mine.isReady = state.me.isReady; mine.isAway = state.line != .fine && state.line != .opening && notice?.ways.first != .own
        his.isReady = state.friend?.isReady ?? false; his.isAway = state.friend?.isHere == false
        drop.goal = two && arrival == nil ? 0 : 1300; if drop.goal > 0 { dropWait = 0 }
    }
    /// Where the two cooks stand: nose to nose, or apart as long as boards hang between them.
    private func stand() {
        let far = notice == nil ? plan?.apart ?? 300 : plan?.apartClosed ?? 400
        func place(_ isMe: Bool) -> CGFloat {
            guard let a = arrival else { return state.friend == nil ? far : 0 }
            return a.left <= 0 ? 0 : a.isMine != isMe ? far : isMe ? far + 150 : 1200
        }
        mine.distance = place(true); his.distance = place(false)
    }
    /// All words that depend on the state.
    private func speak(atOnce: Bool = false) {
        let s = 13 * plan.grow
        hint.usual = services.say(state.door == .hisIsOld ? RoomWords.hisOld : Say.Room.how)
        head.say(services.say(headline), dots: notice == nil && (state.line != .fine || state.friend?.isHere != true || arrival != nil), atOnce: atOnce)
        plates[0].say(services.say(state.line == .lost ? RoomWords.offline : state.me.chef.name), size: s, atOnce: atOnce, calm: calm)
        plates[1].say(services.say(friendLine), size: s, atOnce: atOnce, calm: calm)
    }
    private var headline: Phrase {
        if let a = arrival { return a.isMine ? RoomWords.opening : RoomWords.wait }                       // the news come with the bump
        switch state.line {
        case .opening: return RoomWords.opening
        case .lost: return RoomWords.lost
        case .closed: return notice?.head ?? Say.Title.name
        case .fine: return notice?.head ?? (state.friend == nil ? RoomWords.wait : state.friend?.isHere == false ? RoomWords.hold : state.isStarting ? RoomWords.start : Say.Title.name)
        }
    }
    /// The same as a full sentence, for VoiceOver.
    private var sentence: Phrase { notice?.text ?? (state.line == .lost ? RoomWords.lostLong : state.line == .fine && state.friend == nil ? Say.Room.wait : headline) }
    private var friendLine: Phrase {
        guard let f = state.friend else { return state.door == .hisIsOld ? RoomWords.updating : RoomWords.empty }
        if arrival?.isMine == false { return RoomWords.coming }
        return !f.isHere ? f.isElsewhere ? RoomWords.away : RoomWords.offline : f.isReady ? f.chef.name : f.isLearning ? RoomWords.learning : RoomWords.choosing
    }

    // MARK: Changes

    private func change(from old: RoomState, to new: RoomState) {
        state = new
        if new.line != old.line || new.door != old.door { notice = RoomNotice(new); closedFor = 0; writeNotice(); if new.door == .mineIsOld { flow.profile.lastRoom = new.code } }
        if new.code != old.code { ticket.show(new.code) }
        if new.me.chef != old.me.chef { mine.become(new.me.chef); sound("drop_soft", 0.8, pan: -0.4) }
        friend(from: old.friend, to: new.friend, isMine: old.line == .opening)
        placeTicket(); arrange(first: false); speak()
        if new.me.isReady, !old.me.isReady, let f = new.friend, !f.isReady { services.announce(services.say(Say.Room.friendChoosing)) }
        if new.isStarting, !old.isStarting { mine.puff(); his.puff(); backdrop.punch(0.6) }
        if notice != nil, new.line != old.line || new.door != old.door { sound("ui_error", 0.8); services.feel(.error); services.announce(services.say(sentence)) }
        else if new.line != old.line, new.line != .fine { services.announce(services.say(sentence)) }
        if old.line == .lost, new.line == .fine { head.rest(1.1); fx.shout(services.say(Say.Net.back), at: plan.headline, .good, hold: 1, room: plan.shout); sound("ui_join", 0.7); services.announce(services.say(Say.Net.back)) }
    }
    private func friend(from old: RoomState.Cook?, to new: RoomState.Cook?, isMine: Bool) {
        switch (old, new) {
        case (nil, let f?):
            arrival = (isMine, 0.5); mine.puff(); sound("ui_join", 1, pan: 0.3)
            if isMine { his.become(f.isKnown ? f.chef : guess, isShape: !f.isKnown) } else { his.dive() }
        case (_?, nil):
            arrival = nil; offer = nil; Self.met = ""; his.become(guess, isShape: true); stage.retireSheets(); wiggle = 4.5
            hint.flash(services.say(RoomWords.left), seconds: 4); sound("slip", 0.7, pan: 0.5); services.announce(services.say(Say.Room.friendLeft))
        case (let a?, let b?):
            if b.isKnown, a.chef != b.chef || !a.isKnown { his.become(b.chef); sound("drop_soft", 0.6, pan: 0.4) } else if !b.isKnown, a.isKnown { his.become(guess, isShape: true) }
            if a.isHere != b.isHere { sound(b.isHere ? "ui_join" : "ui_page", 0.6, pan: 0.4); services.announce(services.say(b.isHere ? Say.Net.back : b.isElsewhere ? Say.Room.friendAway : Say.Net.friendLost)); if b.isHere { his.puff() } }
            if b.isReady, !a.isReady { services.announce(services.say(RoomWords.friendReady)) } else if b.isLearning, !a.isLearning { services.announce(services.say(Say.Room.friendLesson)) }
        default: break
        }
    }
    private func stampIt(_ i: Int, _ on: Bool) {
        guard plates[i].isStamped != on else { return }
        plates[i].setStamp(on, scale: plan.stampScale, tilt: i == 0 ? 0.14 : -0.12, calm: calm) { [weak self] in
            guard let self else { return }
            sound("ui_stamp", 1, pan: i == 0 ? -0.4 : 0.4); services.feel(.heavy); fx.burst(.dust, at: plan.stamps[i], power: 0.8)
            if !calm { (i == 0 ? mine : his)?.hit(0.25); props["plate\(i)"]?.kick(0, -160) }
        }
    }

    // MARK: The noses meet

    private func step(_ a: (isMine: Bool, left: Double), _ dt: Double) {
        let one = a.isMine ? mine! : his!
        if a.left > 0 {
            arrival = (a.isMine, a.left - dt); guard a.left <= dt else { return }
            if let f = state.friend, !a.isMine { his.enter(as: f.isKnown ? f.chef : guess, isShape: !f.isKnown) }
            stand(); one.charge(); sound("ui_whoosh", 0.8, 1.2, pan: a.isMine ? -0.4 : 0.4)
            if !a.isMine { fx.burst(.dust, at: CGPoint(x: window.width - 20, y: window.height * 0.4), power: 1.6) }
        } else if one.gap < 30 { arrival = nil; bump(a.isMine) }
    }
    private func bump(_ isMine: Bool) {
        Self.met = state.code ?? ""; dropWait = 0.3; arrange(first: false); speak(); offerLesson(after: 2)
        let words = services.say(isMine ? RoomWords.met : Say.Room.here), nose = CGPoint(x: plan.middle, y: window.height / 2 + 60 * plan.unit)
        head.rest(1.3); fx.shout(words, at: plan.headline, .golden, hold: 1.2, room: plan.shout); sound("clash", 1); services.feel(.heavy); services.announce(words)
        guard !calm else { return }
        (isMine ? his : mine)?.hit(1.5); (isMine ? mine : his)?.recoil(); backdrop.punch(1)
        fx.burst(.impact, at: nose, inFront: true); fx.burst(.stars, at: nose, power: 1.2, inFront: true)
    }
    /// The burger hits the barrel; `power` 1 = the first time.
    private func land(_ power: Double) {
        sound("land_1", 0.8 * power, 1.2 - 0.2 * power); guard power > 0.5 else { return }
        services.feel(.thud)
        let foot = CGPoint(x: plan.middle, y: window.height / 2 - 285 * plan.unit); fx.burst(.crumbs(.lettuce), at: foot, power: 0.6); fx.burst(.dust, at: foot, power: 1)
    }

    // MARK: Course of time

    public override func appeared() { services.announce(services.say(sentence)) }
    public override func update(_ dt: Double) {
        clock += dt
        if let w = wish { wish = w.left > dt ? (w.isReady, w.left - dt) : nil }
        let now = newest; if now != state { change(from: state, to: now) }
        if let a = arrival { step(a, dt) } else if clock > 0.9 { stampIt(0, state.me.isReady && state.friend != nil); stampIt(1, state.friend?.isReady ?? false) }
        let two = state.friend != nil && arrival == nil
        // They push each other to and fro a little, harder when it begins.
        let push = two && !calm ? sin(clock * 1.7) * 9 + sin(clock * 0.63) * 13 + (state.isStarting ? sin(clock * 40) * 3 : 0) : 0
        mine.step(dt, push: push); his.step(dt, push: push)
        if his.isShape, state.friend?.isKnown != true { his.become(guess, isShape: true) }
        stepBurger(dt)
        let isZap = two && drop.value < 20 && state.friend?.isHere == true && state.line == .fine
        zap += ((isZap ? 1 : 0) - zap) * min(1, dt * 7); sparks.isHidden = zap < 0.03
        sparks.show(Sprite.duelSpark[Int(clock * 12) % 4]); sparks.position = CGPoint(x: CGFloat(push), y: Backdrop.at(768, 388).y - plan.sink); sparks.setScale(CGFloat(zap * ((state.isStarting ? 1.18 : 1) + (calm ? 0 : sin(clock * (state.isStarting ? 26 : 9)) * 0.06))))
        ticket.step(dt, calm: calm); head.step(dt); hint.step(dt); props.values.forEach { $0.step(dt, calm: calm) }
        wiggle -= dt; if wiggle <= 0 { wiggle = 5; if state.friend == nil, notice == nil, !calm { share.face.run(.wiggle(0.03, times: 2)) } }
        stepNotice(dt); if let o = offer { offer = o > dt ? o - dt : nil; if offer == nil { ask() } }
        backdrop.update(dt); fx.update(dt)
    }
    private func stepBurger(_ dt: Double) {
        if dropWait > 0 { dropWait -= dt } else { let before = drop.value; if calm { drop.jump(to: drop.goal) } else { drop.step(dt) }; if before > 60, drop.value <= 60, drop.goal == 0 { land(min(1, abs(drop.velocity) / 6000)) } }
        burger.position.y = Backdrop.at(768, 830).y + CGFloat(max(0, drop.value)); burger.yScale = CGFloat(1 + min(0, drop.value) * 0.0016); burger.xScale = 2 - burger.yScale; burger.isHidden = drop.value > 1200
        if calm { burger.alpha = burger.isHidden ? 0 : min(1, burger.alpha + CGFloat(dt) * 4) }
    }
    /// Too many tries: the seconds run down, then the phone knocks again by itself.
    private func stepNotice(_ dt: Double) {
        guard case .closed(.slow(let s)) = state.line else { return }
        closedFor += dt; let left = Int((Double(s) - closedFor).rounded(.up))
        if left <= 0 { closedFor = -1e6; go(.retry) } else if left != lastCount { writeNotice() }
    }

    public override func touch(_ f: Finger) { feel(f) }
    public override func back() -> Bool { flow.leave(); return true }

    // MARK: A newcomer

    /// Someone who has never cooked and whose friend is here already may learn first.
    private func offerLesson(after seconds: Double) { if preview == nil, !flow.profile.hasLearnt, !flow.profile.hasPlayed, !flow.profile.hints.contains("offer") { offer = seconds } }
    func ask() {
        guard state.friend != nil, state.line == .fine, !state.me.isReady, stage.sheets.isEmpty else { return }
        stage.present(QuestionSheet(Say.Offer.ask, [.init(Say.Offer.yes, isMain: true) { [flow] in flow.lesson() }, .init(Say.Offer.no) { [flow] in flow.profile.hints.insert("offer") }]))
    }
    func sound(_ name: String, _ volume: Double, _ rate: Double = 1, pan: Double = 0) { services.play(name, volume: volume, rate: rate, pan: pan) }
}

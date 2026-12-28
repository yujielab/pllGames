import CuvenCore
import SpriteKit

/// Nose to nose over the burger. While I wait: the ferry ticket with the code, the board that sends it to the friend, and a dark shape where he will stand.
/// When he comes, he storms in, the noses meet, the burger drops between them, and both can choose a cook and say that they are ready.
/// The screen compares the state of the room from frame to frame and plays what has changed.
public final class RoomScreen: Screen {
    public override var music: String? { "music_room" }
    private var state: RoomState, preview: RoomState?
    private var plan: RoomPlan!, backdrop: Backdrop!, fx: Effects!
    private var mine: DuelCook!, his: DuelCook!, plates: [RoomPlate] = []
    private let burger = Sprite.duelBurger.node(), sparks = Sprite.duelSpark[0].node()
    private var head: RoomHeadline!, ticket: RoomTicket!, hint: RoomHint!
    private var share: SignButton!, warm: SignButton!, ready: SignButton!, leave: SignButton!, arrows: [IconButton] = []
    private var props: [String: Prop] = [:]
    private var drop = Spring(1300, frequency: 2.3, damping: 0.42), clock = 0.0
    private var calm: Bool { services.reduceMotion }
    /// The friend has just come in: seconds until the noses meet.
    private var meeting: Double?, wiggle = 4.0

    /// `preview` = a state for pictures and tests, without any room.
    public init(preview: RoomState? = nil) { self.preview = preview; state = preview ?? RoomState(me: .init(chef: .cuven)); super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    private var newest: RoomState { preview ?? RoomState(flow.client, mine: flow.profile.chef) }

    // MARK: Building

    public override func build() {
        state = newest
        backdrop = Backdrop(.room, services: services); addChild(backdrop.node)
        mine = DuelCook(state.me.chef, side: .me); his = DuelCook(state.friend?.chef ?? guess, side: .rival)
        if state.friend == nil { his.become(guess, isShape: true, atOnce: true) }
        burger.position = Backdrop.at(768, 830); sparks.position = Backdrop.at(768, 388); sparks.isHidden = true
        for (i, n) in [burger, his.node, mine.node, sparks].enumerated() { n.zPosition = CGFloat(10 + i * 10); backdrop.stage.addChild(n) }

        plates = [RoomPlate(.me, services: services), RoomPlate(.rival, services: services)]
        head = RoomHeadline(); hint = RoomHint(services)
        ticket = RoomTicket(services) { [weak self] in self?.copy() }; ticket.clicked = { [weak self] in self?.services.play("ui_key", volume: 0.7, rate: 1 + Double($0) * 0.05, pan: 0) }
        share = SignButton(services.say(Say.Room.share), .coral, icon: .iconShare) { [weak self] in self?.flow.share() }
        warm = SignButton(services.say(Say.Room.warmup), .cream, icon: .iconRobot) { [weak self] in self?.flow.warmUp() }
        ready = SignButton(services.say(Say.Room.ready), .coral, icon: .iconBurger) { [weak self] in self?.toggleReady() }
        leave = SignButton(services.say(Say.Room.leave), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; leave.sound = "ui_back"
        arrows = [-1, 1].map { d in IconButton(.iconBack, label: services.say(Say.Result.chef)) { [weak self] in self?.nextCook(d) } }

        prop("head", head.node, z: 220); prop("ticket", ticket.button, z: 230); prop("hint", hint.node, z: 225)
        for (k, b) in [("share", share!), ("warm", warm!), ("ready", ready!), ("leave", leave!), ("left", arrows[0]), ("right", arrows[1])] { prop(k, b, z: 240) }
        for (i, p) in plates.enumerated() { prop("plate\(i)", p.plate, z: 210); prop("tag\(i)", p.tag, z: 212); p.stamp.zPosition = 214; addChild(p.stamp) }
        fx = Effects(services: services); fx.back.zPosition = 260; fx.front.zPosition = 300; addChild(fx.back); addChild(fx.front)
        ticket.show(state.code); if state.code != nil { ticket.settle() }
        arrange(first: true)
    }
    private func prop(_ key: String, _ n: SKNode, z: CGFloat) {
        n.zPosition = z; if let b = n as? Button { add(b) } else { addChild(n) }
        props[key] = Prop(n)
    }
    /// The dark shape changes now and then: who will it be?
    private var guess: Chef { Chef.allCases[(max(0, Int(clock / 1.7)) + 1) % 4] }

    // MARK: Places

    public override func layout() {
        plan = RoomPlan(window); let p = plan!, w = window
        backdrop.layout(w); fx.unit = max(0.45, p.unit); fx.layout(w)
        func set(_ k: String, _ home: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = home; q.outside = from; q.scale = scale; q.tilt = tilt }
        let low = -160 * p.grow, high = w.height + 160 * p.grow
        set("head", p.headline, from: CGPoint(x: p.middle, y: high), scale: p.headlineScale, tilt: 0.02)
        set("hint", p.hint, from: CGPoint(x: p.middle, y: low)); hint.fit(width: p.shareSize.width * 1.5, size: 14 * p.grow)
        for (k, b, at, s) in [("share", share!, p.share, p.shareSize), ("warm", warm!, p.warm, p.warmSize), ("ready", ready!, p.ready, p.readySize)] { b.resize(width: s.width, height: s.height); set(k, at, from: CGPoint(x: at.x, y: low)) }
        leave.resize(width: p.leaveSize.width, height: p.leaveSize.height); set("leave", p.leave, from: CGPoint(x: -p.leaveSize.width, y: p.leave.y))
        for i in 0 ... 1 {
            arrows[i].resize(p.arrowSize); if i == 1 { arrows[i].face.xScale *= -1 }; set(i == 0 ? "left" : "right", p.arrows[i], from: CGPoint(x: p.arrows[i].x, y: low))
            plates[i].room = p.sideWidth; set("plate\(i)", p.plates[i], from: CGPoint(x: p.plates[i].x, y: low), scale: p.plateScale, tilt: i == 0 ? 0.06 : -0.05)
            set("tag\(i)", p.tags[i], from: CGPoint(x: p.tags[i].x, y: low)); plates[i].stamp.position = p.stamps[i]; plates[i].setStamp(plates[i].isStamped, scale: p.stampScale, tilt: i == 0 ? 0.14 : -0.12, atOnce: true)
        }
        placeTicket(); speak(atOnce: true); arrange(first: false); props.values.forEach { if $0.isIn && clock > 1 { $0.settle() } }
    }
    private func placeTicket() {
        let isSmall = state.friend != nil, p = plan!
        guard let q = props["ticket"] else { return }
        q.home = isSmall ? p.corner : p.ticket; q.scale = isSmall ? p.cornerScale : p.ticketScale; q.tilt = isSmall ? -0.05 : ticket.tilt; q.outside = CGPoint(x: p.middle, y: window.height + 200)
    }

    // MARK: What is on the screen in which state

    private func arrange(first: Bool) {
        let two = state.friend != nil, t = first ? 0.25 : 0, isOpen = state.line == .fine || state.line == .lost
        func show(_ k: String, _ on: Bool, _ after: Double) { props[k]?.show(on, after: on ? after : 0) }
        show("head", true, t); show("leave", true, t + 0.1); show("ticket", true, t + 0.1)
        show("hint", !two && isOpen, t + 0.3); show("share", !two && isOpen, t + 0.25); show("warm", !two, t + 0.35)
        show("plate0", true, t + 0.2); show("tag0", true, t + 0.3); show("plate1", true, t + 0.25); show("tag1", true, t + 0.35)
        show("ready", two && !state.isStarting, t + (meeting == nil ? 0.2 : 1.1)); for k in ["left", "right"] { show(k, !state.me.isReady, t + 0.3) }
        ready.isEnabled = state.friend?.isHere != false && state.line == .fine
        let far = two && meeting == nil ? 0 : plan?.apart ?? 300; mine.distance = far; his.distance = far
        if meeting != nil { his.distance = 1200 }
        mine.isReady = state.me.isReady; his.isReady = state.friend?.isReady ?? false; his.isAway = state.friend?.isHere == false; mine.isAway = state.line == .lost; mine.isCalm = calm; his.isCalm = calm
        drop.goal = two && meeting == nil ? 0 : 1300
        ready.set(services.say(state.me.isReady ? Say.Room.unready : Say.Room.ready), state.me.isReady ? .cream : .coral)
    }
    /// All words that depend on the state.
    private func speak(atOnce: Bool = false) {
        let s = 13 * plan.grow
        head.say(services.say(headline), dots: state.line != .fine || state.friend == nil, atOnce: atOnce)
        plates[0].say(services.say(state.me.chef.name), size: s, atOnce: atOnce)
        plates[1].say(services.say(friendLine), size: s, atOnce: atOnce)
    }
    private var headline: Phrase {
        switch state.line {
        case .opening: RoomWords.opening
        case .lost: RoomWords.lost
        case .closed: Say.Title.name
        case .fine: state.friend == nil ? Say.Room.wait : state.isStarting ? RoomWords.start : Say.Title.name
        }
    }
    private var friendLine: Phrase {
        guard let f = state.friend else { return RoomWords.empty }
        return !f.isHere ? RoomWords.away : f.isReady ? f.chef.name : RoomWords.choosing
    }

    // MARK: Changes

    private func change(from old: RoomState, to new: RoomState) {
        state = new
        if new.code != old.code { ticket.show(new.code) }
        if new.me.chef != old.me.chef { mine.become(new.me.chef); services.play("drop_soft", volume: 0.8, rate: 1, pan: -0.4) }
        switch (old.friend, new.friend) {
        case (nil, let f?): meeting = 0.5; his.become(f.chef, atOnce: true); his.distance = 1200; services.play("ui_join", volume: 1, rate: 1, pan: 0.3)
        case (_?, nil): meeting = nil; his.become(guess, isShape: true); hint.flash(services.say(Say.Room.friendLeft), seconds: 4); services.play("slip", volume: 0.7, rate: 1, pan: 0.5); wiggle = 4.5
        case (let a?, let b?): if a.chef != b.chef { his.become(b.chef); services.play("drop_soft", volume: 0.6, rate: 1, pan: 0.4) }
        default: break
        }
        placeTicket(); arrange(first: false); speak()
        stampIt(0, new.me.isReady && new.friend != nil); stampIt(1, new.friend?.isReady ?? false)
        if new.isStarting, !old.isStarting { mine.puff(); his.puff(); backdrop.punch(0.6) }
    }
    private func stampIt(_ i: Int, _ on: Bool) {
        guard plates[i].isStamped != on else { return }
        plates[i].setStamp(on, scale: plan.stampScale, tilt: i == 0 ? 0.14 : -0.12) { [weak self] in
            guard let self else { return }
            services.play("ui_stamp", volume: 1, rate: 1, pan: i == 0 ? -0.4 : 0.4); services.feel(.heavy); (i == 0 ? mine : his)?.hit(0.25); props["plate\(i)"]?.kick(0, -160); fx.burst(.dust, at: plan.stamps[i], power: 0.8)
        }
    }
    /// The noses meet.
    private func meet() {
        meeting = nil; arrange(first: false); his.charge(); mine.hit(1.4)
        let at = nosePoint; fx.burst(.impact, at: at, inFront: true); fx.burst(.stars, at: at, power: 1.2, inFront: true); fx.shout(services.say(Say.Room.here), at: CGPoint(x: at.x, y: at.y + 60 * plan.unit), .golden, hold: 1.5)
        services.play("clash", volume: 1, rate: 1, pan: 0); services.feel(.heavy); backdrop.punch(1); services.announce(services.say(Say.Room.here))
    }
    private var nosePoint: CGPoint { CGPoint(x: plan.middle, y: window.height / 2 + 60 * plan.unit) }

    public override func update(_ dt: Double) {
        clock += dt
        let now = newest; if now != state { change(from: state, to: now) }
        if let m = meeting { if m <= 0 { meet() } else { meeting = m - dt } }
        let two = state.friend != nil && meeting == nil
        let push = two && !calm ? sin(clock * 1.7) * 9 + sin(clock * 0.63) * 13 + (state.isStarting ? sin(clock * 40) * 3 : 0) : 0
        mine.step(dt, push: push); his.step(dt, push: push)
        if state.friend == nil, his.isShape { his.become(guess, isShape: true) }
        drop.step(dt); burger.position.y = Backdrop.at(768, 830).y + CGFloat(max(0, drop.value)); burger.yScale = CGFloat(1 + min(0, drop.value) * 0.0016); burger.xScale = 2 - burger.yScale; burger.isHidden = drop.value > 1200
        let isZap = two && state.friend?.isHere == true && state.line == .fine
        sparks.isHidden = !isZap; if isZap { sparks.show(Sprite.duelSpark[Int(clock * 12) % 4]); sparks.position.x = CGFloat(push); sparks.setScale(CGFloat((state.isStarting ? 1.5 : 1) + sin(clock * 9) * 0.06)) }
        ticket.step(dt); head.step(dt); hint.step(dt); props.values.forEach { $0.step(dt, calm: calm) }
        wiggle -= dt; if wiggle <= 0 { wiggle = 5; if state.friend == nil, !calm { share.face.run(.wiggle(0.03, times: 2)) } }
        backdrop.update(dt); fx.update(dt)
    }

    // MARK: Fingers

    private func copy() { flow.copyInvitation(); ticket.copied(); hint.flash(services.say(Say.Room.copied), seconds: 3); services.play("ui_stamp", volume: 0.7, rate: 1.2, pan: 0) }
    private func toggleReady() { if preview != nil { preview?.me.isReady.toggle() } else { flow.ready(!state.me.isReady) } }
    private func nextCook(_ step: Int) {
        guard !state.me.isReady else { return }
        let c = Chef.allCases[(state.me.chef.rawValue + step + 4) % 4]
        if preview != nil { preview?.me.chef = c } else { flow.pick(c) }
        fx.shout(services.say(c.name), at: CGPoint(x: plan.plates[0].x, y: window.height * 0.5), .good, hold: 0.7)
    }
    /// A tap on my own cook brings the next one, a flick to the side too.
    public override func touch(_ f: Finger) {
        guard f.phase == .up, f.start.x < plan.middle - plan.ticketScale * 220, f.start.y > plan.plates[0].y else { return }
        let dx = f.point.x - f.start.x
        if f.travel < 14 { services.play("ui_tap", volume: 1, rate: 1, pan: -0.4); services.feel(.tap); nextCook(1) } else if abs(dx) > 40 { services.feel(.tap); nextCook(dx < 0 ? 1 : -1) }
    }
    public override func back() -> Bool { flow.leave(); return true }

    /// room <state>: shows a state of `RoomState.sample`; a second command changes the same screen, so the change itself can be seen.
    public static func debug(_ words: [String], _ stage: Stage) {
        let s = RoomState.sample(words.first ?? "alone", me: stage.flow.profile.chef)
        if let r = stage.screen as? RoomScreen, r.preview != nil { r.preview = s } else { stage.put(RoomScreen(preview: s)); stage.screen?.appeared() }
    }
}

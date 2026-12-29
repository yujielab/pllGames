import CuvenCore
import SpriteKit

/// Nose to nose over the burger. While I wait: the ferry ticket with the code, the board that sends it to the friend, and a dark shape where he will stand.
/// When he comes, he storms in, the noses meet, the burger drops between them, and both can choose a cook and say that they are ready.
/// The screen compares the state of the room from frame to frame and plays what has changed. Fingers and ways out: `Room/RoomScreen+Fingers.swift`,
/// faces, pokes and how the noses meet: `Room/RoomScreen+Acting.swift`.
public final class RoomScreen: Screen {
    /// The waiting music belongs to the room and not to the phone: `playMusic` begins it where the phone next to this one has got to.
    public override var music: String? { nil }
    /// The two cooks who are here and the shapes of all four; the others follow while the players look round.
    public override var pictures: [String] {
        let s = newest, cooks = [s.me.chef, s.friend?.chef ?? s.me.chef]
        return Backdrop.pictures(.room) + ["hud", "fx"] + (cooks.flatMap(\.duel.all) + Chef.allCases.map(\.duel.shadow) + Sprite.shadowEyes + Sprite.duelGull + [.duelQuestion, .headlineDot, .titleShadow] + Sprite.burst + Sprite.cloudDust + Sprite.starTurn + Sprite.glassDrop + worn).map(\.name)
    }
    /// The toppings on the head of whoever has lost the last match.
    private var worn: [Sprite] { (newest.isLidOnGull ? "^" : newest.pile?.of ?? "").compactMap { ToppingChoice.pictures[$0] } }
    private(set) var state: RoomState
    /// Replaces the real room in pictures and tests.
    var preview: RoomState?
    private(set) var plan: RoomPlan!
    private var backdrop: Backdrop!, props: [String: Prop] = [:]
    private(set) var plates: [RoomPlate] = []
    private(set) var fx: Effects!, mine: DuelCook!, his: DuelCook!, head: RoomHeadline!, ticket: RoomTicket!, hint: RoomHint!
    private(set) var share: SignButton!, warm: SignButton!, ready: SignButton!, other: SignButton!, leave: SignButton!, arrows: [IconButton] = []
    let nabs = DuelGull(), thief = BurgerThief(), poacher = TicketGull(), glass = WetGlass()
    let burger = Sprite.duelBurger.node(), stack = LessonBurger()
    private let sparks = Sprite.duelSpark[0].node(), card = NoteCard(), who = RoomQuestion(), score = SKNode()
    /// What the ticket with the score shows: matches won by me, by him, and our two cooks.
    private var counted: [Int] = []
    /// The room is closed to me: why, for how long already, and the boards that lead on.
    private(set) var notice: RoomNotice?
    private var closedFor = 0.0, lastCount = -1, ways: [SignButton] = []
    /// Height of the burger above its barrel, seconds until it may fall, strength of the sparks.
    var drop = Spring(1300, frequency: 2.3, damping: 0.42)
    private var dropWait = 0.0, zap = 0.0, wiggle = 4.0
    private(set) var clock = 0.0
    /// How much lower than in the painting the noses meet, and the burger stands.
    private(set) var noses: CGFloat = -1
    /// Seconds since `flow` has said "ready" in my name; no board asks for it meanwhile.
    private var willing = 0.0, isSettled = false
    /// The one who comes running in was here before.
    private var isBack = false, invited: Chef?
    /// The gull's pictures are in memory. Before that he steals nothing.
    private var hasGull = false
    private(set) var low: CGFloat = 0
    /// One of us is coming in: the time until he starts to run, then he runs until the noses touch.
    private(set) var arrival: (isMine: Bool, left: Double)?
    /// Seconds without a friend, and seconds for which his phone has not answered.
    private(set) var alone = 0.0, absent = 0.0
    /// Nobody stands nose to nose with me: he is not here yet, or he has been away for a while. The middle is free for the ticket and for everything that brings him here.
    /// Also when the room is closed to me while he is in it, for example because I play on another device now: the card must not lie on two faces.
    var isApart: Bool { state.friend == nil || absent > Self.patience || notice != nil }
    private static let patience = 3.0
    /// Seconds since both are ready. The boards leave, and the camera pushes into the noses until the wave comes.
    private var going = -1.0
    private var isLeaving: Bool { going > 0.24 && !calm }
    /// He has been here and has left. Seconds until my board reminds me that he is waiting for my word, and how often it has done so.
    private var hasLeft = false
    var nudge = 3.0, nudges = 0
    var teasing = Teasing()
    /// The room whose greeting has been played already.
    private static var met = ""
    /// Seconds until a newcomer is asked whether he wants the lesson first.
    var offer: Double?
    /// Seconds until the place of the music is looked at again.
    var musicWait = 0.0
    var calm: Bool { services.reduceMotion }

    /// `preview` = a state for pictures and tests, without any room.
    public init(preview: RoomState? = nil) { self.preview = preview; state = preview ?? RoomState(me: .init(chef: .cuven)); super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    private var newest: RoomState { preview ?? flow.client.map { RoomState($0, mine: flow.profile.chef) } ?? state }

    // MARK: Building

    public override func build() {
        state.me.chef = flow.profile.chef; state = newest; notice = RoomNotice(state)
        backdrop = Backdrop(.room, services: services); addChild(backdrop.node)
        mine = DuelCook(state.me.chef, side: .me); his = DuelCook(look(state.friend).chef, side: .rival, isShape: look(state.friend).isShape)
        meet(state.friend, atOnce: true); if state.friend?.isHere == false { absent = 9 }
        burger.position = Backdrop.at(768, 830); nabs.node.zPosition = 25; burger.addChild(nabs.node); nabs.bitten = { [weak self] in self?.nibble() }
        thief.node.zPosition = BurgerThief.high; backdrop.stage.addChild(thief.node); thief.happens = { [weak self] in self?.theft($0) }
        stack.landed = { [weak self] in self?.stacked(isLid: $0) }; stack.node.zPosition = BurgerThief.behindHands; backdrop.stage.addChild(stack.node)
        for (i, n) in [burger, his.node, mine.node, sparks].enumerated() { n.zPosition = CGFloat(10 + i * 10); backdrop.stage.addChild(n) }

        plates = [RoomPlate(.me, services: services), RoomPlate(.rival, services: services)]
        head = RoomHeadline(); hint = RoomHint(services)
        ticket = RoomTicket(services) { [weak self] in self?.copyCode() }; ticket.clicked = { [weak self] in self?.services.play("ui_key", volume: 0.7, rate: 1 + Double($0) * 0.05, pan: 0) }
        share = SignButton(services.say(Say.Room.share), .coral, icon: .iconShare) { [weak self] in self?.send() }
        warm = SignButton(services.say(Say.Room.warmup), .cream, icon: .iconRobot) { [weak self] in self?.flow.warmUp() }
        ready = SignButton(services.say(Say.Room.ready), .coral, icon: .iconBurger) { [weak self] in self?.toggleReady() }
        other = SignButton(services.say(Say.Room.unready), .cream, icon: .iconCap) { [weak self] in self?.toggleReady() }
        leave = SignButton(services.say(Say.Room.leave), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; leave.sound = "ui_back"
        arrows = [-1, 1].map { d in IconButton(.iconBack, label: services.say(d < 0 ? RoomWords.previous : RoomWords.next), isFlipped: d > 0) { [weak self] in self?.nextCook(d) } }
        ways = (0 ..< 3).map { i in SignButton("", i == 0 ? .coral : .cream) { [weak self] in self?.go(i) } }

        poacher.sound = { [weak self] n, v, r in self?.sound(n, v, r, pan: 0.2) }; poacher.ruffled = { [weak self] p in guard let self else { return }; fx.burst(.feathers, at: convert(p, from: ticket.button), power: 0.6, inFront: true) }
        prop("head", head.node, z: 220); prop("ticket", ticket.button, z: 230); prop("hint", hint.strip.node, z: 225); prop("card", card.node, z: 226)
        for (k, b) in [("share", share!), ("warm", warm!), ("ready", ready!), ("other", other!), ("leave", leave!), ("left", arrows[0]), ("right", arrows[1]), ("way0", ways[0]), ("way1", ways[1]), ("way2", ways[2])] { prop(k, b, z: 240) }
        prop("who", who.node, z: 211); prop("score", score, z: 228); add(poacher.button, to: ticket.button)
        for (i, p) in plates.enumerated() { prop("plate\(i)", p.plate, z: 210); prop("tag\(i)", p.tag, z: 212); p.stamp.zPosition = 214; addChild(p.stamp) }
        for (i, p) in plates.enumerated() { add(p.ducks.button, to: p.plate); p.ducks.quacked = { [weak self] in self?.sound("duck_\(Int.random(in: 0 ... 1))", 0.8, .random(in: 0.95 ... 1.1), pan: i == 0 ? -0.5 : 0.5) } }
        plates[0].ducks.chosen = { [weak self] in self?.take(ducks: $0) }
        fx = Effects(services: services); fx.back.zPosition = 260; fx.front.zPosition = 300; glass.node.zPosition = 320; for n in [fx.back, fx.front, glass.node] { addChild(n) }
        ticket.show(state.code); if state.code != nil { ticket.settle() }
        if let f = state.friend, f.isHere, Self.met != state.code { arrival = (true, 1) } else if state.friend != nil { offerLesson(after: 1.6) }
        arrange(first: true); playMusic(0)
    }
    private func prop(_ key: String, _ n: SKNode, z: CGFloat) {
        n.zPosition = z; if let b = n as? Button { add(b) } else { addChild(n) }
        props[key] = Prop(n)
    }
    /// Who stands on the other side: my friend, or a dark shape as long as he is not here. An unknown one changes now and then: who will it be?
    private func look(_ f: RoomState.Cook?) -> (chef: Chef, isShape: Bool) {
        if let f, f.isKnown { return (f.chef, !f.isHere) }
        return (Chef.allCases[((f == nil ? max(0, Int(clock / 4)) : 0) + state.me.chef.rawValue + 1) % 4], true)
    }
    private func meet(_ f: RoomState.Cook?, atOnce: Bool = false) { let l = look(f); his.become(l.chef, isShape: l.isShape, atOnce: atOnce) }

    // MARK: Places

    public override func layout() {
        let stood = plan == nil ? nil : (mine: mine.distance, his: his.distance)
        plan = RoomPlan(window, isTall: hint.isTall(size: 14 * window.grow, width: 236 * window.grow)); let p = plan!, w = window
        backdrop.layout(w); fx.unit = max(0.45, p.unit); fx.layout(w); thief.leaves(to: exit)
        let low = -160 * p.grow
        set("hint", p.hint, from: CGPoint(x: p.middle, y: low)); hint.fit(width: p.ticketScale * 432, size: 14 * p.grow)
        for (k, b, at, s) in [("share", share!, p.share, p.shareSize), ("warm", warm!, p.warm, p.warmSize), ("ready", ready!, p.ready, p.readySize), ("other", other!, p.ready, p.readySize)] { b.resize(width: s.width, height: s.height); set(k, at, from: CGPoint(x: at.x, y: low)) }
        leave.resize(width: p.leaveSize.width, height: p.leaveSize.height); set("leave", p.leave, from: CGPoint(x: -p.leaveSize.width, y: p.leave.y))
        for i in 0 ... 1 {
            arrows[i].resize(p.arrowSize); if p.isNarrow { let a = p.arrowSize; arrows[i].area = CGRect(x: -a / 2, y: -a / 2, width: a, height: a) }; set(i == 0 ? "left" : "right", p.arrows[i], from: CGPoint(x: p.arrows[i].x, y: low))
            plates[i].room = p.sideWidth; plates[i].ducks.isNarrow = p.isNarrow; set("plate\(i)", p.plates[i], from: CGPoint(x: p.plates[i].x, y: low), scale: p.plateScale, tilt: i == 0 ? 0.06 : -0.05)
            set("tag\(i)", p.tags[i], from: CGPoint(x: p.tags[i].x, y: low)); plates[i].stamp.position = p.stamps[i]; plates[i].setStamp(plates[i].isStamped, scale: p.stampScale, tilt: i == 0 ? 0.14 : -0.12, atOnce: true)
        }
        set("who", CGPoint(x: p.plates[1].x, y: p.plates[1].y + 40 * p.plateScale), from: CGPoint(x: p.plates[1].x, y: low), scale: 0.6 * p.plateScale)
        if isLeaving { plates.forEach { $0.stamp.alpha = 0 } }
        placeCooks(); placeTicket(); writeNotice(); speak(atOnce: true); arrange(first: false); props.values.forEach { if $0.isIn && clock > 1 { $0.settle() } }
        if let stood { mine.moved(from: stood.mine); his.moved(from: stood.his) }
    }
    /// Where the gull leaves the picture with a burger, on the stage.
    var exit: CGPoint { CGPoint(x: window.width / 2 / backdrop.scale + 330, y: 150) }
    private func set(_ k: String, _ home: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = home; q.outside = from; q.scale = scale; q.tilt = tilt }
    /// All hats stay below the headline; Minnow's paper hat stands higher than the others, and toppings on a head stand higher still. The burger goes down with the noses as far as its barrel allows, Nabs the whole way.
    private func placeCooks(_ dt: Double = 1) {
        guard let p = plan else { return }
        let sink = p.sink(top: highest); guard sink != noses || mine.sink != sink else { return }
        noses = abs(sink - noses) < 0.5 ? sink : noses + (sink - noses) * CGFloat(min(1, dt * 8)); mine.sink = noses; his.sink = noses; low = min(noses, 24)
        let top = Sprite.duelBurger.mark("gull")?.point ?? CGPoint(x: 3, y: 218); nabs.node.position = CGPoint(x: top.x, y: top.y - DuelGull.step - (noses - low))
    }
    /// Highest point of a hat, or of the pile on a head.
    private var highest: CGFloat { max([mine.chef, his.chef].contains(.cook) ? 412 : 370, state.pile.map { 395 + 13 * CGFloat($0.of.count) } ?? 0) }
    private func placeTicket() {
        let isSmall = !isApart || notice != nil, p = plan!
        set("score", p.corner, from: CGPoint(x: p.corner.x, y: window.height + 120 * p.grow), scale: p.cornerScale, tilt: -0.05)
        set("ticket", isSmall ? p.corner : p.ticket, from: CGPoint(x: p.middle, y: window.height + 200), scale: isSmall ? p.cornerScale : p.ticketScale, tilt: isSmall ? -0.05 : ticket.tilt)
    }
    /// As soon as one of us has won a match, the ticket in the corner tells the score of this evening instead of the code. The code comes back when he has gone.
    private var isCounting: Bool { !isApart && arrival == nil && state.wins.contains { $0 > 0 } }
    private func count() {
        guard isCounting, let f = state.friend else { return }
        let now = state.wins + [state.me.chef.rawValue, f.chef.rawValue]; guard now != counted else { return }
        counted = now; score.removeAllChildren(); score.addChild(TallyTicket(services, cooks: [state.me.chef, f.chef], before: state.wins, after: state.wins, mine: 0).node)
    }
    /// The card and the boards of a closed room. They have their waiting places outside the window before there is anything to say.
    private func writeNotice() {
        guard let p = plan else { return }
        let above = CGPoint(x: p.middle, y: window.height + 200 * p.grow), below = CGPoint(x: p.middle, y: -160 * p.grow)
        for (k, at) in [("card", above), ("way0", below), ("way1", below), ("way2", below)] { props[k]?.outside = at }
        guard let n = notice else { return }
        if case .closed(.slow(let s)) = state.line { lastCount = max(0, Int((Double(s) - closedFor).rounded(.up))) }
        card.write(services.say(n.text.with(["n": String(lastCount)])), detail: n.detail.map(services.say), size: 16 * p.grow, width: p.cardWidth)
        let at = p.closed(card: card.size.height, ways: n.ways.count)
        set("card", at.card, from: above, tilt: 0.014)
        for (i, w) in ways.enumerated() { w.resize(width: p.waySize.width, height: p.waySize.height); if i < n.ways.count { w.set(services.say(n.ways[i].word)); set("way\(i)", at.ways[i], from: below) } }
    }

    // MARK: What is on the screen in which state

    func arrange(first: Bool) {
        let two = !isApart, t = first ? 0.25 : 0, isOpen = state.line == .fine || state.line == .lost
        if let p = plan { let sign = p.sign(top: highest); set("head", sign.at, from: CGPoint(x: p.middle, y: window.height + 160 * p.grow), scale: sign.scale, tilt: 0.02) }
        func show(_ k: String, _ on: Bool, _ after: Double) { props[k]?.show(on, after: on ? after : 0) }
        show("head", true, t); show("leave", !isLeaving, t + 0.1); count(); show("score", isCounting && !isLeaving, t + 0.2); show("ticket", !isCounting && !isLeaving && (notice == nil || state.door == .mineIsOld), t + 0.1); show("card", notice != nil, t + 0.15)
        show("hint", !two && isOpen && notice == nil, t + 0.3); show("share", !two && isOpen && notice == nil, t + 0.25); show("warm", !two && notice == nil, t + 0.35)
        for i in 0 ..< 3 { show("way\(i)", i < notice?.ways.count ?? 0, t + 0.25 + Double(i) * 0.07) }
        show("who", state.friend == nil && notice == nil, t + 0.7); for (i, k) in ["plate0", "tag0", "plate1", "tag1"].enumerated() { show(k, !isLeaving && (i < 3 || state.line != .closed(.full)), t + 0.2 + Double(i) * 0.05) }      // a full house: my friend may well be one of the two
        let isAsked = two && arrival == nil && !isSettled && !state.isStarting && state.friend?.isHere == true && state.line == .fine
        show("ready", isAsked && !state.me.isReady, t + (dropWait > 0 ? 0.9 : 0.2)); show("other", isAsked && state.me.isReady, t + 0.12)
        for (i, k) in ["left", "right"].enumerated() { show(k, notice == nil && (isApart || !state.me.isReady), t + 0.3 + Double(i) * 0.05) }
        if isApart { share.set(services.say(state.friend == nil ? Say.Room.share : RoomWords.call)) }                  // not while it leaves
        stand()
        head.isCalm = calm; for c in [mine!, his!] { c.isCalm = calm }
        plates[0].ducks.show(worn: state.me.ducks, pond: state.me.pond); plates[1].ducks.show(worn: state.friend?.ducks ?? 0, pond: 0)
        mine.isReady = state.me.isReady; his.isReady = state.friend?.isReady ?? false
        drop.goal = two && arrival == nil && !stack.isThere && state.friend?.isLearning != true ? 0 : 1300; if drop.goal > 0 { dropWait = 0 }
    }
    /// Where the two cooks stand: nose to nose, or apart as long as boards hang between them.
    private func stand() {
        let far = notice == nil ? plan?.apart ?? 300 : plan?.apartClosed ?? 400
        func place(_ isMe: Bool) -> CGFloat {
            guard let a = arrival else { return isApart ? far : Self.pressed }
            return a.left <= 0 ? Self.pressed : a.isMine != isMe || !isMe && (invited == nil || his.awaited != nil) ? far : isMe ? far + 150 : 1200
        }
        mine.distance = place(true); his.distance = place(false)
    }
    /// Nose against nose they press each other flat, a little nearer than in the painting.
    private static let pressed: CGFloat = -26
    /// All words that depend on the state.
    private func speak(atOnce: Bool = false) {
        let s = 13 * plan.grow
        if isApart { hint.usual = services.say(state.friend.map { $0.isElsewhere ? RoomWords.elsewhere : RoomWords.noSignal } ?? (state.door == .hisIsOld ? RoomWords.hisOld : Say.Room.how)) }
        head.say(services.say(headline), dots: notice == nil && (state.line != .fine || state.friend?.isHere != true || arrival != nil || state.me.isReady && !state.isStarting), atOnce: atOnce)
        plates[0].say(services.say(state.line == .lost ? RoomWords.offline : state.me.chef.name), size: s, atOnce: atOnce, calm: calm)
        plates[1].say(services.say(friendLine), size: s, atOnce: atOnce, calm: calm)
    }
    private var headline: Phrase {
        if let a = arrival { return a.isMine ? RoomWords.opening : RoomWords.wait }                       // the news come with the bump
        switch state.line {
        case .opening: return RoomWords.opening
        case .lost: return RoomWords.lost
        case .closed: return notice?.head ?? Say.Title.name
        case .fine: break
        }
        if let n = notice { return n.head }
        guard let f = state.friend else { return state.door == .hisIsOld ? RoomWords.holdOld : RoomWords.wait }
        return !f.isHere ? RoomWords.hold : state.isStarting ? state.battleCry : state.me.isReady ? RoomWords.hisTurn : f.isReady ? RoomWords.myTurn : Say.Title.name
    }
    /// The same as a full sentence, for VoiceOver.
    private var sentence: Phrase { notice?.text ?? (state.line == .lost ? RoomWords.lostLong : state.line == .fine && state.friend == nil ? Say.Room.wait : headline) }
    private var friendLine: Phrase {
        guard let f = state.friend else { return state.door == .hisIsOld || state.line == .closed(.updateFriend) ? RoomWords.updating : hasLeft ? RoomWords.gone : RoomWords.empty }
        if arrival?.isMine == false { return RoomWords.coming }
        return !f.isHere ? f.isElsewhere ? RoomWords.away : RoomWords.offline : f.isReady ? f.chef.name : f.isMean ? RoomWords.mean : f.isLearning ? RoomWords.learning : f.isAtResult ? RoomWords.atResult : RoomWords.choosing
    }

    // MARK: Changes

    private func change(from old: RoomState, to new: RoomState) {
        state = new
        if new.line != old.line || new.door != old.door { notice = RoomNotice(new); closedFor = 0; writeNotice(); if new.door == .mineIsOld { flow.profile.lastRoom = new.code } }
        if new.code != old.code { ticket.show(new.code) }
        if new.me.chef != old.me.chef { mine.become(new.me.chef); sound("drop_soft", 0.8, pan: -0.4) }
        friend(from: old.friend, to: new.friend, isMine: old.line == .opening)
        if old.isStarting, !new.isStarting { going = -1; plates.forEach { $0.stamp.alpha = 1 }; thief.reset(); nabs.node.isHidden = false; drop.jump(to: 1300) }
        placeTicket(); arrange(first: false); speak()
        if new.me.isReady, !old.me.isReady { mine.make(.proud, 1); if let f = new.friend, !f.isReady { services.announce(services.say(Say.Room.friendChoosing)) } }
        if new.isStarting, !old.isStarting {
            for c in [mine!, his!] { c.puff(); c.make(.glare, 2) }; backdrop.punch(0.6)
            going = 0; if hasGull { thief.start(from: burger.position, to: exit) }
        }
        if notice != nil, new.line != old.line || new.door != old.door { sound("ui_error", 0.8); services.feel(.error); services.announce(services.say(sentence)) }
        else if new.line != old.line, new.line != .fine { services.announce(services.say(sentence)) }
        if old.line == .lost, new.line == .fine { mine.make(.hello, 1.2); cry(services.say(Say.Net.back), .good, hold: 1); sound("ui_join", 0.7); services.announce(services.say(Say.Net.back)) }
    }
    private func friend(from old: RoomState.Cook?, to new: RoomState.Cook?, isMine: Bool) {
        switch (old, new) {
        case (nil, let f?):
            hasLeft = false; guard f.isHere else { absent = 9; return meet(f) }                           // his place is taken, but he is in another app: no greeting before he is really here
            arrival = (isMine, 0.5); mine.puff(); mine.make(.hello, 1.2); sound("ui_join", 1, pan: 0.3)
            if isMine { meet(f) } else { invited = nil }
        case (_?, nil):
            arrival = nil; isBack = false; offer = nil; hasLeft = true; Self.met = ""; meet(nil); mine.make(.oh, 2.6); stage.retireSheets(); wiggle = 4.5
            hint.flash(services.say(RoomWords.left), seconds: 4); sound("slip", 0.7, pan: 0.5); services.announce(services.say(Say.Room.friendLeft))
        case (let a?, let b?):
            if b.isKnown, a.chef != b.chef || !a.isKnown { sound("drop_soft", 0.6, pan: 0.4) }
            if b.isHere, !a.isHere, isApart { arrival = (false, 0.1); isBack = true; invited = nil; mine.puff() } else if arrival?.isMine != false { meet(b) }
            if b.isReady, !a.isReady { his.make(.proud, 1) }
            if hasGull, b.isMean, !a.isMean, let burger = stack.handOver() { rob(burger) }
            if a.isHere != b.isHere { sound(b.isHere ? "ui_join" : "ui_page", 0.6, pan: 0.4); services.announce(services.say(b.isHere ? Say.Net.back : b.isElsewhere ? Say.Room.friendAway : Say.Net.friendLost)); if b.isHere { mine.make(.hello, 1) } }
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
            // he storms in when all his pictures are in memory, and until then his shape stays
            let l = look(state.friend); if !a.isMine, !l.isShape, invited != l.chef { invited = l.chef; his.fetch(l.chef) { [weak self] in self?.his.dive(); self?.stand() } }
            guard his.awaited == nil else { return }
            arrival = (a.isMine, a.left - dt); guard a.left <= dt else { return }
            if !a.isMine { his.enter(as: l.chef, isShape: l.isShape) }
            stand(); one.charge(); sound("ui_whoosh", 0.8, 1.2, pan: a.isMine ? -0.4 : 0.4)
            if !a.isMine { fx.burst(.dust, at: CGPoint(x: window.width - 20, y: window.height * 0.4), power: 1.6) }
        } else if one.gap < 30 { arrival = nil; bump(a.isMine) }
    }
    /// A big word in front of the headline: nothing is written on the sign behind it for so long.
    func cry(_ words: String, _ look: Effects.Shout, hold: Double) { head.rest(hold + 0.1); fx.shout(words, look, hold: hold) { [weak self] in self.map { ($0.plan.headline, [$0.plan.shout]) } } }
    private func bump(_ isMine: Bool) {
        Self.met = state.code ?? ""; dropWait = 0.3; arrange(first: false); speak(); offerLesson(after: 2)
        let words = services.say(isMine ? RoomWords.met : isBack ? Say.Net.back : Say.Room.here), p = nose; isBack = false
        cry(words, .golden, hold: 1.2); sound("clash", 1); services.feel(.heavy); services.announce(words)
        guard !calm else { return }
        (isMine ? his : mine)?.hit(1.5); (isMine ? mine : his)?.recoil(); backdrop.punch(1)
        fx.burst(.impact, at: p, inFront: true); fx.burst(.stars, at: p, power: 1.2, inFront: true)
    }
    func punch(_ power: Double) { backdrop.punch(power) }
    /// The burger hits the barrel; `power` 1 = the first time.
    private func land(_ power: Double) {
        sound("land_1", 0.8 * power, 1.2 - 0.2 * power); guard power > 0.5 else { return }
        services.feel(.thud); nabs.squeeze(1.3)
        let foot = CGPoint(x: plan.middle, y: window.height / 2 - 285 * plan.unit); fx.burst(.crumbs(.lettuce), at: foot, power: 0.6); fx.burst(.dust, at: foot, power: 1)
    }

    // MARK: Course of time

    public override func appeared() {
        services.announce(services.say(sentence))
        // the last wish is fetched first: all four cooks, and then what the gull needs for his visits
        Textures.shared.prepare((Sprite.gullHover + Sprite.gullFly + Sprite.gullDizzy + [.gullFlat]).map(\.name)) { [weak self] in self?.hasGull = true }
        Textures.shared.prepare(Chef.allCases.flatMap(\.duel.all).map(\.name)) {}
    }
    public override func update(_ dt: Double) {
        if !flow.isLearning { flow.client?.stand(.room) }; clock += dt; playMusic(dt); teasing.step(dt); alone = isApart && notice == nil ? alone + dt : 0
        let now = newest; if now != state { change(from: state, to: now) }
        let wasApart = isApart; absent = state.friend?.isHere == false ? absent + dt : 0
        if isApart != wasApart { placeTicket(); arrange(first: false); speak() }
        // both want another match: my stamp falls by itself in a moment, and nobody asks me
        willing = preview == nil && flow.isWilling && !isApart ? willing + dt : 0; if isSettled != (willing > 0 && willing < 3) { isSettled.toggle(); arrange(first: false) }
        if let a = arrival { step(a, dt) } else if clock > 0.9 { stampIt(0, state.me.isReady && state.friend != nil); stampIt(1, state.friend?.isReady ?? false) }
        let two = !isApart && arrival == nil
        // They push each other to and fro a little, harder when it begins.
        let push = two && !calm ? sin(clock * 1.7) * 9 + sin(clock * 0.63) * 13 + (state.isStarting ? sin(clock * 40) * 3 : 0) : 0
        setMoods(); mine.step(dt, push: push); his.step(dt, push: push)
        if arrival == nil { meet(state.friend) }
        placeCooks(dt); dressHeads(); stepStack(dt); stepBurger(dt); thief.step(dt, calm: calm); remind(dt)
        nabs.wearsLid = state.isLidOnGull; nabs.step(dt, isTight: two && state.isStarting, isHungry: state.friend?.isHere == false, calm: calm)
        let isZap = two && !thief.hasIt && drop.value < 20 && state.friend?.isHere == true && state.line == .fine
        zap += ((isZap ? 1 : 0) - zap) * min(1, dt * 7); sparks.isHidden = zap < 0.03
        sparks.show(Sprite.duelSpark[Int(clock * 12) % 4]); sparks.position = CGPoint(x: CGFloat(push), y: Backdrop.at(768, 388).y - noses); sparks.setScale(CGFloat(zap * ((state.isStarting ? 1.18 : 1) + (calm ? 0 : sin(clock * (state.isStarting ? 26 : 9)) * 0.06))))
        if !calm { poacher.step(dt, isWanted: hasGull && state.friend == nil && notice == nil && state.line == .fine && stage.sheets.isEmpty); ticket.hang(poacher.pull) }
        ticket.step(dt, calm: calm); head.step(dt); hint.step(dt); who.step(dt, calm: calm); plates.forEach { $0.ducks.step(dt, calm: calm) }; props.values.forEach { $0.step(dt, calm: calm) }
        wiggle -= dt; if wiggle <= 0 { wiggle = 5; if isApart, notice == nil, !calm { share.face.run(.wiggle(0.03, times: 2)) } }
        stepNotice(dt); if let o = offer { offer = o > dt ? o - dt : nil; if offer == nil { ask() } }
        backdrop.update(dt); dive(dt); fx.update(dt); glass.step(dt, calm: calm)
    }
    /// The camera flies towards the place where the noses touch, slowly at first; the two in front come nearer than the harbour behind them. The wave catches it in the middle of the flight.
    private func dive(_ dt: Double) {
        guard going >= 0 || backdrop.stage.position != .zero else { return }
        if going >= 0 { let was = isLeaving; going += dt; if isLeaving, !was { arrange(first: false); plates.forEach { $0.stamp.run(.fadeOut(withDuration: 0.12)) } } }
        let e = calm ? 0 : pow(Ease.clamp(going / 1.02), 2), near = CGFloat(1 + 0.065 * e), all = CGFloat(1 + 0.035 * e), p = CGPoint(x: 0, y: Backdrop.at(768, 482).y - noses), s = backdrop.stage, n = backdrop.node, unit = backdrop.scale
        s.setScale(s.xScale * near); s.position = CGPoint(x: p.x * (1 - near), y: p.y * (1 - near))
        n.setScale(unit * all); n.position = CGPoint(x: window.width / 2 + p.x * unit * (1 - all), y: window.height / 2 + p.y * unit * (1 - all))
    }
    private func stepBurger(_ dt: Double) {
        if dropWait > 0 { dropWait -= dt } else { let before = drop.value; if calm { drop.jump(to: drop.goal) } else { drop.step(dt) }; if before > 60, drop.value <= 60, drop.goal == 0 { land(min(1, abs(drop.velocity) / 6000)) } }
        burger.position.y = Backdrop.at(768, 830).y - low + CGFloat(max(0, drop.value)); burger.yScale = CGFloat(1 + min(0, drop.value) * 0.0016); burger.xScale = 2 - burger.yScale; burger.isHidden = drop.value > 1200 || thief.hasIt
        if calm { burger.alpha = burger.isHidden ? 0 : min(1, burger.alpha + CGFloat(dt) * 4) }
    }
    /// Too many tries: the seconds run down, then the phone knocks again by itself.
    private func stepNotice(_ dt: Double) {
        guard case .closed(.slow(let s)) = state.line else { return }
        closedFor += dt; let left = Int((Double(s) - closedFor).rounded(.up))
        if left <= 0 { closedFor = -1e6; go(.retry) } else if left != lastCount { writeNotice() }
    }

    public override func touch(_ f: Finger) { feel(f) }
    /// A finger on the glass wants to decide itself.
    func wake() { if willing > 0 { willing = 3 } }
    public override func room(_ e: RoomClient.Event) { if case .teased(let k) = e { teased(k) } }
    public override func back() -> Bool { flow.leave(); return true }

    func sound(_ name: String, _ volume: Double, _ rate: Double = 1, pan: Double = 0) { services.play(name, volume: volume, rate: rate, pan: pan) }
}

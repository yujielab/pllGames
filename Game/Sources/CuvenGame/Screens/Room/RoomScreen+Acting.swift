import CuvenCore
import SpriteKit

/// The two cooks as actors, with the burger and its thief between them: their mood in every state of the room, and what both phones show when one of them teases the other.
extension RoomScreen {
    /// The face of each cook as long as nothing happens. Bad news are never told by a grinning cook.
    func setMoods() {
        mine.rest = notice != nil || state.line == .lost ? .oh : alone > 6 || state.friend?.isHere == false ? .wait : .grin
        his.isAsleep = state.friend?.isHere == false
    }
    /// The burger on the head of whoever has lost the last match. The result knows from here who has worn it through the match.
    func dressHeads() {
        guard arrival == nil else { return }
        ResultScreen.lastWorn = state.pile
        for (c, isMe) in [(mine!, true), (his!, false)] { c.pile.isCalm = calm; c.pile.fetch(state.pile?.isMine == isMe ? state.pile?.of ?? "" : "") }
    }

    // MARK: Teasing

    /// I make a face at my friend, or poke him in the cheek.
    func tease(_ k: Int) { act(k, by: .me); tell(k) }
    private func tell(_ k: Int) { if preview == nil { flow.client?.tease(k) } }
    /// My friend has done something: that knocks in my hand, and nothing else in the game does. Or both of us have poked at once.
    func teased(_ k: Int) {
        guard state.friend?.isKnown == true, arrival == nil, !isApart else { return }
        if k != Teasing.headbutt { services.feel(.knock) }
        switch k {
        case 0 ... Teasing.poke: act(k, by: .rival)
        case Teasing.headbutt: headbutt()
        case Teasing.hop: hopBurger(byMe: false)
        default: break
        }
    }
    private func act(_ k: Int, by s: Side) {
        let isPoke = k == Teasing.poke, who = isPoke ? s.other : s, cook = who == .me ? mine! : his!, pan = who == .me ? -0.4 : 0.4
        if isPoke {
            cook.poke(); nabs.squeeze(0.6); sound("poke_\(Int.random(in: 0 ... 1))", 0.9, .random(in: 0.95 ... 1.05), pan: pan)
            fx.burst(.impact, at: convert(cook.cheek, from: cook.node), power: 0.55, inFront: true)
            let n = teasing.row(of: s); if !cook.isShape { if n == 2 { cook.growl() } else if n == 3 { squirt(cook, at: s) } }
        } else if DuelMood.teases.indices.contains(k) { cook.tease(DuelMood.teases[k]) }
        if !cook.isShape { sound("voice_\(cook.chef)_\(k)", isPoke ? 0.7 : 0.95, .random(in: 0.97 ... 1.04), pan: pan) }
    }
    /// Poked three times in a row: he squirts back. Whoever has done it gets the water on his glass; the other phone shows it hit his cook.
    private func squirt(_ cook: DuelCook, at s: Side) {
        cook.squirt { [weak self] in
            guard let self else { return }
            sound("squirt", 1, .random(in: 0.95 ... 1.05), pan: s == .me ? 0.3 : -0.3); let mouth = convert(cook.mouth, from: cook.node); fx.burst(.water, at: mouth, power: 1.3, inFront: true)
            if s == .me { glass.hit(7, in: CGSize(width: window.width, height: window.height), near: CGPoint(x: window.width * 0.52, y: window.height * 0.56), grow: plan.grow); services.feel(.thud) }
            else { his.hit(0.9); fx.burst(.splash, at: convert(his.cheek, from: his.node), power: 1, inFront: true) }
        }
    }
    private func headbutt() {
        sound("clash", 1, 1.08); services.feel(.heavy); fx.shout(services.say(RoomWords.met), at: plan.headline, .golden, hold: 0.9, room: plan.shout); head.rest(1)
        for c in [mine!, his!] { c.recoil() }; nabs.squeeze(1.2)
        guard !calm else { return }
        punch(0.8); let p = nose; fx.burst(.impact, at: p, inFront: true); fx.burst(.stars, at: p, power: 1.3, inFront: true)
    }
    /// The burger that both of them hold hops on both phones.
    func hopBurger(byMe: Bool) {
        guard drop.goal == 0, !thief.hasIt else { return }
        drop.velocity += 700; nabs.squeeze(0.4); sound("drop_meat", byMe ? 0.6 : 0.35, .random(in: 0.95 ... 1.1)); if byMe { tell(Teasing.hop) }
    }
    /// Where the noses touch, in window points.
    var nose: CGPoint { CGPoint(x: plan.middle, y: window.height / 2 + (60 - noses) * plan.unit) }

    // MARK: The gull

    /// He has a piece of the bun in his beak.
    func nibble() {
        guard state.friend != nil, arrival == nil, drop.value < 20 else { return }
        sound("crunch", 0.55, 1.1); if !calm { fx.burst(.bun, at: convert(CGPoint(x: -70, y: 0), from: nabs.node), power: 0.5, inFront: true) }
    }
    /// It begins: he takes the burger away, and the two have nothing between them any more.
    func theft(_ b: BurgerThief.Beat) {
        switch b {
        case .fright: nabs.squeeze(0.5)
        case .lift:
            nabs.node.isHidden = state.isStarting; sound("gull_steal", 1, pan: 0.2)
            if !calm { fx.burst(.feathers, at: nose, power: 0.6, inFront: true); fx.burst(.bun, at: convert(.zero, from: thief.node), power: 0.8) }
        case .stare: if state.isStarting { for c in [mine!, his!] { c.gape() } } else { mine.make(.oh, 0.9) }
        case .bump:
            guard !calm, state.isStarting else { return }
            for c in [mine!, his!] { c.tumble() }; sound("poke_0", 0.7); fx.burst(.stars, at: nose, power: 0.4, inFront: true)
        }
    }

    // MARK: While my friend learns

    /// While my friend has his lesson, a burger grows on the barrel instead of the big one.
    func stepStack(_ dt: Double) {
        let isWanted = !isApart && arrival == nil; if !isWanted, stack.isThere { stack.clear() }
        stack.node.position = CGPoint(x: burger.position.x, y: Backdrop.at(768, 830).y - low); if isWanted { stack.step(dt, part: state.friend?.lesson, calm: calm) }
    }
    /// The first gull my friend has ever thrown takes the burger that has grown for me here.
    func rob(_ it: SKNode) {
        sound("gull_call_0", 0.8, pan: -0.4); services.feel(.thud); mine.make(.oh, 1.6)
        thief.start(from: stack.node.position, to: CGPoint(x: window.width / 2 / plan.unit + 330, y: 150), cargo: it)
        run(.sequence([.wait(forDuration: 1.7), .call { [weak self] in self?.mine.make(.glare, 2) }])); services.announce(services.say(RoomWords.mean))
    }
    /// With the lid on it, it is the big burger, and the two can begin.
    func stacked(isLid: Bool) {
        sound(isLid ? "land_1" : "land_\(Int.random(in: 2 ... 4))", isLid ? 0.9 : 0.6, isLid ? 1 : .random(in: 0.95 ... 1.1)); guard isLid else { return }
        stack.clear(); arrange(first: false); drop.jump(to: 0); drop.velocity = -900
        fx.burst(.puff, at: CGPoint(x: plan.middle, y: window.height / 2 - 230 * plan.unit), power: 1.2); mine.make(.hello, 1.2)
    }
    // MARK: Whose turn it is

    /// He is ready and waits for my word: my board hops after three seconds, then every six. The first time it also makes itself heard.
    func remind(_ dt: Double) {
        guard state.friend?.isReady == true, state.friend?.isHere == true, !state.me.isReady, state.line == .fine, arrival == nil, stage.sheets.isEmpty else { nudge = 3; nudges = 0; return }
        nudge -= dt; guard nudge <= 0 else { return }
        nudge = 6; nudges += 1; if !calm { ready.face.run(.sequence([.squash(amount: 0.2), .wiggle(0.035, times: 2)])) }
        if nudges == 1 { sound("ui_join", 0.5); services.feel(.soft) }
    }

    // MARK: A newcomer

    /// Someone who has never cooked and whose friend is here already may learn first.
    func offerLesson(after seconds: Double) { if preview == nil, !flow.profile.hasLearnt, !flow.profile.hasPlayed, !flow.profile.hints.contains("offer") { offer = seconds } }
    func ask() {
        guard state.friend != nil, state.line == .fine, !state.me.isReady, stage.sheets.isEmpty else { return }
        stage.present(QuestionSheet(Say.Offer.ask, [.init(Say.Offer.yes, isMain: true) { [flow] in flow.lesson() }, .init(Say.Offer.no) { [flow] in flow.profile.hints.insert("offer"); flow.ready(true) }]))
    }

    // MARK: The band

    /// Both phones on the table play the same bar: the music follows the clock of the room. Said again every two seconds, it only puts its place right.
    func playMusic(_ dt: Double) {
        let t = flow.client?.roomTime
        musicWait -= dt; guard musicWait <= 0, t != nil || flow.client == nil || clock > 1.2 else { return }
        musicWait = 2; services.music("music_room", fade: 0.6, then: nil, at: t)
    }
}

import CuvenCore
import SpriteKit

/// The running order of the result, and what happens when somebody is touched.
/// 0 s the curtain opens on the loser in the water · 0.35 the winner leaps in · until 1.2 they look at each other · 0.9 the boards to press, 1.0 the toppings · 1.2 the banner with its headline ·
/// 2.0 the numbers · 2.6 the gull · from 3.2 on the loser may shake himself, at 4.4 he does it unasked · a second later his excuse.
extension ResultScreen {
    typealias Cue = (at: Double, play: @MainActor () -> Void)
    /// Touches are ignored at first: the thumbs are still cooking.
    static let deaf = 0.7
    /// To these moments a touch skips ahead.
    private static let stops = [1.3, 3.2]
    /// When the loser gives up waiting for a thumb.
    private static let patience = 4.4
    /// The kind of `tease` that says: I shake myself.
    static let shake = 5

    /// Writes down who comes when.
    func write() {
        var list: [Cue] = []
        func cue(_ t: Double, _ f: @escaping @MainActor () -> Void) { list.append((t, f)) }
        cue(0) { [unowned self] in playMusic() }
        if let dancer, let soaked {
            dancer.landed = { [weak self] in self?.thud() }; soaked.landed = { [weak self] in self?.splash() }; soaked.dropped = { [weak self] in self?.drip($0, from: self?.soaked?.node) }
            dancer.dropped = { [weak self] in self?.drip($0, from: self?.dancer?.node) }; soaked.sprayed = { [weak self] in self?.spray($0) }; gull.landed = { [weak self] in self?.perch() }; gull.bitten = { [weak self] in self?.munch($0) }
            // the wave has had him for a while, or the bell has just thrown him out
            if story.isSunk { soaked.sit() } else { cue(0.1) { [unowned self] in soaked.plop(calm: calm) } }
            cue(0.35) { [unowned self] in dancer.jumpIn(from: (plan.winner.x - plan.edge) / plan.winnerScale, calm: calm); sound("ui_whoosh", 0.6, 1.25, pan: Self.winner) }
            cue(0.72) { [unowned self] in isCrowning = true }
            cue(1.75) { [unowned self] in heads?.show(calm: calm) }
            cue(2.6) { [unowned self] in if !gull.isThere { gull.come(calm: calm); if !calm { sound("gull_flap", 0.7, 1.1) } } }
        } else {
            nabs.bitten = { [weak self] in self?.nibble() }
            cue(0.2) { [unowned self] in duel.forEach { $0.distance = plan.apart }; sound("ui_whoosh", 0.6, 1.2) }
            cue(0.6) { [unowned self] in duel.forEach { $0.hit(0.8) }; backdrop.punch(0.7); sound("clash", 0.8, 1); services.feel(.heavy); land() }
            cue(3.6) { [unowned self] in nabs.eat() }
        }
        cue(0.66) { [unowned self] in isOver = true; refresh() }
        cue(0.95) { [unowned self] in if let ducks, !ducks.isAboard { ducks.hint(); sound("duck_1", isLoserMe ? 0.7 : 0.45, 1, pan: Self.loser) } }
        ribbon.landed = { [weak self] in self?.unfurl() }
        cue(1.2) { [unowned self] in ribbon.fall(calm: calm); sound("ui_whoosh", 0.6, 0.85); dancer?.isStill = false }
        for (i, r) in rows.enumerated() { cue(2 + Double(i) * 0.17) { [unowned self] in r.open(calm: calm); sound("ui_page", 0.8, 0.94 + Double(i) * 0.06) } }
        cue(3.05) { [unowned self] in ticket?.punch(calm: calm); if ticket != nil, story.outcome != .draw { sound("ticket", 0.8, 1) } }
        cues = list.enumerated().sorted { ($0.element.at, $0.offset) < ($1.element.at, $1.offset) }.map(\.element)
    }
    /// Winner and loser hear the same two bars before the trumpet of one of them slips. So both phones on the table begin on the same beat of the room's clock, counted from a moment that the room has told both: when the time for the hat is over.
    /// The screen comes 5.0 s (last bell) or 5.4 s (knock-out) after the result; the 0.72 puts the beat 0.4 to 0.7 s behind that, so that a phone that needs a quarter of a second longer still meets it. Who changes the length of an ending (RoomCourse.finale) has to change this number too, else the two bands play 0.8 s apart. 0.06 s are what a piece needs to be set on the clock of the loudspeaker.
    private func playMusic() {
        var wait = 0.06
        if !story.isPractice, let c = flow.client, let now = c.roomTime {
            let beats = 2 * 60 / 144.0, mark = Double(c.room?.offer?.until ?? 0) / 1000 + 0.72, n = (now + wait - mark) / beats
            wait += (n.rounded(.up) - n) * beats
        }
        services.music(story.music.first, fade: 0.2, then: story.music.then, at: -wait)
    }
    /// A touch: everything up to the next stop happens now. `isAll` = up to the last one.
    private func skip(isAll: Bool = false) {
        guard let stop = isAll ? Self.stops.last : Self.stops.first(where: { $0 > clock }), stop > clock else { return }
        isHurried = true; while let c = cues.first, c.at < stop { cues.removeFirst(); c.play() }
        if stop == Self.stops.last { rows.forEach { $0.finish() } }; isHurried = false; clock = stop
        services.play("ui_page", volume: 0.8, rate: 1.1, pan: 0)
    }
    /// Sounds of the show; silent while it is played all at once.
    func sound(_ name: String, _ volume: Double, _ rate: Double, pan: Double = 0) { if !isHurried { services.play(name, volume: volume, rate: rate, pan: pan) } }
    /// Left or right in the ears: the winner stands on the left.
    static let winner = -0.4, loser = 0.4

    // MARK: Entrances

    private func thud() {
        guard let dancer else { return }
        sound("land_3", 0.9, 0.9, pan: Self.winner); services.feel(.heavy); backdrop.punch(0.8)
        let feet = convert(CGPoint(x: 0, y: 8), from: dancer.node); for d in [-150.0, 150] { fx.burst(.dust, at: CGPoint(x: feet.x + d * plan.unit, y: feet.y), power: 1.5) }
    }
    /// The banner has come down: now everybody knows who has won.
    private func unfurl() {
        sound("ui_stamp", 0.6, 1.1); services.feel(.thud); ribbon.jolt()
        if story.outcome == .win { rain.burst(.confetti, at: .zero) }; dancer?.cheer()
    }
    private func splash() {
        guard let soaked else { return }
        sound("sink", 0.7, 1.2, pan: Self.loser); services.feel(.thud)
        for d in [-190.0, 200] { fx.burst(.splash, at: convert(CGPoint(x: d, y: -60), from: soaked.node), power: 1.1) }
    }
    private func drip(_ p: CGPoint, from n: SKNode?) { if let n, !calm { fx.burst(.water, at: convert(p, from: n), power: 0.35) } }
    private func perch() {
        sound("gull_call_\(Int.random(in: 0 ... 1))", 0.7, 1); sound("land_1", 0.6, 1.1); let p = convert(CGPoint(x: 0, y: 60), from: post)
        fx.burst(.feathers, at: p, power: 1); fx.burst(.dust, at: convert(CGPoint(x: 0, y: 6), from: post), power: 1.1)                    // both behind the card, so that the joke stays readable
    }
    /// The gull and the burger from somebody's head: three bites.
    private func munch(_ n: Int) {
        sound(n < 3 ? "crunch" : "gulp_1", 0.8, 0.9 + Double(n) * 0.06); if n < 3 { fx.burst(.bun, at: convert(CGPoint(x: -70, y: 90), from: gull.node), power: 0.8, inFront: true) }
    }
    /// After a draw the burger lands on the post, and Nabs stands on it.
    private func land() {
        prize.isHidden = false; if calm { return }
        prize.position.y = 700; prize.run(.sequence([SKAction.moveTo(y: 0, duration: 0.3) { $0 * $0 }, .call { [weak self] in
            guard let self else { return }
            sound("land_1", 0.8, 1); services.feel(.thud); nabs.squeeze(1.1); prize.run(.squash(prize.xScale, amount: 0.2), withKey: "land"); fx.burst(.crumbs(.lettuce), at: convert(CGPoint(x: 0, y: 30), from: post), power: 0.8)
        }]))
    }
    private func nibble() {
        guard clock > 3 else { return }
        sound("crunch", 0.8, 1); fx.burst(.bun, at: convert(CGPoint(x: 60, y: 40), from: nabs.node), power: 0.7, inFront: true); duel.forEach { $0.make(.oh, 1.5) }
    }
    /// A board stands: the better number is golden, his head jumps; the best burger gets its star and a bell.
    func counted(_ i: Int) {
        let isBest = i == 1, r = rows[i]
        sound(isBest ? "bell" : "plate", isBest ? 0.6 : 0.7, 1 + Double(i) * 0.06); if !isHurried { services.feel(isBest ? .success : .soft) }; heads?.cheer(r.best)
        guard !calm, !isHurried else { return }
        for x in r.best == 0 ? [-1.0, 1] : [r.best] { fx.burst(isBest ? .stars : .spark, at: convert(CGPoint(x: x * ScoreRow.side, y: 0), from: r.node), power: isBest ? 0.8 : 0.5, inFront: true) }
        if i == 2, story.outcome == .win { rain.burst(.confetti, at: .zero); dancer?.cheer() }
    }
    func stepDuel(_ dt: Double) {
        guard !duel.isEmpty else { return }
        duel.forEach { $0.step(dt, push: 0) }; nabs.step(dt, isTight: state.isStarting, isHungry: true, calm: calm)
        for (i, s) in sparks.enumerated() { s.isHidden = clock < 0.9 || state.friend?.isHere != true; s.show(Sprite.duelSpark[(Int(clock * (calm ? 3 : 12)) + i * 2) % 4]) }
    }

    // MARK: Like a wet dog

    enum Shaker { case itself, me, friend }
    /// Three times he can shake himself, then he is dry. On his own phone his thumb decides when, or a real shake; the other phone hears of it, and a load of drops hits its glass.
    func shakeDry(by who: Shaker) {
        guard let soaked, clock >= Self.stops[1] || who == .friend, soaked.wet > 0, !soaked.isShaking, !state.isStarting, state.friend != nil || story.outcome != .win else { return }
        if who == .friend {
            services.feel(.knock)
            // his phone has asked in the same moment in which he had lost his patience here
            if !wasAsked, clock - shakenAt < 1.2 { wasAsked = true; return }
        }
        shakes += 1; shakenAt = clock; wasAsked = who != .itself; soaked.wet = shakes < 3 ? 1 - Double(shakes) / 3 : 0; if shakes == 1 { excuseAt = clock + (isLoserMe ? 1.2 : 2.4) }
        if who == .me { flow.arena?.tease(Self.shake) }
        if calm { mock(services.say(Say.Loser.shake), .good, hold: 1) } else { hush(); soaked.shakeDry(); services.play("sniff", volume: 0.7, rate: 1, pan: Self.loser) }
        if !isLoserMe { run(.sequence([.wait(forDuration: 0.42), .call { [weak self] in self?.splatter() }])) }
    }
    /// What the winner gets of it: drops on the glass of his phone. Every time a few more.
    private func splatter() {
        guard !state.isStarting else { return }
        // where they hit nobody looks: beside the faces, the numbers and the boards. The first and largest one between the two cooks
        let him = plan.wreck.x, half = 256 * plan.boards, right = plan.post.x + half + 72, left = plan.post.x - half - 18
        let spots: [(x: CGFloat, y: CGFloat, size: CGFloat)] = [(right, 40, 0.7), (left, 128, 0.4), (plan.winner.x - 240, -372, 0.7), (him + 190, 228, 0.6), (-plan.edge - 50, -150, 0.5), (him + 128, -444, 0.55), (right + 12, 205, 0.45)]
        for (i, s) in spots.prefix(4 + shakes).enumerated() { run(.sequence([.wait(forDuration: Double(i) * 0.06), .call { [weak self] in guard let self else { return }; glass.hit(1, in: window.size, near: convert(CGPoint(x: s.x, y: s.y), from: actors), grow: plan.grow * s.size) }])) }
        services.play("drop_wet", volume: 1, rate: 0.7, pan: 0.2)
    }
    /// Big words about the loser stand here, clear of his face and of the burger on his head.
    private var around: CGRect { let g = plan.grow, left = max(belly.x - 88 * g, plan.fence + 5), right = min(belly.x + 88 * g, plan.right); return CGRect(x: left, y: belly.y - 36 * g, width: right - left, height: 72 * g) }
    private var belly: CGPoint { CGPoint(x: plan.mumble.x, y: plan.mumble.y - 90 * plan.unit) }
    /// `isFree` = the word may be larger than that place.
    func mock(_ words: String, _ look: Effects.Shout, hold: Double, isFree: Bool = false) { fx.shout(words, look, hold: hold) { [weak self] in self.map { ($0.belly, isFree ? [] : [$0.around]) } } }
    /// One swing: the water flies to this side. The first one hits everybody who is dry.
    private func spray(_ side: CGFloat) {
        guard let soaked else { return }
        let p = convert(CGPoint(x: side * 150, y: 240), from: soaked.node); fx.burst(.water, at: p, power: 1.3, inFront: true); fx.burst(.splash, at: p, power: 0.5)
        services.play("drop_wet", volume: 0.7, rate: .random(in: 1.1 ... 1.5), pan: Self.loser); if isLoserMe { services.feel(.soft) }
        guard side < 0, clock - soakedAt > 0.6 else { return }
        soakedAt = clock; services.play("splat_cloth", volume: 0.8, rate: 1.1, pan: Self.loser); services.feel(.thud)
        if shakes == 1, !state.isStarting, props["tag"]?.isIn != true { mock(services.say(Say.Loser.shake), .good, hold: 0.7) }
        run(.sequence([.wait(forDuration: 0.16), .call { [weak self] in self?.soakAll() }]))
    }
    /// The gull with his fries and the winner: both stop in the middle of what they are doing, and drip.
    private func soakAll() {
        guard let dancer else { return }
        gull.poke(); dancer.soak(); services.play("drop_wet", volume: 1, rate: 0.8, pan: Self.winner); if gull.isAtRest { services.play("gull_call_1", volume: 0.8, rate: 1.25, pan: 0) }
        let g = convert(CGPoint(x: 20, y: 110), from: gull.node), w = convert(CGPoint(x: 30, y: 420), from: dancer.node)
        for (p, k) in [(g, 1.2), (w, 1.5)] as [(CGPoint, CGFloat)] { fx.burst(.splash, at: p, power: k * 0.7); fx.burst(.water, at: p, power: k) }
        if gull.isAtRest { fx.burst(.feathers, at: g, power: 0.6) }
    }

    // MARK: Words

    /// Whose turn it is to say something.
    func stepWords(_ dt: Double) {
        if let e = excuse { excuse?.left = e.left - dt; if isExplaining { explained += dt }; if e.left <= dt { hush() } }
        if !hasAsked, choice.isOpen, clock > 1.65, choice.age > 0.7, story.outcome == .win || state.friend?.isHere == true && !isNextDoor { hasAsked = true; askForTopping() }
        if boast != nil, !choice.isOpen { closeBoast() }
        guard busy <= 0 else { return }
        explainDucks()
        // a friend who is away, or who only waits for my yes, keeps still: a strip of paper lies across him
        if shakes == 0, !isExplaining, clock >= Self.patience, !story.outcome.isDraw, isLoserMe || canFriendTalk { shakeDry(by: .itself) }
        if let t = excuseAt, clock >= t { excuseAt = nil; if excuse == nil { mumble(first: true) } }
    }
    /// The winner holds his burger up: he asks me, or he makes his friend wait for it.
    private func askForTopping() {
        guard !(story.outcome != .win && wants(state)) else { return }
        let who = story.winner; boast = speak(choice.isMine ? Self.pick : Self.hePicks, at: { $0.plan.boast }, width: 128) { [weak self] in self?.services.play("voice_\(who)_1", volume: 0.6, rate: 1, pan: Self.winner) }
    }
    static let pick = Phrase("挑一样，|给输家戴上！", "Pick a topping|for the loser!"), hePicks = Phrase("嗯……|哪个配你？", "Hmm…|Which one suits you?")
    func closeBoast() { if let b = boast { boast = nil; burst(b) } }

    /// The loser mumbles into his wet collar. The first one goes by the number of the match, every tap brings the next.
    func mumble(first: Bool = false) {
        guard !story.outcome.isDraw, !state.isStarting, story.outcome != .win || canFriendTalk, let p = isChampion && mumbled == 0 ? story.farewell : story.excuse(number + mumbled) else { return }
        hush(); mumbled += 1; excuseAt = nil; if !first { services.announce(services.say(p)) }
        let who = story.loser; excuse = (speak(p, at: { $0.plan.mumble }, width: 124) { [weak self] in self?.services.play("voice_\(who)_2", volume: 0.5, rate: 0.86, pan: Self.loser) }, 5)
    }
    func hush() { isExplaining = false; if let e = excuse { excuse = nil; burst(e.remark) } }
    /// His cook opens his mouth as long as my friend is here and wants nothing.
    var canFriendTalk: Bool { state.friend?.isHere == true && !isNextDoor && !wants(state) }

    // MARK: Leaving

    /// The post with the numbers drops into the water and the gull takes off, so that the word for the next match has the middle to itself.
    func clearStage() {
        isCleared = true; glass.wipe(); gull.flee(); sound("gull_flap", 0.8, 1.2)
        post.run(calm ? .fadeOut(withDuration: 0.25) : .sequence([SKAction.moveBy(x: 0, y: 40, duration: 0.09).eased(Ease.out), SKAction.moveBy(x: 0, y: -1100, duration: 0.42).eased(Ease.into), .hide()]))
    }

    // MARK: Fingers

    func feel(_ f: Finger) {
        guard f.phase == .down, clock > Self.deaf else { return }
        func spot(_ n: SKNode?, _ r: CGRect) -> Bool { guard let n else { return false }; return r.contains(n.convert(f.point, from: self)) }
        if let q = props["again"], q.isIn, abs(f.point.x - q.home.x) < plan.againSize.width / 2, abs(f.point.y - q.home.y) < plan.againSize.height / 2 { return askEarly() }
        let isLoser = spot(soaked?.node, CGRect(x: -240, y: -80, width: 480, height: 560)), isMe = isLoser && isLoserMe
        if clock < Self.stops[1] { skip(isAll: isMe); if !isMe { return } }
        services.feel(.tap); excuse?.remark.bubble.finish(); boast?.bubble.finish()
        if let r = rows.first(where: { spot($0.node, CGRect(x: -220, y: -42, width: 440, height: 84)) }) { r.poke(); services.play("ui_page", volume: 0.6, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        else if !duel.isEmpty, spot(nabs.node, CGRect(x: -150, y: -230, width: 300, height: 480)) { nabs.squeeze(0.7); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        else if gull.isAtRest, spot(gull.node, CGRect(x: -200, y: 0, width: 430, height: 250)) { gull.poke(); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0); fx.burst(.feathers, at: f.point, power: 0.7) }
        else if spot(dancer?.node, CGRect(x: -210, y: 0, width: 420, height: 760)) { dancer?.cheer(); services.play("land_\(Int.random(in: 0 ... 2))", volume: 0.6, rate: 1.2, pan: Self.winner); fx.burst(.stars, at: f.point, power: 0.8) }
        else if isLoser { pokeLoser(at: f.point) }
        else if spot(ribbon.node, CGRect(x: -290, y: -120, width: 580, height: 250)) { ribbon.pull(f.point.x > window.width / 2 ? 1 : -1); services.play("ui_whoosh", volume: 0.4, rate: 1.4, pan: 0) }
        else if !duel.isEmpty { let d = f.point.x < window.width / 2 ? 0 : 1; duel[d].poke(); services.play("poke_\(d)", volume: 0.9, rate: 1, pan: d == 0 ? -0.4 : 0.4); nabs.squeeze(0.4) }
        else { services.play("drop_wet", volume: 0.4, rate: .random(in: 1.1 ... 1.3), pan: 0); fx.burst(.water, at: f.point, power: 0.6) }
    }
    /// My own cook shakes himself as long as he is wet. A dry one, and that of my friend, has another excuse.
    private func pokeLoser(at p: CGPoint) {
        guard let soaked, !soaked.isShaking else { return }
        fx.burst(.water, at: p, power: 1); services.play("poke_1", volume: 0.8, rate: .random(in: 0.95 ... 1.05), pan: Self.loser)
        if isLoserMe, soaked.wet > 0 { shakeDry(by: .me) } else { soaked.poke(); mumble() }
    }
}

extension ResultStory.Outcome { var isDraw: Bool { self == .draw } }

import CuvenCore
import SpriteKit

/// The running order of the result, and what happens when somebody is touched.
/// 0 s everybody comes in · 0.8 the boards to press · 1.2 the headline · 1.9 the numbers · 3.3 the loser shakes himself dry and everybody else gets wet · 4.5 his excuse · 5.5 his head.
extension ResultScreen {
    /// Touches are ignored at first: the thumbs are still cooking.
    static let deaf = 0.7
    /// To these moments a touch skips ahead.
    private static let stops = [3.3, 4.5, 5.5]

    /// Writes down who comes when.
    func write() {
        func cue(_ t: Double, _ f: @escaping @MainActor () -> Void) { cues.append((t, f)) }
        cue(0.15) { [self] in ribbon.fall(calm: calm); sound("ui_whoosh", 0.5, 0.9) }
        let isMine = story.outcome == .win
        if let dancer, let soaked {
            // whatever happened to me comes first
            dancer.landed = { [weak self] in self?.thud() }; soaked.landed = { [weak self] in self?.splash() }; soaked.dropped = { [weak self] in self?.drip($0, from: self?.soaked?.node) }
            dancer.dropped = { [weak self] in self?.drip($0, from: self?.dancer?.node) }; soaked.sprayed = { [weak self] in self?.spray($0) }; gull.landed = { [weak self] in self?.perch() }
            cue(isMine ? 0.2 : 0.7) { [self] in dancer.jumpIn(calm: calm); if calm { cheer() } }
            cue(isMine ? 0.7 : 0.2) { [self] in soaked.plop(calm: calm) }
            cue(0.75) { [self] in gull.come(calm: calm); if !calm { sound("gull_flap", 0.6, 1) } }
        } else {
            nabs.bitten = { [weak self] in self?.nibble() }
            cue(0.2) { [self] in duel.forEach { $0.distance = plan.apart }; sound("ui_whoosh", 0.6, 1.2) }
            cue(0.6) { [self] in duel.forEach { $0.hit(0.8) }; backdrop.punch(0.7); sound("clash", 0.8, 1); services.feel(.heavy); land() }
        }
        cue(0.8) { [self] in isOver = true; refresh() }
        cue(1.2) { [self] in props["strip"]?.show(true); sound("ui_page", 0.7, 0.9) }
        cue(1.7) { [self] in heads?.show(calm: calm) }
        for (i, r) in rows.enumerated() { cue(1.9 + Double(i) * 0.32) { [self] in r.open(calm: calm); sound("ui_page", 0.8, 0.94 + Double(i) * 0.06) } }
        cue(3.05) { [self] in ticket?.punch(calm: calm); if ticket != nil, story.outcome != .draw { sound("ticket", 0.8, 1) } }
        if soaked != nil {
            cue(3.3) { [self] in shakeDry() }
            cue(4.5) { [self] in mumble(first: true) }
        } else { cue(3.6) { [self] in nabs.eat() } }
        cue(5.5) { [self] in crowning = .open }
    }
    /// A touch: everything up to the next stop happens now.
    private func skip() {
        guard !cues.isEmpty, let stop = Self.stops.first(where: { $0 > clock }) else { return }
        let isFirst = stop == Self.stops[0]; isHurried = true
        while let c = cues.first, c.at < stop { cues.removeFirst(); c.play() }
        if isFirst { rows.forEach { $0.finish() } }; isHurried = false; clock = stop
        if isFirst { services.play("ui_page", volume: 0.8, rate: 1.1, pan: 0) }
    }
    /// Sounds of the show; silent while it is played all at once.
    func sound(_ name: String, _ volume: Double, _ rate: Double, pan: Double = 0) { if !isHurried { services.play(name, volume: volume, rate: rate, pan: pan) } }
    /// Left or right in the ears: the winner stands on the left.
    private static let winner = -0.4, loser = 0.4

    // MARK: Entrances

    private func thud() {
        guard let dancer else { return }
        sound("land_3", 0.9, 0.9, pan: Self.winner); services.feel(.heavy); backdrop.punch(0.8)
        let feet = convert(CGPoint(x: 0, y: 8), from: dancer.node); for d in [-150.0, 150] { fx.burst(.dust, at: CGPoint(x: feet.x + d * plan.unit, y: feet.y), power: 1.5) }
        cheer()
    }
    private func cheer() { if story.outcome == .win { rain.burst(.confetti, at: .zero) } }
    private func splash() {
        guard let soaked else { return }
        sound("sink", 0.7, 1.2, pan: Self.loser); services.feel(.thud)
        for d in [-190.0, 200] { fx.burst(.splash, at: convert(CGPoint(x: d, y: -60), from: soaked.node), power: 1.1) }
    }
    private func drip(_ p: CGPoint, from n: SKNode?) { if let n, !calm { fx.burst(.water, at: convert(p, from: n), power: 0.35) } }
    private func perch() {
        sound("gull_call_\(Int.random(in: 0 ... 1))", 0.7, 1); let p = convert(CGPoint(x: 0, y: 60), from: post)
        fx.burst(.feathers, at: p, power: 1.1, inFront: true); fx.burst(.dust, at: convert(CGPoint(x: 0, y: 6), from: post), power: 1.4)
    }
    /// After a draw the burger lands on the post, and Nabs stands on it.
    private func land() {
        prize.isHidden = false; if calm { return }
        let s = prize.xScale; prize.position.y = 700; prize.run(.sequence([SKAction.moveTo(y: 0, duration: 0.3) { $0 * $0 }, .call { [weak self] in
            guard let self else { return }
            sound("land_1", 0.8, 1); services.feel(.thud); nabs.squeeze(1.1); prize.run(.squash(s, amount: 0.2)); fx.burst(.crumbs(.lettuce), at: convert(CGPoint(x: 0, y: 30), from: post), power: 0.8)
        }]))
    }
    private func nibble() {
        guard clock > 3 else { return }
        sound("crunch", 0.8, 1); fx.burst(.bun, at: convert(CGPoint(x: 60, y: 40), from: nabs.node), power: 0.7, inFront: true); duel.forEach { $0.make(.oh, 1.5) }
    }
    /// A board stands: the better number is golden, his head jumps; the best burger gets its star and a bell.
    func counted(_ i: Int) {
        let isBest = i == 1, r = rows[i]
        sound(isBest ? "bell" : "plate", isBest ? 0.6 : 0.7, 1 + Double(i) * 0.06); services.feel(isBest ? .success : .soft); heads?.cheer(r.best)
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

    private func shakeDry() {
        guard let soaked, state.friend != nil || story.outcome != .win, !state.isStarting else { return }
        if calm { return fx.shout(services.say(Say.Loser.shake), at: above(soaked), .good, hold: 1) }
        soaked.shakeDry(); services.play("sniff", volume: 0.7, rate: 1, pan: Self.loser)
    }
    private func above(_ s: Soaked) -> CGPoint { let p = convert(s.crown, from: s.node); return CGPoint(x: p.x, y: p.y + 60 * plan.unit) }
    /// One swing: the water flies to this side. The first one hits everybody who is dry.
    private func spray(_ side: CGFloat) {
        guard let soaked else { return }
        let p = convert(CGPoint(x: side * 150, y: 240), from: soaked.node); fx.burst(.water, at: p, power: 1.3, inFront: true); fx.burst(.splash, at: p, power: 0.5)
        services.play("drop_wet", volume: 0.7, rate: .random(in: 1.1 ... 1.5), pan: Self.loser)
        guard side < 0, clock - soakedAt > 2 else { return }
        soakedAt = clock; services.play("splat_cloth", volume: 0.8, rate: 1.1, pan: Self.loser); services.feel(.thud)
        fx.shout(services.say(Say.Loser.shake), at: above(soaked), .good, hold: 0.7)
        run(.sequence([.wait(forDuration: 0.16), .call { [weak self] in self?.soakAll() }]))
    }
    /// The gull with his fries and the winner: both stop in the middle of what they are doing, and drip.
    private func soakAll() {
        guard let dancer else { return }
        gull.poke(); dancer.soak(); services.play("drop_wet", volume: 1, rate: 0.8, pan: Self.winner); services.play("gull_call_1", volume: 0.8, rate: 1.25, pan: 0)
        let g = convert(CGPoint(x: 20, y: 110), from: gull.node), w = convert(CGPoint(x: 30, y: 420), from: dancer.node)
        for (p, k) in [(g, 1.2), (w, 1.5)] as [(CGPoint, CGFloat)] { fx.burst(.splash, at: p, power: k * 0.7, inFront: true); fx.burst(.water, at: p, power: k, inFront: true) }
        fx.burst(.feathers, at: g, power: 0.6)
    }

    // MARK: Excuses

    /// The loser mumbles into his wet collar. The first one goes by the number of the match, every tap brings the next.
    func mumble(first: Bool = false) {
        guard story.outcome != .draw, !state.isStarting, story.outcome != .win || state.friend?.isHere == true, let p = story.excuse(number + mumbled) else { return }
        hush(); mumbled += 1; excuse = (speak(p, at: plan.mumble, width: 124), 4.5)
        if !first { services.announce(services.say(p)) }; let loser = story.outcome == .win ? story.rival : story.me
        services.play("voice_\(loser)_2", volume: 0.5, rate: 0.86, pan: Self.loser)
    }
    func hush() { if let e = excuse { excuse = nil; burst(e.bubble) } }

    // MARK: Leaving

    /// The post with the numbers drops into the water and the gull takes off, so that the word for the next match has the middle to itself.
    func clearStage() {
        gull.flee(); sound("gull_flap", 0.8, 1.2)
        post.run(calm ? .fadeOut(withDuration: 0.25) : .sequence([SKAction.moveBy(x: 0, y: 40, duration: 0.09).eased(Ease.out), SKAction.moveBy(x: 0, y: -1100, duration: 0.42).eased(Ease.into), .hide()]))
    }

    // MARK: Fingers

    func feel(_ f: Finger) {
        guard f.phase == .down, clock > Self.deaf else { return }
        let isEarly = clock < Self.stops[0]; skip(); if isEarly { return }
        func spot(_ n: SKNode?, _ r: CGRect) -> Bool { guard let n else { return false }; return r.contains(n.convert(f.point, from: self)) }
        services.feel(.tap)
        if let r = rows.first(where: { spot($0.node, CGRect(x: -220, y: -42, width: 440, height: 84)) }) { r.poke(); services.play("ui_page", volume: 0.6, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        else if !duel.isEmpty, spot(nabs.node, CGRect(x: -150, y: -230, width: 300, height: 480)) { nabs.squeeze(0.7); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        else if duel.isEmpty, spot(gull.node, CGRect(x: -200, y: 0, width: 430, height: 250)) { gull.poke(); services.play("gull_call_\(Int.random(in: 0 ... 1))", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0); fx.burst(.feathers, at: f.point, power: 0.7) }
        else if spot(dancer?.node, CGRect(x: -210, y: 0, width: 420, height: 760)) { dancer?.cheer(); services.play("land_\(Int.random(in: 0 ... 2))", volume: 0.6, rate: 1.2, pan: Self.winner); fx.burst(.stars, at: f.point, power: 0.8) }
        else if spot(soaked?.node, CGRect(x: -240, y: -80, width: 480, height: 560)) { soaked?.poke(); mumble(); services.play("drop_wet", volume: 0.8, rate: .random(in: 0.9 ... 1.1), pan: Self.loser); fx.burst(.water, at: f.point, power: 1) }
        else if spot(ribbon.node, CGRect(x: -290, y: -120, width: 580, height: 250)) { ribbon.pull(f.point.x > window.width / 2 ? 1 : -1); services.play("ui_whoosh", volume: 0.4, rate: 1.4, pan: 0) }
        else if !duel.isEmpty { let d = f.point.x < window.width / 2 ? 0 : 1; duel[d].poke(); services.play("poke_\(d)", volume: 0.9, rate: 1, pan: d == 0 ? -0.4 : 0.4); nabs.squeeze(0.4) }
        else { services.play("drop_wet", volume: 0.4, rate: .random(in: 1.1 ... 1.3), pan: 0); fx.burst(.water, at: f.point, power: 0.6) }
    }
}

import CuvenCore
import SpriteKit

/// The first lesson on the real screen, and a small story: the teacher splashes me, I learn how a burger is made and splash her, a thief comes, and she gets a prank in return.
/// One sentence at a time. Only the control in the light works; nothing burns, nobody can fail, nobody has to hurry.
final class LessonCourse: Course {
    private enum Step: CaseIterable { case hello, smash, flip, lift, hold, drop, sauce, bell, tide, gull, prank, trick, real }

    static let watch = Phrase("看好了！", "Watch this!"), turn = Phrase("该你了，四十秒就会！", "Your turn! 40 seconds is all it takes!")
    static let stack = Phrase("看单子：从下往上叠", "See the ticket? Stack it from the bottom up"), payback = Phrase("摇铃，泼回去！", "Ring the bell. Payback time!")
    // A friend is waiting in the room: the gull steals from his burger as well, over there on his phone.
    static let bored = Phrase("朋友等急了，送只海鸥过去！", "Your friend is getting bored. Send a gull!"), gone = Phrase("朋友的汉堡也没了！来真的！", "Your friend’s burger is gone, too! Now for real!")
    static let again = Phrase("歪啦，再来一次！", "Crooked! Try once more!"), slanted = Phrase("有点歪！", "A bit crooked!")
    // For players who tap twice instead of holding.
    static let tapCheese = Phrase("点一下芝士，吊车会送过去", "Tap the cheese: the crane takes it"), tapAgain = Phrase("晃到正中间，再点一下", "Tap again when it’s in the middle"), tapSauce = Phrase("点一下爪印瓶，挤满自己会停", "Tap the paw bottle. It stops by itself")

    /// Slower than a match, and patties wait for as long as the player likes.
    private static let rules: Rules = {
        let ever = 3_600_000; var r = Rules.standard
        r.griddle.side = 2500; r.griddle.good = 250; r.griddle.perfect = ever; r.griddle.dark = 2 * ever; r.griddle.burnt = 3 * ever
        r.crane.carry = 450; r.crane.period = 1200; r.pranks.gull.window = ever
        return r
    }()

    weak var match: MatchScreen!
    private var step = Step.hello, since = 0.0, view: LessonView!, skip: SignButton!
    /// Seconds without the right touch, and wrong ones in this step.
    private var idle = 0.0, slips = 0
    /// How often a crooked cheese still goes back into its crate, and the seconds until it does: he learns the swing by doing it again, and nobody is kept here for ever.
    private var retries = 2, goesBack: Double?, isCrooked = false
    /// The place on the griddle that the player has chosen.
    private var spot = 0
    /// The sentences that come when the last action has been seen, each so many seconds after the one before.
    private var coming: [(left: Double, phrase: Phrase)] = []
    /// What happens before my first touch: her burger, and then it is my turn.
    private var hasSplashed = false, isMyTurn = false
    /// He has chosen his place on the griddle: a second finger does not get a second patty. And: he is reading the ticket now, the light stays on it.
    private var hasChosen = false, isReading = false
    /// Taps while there is only something to look at.
    private var isHurried = false, isOver = false, sinceFace = 99.0

    private var tapsTwice: Bool { match.flow.profile.tapsTwice }
    var isRunning: Bool { table.clock > 0 && step != .real }
    var cooks: [Chef] { [teacher] }
    private var teacher: Chef { match.flow.cook == .granny ? .keel : .granny }
    private var isAwaited: Bool { match.flow.isFriendHere }

    // MARK: Beginning and end

    func build() {
        table.rival = teacher; table.isPractice = true; table.isLesson = true; table.clock = Self.start; table.kitchen = Kitchen(rules: Self.rules)
        view = LessonView(table); match.addChild(view.back); match.addChild(view.front); view.back.zPosition = MatchScreen.overBoards; view.front.zPosition = MatchScreen.overAll        // over everything of hud and kitchen, under the thief; words over all
        skip = SignButton(table.say(Say.Lesson.skip), .cream, width: 84, height: 44) { [weak self] in self?.end(isSkipped: true) }
        match.add(skip, to: view.front)
    }
    private static let start = -3.9
    func opened() { view.speech.say(Self.watch, isEarly: true) }
    func layout() {
        let w = table.window, g: CGFloat = table.layout.isRegular ? 1.2 : 1; skip.resize(width: 84 * g, height: 44 * g)
        skip.position = w.point(table.layout.isMirrored ? w.free.minX + 48 * g : w.free.maxX - 48 * g, w.free.minY + 27 * g); view.layout()
    }
    private func end(isSkipped: Bool) { guard !isOver else { return }; isOver = true; match.flow.learnt(isSkipped: isSkipped) }

    // MARK: Steps

    private var words: Phrase? {
        switch step {
        case .hello, .trick: nil
        case .smash: Say.Lesson.smash
        case .flip: Say.Lesson.flip
        case .lift: Say.Lesson.lift
        case .hold: tapsTwice ? Self.tapCheese : Say.Lesson.hold
        case .drop: tapsTwice ? Self.tapAgain : Say.Lesson.drop
        case .sauce: tapsTwice ? Self.tapSauce : Say.Lesson.sauce
        case .bell: Self.payback
        case .tide: Say.Lesson.tide
        case .gull: Say.Lesson.gull
        case .prank: isAwaited ? Self.bored : Say.Lesson.prank
        case .real: isAwaited ? Self.gone : Say.Lesson.real
        }
    }
    /// The control works at once, the sentence follows a moment later, when the last thing has been seen. `keeps` = what he is saying stays until then.
    private func go(_ s: Step, after pause: Double = 0, keeps: Bool = false) {
        step = s; since = 0; idle = 0; slips = 0; isHurried = false; isReading = false; if s == .smash { hasChosen = false }
        for f in [table.kitchen.load?.food, table.kitchen.waiting?.food] { if let f, control != .crate(f) { table.kitchen.cancel(f) } }          // whoever has fetched a second cheese gets rid of it
        view.hand.hide(); if !keeps { view.speech.hush() }; coming = words.map { [(pause, $0)] } ?? []
        let all = Step.allCases; match.flow.client?.learn(true, step: all.firstIndex(of: s) ?? 0, of: all.count - 1)      // a friend who waits sees how far I am
    }
    /// The ticket draws an orange line for the last layer: there are no stars for that.
    private var isFlawed: Bool { table.kitchen.layers.last.map { table.kitchen.mark($0) == .flaw } ?? false }
    /// The house lights go up for a moment, she cheers.
    private func praise(at p: CGPoint) { match.say(.praised); table.fx.burst(.stars, at: p, inFront: true); view.shine() }
    /// The teacher says it, and his words do not lie on what they are about.
    private func tell(_ p: Phrase) { view.speech.say(p, isAside: step == .gull) { [weak self] in guard let self else { return nil }; return step == .bell ? sun : step == .prank ? table.layout.tokens[0] : nil } }
    /// Her burger, and the wave slaps over to me: that is what it is all about.
    private func splash() { hasSplashed = true; table.serves.rival = 1; table.tide = -0.3; match.say(.pushed(by: .rival, quality: 96, amount: 0.3, golden: false)) }
    /// The glove shows the first tap and the first hold early, later it waits whether the player finds out by himself.
    private var patience: Double { step == .smash || step == .hold ? 1.6 : 3.2 }

    func update(_ dt: Double) {
        if table.spot.isFree { _ = table.spot.take(.order, for: 60) }                   // the stage belongs to the teacher
        since += dt; sinceFace += dt; table.clock += table.clock < 0 && isHurried ? 3 * dt : dt
        if let n = coming.first { if n.left > dt { coming[0].left -= dt } else { coming.removeFirst(); tell(n.phrase) } }
        if let t = goesBack { goesBack = t > dt ? t - dt : nil; if goesBack == nil { table.kitchen.undo(); match.flush() } }
        switch step {
        case .hello:
            if table.clock > -2.9, !hasSplashed { splash() }
            if table.clock > -2.1, table.clock < -1, view.speech.isOpen { view.speech.hush() }                       // the camera comes close now: her face belongs to her
            if table.clock > -0.55, !isMyTurn { isMyTurn = true; view.speech.say(Self.turn) }                        // the kitchen is there
            if table.clock >= 0 { start() }
        case .lift: if table.kitchen.flag(spot) < 1 { table.kitchen.step(dt * 0.6) }                                // the second side is only waiting
        case .hold: if table.kitchen.load?.stage == .hanging { go(.drop) }
        case .tide:
            if table.kitchen.spots[spot] == nil, since > 1.4 || isHurried { table.kitchen.tap(spot: spot); match.flush() }           // something for the thief
            if since > (isHurried ? 0.8 : 4.4) { go(.gull, after: 1.25); match.face(Defence(Wire.Flight(p: 1, k: Prank.gull.rawValue + 1, from: 1, hit: Int(table.clock * 1000) + Self.rules.pranks.flight, leg: 0), matchTime: table.clock, rules: Self.rules)) }
        case .trick: if since > Double(Self.rules.pranks.flight) / 1000, !isTricked { isTricked = true; match.say(.suffered(.gull, by: .rival)) }; if since > 3.6 { finish() }
        case .real: if since > (isHurried ? 0.4 : isAwaited ? 3.2 : 2.4) { end(isSkipped: false) }
        default: break
        }
        let isDue = step == .flip || step == .lift ? table.kitchen.flag(spot) >= 1 : true
        if isDue, control != nil { idle += dt }
        if idle > patience, coming.isEmpty { view.hand.show(step == .hold || step == .sauce ? tapsTwice ? .tap : .hold : .tap) }
        table.help = control; let hint = isDue ? control : nil; if match.kitchen.hint != hint { match.kitchen.hint = hint }                       // said once: every time the bell gives a start
        view.update(dt, light: light, finger: finger)
    }
    private var isTricked = false
    private func start() {
        if !hasSplashed { splash() }
        table.services.music("music_win_loop", fade: 1, then: nil)                                   // the calm one: people read here
        let o = Order([.patty, .cheddar, .house]); go(.smash, after: 1.6, keeps: true); table.kitchen.begin(o); match.say(.order(o, golden: false))
    }
    /// For pictures: as if everything before this step had been done.
    func debug(_ name: String) {
        guard let s = Step.allCases.first(where: { "\($0)" == name }) else { return }
        if table.kitchen.order == nil { table.clock = 0; start() }
        if s == .flip { table.kitchen.tap(spot: spot) }; if s == .prank { table.floats[0] = Float2(.gull, fill: 1, isFull: true) }
        view.speech.hush(); go(s)
    }
    private func finish() { go(.real); table.fx.burst(.confetti, at: table.point(.middle)); table.services.play("lead_up", volume: 0.9, rate: 1, pan: 0) }

    // MARK: Light and glove

    /// The only control that works.
    private var control: Place? {
        guard goesBack == nil else { return nil }
        return switch step {
        case .smash, .flip, .lift: .spot(spot)
        case .hold, .drop: .crate(.cheddar)
        case .sauce: .crate(.house)
        case .bell: .bell
        case .prank: .float(0)
        default: nil
        }
    }
    private var finger: CGPoint? { step == .gull ? match.pranks.point(.intruder) : control.map(table.point) }
    private func light(on boxes: [Box], by k: CGFloat = 1.15) -> LessonView.Spot {
        let x = boxes.map(\.x).min()!, y = boxes.map(\.y).min()!, all = Box(x, y, boxes.map(\.maxX).max()! - x, boxes.map(\.maxY).max()! - y)
        return .init(at: table.middle(all), width: CGFloat(all.w) * k, height: CGFloat(all.h) * k)
    }
    /// The bell with the paper sun behind it, which begins to shine as soon as the burger is done.
    private var sun: Box {
        let b = match.kitchen.plan.bell, r = Double(Sprite.glowSun.width * 0.55 * b.unit); return Box(Double(b.at.x) - r, Double(table.window.height - b.at.y + 66 * b.unit) - r, 2 * r, 2 * r)
    }
    private var light: LessonView.Spot? {
        let l = table.layout
        if since < 0.75, step == .hold || step == .bell { return light(on: [l.burger], by: 1.5) }      // first watch it land
        switch step {
        case .hello, .real: return nil
        case .smash: return light(on: l.spots, by: 1.1)
        case .flip where isReading && !coming.isEmpty && since > 0.4: return light(on: [l.ticket], by: 1.2)                       // time to read while it fries
        case .flip, .lift: return light(on: [l.spots[spot]], by: 1.35)
        case .hold: return light(on: [l.crates[4]], by: 1.5)
        case .drop: return light(on: [Box(l.burger.x, l.craneY, l.burger.w, l.burger.maxY - l.craneY)], by: 1.15)
        case .sauce: return light(on: [l.burger, l.crates[7]], by: 1.1)
        case .bell: return light(on: [sun], by: 1.1)
        case .tide, .trick: return light(on: [Box(l.bar.x, 0, l.bar.w, l.counterTop)], by: 1.3)
        case .gull: let b = l.spots[spot]; return light(on: [Box(b.x, b.y - b.h, b.w, 2 * b.h)], by: 1.4)
        case .prank: return light(on: [l.tokens[0]], by: 1.4)
        }
    }

    // MARK: What the player does

    func touched() { idle = 0; isHurried = true; view.hand.hide() }
    /// Asked once for every touch of a control. The wrong one makes the light jump; after the third one the teacher says it in words and then once more what to do; whoever hammers on still gets time to read it.
    func allows(_ p: Place) -> Bool {
        if case .crate = p, table.kitchen.load?.stage == .falling { return false }                    // it is on its way already
        if step == .smash, !hasChosen, case .spot(let i) = p { spot = i; hasChosen = true; return true }
        if case .spot(let i) = p, table.kitchen.spots[i] != nil { return true }                      // meat obeys as in a match, also the one that lies there for the thief: he has just learnt to turn it
        if p == control { return true }
        view.nudge(); if coming.isEmpty { slips += 1 }                                          // what he is about to say comes first
        if slips == 3, let words { slips = -3; idle = patience; tell(Say.Lesson.bright); coming = [(1.7, words)] }
        return false
    }
    /// Whoever only taps the crate gets the cheese back and sees how it is done.
    func letsGo(_ f: Food) -> Bool { if step == .hold { idle = patience }; return step != .hold && control == .crate(f) }

    func kitchen(_ e: Kitchen.Event) {
        switch e {
        case .pressed where step == .smash: praise(at: table.point(.spot(spot))); go(.flip); coming = [(0.45, Self.stack), (2.8, Say.Lesson.flip)]; isReading = true
        case .flipped where step == .flip: praise(at: table.point(.spot(spot))); go(.lift, after: 0.45)
        case .landed(_, .patty, _, _) where step == .lift: praise(at: table.point(.burgerTop)); go(.hold, after: 0.5)
        case .undone(.cheddar) where step == .drop: go(.hold); if isCrooked, let words { isCrooked = false; coming = [(0, Self.again), (1.7, words)] }
        case .landed(_, .cheddar, .crooked, _) where retries > 0: retries -= 1; isCrooked = true; goesBack = 0.6; view.speech.hush()
        case .landed(_, .cheddar, _, _): if isFlawed { go(.sauce, after: 1.7); view.speech.say(Self.slanted) } else { praise(at: table.point(.burgerTop)); go(.sauce, after: 0.5) }
        case .sauced(_, _, let amount): if amount < 0.6 { table.kitchen.undo(); idle = patience } else { if !isFlawed { praise(at: table.point(.burgerTop)) }; go(.bell, after: 0.5) }
        default: break
        }
    }
    /// The teacher makes a face as well.
    func tease() { if sinceFace > Table.tease + 0.4 { sinceFace = 0; match.say(.teased(by: .rival)) } }
    func served(_ s: Kitchen.Served) {
        table.serves.me = 1; table.tide = 0.3; match.say(.pushed(by: .me, quality: s.quality, amount: 0.6, golden: false)); go(.tide, after: 0.7)
    }
    func answered(_ d: Defence) {
        match.say(.praised); view.shine(); go(.prank, after: 1.1); table.floats[0] = Float2(.gull, fill: 1, isFull: true); match.say(.floatFull(slot: 0, .gull))
    }
    func send(_ i: Int) -> Kitchen.Refusal? {
        table.floats[i] = Float2(.gull); match.say(.thrown(.gull, by: .me, slot: i, leg: 0)); go(.trick); return nil
    }
    func openMenu() {
        guard match.stage.sheets.isEmpty else { return }
        pause(true); match.stage.present(MatchMenu(isPractice: true) { [weak self] in self?.pause(false) })
    }
    private func pause(_ on: Bool) { table.isPaused = on; match.speed = on ? 0 : 1 }
}

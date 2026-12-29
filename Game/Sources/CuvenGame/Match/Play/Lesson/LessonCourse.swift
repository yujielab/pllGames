import CuvenCore
import SpriteKit

/// The first lesson on the real screen: one burger from the griddle to the bell, what the water does, a thief, and a prank in return.
/// One sentence at a time. Only the control in the light works; nothing burns, nobody can fail, nobody has to hurry.
final class LessonCourse: Course {
    private enum Step: CaseIterable { case hello, smash, flip, lift, hold, drop, sauce, bell, tide, gull, prank, trick, real }

    static let hello = Phrase("我教你，四十秒就会！", "Let me show you: 40 seconds!")
    // For players who tap twice instead of holding.
    static let tapCheese = Phrase("点一下芝士，吊车会送过去", "Tap the cheese: the crane takes it"), tapAgain = Phrase("晃到正中间，再点一下", "Tap again when it’s in the middle"), tapSauce = Phrase("点一下酱瓶，挤满自己会停", "Tap the bottle. It stops by itself")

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
    /// The place on the griddle that the player has chosen.
    private var spot = 0
    /// The sentence that comes when the last action has been seen.
    private var nextWords: (left: Double, phrase: Phrase)?
    /// Taps while there is only something to look at.
    private var isHurried = false, isOver = false, sinceFace = 99.0

    private var tapsTwice: Bool { match.flow.profile.tapsTwice }
    var isRunning: Bool { table.clock > 0 && step != .real }
    var cooks: [Chef] { [teacher] }
    private var teacher: Chef { match.flow.profile.chef == .granny ? .keel : .granny }

    // MARK: Beginning and end

    func build() {
        table.rival = teacher; table.isPractice = true; table.clock = -2.4; table.kitchen = Kitchen(rules: Self.rules)
        view = LessonView(table); match.addChild(view.back); match.addChild(view.front); view.back.zPosition = 499; view.front.zPosition = 799        // over everything of hud and kitchen, under the thief; words over all
        skip = SignButton(table.say(Say.Lesson.skip), .cream, width: 84, height: 44) { [weak self] in self?.end(isSkipped: true) }
        match.add(skip, to: view.front)
    }
    func opened() { view.speech.say(Self.hello) }
    func layout() {
        let w = table.window, g: CGFloat = table.layout.isRegular ? 1.2 : 1; skip.resize(width: 84 * g, height: 44 * g)
        let x = w.free.maxX - 48 * g; skip.position = w.point(table.layout.isMirrored ? w.width - x : x, w.free.minY + 27 * g); view.layout()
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
        case .bell: Say.Lesson.bell
        case .tide: Say.Lesson.tide
        case .gull: Say.Lesson.gull
        case .prank: Say.Lesson.prank
        case .real: Say.Lesson.real
        }
    }
    /// The control works at once, the sentence follows a moment later, when the last thing has been seen.
    private func go(_ s: Step, after pause: Double = 0) {
        step = s; since = 0; idle = 0; slips = 0; isHurried = false; view.hand.hide(); view.speech.hush(); nextWords = words.map { (pause, $0) }
    }
    private func praise(at p: CGPoint) { match.say(.praised); table.fx.burst(.stars, at: p, inFront: true) }

    func update(_ dt: Double) {
        since += dt; sinceFace += dt; table.clock += table.clock < 0 && isHurried ? 3 * dt : dt
        if let n = nextWords { nextWords = n.left > dt ? (n.left - dt, n.phrase) : nil; if nextWords == nil { view.speech.say(n.phrase) } }
        switch step {
        case .hello: if table.clock >= 0 { start() }
        case .hold: if table.kitchen.load?.stage == .hanging { go(.drop) }
        case .tide:
            if table.kitchen.spots[spot] == nil, since > 1.4 || isHurried { table.kitchen.tap(spot: spot); match.flush() }           // something for the thief
            if since > (isHurried ? 0.8 : 4.4) { go(.gull); match.face(Defence(Wire.Flight(p: 1, k: Prank.gull.rawValue + 1, from: 1, hit: Int(table.clock * 1000) + Self.rules.pranks.flight, leg: 0), matchTime: table.clock, rules: Self.rules)) }
        case .trick: if since > Double(Self.rules.pranks.flight) / 1000, !isTricked { isTricked = true; match.say(.suffered(.gull, by: .rival)) }; if since > 3.6 { finish() }
        case .real: if since > (isHurried ? 0.4 : 2.4) { end(isSkipped: false) }
        default: break
        }
        let isDue = step == .flip || step == .lift ? table.kitchen.flag(spot) >= 1 : true
        if isDue, control != nil || step == .gull { idle += dt }
        if idle > 6, nextWords == nil { view.hand.show(step == .hold || step == .sauce ? tapsTwice ? .tap : .hold : .tap) }
        match.kitchen.hint = control; view.update(dt, light: light, finger: finger)
    }
    private var isTricked = false
    private func start() {
        go(.smash); table.kitchen.begin(Order([.patty, .cheddar, .ketchup])); match.say(.order(table.kitchen.order!, golden: false))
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
        switch step {
        case .smash, .flip, .lift: .spot(spot)
        case .hold, .drop: .crate(.cheddar)
        case .sauce: .crate(.ketchup)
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
    private var light: LessonView.Spot? {
        let l = table.layout
        if since < 0.75, step == .hold || step == .bell { return light(on: [l.burger], by: 1.5) }      // first watch it land
        switch step {
        case .hello, .real: return nil
        case .smash: return light(on: l.spots, by: 1.1)
        case .flip, .lift: return light(on: [l.spots[spot]], by: 1.35)
        case .hold: return light(on: [l.crates[4]], by: 1.5)
        case .drop: return light(on: [Box(l.burger.x, l.craneY, l.burger.w, l.burger.maxY - l.craneY)], by: 1.15)
        case .sauce: return light(on: [l.burger, l.crates[6]], by: 1.1)
        case .bell: return light(on: [l.bell], by: 1.3)
        case .tide, .trick: return light(on: [Box(l.bar.x, 0, l.bar.w, l.counterTop)], by: 1.3)
        case .gull: let b = l.spots[spot]; return light(on: [Box(b.x, b.y - b.h, b.w, 2 * b.h)], by: 1.4)
        case .prank: return light(on: [l.tokens[0]], by: 1.4)
        }
    }

    // MARK: What the player does

    func touched() { idle = 0; isHurried = true; view.hand.hide() }
    /// Asked once for every touch of a control. The wrong one makes the light jump; after the third one the teacher says it in words and then once more what to do.
    func allows(_ p: Place) -> Bool {
        if p == control { return true }
        if step == .smash, case .spot(let i) = p { spot = i; return true }
        view.nudge(); slips += 1
        if slips == 3, let words { slips = 0; idle = 5; view.speech.say(Say.Lesson.bright); nextWords = (1.7, words) }
        return false
    }
    /// Whoever only taps the crate gets the cheese back and sees how it is done.
    func letsGo(_ f: Food) -> Bool { if step == .hold { idle = 5.6 }; return step != .hold }

    func kitchen(_ e: Kitchen.Event) {
        switch e {
        case .pressed where step == .smash: go(.flip)
        case .flipped where step == .flip: go(.lift, after: 0.1)
        case .landed(_, .patty, _, _): praise(at: table.point(.burgerTop)); go(.hold, after: 0.5)
        case .undone(.cheddar) where step == .drop: go(.hold)
        case .landed(_, .cheddar, let how, _): if how != .crooked { praise(at: table.point(.burgerTop)) }; go(.sauce, after: 0.5)
        case .sauced(_, _, let amount): if amount < 0.6 { table.kitchen.undo(); idle = 5.6 } else { praise(at: table.point(.burgerTop)); go(.bell, after: 0.5) }
        default: break
        }
    }
    /// The teacher makes a face as well.
    func tease() { if sinceFace > Table.tease + 0.4 { sinceFace = 0; match.say(.teased(by: .rival)) } }
    func served(_ s: Kitchen.Served) {
        table.serves.me = 1; table.tide = 0.3; match.say(.pushed(by: .me, quality: s.quality, amount: 0.3, golden: false)); go(.tide, after: 0.7)
    }
    func answered(_ d: Defence) {
        match.say(.praised)
        if match.flow.isFriendHere { return finish() }                                 // he has waited long enough
        go(.prank, after: 1.1); table.floats[0] = Float2(.gull, fill: 1, isFull: true); match.say(.floatFull(slot: 0, .gull))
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

import CuvenCore

/// Sentences that come once, when they are needed for the first time. They never stop anything, and whoever does it right by himself never sees them.
/// The first ones replace the lesson for players who have skipped it.
enum Hint: String, CaseIterable {
    case smash, flip, lift, hold, drop, bell, send, gull
    case ink, wave, fish, undo, shield, keep, flame, toss
    static let basics: [Hint] = [.smash, .flip, .lift, .hold, .drop, .bell, .send, .gull]

    private static let crate = Phrase("按住箱子，吊车会送过去", "Press and hold a crate. The crane takes over"), tapCrate = Phrase("点一下箱子，吊车会送过去", "Tap a crate. The crane takes it over")
    /// Crates have only been tapped so far.
    private static let stay = Phrase("别松手！按住，晃到正中间再放", "Keep holding! Let go in the middle")
    private static let back = Phrase("飞鱼来了，点一下甩回去！", "A flying fish! Tap it to throw it back!"), anyTap = Phrase("巨浪来了，一直点别停！", "Big wave! Keep tapping!")
    /// What the blue fire under the griddle means.
    private static let blue = Phrase("蓝火！连出三个神汉堡！", "Blue flame! Three superb burgers!")

    /// A ruined patty lies on the tray or on the burger.
    private static let ruined = Phrase("煎坏了？点一下它，扔掉！", "Ruined patty? Tap it to toss it!")

    func text(tapsTwice: Bool) -> Phrase {
        switch self {
        case .smash: Say.Lesson.smash
        case .flip: Say.Lesson.flip
        case .lift: Say.Lesson.lift
        case .hold: tapsTwice ? Self.tapCrate : Self.crate
        case .drop: tapsTwice ? LessonCourse.tapAgain : Say.Lesson.drop
        case .bell: Say.Lesson.bell
        case .send: Say.Lesson.prank
        case .gull: Say.Lesson.gull
        case .ink: Say.Lesson.ink
        case .wave: tapsTwice ? Self.anyTap : Say.Lesson.brace
        case .fish: Self.back
        case .undo: Say.Lesson.undo
        case .shield: Say.Lesson.shield
        case .keep: tapsTwice ? LessonCourse.tapAgain : Self.stay
        case .flame: Self.blue
        case .toss: Self.ruined
        }
    }
    /// About a prank that is on its way or has landed: nothing else is said while one is on.
    var isWarning: Bool { [.gull, .ink, .wave, .fish].contains(self) }
    init(_ p: Prank) { self = switch p { case .gull: .gull; case .ink: .ink; case .wave: .wave; case .fish: .fish } }
}

/// Watches a match and lets my own cook say the right hint at the right moment. It leaves in the moment in which it is obeyed.
/// None opens while something big is written over the bay, and none flashes: it opens only if there is time to read it, and obeyed at once it still stands that long, unless something big comes.
/// In the first matches it also helps whoever stands still: first the sun of the lesson shines behind the next thing, then the glove shows what to do.
final class Hints {
    let speech: Speech, hand = ShowingHand()
    private let table: Table, flow: Flow
    private var current: Hint?
    /// Seconds that the words have been standing there, whether they have done their work, and the shortest time in which they can be read.
    private var age = 0.0, isObeyed = false
    private static let glance = 0.8
    /// What the words of the glove are about, as long as they stand there.
    private var told: Place?
    /// How long something has been needed.
    private var waits: [Hint: Double] = [:]
    /// Comes as soon as there is nothing else to read, and so many seconds from now at the earliest; how often it was explained that a crate wants to be held.
    private var later: (hint: Hint, wait: Double)?, taps = 0
    /// Seconds without a useful touch, and whether my cook has said what is missing.
    private var stuck = 0.0, hasAsked = false, asked: Place?
    /// Matches in which somebody may need help, and the seconds until the sun and until the glove.
    private static let beginner = 3, sun = 3.0, glove = 6.0

    private static let next = Phrase("下一层，按住它", "Next layer: press and hold"), nextTap = Phrase("下一层，点它", "Next layer: tap it")
    private static let pink = Phrase("粉色那行是招牌酱：按住爪印瓶", "The pink row is house sauce: hold the paw bottle"), pinkTap = Phrase("粉色那行是招牌酱：点爪印瓶", "The pink row is house sauce: tap the paw bottle")
    private static let meat = Phrase("没肉了，点铁板！", "Out of meat! Tap the griddle")

    init(_ t: Table, _ f: Flow) { table = t; flow = f; speech = Speech(t, .me) }
    /// Another window: words and glove go along.
    func layout() { speech.layout(); hand.layout() }

    private func isNew(_ h: Hint) -> Bool { !flow.profile.hints.contains(h.rawValue) }
    private func wish(_ h: Hint, after s: Double = 0) { if isNew(h) { later = (h, s) } }
    private func show(_ h: Hint) {
        guard isNew(h) else { return }
        if h != .keep { flow.profile.hints.insert(h.rawValue) }                                            // that one may have to be said again
        say(h.text(tapsTwice: flow.profile.tapsTwice), for: h == .ink ? 6 : 4, isAside: h == .gull || h == .fish); current = h
        speech.node.zPosition = [.gull, .fish, .wave].contains(h) ? MatchScreen.overBoards : MatchScreen.overAll               // the animal he warns of flies in front of his words
    }
    private func say(_ p: Phrase, for seconds: Double = 4, isAside: Bool = false) {
        current = nil; told = nil; age = 0; isObeyed = false; _ = table.spot.take(.order, for: seconds) { [weak self] in self?.stop() }; speech.say(p, for: seconds, isAside: isAside)
    }
    /// For pictures: says this one now.
    func debug(_ name: String) { if let h = Hint(rawValue: name) { flow.profile.hints.remove(name); isPosing = true; show(h) } }
    private var isPosing = false
    /// The player has done it: he knows.
    func knows(_ h: Hint) {
        if isNew(h) { flow.profile.hints.insert(h.rawValue) }
        if current == h { isObeyed = true }
    }
    private func leave() { table.spot.leave(.order); stop() }
    private func stop() { current = nil; told = nil; isObeyed = false; speech.hush() }
    /// A prank has taken off over there: its flight is time enough to read. When it strikes, the call of the prank itself takes over. The ink has nothing to say before there is a blot.
    func comes(_ p: Prank) { if p != .ink, isNew(Hint(p)) { leave(); wish(Hint(p)) } }
    func strikes() { if table.defence?.kind == .ink { wish(.ink) } }
    /// Two pranks have met: nobody would guess that it can be done on purpose.
    func crashed() { wish(.shield, after: 0.6) }                                                     // by then the word for it stands there, and has the stage first
    /// The big sign comes down into the bay: what can wait gives way to it.
    func yields() { if let c = current, [.shield, .flame, .undo].contains(c) { leave() } }
    /// The third superb burger in a row has turned the fire blue; the word for the burger comes first.
    func served() { if table.streak.me == 3 { wish(.flame, after: 1.6) } }
    func hears(_ e: Kitchen.Event) {
        switch e { case .star, .smoking, .burnt, .cleared, .hopped, .stolen, .slipped: return; default: stuck = 0; hasAsked = false; hand.hide() }          // no finger has done these
        switch e {
        case .pressed: knows(.smash)
        case .flipped: knows(.flip)
        case .lifted(_, let b, _):
            knows(.lift); if table.kitchen.isRuined(b), table.defence == nil { wish(.toss) }
        case .binned: knows(.toss)
        case .landed(_, let f, .neat, _) where f != .patty, .landed(_, let f, .fine, _) where f != .patty: for h in [Hint.hold, .drop, .keep] { knows(h) }
        case .landed(_, let f, .crooked, _) where f != .patty: if taps < 3, table.defence == nil, isNew(.keep) { taps += 1; wish(.keep); stuck = Self.glove; hasAsked = true }
        case .sauced: knows(.hold)
        case .wrong: if table.defence == nil { wish(.undo) }
        default: break
        }
    }
    /// What a hint asks for is still to be done.
    private func isOpen(_ h: Hint) -> Bool {
        let k = table.kitchen, all = k.spots.indices
        return switch h {
        case .smash: all.allSatisfy { k.spots[$0] == nil } && k.tray.isEmpty
        case .flip: all.contains { k.spots[$0]?.stage == .first && k.flag($0) > 0.7 }
        case .lift: all.contains { k.spots[$0]?.stage == .second && k.flag($0) > 0.6 }
        case .hold: k.wanted != nil && k.wanted != .patty && k.load == nil && k.waiting == nil
        case .drop: k.load?.isReleased == false
        case .bell: k.isComplete
        case .send: table.floats.contains(where: \.isFull) && !table.arePranksOver
        case .gull, .fish, .wave: table.defence.map { Hint($0.kind) == h && $0.age < 0 } ?? false
        case .ink: table.defence.map { $0.kind == .ink && $0.progress == 0 } ?? false
        case .undo: k.layers.last?.isRight == false                                               // a right one on top: the tap would take that one
        case .toss: k.tray.contains(where: k.isRuined) || k.layers.last?.beef.map(k.isRuined) == true
        case .keep, .shield, .flame: true
        }
    }
    /// The same for the words of the glove.
    private func isOpen(_ p: Place) -> Bool {
        let k = table.kitchen
        return switch p {
        case .crate(let f): k.wanted == f && k.load?.isReleased != true
        case .bell: k.isComplete
        default: missing == p
        }
    }
    /// A prank takes the stage 0.7 seconds before it is here: what warns of it has to be read by then.
    private func hasTime(_ h: Hint) -> Bool { guard h.isWarning, h != .ink, let d = table.defence else { return true }; return -d.age - 0.7 > Self.glance }
    /// `quiet` = seconds until the clock brings the next big word.
    func update(_ dt: Double, isRunning: Bool, quiet: Double) {
        let isRunning = isRunning && !table.isOver; speech.update(dt); table.words = speech.frame; if !speech.isOpen { current = nil; told = nil }
        if table.isOver { if speech.isOpen { leave() }; hand.hide() }
        if !isPosing, let c = current, !isOpen(c) { isObeyed = true }
        if let t = told, !isOpen(t) { isObeyed = true }
        age += dt; if isObeyed, age > Self.glance || table.hasNews { leave() }
        let mayTalk = isRunning && !table.hasNews && quiet > Self.glance
        help(isRunning ? dt : 0, hand: dt, mayTalk: mayTalk)
        if let l = later { later = (l.hint, l.wait - dt) }
        guard mayTalk, current == nil, told == nil || age > Self.glance, dt > 0 else { return }
        if let l = later, l.wait <= 0, l.hint.isWarning || table.defence == nil { later = nil; if isOpen(l.hint), hasTime(l.hint) { return show(l.hint) } }
        guard table.defence == nil else { return }
        let k = table.kitchen
        func watch(_ h: Hint, for seconds: Double, _ fits: Bool = true) {
            guard isNew(h), current == nil else { return }
            waits[h] = isOpen(h) && fits ? (waits[h] ?? 0) + dt : 0; if waits[h] ?? 0 > seconds { show(h) }
        }
        func fits(_ p: Place?) -> Bool { told == nil && (asked == nil || asked == p) }             // while the glove points at one thing nobody talks about another, or says the same again
        watch(.flip, for: 0.2)
        watch(.lift, for: 0.1)
        watch(.drop, for: 0.9, k.load?.stage == .hanging && k.load?.food.isSauce == false)
        watch(.hold, for: 2.5, fits(k.wanted.map(Place.crate)))
        watch(.smash, for: 2.5, fits(.spot(0)))
        watch(.bell, for: 2, fits(.bell))
        watch(.send, for: 4)
    }

    // MARK: Whoever stands still is helped

    /// What is missing right now. nil = there is nothing to do: it fries, it hangs on the hook, or a prank is on.
    private var missing: Place? {
        let k = table.kitchen
        guard table.defence == nil, k.load == nil, k.waiting == nil, !k.isStunned, !k.isComplete else { return k.isComplete && table.defence == nil ? .bell : nil }
        if k.isPatient, let i = k.spots.indices.first(where: { k.spots[$0]?.stage == .first && k.flag($0) >= 1 }) { return .spot(i) }                       // they wait for him
        guard let f = k.wanted else { return nil }
        return f != .patty ? .crate(f) : k.tray.isEmpty && k.spots.allSatisfy({ $0 == nil }) ? .spot(0) : nil
    }
    /// `step` = time for the glove: it also goes away when nothing is counted any more, after the last bell or a knock-out.
    private func help(_ dt: Double, hand step: Double, mayTalk: Bool) {
        let p = flow.profile.matches < Self.beginner ? missing : nil
        if p != asked { if p == nil || stuck < Self.glove { stuck = 0; hasAsked = false }; asked = p; hand.hide() }
        stuck += dt; table.help = p != nil && stuck > Self.sun ? p : nil
        if let p, stuck > Self.glove, dt > 0 {
            if case .crate = p { hand.show(flow.profile.tapsTwice ? .tap : .hold) } else { hand.show(.tap) }
            if !hasAsked, !speech.isOpen, mayTalk { hasAsked = true; say(words(p)); told = p; speech.node.zPosition = MatchScreen.overAll }
        }
        let at = p.map(table.point) ?? hand.node.position
        hand.update(step, at: at, in: table.window, scale: table.fx.unit * 0.86, isCalm: table.isCalm)
    }
    private func words(_ p: Place) -> Phrase {
        let twice = flow.profile.tapsTwice
        return switch p {
        case .crate(.house): twice ? Self.pinkTap : Self.pink
        case .crate: twice ? Self.nextTap : Self.next
        case .bell: Say.Lesson.bell
        case .spot(let i) where table.kitchen.spots[i] != nil: Say.Lesson.flip
        default: Self.meat
        }
    }
}

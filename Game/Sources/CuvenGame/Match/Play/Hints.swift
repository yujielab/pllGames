import CuvenCore

/// Sentences that come once, when they are needed for the first time. They never stop anything, and whoever does it right by himself never sees them.
/// The first ones replace the lesson for players who have skipped it.
enum Hint: String, CaseIterable {
    case smash, flip, lift, hold, drop, bell, send, gull
    case ink, wave, fish, undo, shield, keep
    static let basics: [Hint] = [.smash, .flip, .lift, .hold, .drop, .bell, .send, .gull]

    private static let crate = Phrase("按住箱子，吊车会送过去", "Press and hold a crate. The crane takes over"), tapCrate = Phrase("点一下箱子，吊车会送过去", "Tap a crate. The crane takes it over")
    /// Crates have only been tapped so far.
    private static let stay = Phrase("别松手！按住，晃到正中间再放", "Keep holding! Let go in the middle")
    private static let back = Phrase("飞鱼来了，点一下甩回去！", "A flying fish! Tap it to throw it back!"), anyTap = Phrase("大浪来了，一直点别停！", "Big wave! Keep tapping!")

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
        }
    }
    init(_ p: Prank) { self = switch p { case .gull: .gull; case .ink: .ink; case .wave: .wave; case .fish: .fish } }
}

/// Watches a match and lets my own cook say the right hint at the right moment.
/// In the first matches it also helps whoever stands still: first the sun of the lesson shines behind the next thing, then the glove shows what to do.
final class Hints {
    let speech: Speech, hand = ShowingHand()
    private let table: Table, flow: Flow
    private var current: Hint?
    /// How long something has been needed.
    private var waits: [Hint: Double] = [:]
    /// Comes when the other sentence has been read; how often it was explained that a crate wants to be held.
    private var later: Hint?, taps = 0
    /// Seconds without a useful touch, and whether my cook has said what is missing.
    private var stuck = 0.0, hasAsked = false, asked: Place?
    /// Matches in which somebody may need help, and the seconds until the sun and until the glove.
    private static let beginner = 3, sun = 3.0, glove = 6.0

    private static let next = Phrase("下一层在这儿，按住", "Next layer is here. Hold it"), nextTap = Phrase("下一层在这儿，点一下", "Next layer is here. Tap it")
    private static let pink = Phrase("粉色那行是招牌酱：按住爪印瓶", "The pink row is house sauce: hold the paw bottle"), pinkTap = Phrase("粉色那行是招牌酱：点爪印瓶", "The pink row is house sauce: tap the paw bottle")
    private static let meat = Phrase("没肉了，点铁板！", "Out of meat! Tap the griddle")

    init(_ t: Table, _ f: Flow) { table = t; flow = f; speech = Speech(t, .me) }

    private func isNew(_ h: Hint) -> Bool { !flow.profile.hints.contains(h.rawValue) }
    private func show(_ h: Hint, onlyOnce: Bool = true) {
        guard isNew(h) else { return }
        if onlyOnce { flow.profile.hints.insert(h.rawValue) }; current = h; say(h.text(tapsTwice: flow.profile.tapsTwice))
    }
    private func say(_ p: Phrase) { _ = table.spot.take(.order, for: 4) { [weak self] in self?.stop() }; speech.say(p, for: 4) }
    /// For pictures: says this one now.
    func debug(_ name: String) { if let h = Hint(rawValue: name) { flow.profile.hints.remove(name); show(h) } }
    /// The player has done it: he knows.
    func knows(_ h: Hint) {
        if isNew(h) { flow.profile.hints.insert(h.rawValue) }
        if current == h { table.spot.leave(.order); stop() }
    }
    private func stop() { current = nil; speech.hush() }
    /// A prank has taken off over there: its flight is time enough to read. When it strikes, the call of the prank itself takes over.
    func comes(_ p: Prank) { show(Hint(p)) }
    func strikes() { if let c = current, [.gull, .ink, .wave, .fish].contains(c) { table.spot.leave(.order); stop() } }
    /// Two pranks have met: nobody would guess that it can be done on purpose.
    func crashed() { strikes(); show(.shield) }
    func hears(_ e: Kitchen.Event) {
        switch e { case .star, .smoking, .burnt, .cleared, .hopped, .stolen, .slipped: return; default: stuck = 0; hasAsked = false; hand.hide() }          // no finger has done these
        switch e {
        case .pressed: knows(.smash)
        case .flipped: knows(.flip)
        case .lifted: knows(.lift)
        case .landed(_, let f, .neat, _) where f != .patty, .landed(_, let f, .fine, _) where f != .patty: for h in [Hint.hold, .drop, .keep] { knows(h) }
        case .landed(_, let f, .crooked, _) where f != .patty: if taps < 3, table.defence == nil, isNew(.keep) { taps += 1; show(.keep, onlyOnce: false); stuck = Self.glove; hasAsked = true }
        case .sauced: knows(.hold)
        case .wrong: if table.defence == nil { if current == nil { show(.undo) } else { later = .undo } }                // one thing after the other
        default: break
        }
    }
    func update(_ dt: Double, isRunning: Bool) {
        speech.update(dt); if !speech.isOpen { current = nil }
        help(isRunning ? dt : 0, hand: dt)
        guard isRunning, current == nil, table.defence == nil, dt > 0 else { return }
        let k = table.kitchen, all = k.spots.indices
        if let h = later { later = nil; if k.layers.contains(where: { !$0.isRight }) { return show(h) } }
        func watch(_ h: Hint, for seconds: Double, _ isNeeded: Bool) {
            guard isNew(h), current == nil else { return }
            waits[h] = isNeeded ? (waits[h] ?? 0) + dt : 0; if waits[h] ?? 0 > seconds { show(h) }
        }
        func fits(_ p: Place?) -> Bool { asked == nil || asked == p }                              // while the glove points at one thing nobody talks about another
        watch(.flip, for: 0.2, all.contains { k.spots[$0]?.stage == .first && k.flag($0) > 0.7 })
        watch(.lift, for: 0.1, all.contains { k.spots[$0]?.stage == .second && k.flag($0) > 0.6 })
        watch(.drop, for: 0.1, k.load?.stage == .hanging && k.load?.food.isSauce == false)
        watch(.hold, for: 2.5, k.wanted != nil && k.wanted != .patty && k.load == nil && k.waiting == nil && fits(k.wanted.map(Place.crate)))
        watch(.smash, for: 2.5, all.allSatisfy { k.spots[$0] == nil } && k.tray.isEmpty && fits(.spot(0)))
        watch(.bell, for: 2, k.isComplete)
        watch(.send, for: 4, table.floats.contains(where: \.isFull))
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
    private func help(_ dt: Double, hand step: Double) {
        let p = flow.profile.matches < Self.beginner ? missing : nil
        if p != asked { if p == nil || stuck < Self.glove { stuck = 0; hasAsked = false }; asked = p; hand.hide() }
        stuck += dt; table.help = p != nil && stuck > Self.sun ? p : nil
        if let p, stuck > Self.glove, dt > 0 {
            if case .crate = p { hand.show(flow.profile.tapsTwice ? .tap : .hold) } else { hand.show(.tap) }
            if !hasAsked, !speech.isOpen { hasAsked = true; say(words(p)) }
        }
        let at = p.map(table.point) ?? hand.node.position
        hand.update(step, at: at, isLeft: at.x < table.window.width / 2, scale: table.fx.unit * 0.86, isCalm: table.isCalm)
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

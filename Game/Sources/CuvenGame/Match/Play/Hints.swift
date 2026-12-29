import CuvenCore

/// Sentences that come once, when they are needed for the first time. They never stop anything, and whoever does it right by himself never sees them.
/// The first ones replace the lesson for players who have skipped it.
enum Hint: String, CaseIterable {
    case smash, flip, lift, hold, drop, bell, send, gull
    case ink, wave, fish, undo, shield
    static let basics: [Hint] = [.smash, .flip, .lift, .hold, .drop, .bell, .send, .gull]

    private static let crate = Phrase("按住箱子，吊车会送过去", "Hold a crate. The crane takes it over"), tapCrate = Phrase("点一下箱子，吊车会送过去", "Tap a crate. The crane takes it over")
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
        }
    }
    init(_ p: Prank) { self = switch p { case .gull: .gull; case .ink: .ink; case .wave: .wave; case .fish: .fish } }
}

/// Watches a match and lets my own cook say the right hint at the right moment.
final class Hints {
    let speech: Speech
    private let table: Table, flow: Flow
    private var current: Hint?
    /// How long something has been needed.
    private var waits: [Hint: Double] = [:]

    init(_ t: Table, _ f: Flow) { table = t; flow = f; speech = Speech(t, .me) }

    private func isNew(_ h: Hint) -> Bool { !flow.profile.hints.contains(h.rawValue) }
    private func show(_ h: Hint) {
        guard isNew(h) else { return }
        flow.profile.hints.insert(h.rawValue); current = h; speech.say(h.text(tapsTwice: flow.profile.tapsTwice), for: 4)
    }
    /// For pictures: says this one now.
    func debug(_ name: String) { if let h = Hint(rawValue: name) { flow.profile.hints.remove(name); show(h) } }
    /// The player has done it: he knows.
    func knows(_ h: Hint) {
        if isNew(h) { flow.profile.hints.insert(h.rawValue) }
        if current == h { current = nil; speech.hush() }
    }
    /// A prank has taken off over there: its flight is time enough to read. When it strikes, the call of the prank itself takes over.
    func comes(_ p: Prank) { show(Hint(p)) }
    func strikes() { if let c = current, [.gull, .ink, .wave, .fish].contains(c) { current = nil; speech.hush() } }
    /// Two pranks have met: nobody would guess that it can be done on purpose.
    func crashed() { strikes(); show(.shield) }
    func hears(_ e: Kitchen.Event) {
        switch e {
        case .pressed: knows(.smash)
        case .flipped: knows(.flip)
        case .lifted: knows(.lift)
        case .landed(_, let f, _, _) where f != .patty: knows(.hold); knows(.drop)
        case .sauced: knows(.hold)
        case .wrong: show(.undo)
        default: break
        }
    }
    func update(_ dt: Double, isRunning: Bool) {
        speech.update(dt); if !speech.isOpen { current = nil }
        guard isRunning, current == nil, table.defence == nil, dt > 0 else { return }
        let k = table.kitchen, all = k.spots.indices
        func watch(_ h: Hint, for seconds: Double, _ isNeeded: Bool) {
            guard isNew(h), current == nil else { return }
            waits[h] = isNeeded ? (waits[h] ?? 0) + dt : 0; if waits[h] ?? 0 > seconds { show(h) }
        }
        watch(.flip, for: 0.2, all.contains { k.spots[$0]?.stage == .first && k.flag($0) > 0.7 })
        watch(.lift, for: 0.1, all.contains { k.spots[$0]?.stage == .second && k.flag($0) > 0.6 })
        watch(.drop, for: 0.1, k.load?.stage == .hanging && k.load?.food.isSauce == false)
        watch(.hold, for: 2.5, k.wanted != nil && k.wanted != .patty && k.load == nil && k.waiting == nil)
        watch(.smash, for: 2.5, all.allSatisfy { k.spots[$0] == nil } && k.tray.isEmpty)
        watch(.bell, for: 2, k.isComplete)
        watch(.send, for: 4, table.floats.contains(where: \.isFull))
    }
}

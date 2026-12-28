import CuvenCore
import SpriteKit

/// The fingers on the match screen. A touch belongs to the control it came down on until it lifts, and it has exactly one outcome.
/// Griddle and bell act when the finger lands, floats, burger and menu when it lifts, crates and bottles work for as long as it stays.
/// Everything is carried out in the moment of the touch and not with the next picture; both thumbs are independent of each other.
final class Hands {
    private enum Grip: Equatable {
        case spot(Int), float(Int), food(Food), burger, bell, menu
        /// Aimed at the gull or the fish.
        case intruder
        /// Rubs ink off the glass.
        case wipe
        /// There is ink on the glass: the next moments show whether the finger wants to wipe or to press.
        case unsure
        /// Came down on nothing, or its thing is done. It still counts as a finger that holds on.
        case idle
    }
    private struct Touch { var grip: Grip, finger: Finger, isOff = false }

    /// How long a touch on inked glass may wait, and how far it has to move to be a wipe.
    private static let patience = 0.12, wipe: CGFloat = 12
    /// Time between the calculation of a picture and the moment in which the eye sees it.
    private static let glass = 0.025
    private static let most = 5

    private unowned let match: MatchScreen
    private var table: Table { match.table }
    private var touches: [Int: Touch] = [:]
    private var controls: [(place: Place, box: Box)] = []
    /// "Tap twice instead of holding": the crate or bottle that works without a finger, and the time since the last tap.
    private var latched: Food?, sinceTap = 99.0
    /// Touches of the last half second of the countdown, they count from the opening bell.
    private var early: [(place: Place, id: Int)] = []
    /// False before the bell, in the lesson between two steps, and after the end.
    var isOpen = false { didSet { if isOpen, !oldValue { start() } else if !isOpen, oldValue { letGo() } } }

    init(_ m: MatchScreen) { match = m }

    func layout() {
        let l = table.layout
        controls = l.spots.enumerated().map { (.spot($0.offset), $0.element) } + l.tokens.enumerated().map { (.float($0.offset), $0.element) }
            + zip(Food.crates, l.crates).map { (.crate($0), $1) } + [(.bell, l.bell), (.burgerTop, l.burger), (.menu, l.menu)]
    }
    /// Fingers that hold on when the big wave comes. A tap is enough for players who do not want to hold.
    var holding: Int { touches.count + (match.flow.profile.tapsTwice && (latched != nil || sinceTap < 0.7) ? 1 : 0) }

    // MARK: From the glass

    func touch(_ f: Finger) {
        switch f.phase {
        case .down: down(f)
        case .move: moved(f)
        case .up, .cancel: up(f)
        }
    }
    func update(_ dt: Double) {
        sinceTap += dt
        for (id, t) in touches where t.grip == .unsure && match.stage.now - t.finger.time > Self.patience { press(at: t.finger.start, id: id, t.finger) }
        if latched != nil, table.kitchen.load == nil, table.kitchen.waiting == nil { press(crate: latched!, false); latched = nil }
        for (id, t) in touches { if case .food(let f) = t.grip, !isAtWork(f) { touches[id]?.grip = .idle; press(crate: f, false) } }
    }

    private func down(_ f: Finger) {
        guard touches.count < Self.most else { return }
        touches[f.id] = Touch(grip: .idle, finger: f); sinceTap = 0
        let place = control(at: f.point)
        if place == .menu { hold(.menu, .menu, f.id); return }
        if isIntruder(at: f.point), hasLanded || !isOnControl(f.point) { touches[f.id]?.grip = .intruder; match.hit(); return }
        if isInked, place != .bell { touches[f.id]?.grip = .unsure; return }
        press(at: f.point, id: f.id, f)
    }
    private func moved(_ f: Finger) {
        guard var t = touches[f.id] else { return }
        let last = t.finger.point; t.finger.point = f.point; touches[f.id] = t
        switch t.grip {
        case .unsure:
            if f.travel >= Self.wipe { touches[f.id]?.grip = .wipe; match.rub(from: f.start, to: f.point) }
        case .wipe: match.rub(from: last, to: f.point)
        case .idle: if isIntruder(at: f.point) { touches[f.id]?.grip = .intruder; match.hit() }
        case .intruder: if !isIntruder(at: f.point) { touches[f.id]?.grip = .idle }          // it can hit him again when it comes back
        case .float(let i): slide(f, box: table.layout.tokens[i], .float(i))
        case .menu: slide(f, box: table.layout.menu, .menu)
        default: break
        }
    }
    /// A finger that slides away from a float or the menu has changed its mind; it may come back.
    private func slide(_ f: Finger, box: Box, _ p: Place) {
        let off = box.distance(Double(f.point.x), Double(table.window.height - f.point.y)) > 40
        if off != touches[f.id]?.isOff { touches[f.id]?.isOff = off; match.say(.touch(p, !off)) }
    }
    private func up(_ f: Finger) {
        guard let t = touches.removeValue(forKey: f.id) else { return }
        let real = f.phase == .up
        switch t.grip {
        case .unsure where real:                                                    // a short tap through the ink
            touches[f.id] = Touch(grip: .idle, finger: f); press(at: f.start, id: f.id, f); up(f)
        case .spot(let i): guard_(); match.say(.touch(.spot(i), false))
        case .float(let i): if !t.isOff { match.say(.touch(.float(i), false)); if real { match.throwFloat(i) } }
        case .food(let food):
            if real, match.course.letsGo(food) { table.kitchen.release(food, ago: ago(f)) } else { table.kitchen.cancel(food) }
            press(crate: food, false); match.flush()
        case .burger:
            match.say(.touch(.burgerTop, false))
            if real, f.age < 0.35, f.travel < 16 { if let r = table.kitchen.undo() { match.say(.refused(r, .burgerTop)) }; match.flush() }
        case .bell: match.say(.touch(.bell, false))
        case .menu: if !t.isOff { match.say(.touch(.menu, false)); if real { match.openMenu() } }
        default: break
        }
    }

    // MARK: Controls

    /// The control under a finger. In a gap the nearest one counts, so that no thumb falls between two of them. Burger and menu want to be hit exactly.
    private func control(at p: CGPoint) -> Place? {
        let x = Double(p.x), y = Double(table.window.height - p.y); var best: Place?, least = table.layout.isRegular ? 18.0 : 12.0
        for (place, box) in controls {
            let d = box.distance(x, y); if d <= 0 { return place }
            if d < least, place != .burgerTop, place != .menu { best = place; least = d }
        }
        return best
    }
    private func isOnControl(_ p: CGPoint) -> Bool { controls.contains { $0.box.distance(Double(p.x), Double(table.window.height - p.y)) <= 0 } }
    private func press(at p: CGPoint, id: Int, _ f: Finger) {
        guard let place = control(at: p) else { touches[id]?.grip = .idle; match.nothing(at: p); return }
        guard isOpen else { tooEarly(place, id); return }
        guard match.course.allows(place) else { touches[id]?.grip = .idle; match.say(.refused(.nothing, place)); return }
        act(place, id: id, f)
    }
    private func act(_ place: Place, id: Int, _ f: Finger?) {
        switch place {
        case .spot(let i):
            hold(.spot(i), place, id); guard_()
            if let r = table.kitchen.tap(spot: i) { match.say(.refused(r, place)) }
            match.flush()
        case .float(let i):
            hold(.float(i), place, id)
            if !table.floats[i].isFull { match.say(.refused(.notYet, place)) }
        case .crate(let food): match.flow.profile.tapsTwice ? tapCrate(food, id, f) : holdCrate(food, id)
        case .bell: hold(.bell, .bell, id); match.ring()
        case .burgerTop: hold(.burger, .burgerTop, id)
        default: break
        }
    }
    private func hold(_ g: Grip, _ p: Place, _ id: Int) { touches[id]?.grip = g; match.say(.touch(p, true)) }

    private func holdCrate(_ food: Food, _ id: Int) {
        if touches.values.contains(where: { $0.grip == .food(food) }) { return }                       // a second finger on the same crate
        if let r = table.kitchen.hold(food) { match.say(.refused(r, .crate(food))) } else { touches[id]?.grip = .food(food); press(crate: food, true) }
        match.flush()
    }
    /// First tap: the crane or the bottle starts. Second tap, on whatever crate: it lets go; another crate starts right after it.
    private func tapCrate(_ food: Food, _ id: Int, _ f: Finger?) {
        let last = latched
        if let last { if match.course.letsGo(last) { table.kitchen.release(last, ago: f.map(ago) ?? 0) } else { table.kitchen.cancel(last) }; press(crate: last, false); latched = nil }
        if last != food { if let r = table.kitchen.hold(food) { match.say(.refused(r, .crate(food))) } else { latched = food; press(crate: food, true) } }
        match.flush()
    }
    private func press(crate f: Food, _ on: Bool) { match.kitchen.press(f, on); match.say(.touch(.crate(f), on)) }
    private func isAtWork(_ f: Food) -> Bool { table.kitchen.load?.food == f || table.kitchen.waiting?.food == f }

    /// A finger that rests on a patty guards it.
    private func guard_() { table.guarded = Set(touches.values.compactMap { if case .spot(let i) = $0.grip { i } else { nil } }) }
    /// How long ago the player saw what he reacted to.
    private func ago(_ f: Finger) -> Double {
        let late = match.stage.now - f.time
        return abs(late) < 0.1 ? max(0, late + Self.glass) : Self.glass
    }

    // MARK: Pranks

    /// Gull or fish under the finger, from the moment on in which a touch can startle them. `Defence` decides what it is worth.
    private func isIntruder(at p: CGPoint) -> Bool {
        guard let d = table.defence, d.kind == .gull || d.kind == .fish, d.outcome == nil, d.age > -0.6 else { return false }
        return match.pranks.point(.intruder).map { hypot(p.x - $0.x, p.y - $0.y) <= match.pranks.reach } ?? false
    }
    /// While he is still on his way the control under the finger comes first, else a flip of a patty would be lost.
    private var hasLanded: Bool { table.defence.map { $0.age > -0.1 } ?? false }
    private var isInked: Bool { table.defence.map { $0.kind == .ink && $0.age >= 0 } ?? false }

    // MARK: Before the bell, after the bell

    private func tooEarly(_ p: Place, _ id: Int) {
        if table.clock > -0.5, table.clock < 0 { early.append((p, id)) } else { match.say(.refused(.busy, p)) }
    }
    private func start() {
        for (p, id) in early {
            if touches[id] != nil { act(p, id: id, nil) } else if case .spot(let i) = p { table.kitchen.tap(spot: i); match.flush() }
        }
        early = []
    }
    /// The fingers may stay, but they do nothing any more; what hangs on the hook goes back into its crate.
    private func letGo() {
        for (id, t) in touches {
            touches[id]?.grip = .idle
            switch t.grip {
            case .food(let f): table.kitchen.cancel(f); press(crate: f, false)
            case .spot(let i): match.say(.touch(.spot(i), false))
            case .float(let i): match.say(.touch(.float(i), false))
            case .burger: match.say(.touch(.burgerTop, false))
            case .bell: match.say(.touch(.bell, false))
            case .menu: touches[id]?.grip = .menu
            default: break
            }
        }
        if let l = latched { table.kitchen.cancel(l); press(crate: l, false); latched = nil }
        table.guarded = []; match.flush()
    }
}

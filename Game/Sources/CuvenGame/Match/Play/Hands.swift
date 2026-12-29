import CuvenCore
import SpriteKit

/// The fingers on the match screen. A touch belongs to the control it came down on until it lifts, and it has exactly one outcome.
/// Griddle and bell act when the finger lands, floats, burger and menu when it lifts, crates and bottles work for as long as it stays.
/// Everything is carried out in the moment of the touch and not with the next picture; both thumbs are independent of each other.
final class Hands {
    private enum Grip: Equatable {
        case spot(Int), float(Int), food(Food), burger, bell, menu
        /// Has hit the gull or the fish.
        case intruder
        /// Rubs ink off the glass.
        case wipe
        /// There is ink on the glass: the next moments show whether the finger wants to wipe or to press.
        case unsure
        /// Came down on nothing, or its thing is done. It still counts as a finger that holds on.
        case idle
    }
    private struct Touch {
        var grip: Grip, finger: Finger
        /// Has slid away from its float, or came down on a crate through the ink and may still want to wipe.
        var isOff = false, isInky = false
        /// Has hit the thief already; the crate that was asked for last while it slid.
        var hasHit = false, asked: Food?
        /// The other crate on which it has come to rest, where exactly, and since when.
        var over: (food: Food, at: CGPoint, since: Double)?
    }

    /// How long a touch on inked glass may wait, and how far it has to move to be a wipe.
    private static let patience = 0.12, wipe: CGFloat = 12
    /// A finger that comes to another crate so soon and rests there so long has corrected itself. One that only passes over it carries its thing to the bun.
    private static let slip = 0.45, rest = 0.1, still: CGFloat = 7
    /// A finger that moves up so far has thrown.
    private static let flick = 0.5, far: CGFloat = 24
    /// So long after a hit the place around the thief is dead: the second tap of a double tap shall not reach the food under him.
    private static let echo = 0.35
    /// So long after gull or fish have left through my finger taps on burger and meat do nothing: whoever has just drummed on the animal would take his burger apart.
    private static let drum = 0.8
    /// A finger that has been down for so long only rests there.
    private static let rests = 1.5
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
    /// Where the thief was hit and for how long that place is dead. Seconds until the burger can be taken apart again after wave and fish.
    private var dead = (at: CGPoint.zero, kind: Prank.gull, left: 0.0), locked = 0.0
    /// Seconds in which the fingers may still drum on an animal that is gone.
    private var drumming = 0.0
    /// False before the bell, in the lesson between two steps, and after the end.
    var isOpen = false { didSet { if isOpen, !oldValue { start() } else if !isOpen, oldValue { letGo() } } }

    init(_ m: MatchScreen) { match = m }

    func layout() {
        // the drawn bell reaches higher than its box: every bit of the brass rings
        let l = table.layout, b = l.bell, up = 0.42 * b.h + (l.isRegular ? 2 : 14), bell = Box(b.x, b.y - up, b.w, b.h + up)
        controls = l.spots.enumerated().map { (.spot($0.offset), $0.element) } + l.tokens.enumerated().map { (.float($0.offset), $0.element) }
            + zip(Food.crates, l.crates).map { (.crate($0), $1) } + [(.bell, bell), (.burgerTop, l.burger), (.menu, l.menu)]
    }
    /// Fingers that hold on when the big wave comes. A tap is enough for players who do not want to hold.
    var holding: Int { touches.count + (match.flow.profile.tapsTwice && (latched != nil || sinceTap < 0.7) ? 1 : 0) }

    /// Nobody is at work: no finger is down, or what is down only rests there.
    var isFree: Bool {
        latched == nil && touches.values.allSatisfy { t in if case .food = t.grip { false } else { match.stage.now - t.finger.time > Self.rests } }
    }
    /// Gull or fish have been sent home.
    func beat(_ p: Prank) { if p == .gull || p == .fish { drumming = Self.drum } }

    // MARK: From the glass

    func touch(_ f: Finger) {
        switch f.phase {
        case .down: down(f)
        case .move: moved(f)
        case .up, .cancel: up(f)
        }
    }
    func update(_ dt: Double) {
        sinceTap += dt; dead.left -= dt; drumming -= dt; locked = isRaided ? Self.echo : locked - dt
        for (id, t) in touches where t.grip == .unsure && match.stage.now - t.finger.time > Self.patience { press(at: t.finger.start, id: id, t.finger) }
        if latched != nil, table.kitchen.load == nil, table.kitchen.waiting == nil { press(crate: latched!, false); latched = nil }
        for (id, t) in touches { if case .food(let old) = t.grip, let o = t.over, match.stage.now - o.since >= Self.rest { swap(id, old, for: o.food) } }
        for (id, t) in touches { if case .food(let f) = t.grip, !isAtWork(f) { touches[id]?.grip = .idle; press(crate: f, false) } }
    }

    private func down(_ f: Finger) {
        guard touches.count < Self.most else { return }
        touches[f.id] = Touch(grip: .idle, finger: f); sinceTap = 0
        let place = control(at: f.point)
        if place == .menu { hold(.menu, .menu, f.id); return }
        if dead.left > 0, distance(f.point, dead.at) <= match.pranks.reach { again(f.point); return }
        if isIntruder(at: f.point), hasLanded || isHisBody(f.point) || hides(place, at: f.point) || !isOnControl(f.point) { hit(f); return }
        if isDeaf(place) { again(f.point); return }
        if isInked, place != .bell {
            if case .crate? = place, !match.flow.profile.tapsTwice { touches[f.id]?.isInky = true } else { touches[f.id]?.grip = .unsure; return }
        }
        press(at: f.point, id: f.id, f)
    }
    private func moved(_ f: Finger) {
        guard var t = touches[f.id] else { return }
        let last = t.finger.point; t.finger.point = f.point; touches[f.id] = t
        switch t.grip {
        case .unsure: if f.travel >= Self.wipe { startWipe(f) }
        case .wipe: match.rub(from: last, to: f.point)
        case .idle: if isNear, isIntruder(at: f.point) { hit(f) } else if isInked, f.travel >= Self.wipe { startWipe(f) }
        case .intruder: if !isIntruder(at: f.point) { touches[f.id]?.grip = .idle }          // it can hit him again when it comes back
        case .float(let i): slide(f, box: table.layout.tokens[i], .float(i))
        case .menu: slide(f, box: table.layout.menu, .menu)
        case .food(let food):
            if t.isInky, f.age < Self.patience, f.travel >= Self.wipe { table.kitchen.cancel(food); press(crate: food, false); match.flush(); startWipe(f) } else { passes(f, from: food) }
        case .spot, .bell, .burger: if !t.hasHit, hasLanded, f.travel >= Self.far, isIntruder(at: f.point) { touches[f.id]?.grip = .idle; release(t.grip); hit(f) }
        }
    }
    private func startWipe(_ f: Finger) { touches[f.id]?.grip = .wipe; match.rub(from: f.start, to: f.point) }
    /// A finger that slides away from a float or the menu has changed its mind; it may come back.
    private func slide(_ f: Finger, box: Box, _ p: Place) {
        let off = isFar(f, box) && !isFlick(f)
        guard off != touches[f.id]?.isOff else { return }
        touches[f.id]?.isOff = off; match.say(.touch(p, !off)); if off { match.services.play("pick_2", volume: 0.3, rate: 1, pan: 0) }
    }
    /// The finger that holds one thing moves over the crate of another one. Only when it stops there it means that one.
    private func passes(_ f: Finger, from old: Food) {
        guard let new = crate(at: f.point), new != old, new != touches[f.id]?.asked else { touches[f.id]?.over = nil; return }
        if let o = touches[f.id]?.over, o.food == new, distance(o.at, f.point) <= Self.still { return }
        touches[f.id]?.over = f.age < Self.slip ? (new, f.point, match.stage.now) : nil
    }
    /// The wrong crate, and the thumb has noticed it at once: the first thing flies home, the crane fetches the right one.
    private func swap(_ id: Int, _ old: Food, for new: Food) {
        touches[id]?.asked = new; touches[id]?.over = nil
        guard match.course.allows(.crate(new)) else { return }
        table.kitchen.cancel(old); press(crate: old, false); touches[id]?.grip = .idle; holdCrate(new, id)
    }
    private func crate(at p: CGPoint) -> Food? {
        for (place, box) in controls { if case .crate(let food) = place, box.inset(8).distance(Double(p.x), Double(table.window.height - p.y)) <= 0 { return food } }
        return nil
    }
    private func isFar(_ f: Finger, _ box: Box) -> Bool { box.distance(Double(f.point.x), Double(table.window.height - f.point.y)) > 40 }
    private func isFlick(_ f: Finger) -> Bool { f.age < Self.flick && f.point.y - f.start.y >= Self.far }

    private func up(_ f: Finger) {
        guard let t = touches.removeValue(forKey: f.id) else { return }
        let real = f.phase == .up
        switch t.grip {
        case .unsure where real:                                                    // a short tap through the ink
            touches[f.id] = Touch(grip: .idle, finger: f); press(at: f.start, id: f.id, f); up(f)
        case .float(let i):
            if !t.isOff { release(t.grip) }
            if real, !isFar(f, table.layout.tokens[i]) || isFlick(f) { match.throwFloat(i) }
        case .food(let food):
            if real, match.course.letsGo(food) { table.kitchen.release(food, ago: ago(f)) } else { table.kitchen.cancel(food) }
            press(crate: food, false); match.flush()
        case .burger: release(t.grip); if real, f.age < 0.35, f.travel < 16, !isBurgerSafe { tapBurger() }
        case .menu: if !t.isOff { release(t.grip); if real { match.openMenu() } }
        default: release(t.grip)
        }
    }
    /// The control is free again and springs back.
    private func release(_ g: Grip) {
        switch g {
        case .spot(let i): guard_(); match.say(.touch(.spot(i), false))
        case .float(let i): match.say(.touch(.float(i), false))
        case .burger: match.say(.touch(.burgerTop, false))
        case .bell: match.say(.touch(.bell, false))
        case .menu: match.say(.touch(.menu, false))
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
        let place = control(at: p); touches[id]?.grip = .idle
        if let l = latched, isOpen, place == .burgerTop || place == nil && Double(table.window.height - p.y) > table.layout.counterTop { drop(l, f); match.flush(); return }
        guard let place else { return match.nothing(at: p) }
        guard isOpen else { return tooEarly(place, id) }
        if place == .burgerTop, isBurgerSafe { return }                                          // it holds against the wave
        guard match.course.allows(place) else { return match.say(.refused(table.isLesson ? .nothing : .busy, place)) }
        act(place, id: id, f)
    }
    private func act(_ place: Place, id: Int, _ f: Finger?) {
        switch place {
        case .spot(let i): hold(.spot(i), place, id); guard_(); tap(i)
        case .float(let i): hold(.float(i), place, id); if table.arePranksOver { match.say(.refused(.busy, place)) } else if !table.floats[i].isFull { match.say(.refused(.notYet, place)) }
        case .crate(let food): match.flow.profile.tapsTwice ? tapCrate(food, id, f) : holdCrate(food, id)
        case .bell: hold(.bell, .bell, id); match.ring()
        case .burgerTop: hold(.burger, .burgerTop, id)
        default: break
        }
    }
    private func hold(_ g: Grip, _ p: Place, _ id: Int) { touches[id]?.grip = g; match.say(.touch(p, true)) }
    private func tap(_ i: Int) { if let r = table.kitchen.tap(spot: i) { match.say(.refused(r, .spot(i))) }; match.flush() }
    /// The last thing comes off again. A burger that is finished and right has nothing to take off: whoever taps it wants to serve it.
    private func tapBurger() {
        let k = table.kitchen
        if k.isComplete, k.layers.allSatisfy(\.isRight) { match.say(.touch(.bell, true)); match.ring(); match.say(.touch(.bell, false)); return }
        if let r = table.kitchen.undo() { match.say(.refused(r, .burgerTop)) }; match.flush()
    }
    private func holdCrate(_ food: Food, _ id: Int) {
        if touches.values.contains(where: { $0.grip == .food(food) }) { return }          // a second finger on the same crate
        guard let r = table.kitchen.hold(food) else { touches[id]?.grip = .food(food); press(crate: food, true); return match.flush() }
        match.say(.refused(r, .crate(food))); match.flush()
    }
    /// First tap: the crane or the bottle starts. Second tap, on whatever crate: it lets go; another crate starts right after it.
    private func tapCrate(_ food: Food, _ id: Int, _ f: Finger?) {
        let last = latched; if let last { drop(last, f) }
        if last != food { if let r = table.kitchen.hold(food) { match.say(.refused(r, .crate(food))) } else { latched = food; press(crate: food, true) } }
        match.flush()
    }
    private func drop(_ food: Food, _ f: Finger?) {
        if match.course.letsGo(food) { table.kitchen.release(food, ago: f.map(ago) ?? 0) } else { table.kitchen.cancel(food) }
        press(crate: food, false); latched = nil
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

    private func distance(_ a: CGPoint, _ b: CGPoint) -> CGFloat { hypot(a.x - b.x, a.y - b.y) }
    /// Points from the middle of gull or fish to the finger, as soon as they have left the other shop. `Defence` decides what a touch is worth.
    private func toHim(_ p: CGPoint) -> CGFloat? {
        guard let d = table.defence, d.kind == .gull || d.kind == .fish, d.outcome == nil else { return nil }
        return match.pranks.point(.intruder).map { distance(p, $0) }
    }
    private func isIntruder(at p: CGPoint) -> Bool { toHim(p).map { $0 <= match.pranks.reach } ?? false }
    /// He is about to land: from now on a finger that slides over him means him.
    private var isNear: Bool { (table.defence?.age ?? -1) > -0.6 }
    /// Nobody can miss what he aims at when he taps the thief himself, whatever lies under him.
    private func isHisBody(_ p: CGPoint) -> Bool { (table.defence?.age ?? -1) > -0.45 && toHim(p).map { $0 <= match.pranks.reach * 0.6 } ?? false }
    /// He flies in front of the medal that waits for a tap: what one sees there is him, and nobody throws a prank at a medal he cannot see.
    private func hides(_ place: Place?, at p: CGPoint) -> Bool {
        guard case .float? = place, (table.defence?.age ?? -9) > -0.9 else { return false }
        return toHim(p).map { $0 <= match.pranks.reach * 0.85 } ?? false
    }
    /// While he is still on his way the control beside him comes first, else a flip of a patty would be lost.
    private var hasLanded: Bool { table.defence.map { $0.age > -Double(table.kitchen.rules.pranks.early) / 1000 } ?? false }
    private var isInked: Bool { table.defence.map { $0.kind == .ink && $0.age >= 0 } ?? false }
    /// Wave or fish are coming: fingers on the burger hold on or hit, and none of them takes it apart.
    private var isRaided: Bool { table.defence.map { ($0.kind == .wave || $0.kind == .fish) && $0.age > -0.6 && $0.outcome == nil } ?? false }
    private var isBurgerSafe: Bool { isRaided || locked > 0 || drumming > 0 }
    /// Burger and meat, right after the animal that sat there has gone.
    private func isDeaf(_ p: Place?) -> Bool {
        guard drumming > 0 else { return false }
        if case .spot(let i)? = p { return table.kitchen.spots[i] != nil }
        return p == .burgerTop
    }

    private func hit(_ f: Finger) {
        touches[f.id]?.grip = .intruder; touches[f.id]?.hasHit = true
        if let d = table.defence, hasLanded, !d.isStartled, let p = match.pranks.point(.intruder) { dead = (p, d.kind, Self.echo + max(0, -d.age)) }
        match.hit()
    }
    /// One tap more than he needed.
    private func again(_ p: CGPoint) {
        table.fx.burst(dead.kind == .fish ? .water : .feathers, at: p, power: 0.5, inFront: true)
        match.services.play("puff", volume: 0.3, rate: 1.2, pan: 0); match.services.feel(.soft)
    }

    // MARK: Before the bell, after the bell

    private func tooEarly(_ p: Place, _ id: Int) {
        if table.clock > -0.5, table.clock < 0 { early.append((p, id)) } else { match.say(.refused(.busy, p)) }
    }
    private func start() {
        for (p, id) in early {
            if touches[id] != nil { act(p, id: id, nil) } else if case .spot(let i) = p { tap(i) }
        }
        early = []
    }
    /// The fingers may stay, but they do nothing any more; what hangs on the hook goes back into its crate.
    private func letGo() {
        for (id, t) in touches where t.grip != .menu {
            touches[id]?.grip = .idle
            if case .food(let f) = t.grip { table.kitchen.cancel(f); press(crate: f, false) } else { release(t.grip) }
        }
        if let l = latched { table.kitchen.cancel(l); press(crate: l, false); latched = nil }
        table.guarded = []; match.flush()
    }
}

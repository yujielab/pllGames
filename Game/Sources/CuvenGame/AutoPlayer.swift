import CuvenCore
import SpriteKit

/// Development only: a player with two thumbs that cooks whole matches, for films and long runs on the simulator. It looks at the same table as the
/// pictures do, needs time to see something and to move, and misses the middle a little. `skill` 0...1.
/// (The browser has its own one, Preview/web/bot.js, which touches the glass itself.)
public final class AutoPlayer {
    private enum Step { case pause(Double), go(() -> CGPoint?), down, up, slide(() -> CGPoint?, Double), until(Double, () -> Bool) }
    private final class Thumb {
        var at: CGPoint, finger: Finger?, steps: [Step] = [], since: Double?, target: CGPoint?, from = CGPoint.zero
        init(_ p: CGPoint) { at = p }
    }
    private unowned let stage: Stage
    private let skill: Double, slow: Double, aim: Double
    private var thumbs: [Thumb], seen: [String: Double] = [:], dice: Dice, number = 9000

    public init(_ stage: Stage, skill: Double = 0.8, seed: Int = 1) {
        self.stage = stage; self.skill = skill; slow = 1 + (1 - skill) * 1.6; aim = 4 + (1 - skill) * 9; dice = Dice(seed: UInt32(truncatingIfNeeded: seed))
        thumbs = [Thumb(CGPoint(x: stage.window.width * 0.2, y: 120)), Thumb(CGPoint(x: stage.window.width * 0.8, y: 120))]
    }
    /// Plays from now on, whenever a match runs.
    public func play() { stage.run(.customAction(withDuration: 1e6) { [weak self] _, _ in self?.tick() }, withKey: "auto player") }

    private var match: MatchScreen? { stage.screen as? MatchScreen }
    private var table: Table! { match?.table }
    private func random() -> Double { dice.unit() }

    private func tick() {
        guard let m = match, let t = m.table, m.course.isRunning, !t.isPaused, stage.sheets.isEmpty, stage.isAtRest else { for h in thumbs { lift(h, .cancel); h.steps = [] }; seen = [:]; return }
        for (i, h) in thumbs.enumerated() {
            if h.steps.isEmpty, !t.kitchen.isStunned { h.steps = i == 0 ? left(t, h) : right(t, h) }
            while let s = h.steps.first, run(s, h) { h.steps.removeFirst(); h.since = nil }
        }
    }

    // MARK: Moving a thumb

    /// True when the step is done.
    private func run(_ s: Step, _ h: Thumb) -> Bool {
        let start = h.since ?? stage.time, t = stage.time - start; if h.since == nil { h.since = start; h.target = nil; h.from = h.at }
        switch s {
        case .pause(let d): return t >= d
        case .go(let place):
            guard let p = h.target ?? place().map({ CGPoint(x: $0.x + (random() - 0.5) * aim, y: $0.y + (random() - 0.5) * aim) }) else { h.steps = [.pause(0)]; return true }
            h.target = p
            guard t >= (0.07 + 0.055 * log2(Double(hypot(p.x - h.from.x, p.y - h.from.y)) / 40 + 1)) * slow else { return false }
            h.at = p; return true
        case .down: touch(h, .down); return true
        case .up: lift(h, .up); return true
        case .slide(let place, let d):
            guard let p = h.target ?? place() else { return true }
            h.target = p; let k = min(1, t / d); h.at = CGPoint(x: h.from.x + (p.x - h.from.x) * k, y: h.from.y + (p.y - h.from.y) * k); touch(h, .move); return k >= 1
        case .until(let limit, let done): return t >= limit || done()
        }
    }
    private func touch(_ h: Thumb, _ phase: Finger.Phase) {
        var f: Finger
        if phase == .down { number += 1; f = Finger(id: number, phase: .down, point: h.at, start: h.at, step: .zero, age: 0, time: stage.now) } else {
            guard let old = h.finger else { return }
            f = old; f.phase = phase; f.step = CGVector(dx: h.at.x - old.point.x, dy: h.at.y - old.point.y); f.point = h.at; f.age += stage.now - old.time; f.time = stage.now
        }
        h.finger = f.isOver ? nil : f; stage.screen?.touch(f)
    }
    private func lift(_ h: Thumb, _ phase: Finger.Phase) { if h.finger != nil { touch(h, phase) } }
    private func tap(_ place: @escaping () -> CGPoint?) -> [Step] { [.go(place), .down, .pause(0.07), .up] }

    // MARK: What to do next

    /// True as soon as `on` has been true for as long as a person needs to notice it and decide.
    private func noticed(_ what: String, _ on: Bool, _ time: Double = 0.24) -> Bool {
        guard on else { seen[what] = nil; return false }
        let at = seen[what] ?? stage.time + time * slow * (0.8 + 0.4 * random()); seen[what] = at; return stage.time >= at
    }
    private func left(_ t: Table, _ h: Thumb) -> [Step] {
        if let d = t.defence, d.outcome == nil {
            if noticed("intruder", d.age >= 0 && (d.kind == .gull || d.kind == .fish), 0.3) { return tap { [weak self] in self?.match?.pranks.point(.intruder) } }
            if noticed("wave", d.kind == .wave && d.age > -0.5, 0.3) { return [.go { [weak self] in self.map { $0.table.middle($0.table.layout.burger) } }, .down, .until(3) { [weak self] in self?.match?.table.defence?.kind != .wave || self?.match?.table.defence?.outcome != nil }, .pause(0.1), .up] }
        } else { seen["intruder"] = nil; seen["wave"] = nil }
        let k = t.kitchen
        for i in k.spots.indices {
            let ripe = k.spots[i].map { ($0.stage == .first || $0.stage == .second) && k.flag(i) >= 1 - (1 - skill) * 0.12 } ?? false
            if noticed("spot \(i) \(k.spots[i].map { "\($0.stage)" } ?? "")", ripe, 0.12), !(k.spots[i]?.stage == .second && k.tray.count >= 3 && k.wanted != .patty) { return tap { t.point(.spot(i)) } }
        }
        if !t.arePranksOver { for i in t.floats.indices where noticed("float \(i)", t.floats[i].isFull, 0.8) { return tap { t.point(.float(i)) } } }
        let rest = (k.order?.layers.dropFirst(k.done) ?? []) + (t.next?.layers ?? []), need = rest.filter { $0 == .patty }.count + 1, have = k.spots.filter { $0 != nil }.count + k.tray.count
        if let free = k.spots.firstIndex(where: { $0 == nil }), noticed("raw", have < need, 0.2) { return tap { t.point(.spot(free)) } }
        return []
    }
    private func right(_ t: Table, _ h: Thumb) -> [Step] {
        let k = t.kitchen
        if noticed("ink", t.defence.map { $0.kind == .ink && $0.age >= 0 && $0.ink > 0.05 } ?? false, 0.3) {
            let w = t.window; func at(_ i: Int) -> CGPoint { CGPoint(x: w.width * (i % 2 == 0 ? 0.3 : 0.72), y: w.height * (0.75 - 0.6 * (Double(i) * 0.13).truncatingRemainder(dividingBy: 1))) }
            return [.go { at(0) }, .down] + (1 ... 6).map { i in .slide({ at(i) }, 0.16 * slow) } + [.up]
        }
        if noticed("done \(t.number)", k.isComplete, 0.16) { return tap { t.point(.bell) } }
        guard let food = k.wanted, food != .patty, k.load == nil, !k.isComplete, noticed("want \(t.number) \(k.done)", true, 0.14) else { return [] }
        let good = 6 + (1 - skill) * 22 * random(), enough = 0.97 - (1 - skill) * 0.5 * random(); var was: Double?
        return [.go { t.point(.crate(food)) }, .down, .until(3.5) { [weak self] in
            guard let l = self?.match?.table.kitchen.load, l.food == food else { return false }
            if l.stage == .squeezing { return l.amount >= enough }
            guard l.stage == .hanging else { return false }
            defer { was = l.offset }
            return was.map { abs(l.offset) <= good || $0 * l.offset < 0 } ?? false
        }, .up, .pause(0.05)]
    }
}

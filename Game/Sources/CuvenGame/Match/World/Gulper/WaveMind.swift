import SpriteKit

/// What the big wave thinks of while it has nothing in its mouth: where it looks, how hungry it is, whose shop it leans over.
final class WaveMind {
    /// The most interesting thing in the bay, in its units. nil = it looks where it likes.
    var watched: CGPoint?
    /// My burger is so far finished, 0 ... 1.
    var appetite = 0.0
    private let body: Gulper, acting: WaveActing, breath: WaveBreath
    private var mood: WaveFace.Mood?, moodLeft = 0.0, spot = CGPoint(x: 0, y: 90), stay = 1.2, nextBit = 4.0, growl = 9.0, sulked = 0.0, drips = 0.0, pokes: [Double] = [], time = 0.0, poke: CGPoint?

    init(_ b: Gulper, _ a: WaveActing, _ c: WaveBreath) { body = b; acting = a; breath = c; a.settled = { [weak self] in self?.feel($0, for: 1.3) } }

    /// A face for a while.
    func feel(_ m: WaveFace.Mood, for s: Double) { mood = m; moodLeft = s }

    /// A finger: it squints at it and gurgles; in the eye it hurts; three times in two seconds and it hiccups.
    func poked(at p: CGPoint, eyes: CGPoint, scale: CGFloat) {
        pokes = pokes.filter { time - $0 < 2 } + [time]
        guard acting.isIdle else { return }
        if pokes.count > 2 { pokes = []; acting.hiccup(); return }
        if hypot(p.x - eyes.x, p.y - eyes.y) < 80 * scale { body.face.shut(hard: true); feel(.cross, for: 0.9); body.lean.velocity += 1.1 } else { feel(.squints, for: 0.9); body.stretch.velocity -= 2.6; acting.play("gulp_2", 0.5) }
        poke = p; stay = 0.9
    }

    /// `eyes` = the point between its eyes in the bay, `tide` as the water shows it.
    func update(_ dt: Double, eyes: CGPoint, scale: CGFloat, tide: Double, isHighTide: Bool, isCalm: Bool) {
        time += dt; moodLeft -= dt; stay -= dt; growl += dt; if stay <= 0 { poke = nil; wander(eyes, tide) }
        let p = poke ?? watched ?? spot, v = CGPoint(x: (p.x - eyes.x) / (230 * scale), y: (p.y - eyes.y) / (230 * scale)); body.face.gaze = v
        guard acting.isFree else { return }
        let isHungry = growl < 3.2, face = body.face
        face.mood = moodLeft > 0 ? mood ?? .calm : isHungry ? .sad : appetite > 0.72 ? .eager : abs(tide) > 0.62 ? .sly : .calm
        face.appetite = max(appetite, isHighTide ? 0.8 : 0, abs(tide) > 0.62 ? 0.7 : 0); face.delight = 1 + 0.28 * Ease.ramp(appetite, 0.5, 1)
        body.lean.goal = isCalm ? 0 : -0.05 * Ease.ramp(abs(tide), 0.4, 0.9) - 0.02 * appetite; body.stretch.goal = isCalm ? 1 : 1 + 0.03 * appetite; body.tremble = growl < 1.3 && !isCalm ? 0.8 : 0
        bits(dt, eyes, tide)
        drips -= dt; if face.appetite > 0.75, drips <= 0 { drips = .random(in: 1.1 ... 2.4); breath.drools(at: breath.mouth(ahead: 30, up: -106)) }
    }
    /// The next thing it looks at: the rival's cook, my board, the player, the sky.
    private func wander(_ e: CGPoint, _ tide: Double) {
        stay = .random(in: 0.5 ... 2.3)
        let mine = CGPoint(x: e.x - 60, y: e.y - 420), his = CGPoint(x: 10, y: 90), player = CGPoint(x: e.x + 8, y: e.y - 26), sky = CGPoint(x: e.x + .random(in: -260 ... 260), y: e.y + 240)
        spot = switch Double.random(in: 0 ... 1) { case ..<(0.3 + 0.2 * appetite): mine; case ..<0.62: his; case ..<0.86: player; default: sky }
        if tide < -0.6, Bool.random() { spot = player }
    }
    /// Little things it does by itself now and then.
    private func bits(_ dt: Double, _ e: CGPoint, _ tide: Double) {
        if acting.hunger > 12, sulked <= 0 {
            sulked = 11; growl = 0; acting.play("rumble", 0.7); spot = CGPoint(x: 10, y: 90); stay = 1.6                    // first at him, then at me
        }
        sulked -= dt; if growl > 1.6, growl - dt <= 1.6 { spot = CGPoint(x: e.x - 40, y: e.y - 420); stay = 1.6 }
        nextBit -= dt; guard nextBit <= 0, growl > 3.2 else { return }
        nextBit = .random(in: 5 ... 9)
        if tide < -0.5 { acting.pull(.grin, for: 1.1, jump: 0.9) } else if tide > 0.5 || appetite > 0.5 || Bool.random() { body.face.licks(); acting.play("slurp", 0.25) } else { spot = CGPoint(x: e.x + 8, y: e.y - 26); stay = 1.4; feel(.sly, for: 1.4) }
    }
}

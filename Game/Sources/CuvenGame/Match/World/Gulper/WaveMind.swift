import SpriteKit

/// What the big wave thinks of while it has nothing in its mouth: where it looks, how much it wants the next burger, whose shop it leans over. Before the bell it sleeps.
final class WaveMind {
    /// What it can see of the match. Points in the units of the bay.
    struct View {
        /// The point between its eyes, and its scale.
        var eyes = CGPoint.zero, scale: CGFloat = 1
        /// Left and right edge of the window as the camera shows it, 20 points inside.
        var sides = -9999.0 ... 9999
        /// The water as the picture shows it.
        var tide = 0.0, isHighTide = false, isCalm = false
        /// How far the burger on my board and the one on his are finished, 0 ... 1, and where mine lies.
        var mine = 0.0, his = 0.0, board = CGPoint.zero
        /// Seconds since the opening bell, negative before it, and until the last one. `isAgain` = not the first match: it knows what comes and is awake already.
        var clock = 0.0, left = 180.0, isAgain = false
        /// The way it looks when it rolls to the rival.
        var toRival = 1.0
        /// The water as it has been counted: at 1 and -1 it knows whom it will eat.
        var fate = 0.0
        /// Where the ticket of the golden order hangs, as long as nobody has won it.
        var gold: CGPoint?
        /// The player looks out of the picture from here.
        var player: CGPoint { CGPoint(x: eyes.x + 8, y: eyes.y - 26) }
    }
    /// The most interesting thing in the bay, in its units. nil = it looks where it likes.
    var watched: CGPoint?
    /// Before the bell it is turned away from the shop, with a bubble at its nose.
    private(set) var isWaiting = false
    let count = WaveCount()
    /// In the lesson a burger wakes it long before the bell: at the first smell of it the bubble bursts, and its mouth is free for the first great gulp.
    private var isAwake = false
    private static let smells = -2.72
    private let body: Gulper, acting: WaveActing, breath: WaveBreath
    private var mood: WaveFace.Mood?, moodLeft = 0.0, spot = CGPoint(x: 0, y: 90), stay = 1.2, nextBit = 4.0, growl = 9.0, sulked = 0.0, drips = 0.0, pokes: [Double] = [], time = 0.0, poke: CGPoint?
    private var old = (mine: 0.0, his: 0.0), isAtMine = false, snores = 0.0, tick = 0, prey = 0.0, wants = 0.0, flood = 0.0
    /// Where his burger lies, and from how far on the water has a direction.
    private static let window = CGPoint(x: 10, y: 90), side = 0.25

    init(_ b: Gulper, _ a: WaveActing, _ c: WaveBreath) { body = b; acting = a; breath = c; a.settled = { [weak self] in self?.feel($0, for: $1) } }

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

    func update(_ dt: Double, _ v: View) {
        time += dt; moodLeft -= dt; stay -= dt; growl += dt
        count.update(dt); if waits(dt, v) { return }
        if stares(dt, v) { return }
        // a new layer lies on a bun: it looks there at once
        if v.mine > old.mine + 0.01 { spot = v.board; isAtMine = true; stay = 0.75 } else if v.his > old.his + 0.01 { spot = Self.window; isAtMine = false; stay = 0.75 }
        old = (v.mine, v.his); let want = v.isHighTide ? 5 : max(Self.want(max(v.mine, v.his)), v.clock < 6 ? 2 : 0)
        if stay <= 0 { poke = nil; wander(v, want) }
        counts(v); wantsGold(dt, v); grins(dt, v)
        look(poke ?? watched ?? spot, v)
        guard acting.isFree else { return }
        let isHungry = growl < 3.2, face = body.face, leans = abs(v.tide) > Self.side
        face.mood = moodLeft > 0 ? mood ?? .calm : isHungry ? .sad : want == 0 ? .dozes : want == 1 ? .peeks : leans ? .sly : want > 3 ? .eager : .calm
        face.tongue = max(want - 2, leans ? 2 : 0); face.delight = 1 + 0.06 * Double(want)
        body.lean.goal = v.isCalm ? 0 : -0.06 * Ease.ramp(abs(v.tide), Self.side - 0.05, 0.75) - 0.004 * Double(want); body.stretch.goal = v.isCalm ? 1 : 0.985 + 0.012 * Double(want); body.tremble = growl < 1.3 && !v.isCalm ? 0.8 : 0
        bits(dt, v, want)
        drips -= dt; if want == 5, drips <= 0 { drips = .random(in: 0.9 ... 1.8); breath.drools(at: breath.mouth(ahead: 30, up: -106)) }
    }
    private func look(_ p: CGPoint, _ v: View) { body.face.gaze = CGPoint(x: (p.x - v.eyes.x) / (230 * v.scale), y: (p.y - v.eyes.y) / (230 * v.scale)) }

    /// How much it wants the burger that is furthest: 0 = it dozes, 1 = one eye opens, 2 = both, 3 = the tip of the tongue, 4 = the whole tongue, 5 = it drools.
    private static func want(_ done: Double) -> Int { done < 0.1 ? 0 : done < 0.35 ? 1 : done < 0.55 ? 2 : done < 0.7 ? 3 : done < 0.95 ? 4 : 5 }

    /// Before the first match of an evening it sleeps, turned away from the shop, and the countdown stands in the bubble at its nose. Later in the evening it is awake and blows the bubble on purpose. With the bell the bubble bursts. True = it still waits.
    private func waits(_ dt: Double, _ v: View) -> Bool {
        guard v.clock < 0 else {
            if isWaiting {
                isWaiting = false; if !isAwake { pops() }; isAwake = false; feel(.startled, for: 0.8); spot = v.player; stay = 1.1; body.lean.goal = 0
                if v.isCalm { body.face(v.toRival) } else { body.turn(to: v.toRival); body.hop.velocity = 480 }
            }
            return false
        }
        if !isWaiting { isWaiting = true; body.face(-v.toRival) }
        let k = v.scale, foot = CGPoint(x: v.eyes.x + 18 * body.heading * k, y: v.eyes.y - 225 * k), breath = v.isCalm ? 0 : sin(2 * .pi * v.clock)
        if count.isMute, v.clock > Self.smells { if !isAwake { isAwake = true; pops() } } else { count.show(dt, left: -v.clock, nose: CGPoint(x: foot.x + 76 * body.heading * k, y: foot.y + 158 * k), side: body.heading, size: min(1, 1.5 * k), sides: v.sides, isCalm: v.isCalm) }
        snores -= dt; if snores <= 0, !v.isAgain, v.clock > -3.7, v.clock < -1 { snores = 1.95; acting.play("snore", 0.55) }
        // the gull flies by with a burger: it smells that in its sleep
        if v.clock > -2.7, v.clock - dt <= -2.7 { body.sniffs(); acting.play("sniff", 0.5) }
        guard acting.isFree else { return true }
        let f = body.face, rests: WaveFace.Mood = v.isAgain ? .squints : .asleep
        f.mood = moodLeft > 0 ? mood ?? rests : rests; f.tongue = v.isAgain || v.clock > -2.6 && v.clock < -2.1 ? 2 : 1; body.lean.goal = v.isCalm ? 0 : 0.03; body.stretch.goal = v.isCalm ? 1 : 1 + 0.045 * breath; body.tremble = 0
        look(poke ?? (v.isAgain ? count.middle : spot), v); return true
    }
    private func pops() { count.bursts(); acting.play("pop"); acting.sprays(at: count.middle) }
    /// The water stands at the roof of somebody: it has made up its mind, and stares at the one it is going to eat. When the room takes its time it looks at the other one in between.
    private func stares(_ dt: Double, _ v: View) -> Bool {
        guard abs(v.fate) > 0.999 else { prey = 0; return false }
        guard acting.isFree else { return true }
        prey += dt; let isHis = (v.fate > 0) == (prey < 1.1 || Int(prey / 0.6) % 2 == 1), face = body.face
        if prey > 0.2, prey - dt <= 0.2 { acting.play("slurp", 0.5); face.licks() }
        face.mood = .eager; face.delight = 1.28; face.tongue = 2; body.stretch.goal = v.isCalm ? 1 : 1.05; body.lean.goal = v.isCalm ? 0 : -0.05; body.tremble = 0
        look(isHis ? Self.window : v.player, v); return true
    }
    /// The last ten seconds: one look for every tick, at the player and at him by turns.
    private func counts(_ v: View) {
        guard v.left <= 10, v.left > 0 else { return }
        let n = Int(v.left.rounded(.up)); if n != tick { tick = n; poke = nil; spot = n % 2 == 0 ? v.player : Self.window; stay = 1.2 }
        if v.left < 0.5, body.pose == .rolls { acting.pull(.full, for: 0.6, jump: 0.8) }           // it holds its breath
    }
    /// A second and a half after the horn of the high tide it grins, first at him, then at the player.
    private func grins(_ dt: Double, _ v: View) {
        flood = v.isHighTide ? flood + dt : 0; func now(_ t: Double) -> Bool { flood >= t && flood - dt < t }
        if now(1.5) { spot = Self.window; stay = 0.3; feel(.sly, for: 0.3) }
        if now(1.8) { spot = v.player; stay = 0.5; acting.pull(.grin, for: 0.4, jump: 0.9) }
    }
    /// The golden ticket: when the news are gone it gapes at it, and then it looks up at it every four seconds.
    private func wantsGold(_ dt: Double, _ v: View) {
        guard let g = v.gold else { wants = 0; return }
        let old = wants; wants += dt; guard wants > 1.35 else { return }
        if old <= 1.35 { spot = g; stay = 1.1; feel(.eager, for: 1.1); body.face.licks(); acting.play("slurp", 0.5) } else if Int(wants / 4) != Int(old / 4) { spot = g; stay = 0.8 }
    }
    /// From one board to the other, as at tennis, the quicker the hungrier it is; now and then at the shop that is losing, at the player, into the sky.
    private func wander(_ v: View, _ want: Int) {
        stay = want > 3 ? .random(in: 0.35 ... 0.8) : .random(in: 0.6 ... 1.7); isAtMine.toggle()
        let e = v.eyes, loser = v.tide > Self.side ? Self.window : v.tide < -Self.side ? v.player : v.board
        spot = switch Double.random(in: 0 ... 1) { case ..<0.62: isAtMine ? v.board : Self.window; case ..<0.78: loser; case ..<0.93: v.player; default: CGPoint(x: e.x + .random(in: -260 ... 260), y: e.y + 240) }
    }
    /// Little things it does by itself now and then.
    private func bits(_ dt: Double, _ v: View, _ want: Int) {
        let e = v.eyes
        if acting.hunger > 12, sulked <= 0, v.clock > 12 {
            sulked = 11; growl = 0; acting.play("rumble", 0.7); spot = Self.window; stay = 1.6                               // first at him, then at me
        }
        sulked -= dt; if growl > 1.6, growl - dt <= 1.6 { spot = CGPoint(x: e.x - 40, y: e.y - 420); stay = 1.6 }
        nextBit -= dt; guard nextBit <= 0, growl > 3.2, want > 1 else { return }
        nextBit = .random(in: 5 ... 9)
        if v.tide < -Self.side { acting.pull(.grin, for: 1.1, jump: 0.9) } else if v.tide > Self.side || want > 2 || Bool.random() { body.face.licks(); acting.play("slurp", 0.25) } else { spot = v.player; stay = 1.4; feel(.sly, for: 1.4) }
    }
}

import Foundation
import os
#if canImport(Accelerate)
import Accelerate
#endif

/// Adds up everything that is heard, sample by sample, on the thread of the loudspeaker: effects, loops, music and what they do to each other.
/// The game only leaves notes for it and never waits. Apple's players make the picture wait instead: 10 ms for every single effect, 170 ms for a piece of music.
/// Nothing in `render` may take memory, wait for a lock or call the system: the loudspeaker does not wait either.
nonisolated final class Mixer: @unchecked Sendable {
    /// A recording in memory, 16 bits a sample.
    nonisolated struct Tape: @unchecked Sendable { var samples: UnsafeMutablePointer<Int16>?, count = 0, channels = 1, rate = 44100.0 }
    nonisolated struct Hit: Sendable { let tape: Tape, volume: Float, rate: Float, pan: Float }
    nonisolated struct Endless: Sendable { let tape: Tape; var volume: Float, rate: Float }
    /// `index` = its place on the shelf.
    nonisolated struct Piece: Sendable { let index: Int, level: Float; var isLoop: Bool }
    /// What the band is to play. `zero` = the moment of the first note by `CACurrentMediaTime`, nil = as soon as it is there.
    nonisolated struct Tune: Sendable { var id = 0, first: Piece?, next: Piece?, zero: Double?, fade = 0.2 }

    static let rate = 48000.0
    /// Effects and loops before and behind the limiter: in the fullest second of a match everything together just stays below full level.
    private static let before: Float = 0.89, behind: Float = 0.8

    // MARK: Notes of the game

    private nonisolated struct Inbox: Sendable {
        var hits: [Hit] = [], loops: [Endless] = [], tune = Tune(), shelf = [Tape](repeating: Tape(), count: 16), ready = [Int](repeating: 0, count: 16)
        var sound: Float = 1, music: Float = 1, others = false, duckedUntil = 0.0, hushedUntil = 0.0
        /// The way back: up to which moment the loudspeaker has been served, and which pieces it still has in its hands.
        var heard = -1.0, held: UInt32 = 0
    }
    private let inbox = OSAllocatedUnfairLock(initialState: Inbox())

    /// Somebody has divided by zero: one sample that is no number would silence everything behind it.
    private static func sane(_ x: Float) -> Float { x > 0 ? min(x, 4) : 0 }
    func hit(_ h: Hit) { inbox.withLock { if $0.hits.count < 64, h.volume > 0 { $0.hits.append(h) } } }
    func add(loop: Endless) -> Int { inbox.withLock { $0.loops.append(loop); return $0.loops.count - 1 } }
    func loop(_ k: Int, volume: Float, rate: Float) { inbox.withLock { $0.loops[k].volume = volume; $0.loops[k].rate = rate } }
    func play(_ first: Piece?, then next: Piece?, zero: Double?, fade: Double) { inbox.withLock { $0.tune = Tune(id: $0.tune.id + 1, first: first, next: next, zero: zero.flatMap { $0.isFinite ? $0 : nil }, fade: fade) } }
    func set(sound: Float, music: Float) { inbox.withLock { $0.sound = sound; $0.music = music } }
    /// Another app plays music: ours gives way.
    func set(others: Bool) { inbox.withLock { $0.others = others } }
    /// The music steps back while a signal speaks.
    func duck(until t: Double) { inbox.withLock { $0.duckedUntil = max($0.duckedUntil, t) } }
    /// The whole game holds its breath.
    func hush(until t: Double) { inbox.withLock { $0.hushedUntil = max($0.hushedUntil, t) } }
    /// A piece on the shelf, of which the first `ready` moments can be played already.
    func put(_ t: Tape, at index: Int, ready: Int) { inbox.withLock { $0.shelf[index] = t; $0.ready[index] = ready } }
    /// The memory of a piece that nobody plays any more, nil while somebody does.
    func takeBack(_ index: Int) -> Tape? {
        inbox.withLock {
            guard $0.held & 1 << UInt32(index) == 0, $0.tune.first?.index != index, $0.tune.next?.index != index, $0.shelf[index].samples != nil else { return nil }
            let t = $0.shelf[index]; $0.shelf[index].samples = nil; $0.ready[index] = 0
            return t
        }
    }
    var heard: Double { inbox.withLock { $0.heard } }

    // MARK: The thread of the loudspeaker

    private typealias Line = UnsafeMutablePointer<Float>
    private static func line(_ n: Int) -> Line { let l = Line.allocate(capacity: n); l.initialize(repeating: 0, count: n); return l }
    private static func row<T>(_ n: Int, _ x: T) -> UnsafeMutablePointer<T> { let l = UnsafeMutablePointer<T>.allocate(capacity: n); l.initialize(repeating: x, count: n); return l }

    /// Goes to its goal in a straight line.
    private nonisolated struct Fader {
        var now: Float = 1, goal: Float = 1, slope: Float = 0
        mutating func aim(_ g: Float, in seconds: Double) { guard g != goal else { return }; goal = g; slope = (g - now) / Float(max(1, seconds * Mixer.rate)) }
        mutating func pass(_ n: Int) -> (Float, Float) {
            let from = now; now += slope * Float(n)
            if slope >= 0 ? now >= goal : now <= goal { now = goal; slope = 0 }
            return (from, now)
        }
    }
    private nonisolated struct Voice { var tape = Tape(), place = 0.0, step = 1.0, left: Float = 0, right: Float = 0, isOn = false, isLeaving = false }
    private nonisolated struct Ring { var tape = Tape(), place = 0.0, step = 1.0, volume = Fader(now: 0, goal: 0), isRound = false }
    private nonisolated struct Part { var piece = Piece(index: 0, level: 0, isLoop: false), place = 0.0, zero: Double?, volume = Fader(), entry = 0.0, isOn = false, hasBegun = false, isRound = false }

    private static let block = 256, taps = 32, phases = 960, voiceCount = 32, partCount = 6, ringLimit = 24
    private let voices = Mixer.row(Mixer.voiceCount + 4, Voice()), rings = Mixer.row(Mixer.ringLimit, Ring()), parts = Mixer.row(Mixer.partCount, Part())
    private let shelf = Mixer.row(16, Tape()), ready = Mixer.row(16, 0)
    private let raw = Mixer.line(4 * Mixer.block + 64), out = Mixer.line(Mixer.block), left = Mixer.line(Mixer.block), right = Mixer.line(Mixer.block), table = Mixer.line((Mixer.phases + 1) * Mixer.taps)
    private let peaks = Limiter(ahead: 96, ceiling: 1), all = Limiter(ahead: 64, ceiling: 0.97)
    private var expected = -1.0, isFresh = false, ringCount = 0, stolen = 0, tuneID = 0, lead = -1, follower: Piece?
    private var sound = Fader(), music = Fader(), air = Fader(), calm = Fader(), duckedUntil = 0.0, hushedUntil = 0.0

    /// The weights for a sample between two samples: 32 neighbours make one, so that nothing of the brilliance is lost and nothing whistles. Before the first `render`, on any thread.
    func prepare() {
        func bessel(_ x: Double) -> Double { var s = 1.0, t = 1.0; for k in 1 ... 24 { t *= (x / 2 / Double(k)) * (x / 2 / Double(k)); s += t }; return s }
        let edge = 0.97, beta = 7.5, whole = bessel(beta)
        for p in 0 ... Self.phases {
            var sum = 0.0, w = [Double](repeating: 0, count: Self.taps)
            for j in 0 ..< Self.taps {
                let d = Double(j - 15) - Double(p) / Double(Self.phases), u = d / 16, x = Double.pi * edge * d
                w[j] = abs(u) >= 1 ? 0 : (x == 0 ? 1 : sin(x) / x) * bessel(beta * (1 - u * u).squareRoot()) / whole; sum += w[j]
            }
            for j in 0 ..< Self.taps { table[p * Self.taps + j] = Float(w[j] / sum / 32768) }
        }
    }

    /// `time` = when the first of these samples is heard, by `CACurrentMediaTime`.
    func render(_ l: UnsafeMutablePointer<Float>, _ r: UnsafeMutablePointer<Float>, _ count: Int, at time: Double) {
        if abs(time - expected) > 0.05 { wakeUp(); isFresh = true }
        _ = inbox.withLockIfAvailable { take(&$0, time) }                                         // the game is writing at this very moment: then in the next block, 5 ms later
        var done = 0
        while done < count { let n = min(Self.block, count - done); mix(l + done, r + done, n, time + Double(done) / Self.rate); done += n }
        expected = time + Double(count) / Self.rate
    }

    private func take(_ i: inout Inbox, _ time: Double) {
        if !isFresh { for k in 0 ..< i.hits.count { begin(i.hits[k]) } }                          // by number: a copy of the list would take memory. What was meant for a moment that is over stays silent
        if !i.hits.isEmpty { i.hits.removeAll(keepingCapacity: true) }
        ringCount = min(i.loops.count, Self.ringLimit)
        for k in 0 ..< ringCount { let e = i.loops[k]; rings[k].tape = e.tape; rings[k].step = Self.step(e.tape, e.rate); rings[k].volume.aim(Self.sane(e.volume), in: 0.03) }
        for k in 0 ..< 16 { shelf[k] = i.shelf[k]; ready[k] = i.ready[k] }
        let m = i.others ? 0 : Self.sane(i.music)
        sound.aim(Self.sane(i.sound), in: 0.03); duckedUntil = i.duckedUntil; hushedUntil = i.hushedUntil
        if isFresh { isFresh = false; music = Fader(now: m, goal: m) } else { music.aim(m, in: m < music.goal ? 0.1 : 0.4) }
        if i.tune.id != tuneID {
            tuneID = i.tune.id; change(i.tune, time)
            if music.now < 0.05, lead >= 0, !parts[lead].hasBegun { music = Fader(now: m, goal: m); for k in 0 ..< Self.partCount where k != lead { parts[k].isOn = false } }      // out of silence the new piece begins with its full first stroke
        }
        i.held = 0; for k in 0 ..< Self.partCount where parts[k].isOn { i.held |= 1 << UInt32(parts[k].piece.index) }
        if let f = follower { i.held |= 1 << UInt32(f.index) }
        i.heard = time
    }
    private static func step(_ t: Tape, _ rate: Float) -> Double { Double(min(4, max(0.25, rate))) * t.rate / Self.rate }

    /// The loudspeaker stood still: a call, the home screen. What was a moment then is over, what has a clock goes on where it has to be by now.
    private func wakeUp() {
        peaks.clear(); all.clear()
        for i in 0 ..< Self.voiceCount + 4 { voices[i].isOn = false }
        for k in 0 ..< ringCount { rings[k].volume = Fader(now: 0, goal: 0) }
        for i in 0 ..< Self.partCount where parts[i].isOn && i != lead { parts[i].isOn = false }
        guard lead >= 0, parts[lead].hasBegun else { return }
        parts[lead].volume = Fader(now: 0, goal: 0)
        if parts[lead].zero != nil { parts[lead].hasBegun = false; parts[lead].isRound = false; parts[lead].entry = 0.3 } else { parts[lead].volume.aim(1, in: 0.3) }
    }

    // MARK: Effects

    private func begin(_ h: Hit) {
        guard h.tape.samples != nil else { return }
        var best = 0, least = Double.infinity
        for i in 0 ..< Self.voiceCount { let v = voices[i], rest = v.isOn ? (Double(v.tape.count) - v.place) / v.step + (v.place < 8000 ? 1e6 : 0) : -1; if rest < least { least = rest; best = i } }      // a free one, else the one that is nearly over, never one that has just begun
        if voices[best].isOn { stolen += 1; let k = Self.voiceCount + stolen % 4; voices[k] = voices[best]; voices[k].isLeaving = true }
        let angle = Double(1 + min(1, max(-1, h.pan))) * .pi / 4, k = Self.sane(h.volume) * Float(2).squareRoot()                                  // in the middle both sides have the full level
        voices[best] = Voice(tape: h.tape, step: Self.step(h.tape, h.rate), left: k * Float(cos(angle)), right: k * Float(sin(angle)), isOn: true)
    }

    private func mix(_ l: Line, _ r: Line, _ n: Int, _ time: Double) {
        Maths.clear(l, n); Maths.clear(r, n); Maths.clear(left, n); Maths.clear(right, n)
        for i in 0 ..< Self.voiceCount + 4 where voices[i].isOn {
            let v = voices[i], k: Float = v.isLeaving ? 0 : 1
            read(v.tape, 0, from: v.place, step: v.step, n, limit: v.tape.count, isLoop: false, isRound: false)
            Maths.add(out, to: left, v.left, v.left * k, n); Maths.add(out, to: right, v.right, v.right * k, n)
            voices[i].place += v.step * Double(n)
            if v.isLeaving || voices[i].place > Double(v.tape.count + 16) { voices[i].isOn = false }
        }
        calm.aim(time < hushedUntil ? 0.2 : 1, in: time < hushedUntil ? 0.06 : 0.4)
        let c = calm.pass(n)
        for k in 0 ..< ringCount where rings[k].volume.now > 0 || rings[k].volume.goal > 0 {
            let v = rings[k].volume.pass(n), e = rings[k]
            read(e.tape, 0, from: e.place, step: e.step, n, limit: e.tape.count, isLoop: true, isRound: e.isRound)
            Maths.add(out, to: left, v.0 * c.0, v.1 * c.1, n); Maths.add(out, to: right, v.0 * c.0, v.1 * c.1, n)
            rings[k].place += e.step * Double(n)
            while rings[k].place >= Double(e.tape.count), e.tape.count > 0 { rings[k].place -= Double(e.tape.count); rings[k].isRound = true }
            if v.1 == 0, rings[k].volume.goal == 0 { rings[k].place = 0; rings[k].isRound = false }
        }
        let s = sound.pass(n)
        peaks.pass(left, right, n, gain: (s.0 * Self.before, s.1 * Self.before))
        Maths.add(left, to: l, Self.behind, Self.behind, n); Maths.add(right, to: r, Self.behind, Self.behind, n)
        band(l, r, n, time)
        all.pass(l, r, n, gain: (1, 1))
    }

    // MARK: Music

    private func length(_ p: Piece) -> Double { Double(shelf[p.index].count) / shelf[p.index].rate }
    /// When the first note of a part sounded or will sound. nil = it waits for its file.
    private func start(of i: Int, _ time: Double) -> Double? { parts[i].hasBegun ? time - parts[i].place / shelf[parts[i].piece.index].rate : parts[i].zero }

    private func change(_ tune: Tune, _ time: Double) {
        var t = tune
        while let f = t.first, !f.isLoop, let z = t.zero, time - z >= length(f) { t.first = t.next; t.next = nil; t.zero = z + length(f) }                    // it would be over by now: on to what follows
        if let f = t.first, lead >= 0 {
            let own = start(of: lead, time)
            if let w = follower, w.index == f.index, let own, own + length(parts[lead].piece) - time < 0.25 { follower = f; return }                          // it comes by itself in this moment, and in time
            if parts[lead].piece.index == f.index {
                var off = 0.0
                if let z = t.zero, let own { off = abs(z - own); if f.isLoop { off = off.truncatingRemainder(dividingBy: length(f)); off = min(off, length(f) - off) } } else if let z = t.zero { parts[lead].zero = z }
                if off <= 0.08 { parts[lead].piece.isLoop = f.isLoop; follower = t.next; return }                                                             // nearer than an ear beside another phone would notice: it goes on
                t.fade = 0.4
            }
        }
        for i in 0 ..< Self.partCount where parts[i].isOn { if parts[i].hasBegun { parts[i].volume.aim(0, in: max(0.02, t.fade)) } else { parts[i].isOn = false } }          // set for the bell, and there will be no bell
        lead = -1; follower = nil
        guard let f = t.first else { return }
        var best = 0; for i in 0 ..< Self.partCount where !parts[i].isOn || (parts[best].isOn && parts[i].volume.now < parts[best].volume.now) { best = i; if !parts[i].isOn { break } }
        parts[best] = Part(piece: f, zero: t.zero, entry: max(0.05, t.fade), isOn: true); lead = best; follower = t.next
    }

    private func band(_ l: Line, _ r: Line, _ n: Int, _ time: Double) {
        let isHushed = time < hushedUntil, isDucked = time < duckedUntil
        air.aim(isHushed ? 0.2 : isDucked ? 0.63 : 1, in: isHushed || (isDucked && air.now > 0.63) ? 0.06 : 0.4)
        let m = music.pass(n), a = air.pass(n)
        if lead >= 0, !parts[lead].hasBegun { enter(n, time) }
        // The next one begins with the sample behind the last one: its first notes are read before the end of this block.
        if lead >= 0, parts[lead].hasBegun, !parts[lead].piece.isLoop {
            let t = shelf[parts[lead].piece.index], rest = (Double(t.count) - parts[lead].place) / t.rate
            if rest * Self.rate < Double(n + 20) {
                lead = -1
                if let f = follower { follower = nil; for i in 0 ..< Self.partCount where !parts[i].isOn { parts[i] = Part(piece: f, place: -rest * shelf[f.index].rate, zero: time + rest, isOn: true, hasBegun: true); lead = i; break } }
            }
        }
        for i in 0 ..< Self.partCount where parts[i].isOn && parts[i].hasBegun {
            let v = parts[i].volume.pass(n), p = parts[i], t = shelf[p.piece.index], k = p.piece.level, step = t.rate / Self.rate
            if m.0 + m.1 > 0 {
                for c in 0 ..< 2 {
                    read(t, min(c, t.channels - 1), from: p.place, step: step, n, limit: ready[p.piece.index], isLoop: p.piece.isLoop, isRound: p.isRound)
                    Maths.add(out, to: c == 0 ? l : r, v.0 * k * m.0 * a.0, v.1 * k * m.1 * a.1, n)
                }
            }
            parts[i].place += step * Double(n)
            if p.piece.isLoop { while parts[i].place >= Double(t.count), t.count > 0 { parts[i].place -= Double(t.count); parts[i].isRound = true } } else if parts[i].place > Double(t.count + 16) { parts[i].isOn = false; if lead == i { lead = -1 } }
            if v.1 == 0, parts[i].volume.goal == 0 { parts[i].isOn = false }
        }
    }
    /// Its moment has come and its file is there. A beginning is composed, so its first stroke is never faded in; in the middle the band comes in softly.
    private func enter(_ n: Int, _ time: Double) {
        var i = parts[lead]
        while let z = i.zero, !i.piece.isLoop, time - z >= length(i.piece) {
            guard let f = follower else { parts[lead].isOn = false; lead = -1; return }
            i.zero = z + length(i.piece); i.piece = f; follower = nil
        }
        let t = shelf[i.piece.index], has = ready[i.piece.index], late = i.zero.map { time - $0 } ?? 0
        guard t.samples != nil, t.count > 0 else { parts[lead] = i; return }
        i.place = late * t.rate
        if i.piece.isLoop, i.place >= Double(t.count) { i.place.formTruncatingRemainder(dividingBy: Double(t.count)); i.isRound = true }
        guard late * Self.rate > -Double(n + 20), Double(has) >= min(Double(t.count), i.place + 0.2 * t.rate) else { parts[lead] = i; return }
        i.hasBegun = true
        if late > 0.1 { i.volume = Fader(now: 0, goal: 0); i.volume.aim(1, in: i.entry) } else if late > 0.0005 { i.volume = Fader(now: 0, goal: 0); i.volume.aim(1, in: 0.005) } else { i.volume = Fader() }
        parts[lead] = i
    }

    // MARK: Samples

    /// `n` samples of one side of a tape into `out`. Before its beginning and behind its end is silence; in a loop its end stands before its beginning.
    private func read(_ t: Tape, _ side: Int, from place: Double, step: Double, _ n: Int, limit: Int, isLoop: Bool, isRound: Bool) {
        guard t.count > 0 else { return Maths.clear(out, n) }
        let first = Int(place.rounded(.down)), rest = place - Double(first)
        var i = first - 15, o = raw, need = Int(Double(n) * step + rest) + Self.taps + 1
        while need > 0 {
            var j = i, isSilent = i < 0 && !(isLoop && isRound), m = isSilent ? min(need, -i) : need
            if !isSilent {
                if isLoop { j %= t.count; if j < 0 { j += t.count } }
                isSilent = j >= limit; m = isSilent ? (isLoop ? min(need, t.count - j) : need) : min(need, limit - j)
            }
            if isSilent { Maths.clear(o, m) } else if let s = t.samples { Maths.lift(s + j * t.channels + side, t.channels, o, m) }
            i += m; o += m; need -= m
        }
        for i in 0 ..< n {
            let x = rest + Double(i) * step, k = Int(x)
            Maths.dot(raw + k, table + Int((x - Double(k)) * Double(Self.phases) + 0.5) * Self.taps, out + i, Self.taps)
        }
    }

    /// Looks ahead and pushes only the peaks down. As long as everything together is not louder than a loudspeaker can be, it changes nothing.
    private nonisolated final class Limiter {
        private let ahead: Int, ceiling: Float, l: Line, r: Line, wish: Line, held: Line, back = Float(1 - exp(-1 / (0.06 * Mixer.rate)))
        private var at = 0, sum: Float, now: Float = 1, quiet = 0
        init(ahead: Int, ceiling: Float) {
            self.ahead = ahead; self.ceiling = ceiling; sum = Float(ahead); l = Mixer.line(ahead); r = Mixer.line(ahead); wish = Mixer.line(ahead); held = Mixer.line(ahead)
            clear()
        }
        func clear() { for i in 0 ..< ahead { l[i] = 0; r[i] = 0; wish[i] = 1; held[i] = 1 }; sum = Float(ahead); now = 1; quiet = 0 }
        func pass(_ x: Line, _ y: Line, _ n: Int, gain: (Float, Float)) {
            var g = gain.0; let slope = (gain.1 - gain.0) / Float(n)
            for i in 0 ..< n {
                let a = x[i] * g, b = y[i] * g, peak = max(abs(a), abs(b)), next = at + 1 == ahead ? 0 : at + 1; g += slope
                if peak > ceiling { quiet = 0 } else { quiet += 1 }
                let d = l[next], e = r[next]; l[at] = a; r[at] = b
                if quiet > 2 * ahead, now > 0.99999 { wish[at] = 1; held[at] = 1; now = 1; sum = Float(ahead); x[i] = d; y[i] = e; at = next; continue }
                wish[at] = peak > ceiling ? ceiling / peak : 1
                var low: Float = 1; if quiet < ahead { for k in 0 ..< ahead where wish[k] < low { low = wish[k] } }
                now = low < now ? low : now + (low - now) * back
                sum += now - held[at]; held[at] = now
                let k = min(1, sum / Float(ahead)); x[i] = d * k; y[i] = e * k; at = next
            }
        }
    }
}

/// Long rows of numbers. On the phone Apple's own routines do it, which are fast also in a build that is not optimised.
private nonisolated enum Maths {
    typealias Line = UnsafeMutablePointer<Float>
    static func clear(_ x: Line, _ n: Int) { if n > 0 { x.update(repeating: 0, count: n) } }
    #if canImport(Accelerate)
    static func lift(_ s: UnsafePointer<Int16>, _ stride: Int, _ x: Line, _ n: Int) { vDSP_vflt16(s, stride, x, 1, vDSP_Length(n)) }
    static func dot(_ a: Line, _ b: Line, _ x: Line, _ n: Int) { vDSP_dotpr(a, 1, b, 1, x, vDSP_Length(n)) }
    static func add(_ x: Line, to y: Line, _ from: Float, _ to: Float, _ n: Int) { var g = from, s = (to - from) / Float(n); vDSP_vrampmuladd(x, 1, &g, &s, y, 1, vDSP_Length(n)) }
    #else
    static func lift(_ s: UnsafePointer<Int16>, _ stride: Int, _ x: Line, _ n: Int) { for i in 0 ..< n { x[i] = Float(s[i * stride]) } }
    static func dot(_ a: Line, _ b: Line, _ x: Line, _ n: Int) {
        var s = SIMD8<Float>(); let p = UnsafeRawPointer(a), q = UnsafeRawPointer(b)
        for k in stride(from: 0, to: n * 4, by: 32) { s.addProduct(p.loadUnaligned(fromByteOffset: k, as: SIMD8<Float>.self), q.loadUnaligned(fromByteOffset: k, as: SIMD8<Float>.self)) }
        x.pointee = s.sum()
    }
    static func add(_ x: Line, to y: Line, _ from: Float, _ to: Float, _ n: Int) { let s = (to - from) / Float(n); for i in 0 ..< n { y[i] += x[i] * (from + s * Float(i)) } }
    #endif
}

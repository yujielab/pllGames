import AVFoundation
#if canImport(SwiftUI)
import CryptoKit
import QuartzCore
import SwiftUI
@main struct SoundTestApp: App { var body: some Scene { WindowGroup { Color.orange.task { await SoundTest.run() } } } }
#else
@main struct Paper { static func main() async { await SoundTest.run() } }
#endif

/// What really leaves the engine, written down with the time on it.
nonisolated final class Ear: @unchecked Sendable {
    private let lock = NSLock(); private var parts: [(time: Double, left: [Float], right: [Float])] = []
    var engine: AVAudioEngine?
    func listen(to e: AVAudioEngine) {
        engine = e
        var b = mach_timebase_info_data_t(); mach_timebase_info(&b); let tick = Double(b.numer) / Double(b.denom) / 1e9
        e.mainMixerNode.installTap(onBus: 0, bufferSize: 4096, format: AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 2)) { @Sendable [self] buffer, when in
            guard let d = buffer.floatChannelData else { return }; let n = Int(buffer.frameLength)
            lock.lock(); parts.append((Double(when.hostTime) * tick, Array(UnsafeBufferPointer(start: d[0], count: n)), Array(UnsafeBufferPointer(start: d[1], count: n)))); lock.unlock()
        }
    }
    func forget() { lock.lock(); parts = []; lock.unlock() }
    /// One line of samples from second `a` to second `b` of the clock, silence where nothing came.
    func line(_ a: Double, _ b: Double, right: Bool = false) -> [Float] {
        lock.lock(); let all = parts; lock.unlock(); let n = Int((b - a) * 48000); var x = [Float](repeating: 0, count: n)
        for p in all { let k = Int(((p.time - a) * 48000).rounded()), s = right ? p.right : p.left; for i in max(0, -k) ..< max(max(0, -k), min(s.count, n - k)) { x[k + i] = s[i] } }
        return x
    }
    /// The longest time between two pieces of the tape: 0 = the loudspeaker was served without a hole.
    func hole(_ a: Double, _ b: Double) -> Double { lock.lock(); let all = parts.filter { $0.time > a && $0.time < b }; lock.unlock(); var most = 0.0; for (p, q) in zip(all, all.dropFirst()) { most = max(most, q.time - p.time - Double(p.left.count) / 48000) }; return most }
}

/// Runs the real SoundBox in a simulator: does the picture ever wait, and is what leaves the engine what the score says? Every line begins with SOUND. (lab.sh sound)
struct SoundTest {
    static func say(_ t: String) { FileHandle.standardOutput.write(Data(("SOUND " + t + "\n").utf8)) }
    static func f(_ x: Double, _ n: Int = 3) -> String { String(format: "%.\(n)f", x) }
    static func wait(_ s: Double) async { try? await Task.sleep(for: .seconds(s)) }
    static var costs: [(name: String, all: [Double])] = []
    /// How long the picture waits for one call, in milliseconds.
    static func timed(_ name: String, _ g: () -> Void) { let t = CACurrentMediaTime(); g(); let d = (CACurrentMediaTime() - t) * 1000; if let i = costs.firstIndex(where: { $0.name == name }) { costs[i].all.append(d) } else { costs.append((name, [d])) } }
    static func music(_ b: SoundBox, _ n: String?, _ fade: Double, _ then: String? = nil, _ at: Double? = nil) { timed("music()") { b.music(n.map { "music_" + $0 }, fade: fade, then: then.map { "music_" + $0 }, at: at) } }

    /// The ear goes to the engine that is there now, on the queue that owns it.
    static func hear(_ ear: Ear, _ box: SoundBox) async { let l = box.speaker; await withCheckedContinuation { (c: CheckedContinuation<Void, Never>) in l.queue.async { if let e = l.engine, e !== ear.engine { ear.listen(to: e) }; c.resume() } } }
    /// What the system says to everybody who listens; on paper nobody passes it on.
    static func tell(_ box: SoundBox, _ name: Notification.Name, _ info: [AnyHashable: Any]? = nil) {
        #if canImport(SwiftUI)
        NotificationCenter.default.post(name: name, object: nil, userInfo: info)
        #else
        if name == .AVAudioEngineConfigurationChange { box.restart() } else { box.interrupted(Notification(name: name, userInfo: info)) }
        #endif
    }
    static var tapes: [String: Mixer.Tape] = [:]
    /// Compares what left the engine with the file: is second `t` of the clock the place it should be, how loud, how like? `zero` = its first note by the clock.
    static func check(_ ear: Ear, _ what: String, _ name: String, _ t: Double, zero: Double, level: Double) {
        guard let p = tapes[name], let s = p.samples else { return say("\(what): no tape \(name)") }
        let n = 9600, x = ear.line(t, t + Double(n) / 48000); var best = (d: 0.0, like: -1.0, gain: 0.0)
        func score(_ d: Double) -> (Double, Double) {
            var xy = 0.0, xx = 0.0, yy = 0.0, i = 0
            while i < n { let place = ((t + Double(i) / 48000 - d) - zero) * p.rate; var k = Int(place.rounded(.down)); let u = place - Double(k); if k >= p.count || k < 0 { k = ((k % p.count) + p.count) % p.count }; let j = (k + 1) % p.count; let y = (Double(s[k * p.channels]) * (1 - u) + Double(s[j * p.channels]) * u) / 32768, a = Double(x[i]); xy += a * y; xx += a * a; yy += y * y; i += 3 }
            return (xy / max(1e-12, (xx * yy).squareRoot()), xy / max(1e-12, yy))
        }
        let all = stride(from: -0.060, through: 0.060, by: 0.0001).map { ($0, score($0).0) }, top = all.reduce(-1) { max($0, $1.1) }
        for (m, like) in all where like > top - 0.004 { for w in stride(from: m - 0.00005, through: m + 0.00005, by: 0.00001) { let c = score(w); if c.0 > best.like { best = (w, c.0, c.1) } } }         // a long low note looks alike one swing further on
        say("\(what): \(name) \(f(best.d * 1000, 2)) ms behind the clock, level \(f(best.gain, 3)) of \(f(level, 3)), likeness \(f(best.like, 4))")
    }
    static func loud(_ x: [Float]) -> String { let m = x.reduce(0) { max($0, abs($1)) }; return m < 1e-6 ? "silence" : f(20 * log10(Double(m)), 1) + " dB" }

    static func run() async {
        if CommandLine.arguments.contains("load") {                                             // the same in a build that is not optimised, as Xcode starts it
            let b = SoundBox(); while b.sounds.isEmpty { await wait(0.05) }
            for n in ["music_match", "music_room"] { if let u = Bundle.main.url(forResource: n, withExtension: "flac") { tapes[n] = SoundBox.tape(u) } }
            say("not optimised:"); load(b); exit(0)
        }
        files()
        let t0 = CACurrentMediaTime(); var box: SoundBox!; timed("SoundBox()") { box = SoundBox() }
        while box.sounds.isEmpty, CACurrentMediaTime() - t0 < 10 { await wait(0.005) }
        let t1 = CACurrentMediaTime(); while box.mixer.heard < 0, CACurrentMediaTime() - t0 < 10 { await wait(0.005) }
        #if canImport(SwiftUI)
        let s = AVAudioSession.sharedInstance()
        say("all \(box.sounds.count) names, \(box.sounds.values.reduce(0) { $0 + $1.count }) takes read after \(f(t1 - t0)) s, loudspeaker asks after \(f(CACurrentMediaTime() - t0)) s; hardware \(s.sampleRate) Hz, buffer \(f(s.ioBufferDuration * 1000, 1)) ms, way out \(f(s.outputLatency * 1000, 1)) ms; other sound wants ours silent: \(s.secondaryAudioShouldBeSilencedHint)")
        #endif
        // what has to be there on the bell and in the moment of the end is unpacked long before
        var there: [String: Double] = [:]
        while there.count < SoundBox.ready.count, CACurrentMediaTime() - t0 < 12 { for n in SoundBox.ready where there[n] == nil && box.isLoaded.contains(n) { there[n] = CACurrentMediaTime() - t0 }; await wait(0.005) }
        say("in memory after the start: " + SoundBox.ready.map { "\($0) \(there[$0].map { f($0, 2) + " s" } ?? "NEVER")" }.joined(separator: ", "))
        let ear = Ear(); await hear(ear, box); await wait(0.6); if ear.engine == nil { return say("NO ENGINE") }
        var ahead: [Double] = []; for _ in 0 ..< 100 { ahead.append((box.mixer.heard - CACurrentMediaTime()) * 1000); await wait(0.004) }; ahead.sort(); say("the engine asks \(f(ahead[50], 1)) ms before the sound is due (\(f(ahead[2], 1)) to \(f(ahead[97], 1)))")

        // the bell
        var t = CACurrentMediaTime(); music(box, "match", 0.02, "rush", -0.4); await wait(2)
        check(ear, "match on the bell", "music_match", t + 0.6, zero: t + 0.4, level: 0.55); let first = ear.line(t, t + 0.5).firstIndex { abs($0) > 1e-5 } ?? -1; say("match on the bell: first sample \(f(Double(first) / 48 - 400, 2)) ms behind the clock; longest hole \(f(ear.hole(t, t + 1.8) * 1000, 2)) ms")
        // the tide, and the game says it again just behind it
        t = CACurrentMediaTime(); music(box, "match", 0.05, "rush", 147); await wait(3.02); music(box, "rush", 0.15, nil, CACurrentMediaTime() - t - 3); await wait(1.4)
        check(ear, "match into the rush", "music_match", t + 2.7, zero: t - 147, level: 0.55); check(ear, "match into the rush", "music_rush", t + 3.2, zero: t + 3, level: 0.65)
        t = CACurrentMediaTime(); music(box, "win", 0.2, "win_loop", -0.06); await wait(11); check(ear, "win", "music_win", t + 0.5, zero: t + 0.06, level: 0.68); check(ear, "win into its loop", "music_win_loop", t + 9.7, zero: t + 0.06 + 9.43334, level: 0.5)
        say("holes in what the engine gave so far: \(f(ear.hole(t - 6, t + 10.8) * 1000, 2)) ms")
        // the room says its time again and again
        t = CACurrentMediaTime(); music(box, "room", 0.3, nil, 10); await wait(0.6); for k in 0 ..< 12 { music(box, "room", 0.3, nil, CACurrentMediaTime() - t + 10 + (k % 2 == 0 ? 0.03 : -0.03)); await wait(0.2) }
        check(ear, "the room after 12 repeats", "music_room", CACurrentMediaTime() - 0.5, zero: t - 10, level: 0.58)
        // in the middle of the match, straight from another piece
        var zero = 0.0
        for k in 0 ..< 3 {
            music(box, "win", 0.05, "win_loop", 0); music(box, "room", 0.05, nil, 3); await wait(2.4); let isThere = box.isLoaded.contains("music_match")
            t = CACurrentMediaTime(); music(box, "match", 0.15, "rush", 40 + Double(k) * 40); zero = t - 40 - Double(k) * 40; await wait(1.4)
            say("in the middle \(k): in memory \(isThere), longest hole \(f(ear.hole(t, t + 1.3) * 1000, 2)) ms")
            check(ear, "in the middle \(k), 0.2 s after the call", "music_match", t + 0.2, zero: zero, level: 0.55); check(ear, "in the middle \(k), 1 s after the call", "music_match", t + 1, zero: zero, level: 0.55)
        }
        // a piece that was thrown away and is needed again: how long does this machine need, and how long for the same file by hand at the same time?
        let file = Bundle.main.url(forResource: "music_room", withExtension: "flac")!
        for k in 0 ..< 4 {
            music(box, "win", 0.05, "win_loop", 0); music(box, "title", 0.05, nil, 3); await wait(2.3); let wasGone = !box.isLoaded.contains("music_room"); t = CACurrentMediaTime(); music(box, "room", 0.05, nil, 5); var came = -1.0
            let hand = Task.detached { () -> (Double, Bool) in let a = CACurrentMediaTime(), x = SoundBox.tape(file); x?.samples?.deallocate(); return (CACurrentMediaTime() - a, x != nil) }
            while came < 0, CACurrentMediaTime() - t < 5 { if box.isLoaded.contains("music_room") { came = CACurrentMediaTime() - t }; await wait(0.002) }
            let h = await hand.value; await wait(0.5); say("thrown away and fetched \(k): gone before \(wasGone), there after \(f(came * 1000, 0)) ms, by hand \(h.1) after \(f(h.0 * 1000, 0)) ms"); check(ear, "thrown away and fetched \(k)", "music_room", t + max(came, 0) + 0.2, zero: t - 5, level: 0.58)
        }
        music(box, "match", 0.15, "rush", 60); zero = CACurrentMediaTime() - 60; await wait(0.5)
        // the app goes away for two seconds
        t = CACurrentMediaTime(); timed("active()") { box.active(false) }; await wait(2); say("away: \(loud(ear.line(t + 0.5, t + 1.9)))"); let back = CACurrentMediaTime(); timed("active()") { box.active(true) }; await wait(2)
        let again = ear.line(back, back + 1.9).firstIndex { abs($0) > 1e-5 } ?? -1; check(ear, "back after two seconds", "music_match", back + 1.2, zero: zero, level: 0.55); say("first sound \(f(Double(again) / 48, 0)) ms after coming back")
        // another loudspeaker, six times, some of them in quick succession. Only the queue of the loudspeaker touches the engine, as in the game
        func state() -> String { let o = box.speaker.orders.withLock { ($0.open, $0.runs) }; return "asked \(f((CACurrentMediaTime() - box.mixer.heard) * 1000, 0)) ms ago, orders open \(o.0), runs \(o.1)" }
        for (k, pause) in [2.5, 2.5, 0.4, 0.15, 0.6, 3.5].enumerated() { tell(box, .AVAudioEngineConfigurationChange); await wait(pause); say("another loudspeaker \(k): \(state())") }
        await hear(ear, box); await wait(0.5)
        // away and back, another loudspeaker, a call that begins and ends, in any order; then all must be right again
        for round in 0 ..< 2 {
            for k in 0 ..< 21 {
                switch (k * 5 + round * 3) % 7 {
                case 0: box.active(false)
                case 1, 4: box.active(true)
                case 2: tell(box, AVAudioSession.interruptionNotification, [AVAudioSessionInterruptionTypeKey: AVAudioSession.InterruptionType.began.rawValue])
                case 3: tell(box, AVAudioSession.interruptionNotification, [AVAudioSessionInterruptionTypeKey: AVAudioSession.InterruptionType.ended.rawValue])
                default: tell(box, .AVAudioEngineConfigurationChange)
                }
                box.play("throw", volume: 0.2, rate: 1, pan: 0); await wait([0.05, 0.3, 0.12, 0.5, 0.2, 0.35, 0.8][(k + round) % 7])
            }
            box.active(true); let calm = CACurrentMediaTime(); var back = -1.0
            while CACurrentMediaTime() - calm < 6 { box.play("throw", volume: 0.2, rate: 1, pan: 0); if back < 0, CACurrentMediaTime() - box.mixer.heard < 0.1 { back = CACurrentMediaTime() - calm }; await wait(0.1) }
            await hear(ear, box); t = CACurrentMediaTime(); music(box, round == 0 ? "room" : "match", 0.1, round == 0 ? nil : "rush", 20); await wait(1.4)
            say("after everything at once \(round): the loudspeaker asks \(f(back, 2)) s later; \(state())"); check(ear, "after everything at once \(round)", round == 0 ? "music_room" : "music_match", t + 0.8, zero: t - 20, level: round == 0 ? 0.58 : 0.55)
        }

        // the effects: a full match, 33 sounds a second and a loop that changes with every picture
        music(box, nil, 0.05); await wait(0.6); ear.forget(); await wait(0.3); t = CACurrentMediaTime(); box.play("horn", volume: 0.5, rate: 1, pan: 0); await wait(0.5); let q = ear.line(t, t + 0.4), r = ear.line(t, t + 0.4, right: true), at = q.firstIndex { abs($0) > 1e-4 } ?? -1
        if let h = box.sounds["horn"]?.first, let hs = h.samples { var a = 0.0, b = 0.0; for i in 0 ..< 8820 { a += Double(hs[i]) * Double(hs[i]) / 1073741824 }; for i in 0 ..< 9600 where at + i < q.count && at >= 0 { b += Double(q[at + i]) * Double(q[at + i]) }; say("horn in the middle: \(f(10 * log10(b / 9600 / (a / 8820)) - 20 * log10(0.5 * 0.89 * 0.8), 2)) dB against the plan, both sides alike: \(q == r), \(f(Double(at) / 48, 1)) ms after the call") }
        music(box, "match", 0.05, "rush", 60); let names = Array(box.sounds.keys.sorted().prefix(40)); t = CACurrentMediaTime()
        for k in 0 ..< 300 { if k % 2 == 0 { timed("play()") { box.play(names[k / 2 % names.count], volume: 0.3, rate: 0.9 + Float(k % 7) * 0.05, pan: Float(k % 5 - 2) / 2) } }; timed("loop()") { box.loop("sizzle_loop", volume: 0.1 + 0.05 * Float(k % 3), rate: 1) }; if k % 60 == 0 { timed("hush()") { box.hush(0.05) } }; if k % 50 == 0 { timed("setVolumes()") { box.setVolumes(sound: 1, music: 1) } }; await wait(0.016) }
        say("a full match: loudest \(loud(ear.line(t, t + 4.8))), holes \(f(ear.hole(t, t + 4.8) * 1000, 2)) ms")
        for c in costs { let s = c.all.sorted(); say("the picture waits for \(c.name): \(f(s[s.count / 2], 3)) ms, the slowest of \(s.count) \(f(s.last!, 3)) ms") }
        say("in memory: \(box.isLoaded.sorted().joined(separator: ", "))"); load(box)
        box.loop("sizzle_loop", volume: 0, rate: 1); music(box, nil, 0.1); await wait(1); t = CACurrentMediaTime(); await wait(0.5); say("the end: \(loud(ear.line(t, t + 0.4)))")
        say("done"); exit(0)
    }
    /// The files as Apple's own decoder reads them. A FLAC file carries the MD5 of what went in.
    static func files() {
        for n in ["title", "room", "match", "rush", "win", "win_loop", "lose", "lose_loop", "draw"] {
            guard let url = Bundle.main.url(forResource: "music_" + n, withExtension: "flac"), let h = SoundBox.head(url) else { say("music_\(n): NOT THERE"); continue }
            let t = CACurrentMediaTime(); var first = 0.0; guard let p = SoundBox.tape(url, isReady: { _, _ in if first == 0 { first = CACurrentMediaTime() - t } }), let s = p.samples else { say("music_\(n): NOT READ"); continue }
            let all = CACurrentMediaTime() - t; tapes["music_" + n] = p; var same = "?"
            #if canImport(CryptoKit)
            if let head = try? Data(contentsOf: url, options: .alwaysMapped).prefix(42) { same = Data(Insecure.MD5.hash(data: UnsafeRawBufferPointer(start: s, count: p.count * p.channels * 2))) == Data(head.suffix(16)) ? "every sample is right" : "SAMPLES ARE WRONG" }
            #endif
            say("music_\(n): \(f(Double(p.count) / p.rate, 5)) s, \(same), first second after \(f(first * 1000, 1)) ms, all after \(f(all * 1000, 1)) ms\(h.count == p.count && h.rate == p.rate && h.channels == p.channels ? "" : ", THE HEAD SAYS SOMETHING ELSE \(h.count) \(h.rate) \(h.channels)")")
        }
    }
    /// How much of a core the thread of the loudspeaker needs when everything sounds at once: 32 effects, 6 loops, 2 pieces.
    static func load(_ box: SoundBox) {
        guard let h = box.sounds["horn"]?.first, let l = box.sounds["sizzle_loop"]?.first, let a = tapes["music_match"], let b = tapes["music_room"] else { return }
        let m = Mixer(); m.prepare(); m.put(a, at: 5, ready: a.count); m.put(b, at: 4, ready: b.count); for _ in 0 ..< 6 { _ = m.add(loop: .init(tape: l, volume: 0.2, rate: 1.03)) }
        let x = UnsafeMutablePointer<Float>.allocate(capacity: 256), y = UnsafeMutablePointer<Float>.allocate(capacity: 256); var most = 0.0, sum = 0.0; m.play(.init(index: 4, level: 0.5, isLoop: true), then: nil, zero: 990, fade: 0.1)
        for k in 0 ..< 1875 { if k == 200 { m.play(.init(index: 5, level: 0.5, isLoop: false), then: nil, zero: 990, fade: 20) }; if k % 12 == 0 { m.hit(.init(tape: h, volume: 0.2, rate: 1.01, pan: 0.3)) }; let t = CACurrentMediaTime(); m.render(x, y, 256, at: 1000 + Double(k) * 256 / 48000); let d = CACurrentMediaTime() - t; sum += d; if k > 200 { most = max(most, d) } }
        say("everything at once: \(f(sum / 10 * 100, 2)) % of a core, the slowest block \(f(most * 1000, 2)) of 5.33 ms")
    }
}

import AVFoundation
import AudioToolbox
#if canImport(SwiftUI)
import CryptoKit
import QuartzCore
import SwiftUI
@main struct SoundTestApp: App { var body: some Scene { WindowGroup { Color.orange.task { await SoundTest.run() } } } }
#else
@main struct Paper { static func main() async { await SoundTest.run() } }
#endif

/// Runs the real SoundBox in a simulator and compares what Apple's mixer and players do with what the game believes. Every line begins with SOUND. (lab.sh sound)
struct SoundTest {
    static let rate = 44100.0
    static func say(_ t: String) { FileHandle.standardOutput.write(Data(("SOUND " + t + "\n").utf8)) }
    static func f(_ x: Double, _ n: Int = 3) -> String { String(format: "%.\(n)f", x) }
    static func dB(_ x: Double) -> String { f(20 * log10(max(x, 1e-9)), 2) + " dB" }
    static func wait(_ s: Double) async { try? await Task.sleep(for: .seconds(s)) }

    static func run() async {
        files()
        do { try mixer() } catch { say("mixer: \(error)") }
        await player()
        say("done"); exit(0)
    }

    // MARK: The files, as Apple's own decoder reads them

    /// A FLAC file carries the MD5 of what went in. The pieces leave the lowest bits empty, which every decoder has to know but few files use.
    static func files() {
        #if canImport(CryptoKit)
        for n in ["title", "room", "match", "rush", "win", "win_loop", "lose", "lose_loop", "draw"] {
            guard let url = Bundle.main.url(forResource: "music_" + n, withExtension: "flac"), let head = try? Data(contentsOf: url, options: .alwaysMapped).prefix(42) else { say("music_\(n): not in the bundle"); continue }
            do {
                let file = try AVAudioFile(forReading: url, commonFormat: .pcmFormatInt16, interleaved: true), b = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: 65536)!; var sum = Insecure.MD5()
                while file.framePosition < file.length { try file.read(into: b); if b.frameLength == 0 { break }; sum.update(bufferPointer: UnsafeRawBufferPointer(start: b.int16ChannelData![0], count: Int(b.frameLength) * 4)) }
                let same = Data(sum.finalize()) == Data(head.suffix(16)), t = CACurrentMediaTime(), p = try AVAudioPlayer(contentsOf: url), t1 = CACurrentMediaTime(); p.prepareToPlay(); let t2 = CACurrentMediaTime()
                say("music_\(n): \(file.length) frames = \(f(Double(file.length) / file.fileFormat.sampleRate, 5)) s, the player says \(f(p.duration, 5)) s; \(same ? "every sample is right" : "SAMPLES ARE WRONG"); opened in \(f((t1 - t) * 1000, 1)) ms, ready in \(f((t2 - t1) * 1000, 1)) ms")
            } catch { say("music_\(n): \(error)") }
        }
        #endif
    }

    // MARK: The mixer, without a loudspeaker

    static func sine(_ hertz: Double, _ level: Float, _ seconds: Double) -> AVAudioPCMBuffer {
        let format = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 1)!, n = Int(rate * seconds)
        let b = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(n))!; b.frameLength = AVAudioFrameCount(n)
        let p = b.floatChannelData![0]; for i in 0 ..< n { p[i] = level * Float(sin(2 * Double.pi * hertz * Double(i) / rate)) }
        return b
    }
    /// The same chain as in SoundBox.build(). `sounds` = level and place of tones that begin together. -> loudest sample left and right after half a second, first sample that is not silent, loudest at all
    static func chain(_ sounds: [(level: Float, pan: Float)], before: Float = 0.89, behind: Float = 0.8, speed: Float = 1) throws -> (left: Double, right: Double, first: Int, most: Double) {
        let engine = AVAudioEngine(), effects = AVAudioMixerNode(), stereo = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 2)!, mono = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 1)!
        try engine.enableManualRenderingMode(.offline, format: stereo, maximumFrameCount: 1024)
        let limiter = AVAudioUnitEffect(audioComponentDescription: AudioComponentDescription(componentType: kAudioUnitType_Effect, componentSubType: kAudioUnitSubType_PeakLimiter, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0))
        AudioUnitSetParameter(limiter.audioUnit, kLimiterParam_AttackTime, kAudioUnitScope_Global, 0, 0.002, 0); AudioUnitSetParameter(limiter.audioUnit, kLimiterParam_DecayTime, kAudioUnitScope_Global, 0, 0.06, 0)
        engine.attach(effects); engine.attach(limiter)
        engine.connect(effects, to: limiter, format: nil); engine.connect(limiter, to: engine.mainMixerNode, format: nil)
        engine.mainMixerNode.outputVolume = behind; effects.outputVolume = before
        var players: [AVAudioPlayerNode] = []
        for _ in sounds { let p = AVAudioPlayerNode(), v = AVAudioUnitVarispeed(); engine.attach(p); engine.attach(v); engine.connect(p, to: v, format: mono); engine.connect(v, to: effects, format: mono); v.rate = speed; players.append(p) }
        try engine.start()
        for (p, s) in zip(players, sounds) { p.pan = s.pan; p.volume = 1; p.scheduleBuffer(sine(1000, s.level, 2), at: nil, options: [], completionHandler: nil); p.play() }
        let out = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: 1024)!; var l = 0.0, r = 0.0, most = 0.0, first = -1, n = 0
        while n < 44100 {
            guard try engine.renderOffline(1024, to: out) == .success else { break }
            for i in 0 ..< Int(out.frameLength) {
                let a = Double(abs(out.floatChannelData![0][i])), b = Double(abs(out.floatChannelData![1][i]))
                if first < 0, max(a, b) > 0.0005 { first = n + i }
                most = max(most, a, b); if n > 22050 { l = max(l, a); r = max(r, b) }
            }
            n += Int(out.frameLength)
        }
        engine.stop(); return (l, r, first, most)
    }
    static func mixer() throws {
        let k = 0.25 * 0.89 * 0.8
        for p in [Float(0), 0.25, 0.5, 1, -1] { let c = try chain([(0.25, p)]); say("pan \(p): left \(dB(c.left / k)), right \(dB(c.right / k)) against the file; first sound after \(c.first) samples") }
        let c = try chain([(0.25, 0)], speed: 1.2); say("speed 1.2: left \(dB(c.left / k)), first sound after \(c.first) samples")
        for n in [1, 2, 4, 8] { let c = try chain(Array(repeating: (Float(1), Float(0)), count: n)); say("limiter: \(n) full tones at once: \(dB(c.left)) in the long run, loudest sample \(dB(c.most)) (believed: at most \(dB(0.8)))") }
    }

    // MARK: The players

    static func zero(_ m: SoundBox.Piece, _ t0: Double) -> Double { CACurrentMediaTime() - m.player.currentTime - t0 }
    /// Follows what is playing for some seconds: every new piece, where its first note lies on the clock, how much that place wanders, and the longest silence between two pieces.
    static func follow(_ box: SoundBox, _ name: String, _ seconds: Double, _ t0: Double, expected: [String: Double]) async {
        var last: AVAudioPlayer?, places: [Double] = [], label = "", quiet = 0.0, longest = 0.0, before = CACurrentMediaTime(), began = false
        func report() { if !label.isEmpty, !places.isEmpty { let s = places.sorted(), m = s[s.count / 2]; say("\(name): \(label) first note at \(f(m, 4)) s" + (expected[label].map { ", expected \(f($0, 4)), off by \(f((m - $0) * 1000, 1)) ms" } ?? "") + ", wanders \(f((s.last! - s.first!) * 1000, 1)) ms, \(places.count) looks") } }
        while CACurrentMediaTime() - t0 < seconds {
            let now = CACurrentMediaTime(); let isOn = [box.piece, box.follower].compactMap { $0 }.contains { $0.player.isPlaying && (($0.zero ?? 0) <= now) && $0.player.currentTime > 0 }
            if began, !isOn { quiet += now - before; longest = max(longest, quiet) } else { quiet = 0 }; if isOn { began = true }; before = now
            if let m = box.piece, m.player.isPlaying {
                if m.player !== last { report(); last = m.player; places = []; label = m.name }
                if m.player.currentTime > 0.1 { let z = zero(m, t0), r = m.length; places.append(m.isLoop && z < (expected[m.name] ?? z) - r / 2 ? z + r : m.isLoop && z > (expected[m.name] ?? z) + r / 2 ? z - r : z) }
            }
            await wait(0.01)
        }
        report(); say("\(name): longest hole as the players tell it \(f(longest * 1000, 0)) ms")
    }
    static func player() async {
        let s = AVAudioSession.sharedInstance(), box = SoundBox(); await wait(3)
        say("engine runs: \(box.engine.isRunning); \(box.buffers.count) names, \(box.buffers.values.reduce(0) { $0 + $1.count }) buffers; hardware \(s.sampleRate) Hz, buffer \(f(s.ioBufferDuration * 1000, 1)) ms, way out \(f(s.outputLatency * 1000, 1)) ms, to: \(s.currentRoute.outputs.map(\.portName)); other sound wants ours silent: \(s.secondaryAudioShouldBeSilencedHint)")

        // the clock of the loudspeaker while nothing plays
        guard let a = box.player("music_draw", isLast: false) else { return say("no music in the bundle: \(Bundle.main.bundlePath)") }
        say("clock of the loudspeaker: before anything \(f(a.deviceCurrentTime))"); a.volume = 0; a.play(); a.pause(); let d0 = a.deviceCurrentTime, c0 = CACurrentMediaTime(); await wait(1); let d1 = a.deviceCurrentTime, c1 = CACurrentMediaTime()
        say("clock of the loudspeaker with one paused player: \(f(d0)) > \(f(d1)) in \(f(c1 - c0)) s, its speed against ours \(f((d1 - d0) / (c1 - c0), 5))"); a.stop(); await wait(0.3); say("after stop() of the last player: \(f(a.deviceCurrentTime))")

        var t = CACurrentMediaTime(); box.music("music_match", fade: 0.02, then: "music_rush", at: -0.4); say("music() took \(f((CACurrentMediaTime() - t) * 1000, 1)) ms of the picture")
        await follow(box, "match on the bell", 3, t, expected: ["music_match": 0.4])
        t = CACurrentMediaTime(); box.music(nil, fade: 0.1, then: nil); await wait(0.5)
        t = CACurrentMediaTime(); box.music("music_match", fade: 0.02, then: "music_rush", at: 146); say("music() in the middle took \(f((CACurrentMediaTime() - t) * 1000, 1)) ms")
        await follow(box, "match into the rush", 7, t, expected: ["music_match": -146, "music_rush": 4])
        t = CACurrentMediaTime(); box.music("music_win", fade: 0.2, then: "music_win_loop", at: -0.06); await follow(box, "win into its loop", 13, t, expected: ["music_win": 0.06, "music_win_loop": 0.06 + 9.43334])
        t = CACurrentMediaTime(); box.music("music_draw", fade: 0.2, then: "music_room", at: nil); await follow(box, "draw into the room", 8, t, expected: ["music_draw": 0.02, "music_room": 0.02 + 6.08806])

        // the room says its time again and again
        box.music("music_room", fade: 0.3, then: nil, at: 1000); await wait(0.6); var seen = Set<ObjectIdentifier>(); t = CACurrentMediaTime() - 1000.6
        for _ in 0 ..< 16 { box.music("music_room", fade: 0.3, then: nil, at: CACurrentMediaTime() - t); if let m = box.piece { seen.insert(ObjectIdentifier(m.player)) }; await wait(0.25) }
        say("the room says its time 16 times: \(seen.count) player(s), 1 expected"); let m = box.piece; say("place in the round \(f(m?.player.currentTime ?? -1)), should be \(f((CACurrentMediaTime() - t).truncatingRemainder(dividingBy: m?.length ?? 1)))")

        // the app goes away for two seconds
        t = CACurrentMediaTime(); box.music("music_match", fade: 0.02, then: "music_rush", at: 20); await wait(1.5); box.active(false); await wait(2); say("away: engine runs \(box.engine.isRunning), music plays \(box.piece?.player.isPlaying ?? false)"); box.active(true)
        await follow(box, "back after two seconds", 5.5, t, expected: ["music_match": -20]); say("back: engine runs \(box.engine.isRunning)")

        // effects: how long the picture waits for one, and the breath of the whole game
        box.loop("sizzle_loop", volume: 0.8, rate: 1); var long: [Double] = []; for i in 0 ..< 60 { let b = CACurrentMediaTime(); box.play(["pick_0", "drop_wet", "bell", "cue_done", "throw"][i % 5], volume: 0.6, rate: 1, pan: Float(i % 3) - 1); long.append((CACurrentMediaTime() - b) * 1000); await wait(0.03) }
        long.sort(); say("play(): \(f(long[30], 2)) ms, the slowest of 60 \(f(long[59], 2)) ms")
        box.hush(0.31); var curve = ""; for _ in 0 ..< 9 { curve += " \(f(Double(box.piece?.player.volume ?? -1), 2))/\(f(Double(box.endless.outputVolume), 2))"; await wait(0.1) }; say("hush(0.31), music/loops every 0.1 s:" + curve)
        box.music(nil, fade: 0.1, then: nil); await wait(0.5); say("silence: \(box.piece == nil)")
    }
}

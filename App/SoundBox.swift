import AudioToolbox
import AVFoundation
import UIKit

/// Plays the sounds of `App/Sounds`: short effects and endless loops through one audio engine, music through players that fade into each other or follow each other on one clock.
/// Uses the "ambient" category: the silent switch works, and the player's own music keeps running.
final class SoundBox: NSObject, AVAudioPlayerDelegate {
    private var engine = AVAudioEngine(), effects = AVAudioMixerNode(), endless = AVAudioMixerNode()
    /// What is heard very often has been recorded several times: `throw`, `throw-1`, `throw-2` are takes of one sound and are used in turns.
    private var buffers: [String: [AVAudioPCMBuffer]] = [:], turns: [String: Int] = [:]
    private struct Voice { let player: AVAudioPlayerNode, speed: AVAudioUnitVarispeed; var began = 0.0, busyUntil = 0.0 }
    private var voices: [Voice] = [], loops: [String: (voice: Voice, volume: Float)] = [:]
    private var soundVolume: Float = 1, musicVolume: Float = 1
    private var isActive = true, lastTry = 0.0
    /// Pieces were mastered to the same loudness; this is how far each of them stays behind the effects. The same numbers stand in `Preview/web/audio.js`.
    private static let levels: [String: Float] = ["music_title": 0.68, "music_match": 0.55, "music_rush": 0.65, "music_room": 0.58, "music_win": 0.68, "music_lose": 0.68, "music_draw": 0.68, "music_win_loop": 0.5, "music_lose_loop": 0.55]
    /// Effects and loops before and behind the limiter: in the fullest second of a match everything together just stays below full level.
    private static let before: Float = 0.89, behind: Float = 0.8
    /// Signals for which the music steps back for a moment. Played at half the volume or less they are far away and count for nothing.
    private static let signals: Set<String> = ["horn", "golden_won", "sink", "whistle_end", "burp_big_0", "burp_big_1", "burp_big_2", "chomp", "incoming", "roller"]

    override init() {
        super.init(); build()
        Task { buffers = await Self.read().buffers; if isActive { start() } }
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification, object: nil)
        center.addObserver(self, selector: #selector(rerouted), name: AVAudioSession.routeChangeNotification, object: nil)
        center.addObserver(self, selector: #selector(othersChanged), name: AVAudioSession.silenceSecondaryAudioHintNotification, object: nil)
        center.addObserver(self, selector: #selector(lost), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
        start()
    }
    private func build() {
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.ambient, mode: .default); try? session.setPreferredIOBufferDuration(0.005)     // a sound must fall together with the finger
        try? session.setPrefersNoInterruptionsFromSystemAlerts(true)                                             // a call that only rings in a banner does not silence a match
        // Twenty sounds at once can be louder than a loudspeaker can be. This one looks two milliseconds ahead and pushes only the peaks down.
        let limiter = AVAudioUnitEffect(audioComponentDescription: AudioComponentDescription(componentType: kAudioUnitType_Effect, componentSubType: kAudioUnitSubType_PeakLimiter, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0))
        AudioUnitSetParameter(limiter.audioUnit, kLimiterParam_AttackTime, kAudioUnitScope_Global, 0, 0.002, 0); AudioUnitSetParameter(limiter.audioUnit, kLimiterParam_DecayTime, kAudioUnitScope_Global, 0, 0.06, 0)
        for m in [effects, endless, limiter] { engine.attach(m) }
        engine.connect(endless, to: effects, format: nil); engine.connect(effects, to: limiter, format: nil); engine.connect(limiter, to: engine.mainMixerNode, format: nil)
        engine.mainMixerNode.outputVolume = Self.behind; effects.outputVolume = soundVolume * Self.before
        voices = (0 ..< 20).map { _ in voice(to: effects) }
        NotificationCenter.default.addObserver(self, selector: #selector(restart), name: .AVAudioEngineConfigurationChange, object: engine)
    }
    /// All effects are mono files with 44.1 kHz.
    private let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!
    private nonisolated struct Loaded: @unchecked Sendable { var buffers: [String: [AVAudioPCMBuffer]] = [:] }           // written once before anybody else sees it
    @concurrent private static func read() async -> Loaded {
        var l = Loaded()
        for url in Bundle.main.urls(forResourcesWithExtension: "wav", subdirectory: nil) ?? [] {
            guard let f = try? AVAudioFile(forReading: url), let b = AVAudioPCMBuffer(pcmFormat: f.processingFormat, frameCapacity: AVAudioFrameCount(f.length)), (try? f.read(into: b)) != nil else { continue }
            l.buffers[String(url.deletingPathExtension().lastPathComponent.prefix { $0 != "-" }), default: []].append(b)
        }
        return l
    }
    private func voice(to mixer: AVAudioMixerNode) -> Voice {
        let v = Voice(player: AVAudioPlayerNode(), speed: AVAudioUnitVarispeed())
        engine.attach(v.player); engine.attach(v.speed); engine.connect(v.player, to: v.speed, format: format); engine.connect(v.speed, to: mixer, format: format)
        return v
    }

    // MARK: Awake or not

    /// `anew` = the engine has been stopped by somebody else: what a loop had in its hands is gone.
    private func start(anew: Bool = false) {
        guard isActive else { return }
        Task {
            await Self.wake()
            guard isActive else { return }
            if !engine.isRunning { try? engine.start() }
            guard engine.isRunning else { return }                                                               // a player of an engine that stands still may not be started: that ends the app
            for (name, l) in loops where l.volume > 0 { if anew { l.voice.player.stop() }; if !l.voice.player.isPlaying { run(name, l.voice) } }
            refreshMusic()
        }
    }
    @concurrent private static func wake() async { try? AVAudioSession.sharedInstance().setActive(true) }        // may take long, and no picture waits for it
    /// Something took the loudspeaker away and has not given it back. A call that was answered from the banner reports its end only when it is over, while the game goes on: so we ask ourselves, once a second at most.
    private func revive() {
        let now = CACurrentMediaTime()
        guard isActive, !engine.isRunning, now - lastTry > 0.9 else { return }
        lastTry = now; start(anew: true)
    }

    // The system calls these five, some of them from threads of its own.
    @objc private nonisolated func restart() { Task { @MainActor in self.start(anew: true) } }
    @objc private nonisolated func interrupted(_ n: Notification) {
        let isOver = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue
        Task { @MainActor in
            if isOver { self.start(anew: true) } else { for s in [1.0, 3, 8] { self.after(s) { self.revive() } } }
        }
    }
    /// Headphones were pulled out: what was private does not go on in the room. The music rests until the next piece or until they are back; the effects stay, they are the answers to the fingers.
    @objc private nonisolated func rerouted(_ n: Notification) {
        guard let why = (n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt).flatMap({ AVAudioSession.RouteChangeReason(rawValue: $0) }) else { return }
        let before = (n.userInfo?[AVAudioSessionRouteChangePreviousRouteKey] as? AVAudioSessionRouteDescription)?.outputs.map(\.portType) ?? []
        let wasPrivate = before.contains { [.headphones, .bluetoothA2DP, .bluetoothLE].contains($0) }
        Task { @MainActor in
            if why == .oldDeviceUnavailable, wasPrivate { self.isUnplugged = true; self.silence(0.05) } else if why == .newDeviceAvailable, self.isUnplugged { self.isUnplugged = false; self.refreshMusic() }
        }
    }
    /// The sound service of the system has crashed and is back: everything that belonged to it has to be made anew.
    @objc private nonisolated func lost() {
        Task { @MainActor in
            let was = self.loops.mapValues { $0.volume }
            self.engine = AVAudioEngine(); self.effects = AVAudioMixerNode(); self.endless = AVAudioMixerNode(); self.loops = [:]; self.piece = nil; self.follower = nil; self.old = []; self.clock = nil
            self.build(); for (name, v) in was { self.loops[name] = (self.voice(to: self.endless), v); self.loops[name]?.voice.player.volume = v }
            self.start(); self.setVolumes(sound: self.soundVolume, music: self.musicVolume)
        }
    }
    /// The player starts or stops music of another app: ours gives way.
    @objc private nonisolated func othersChanged() { Task { @MainActor in self.refreshMusic() } }

    func active(_ on: Bool) {
        isActive = on
        if on { isUnplugged = false; start() } else { piece?.player.pause(); unset(); old.forEach { $0.stop() }; old = []; engine.pause() }
    }
    func setVolumes(sound: Float, music: Float) {
        soundVolume = sound; musicVolume = music; effects.outputVolume = sound * Self.before; refreshMusic()
    }
    private func after(_ seconds: Double, _ f: @escaping @MainActor () -> Void) { Task { try? await Task.sleep(for: .seconds(seconds)); f() } }

    // MARK: Effects

    func play(_ name: String, volume: Float, rate: Float, pan: Float) {
        guard isActive, soundVolume > 0 else { return }
        guard engine.isRunning else { return revive() }
        guard let all = buffers[name] else { return }
        let turn = turns[name, default: 0], b = all[turn % all.count]; turns[name] = turn + 1
        let now = CACurrentMediaTime()
        let worth = voices.map { $0.busyUntil <= now ? 0 : $0.busyUntil - now + (now - $0.began < 0.2 ? 10 : 0) }      // a free voice, or one that is nearly over, never one that has just begun
        let i = worth.indices.min { worth[$0] < worth[$1] }!, v = voices[i]
        voices[i].began = now; voices[i].busyUntil = now + Double(b.frameLength) / b.format.sampleRate / Double(rate)
        v.player.stop(); v.player.volume = volume; v.player.pan = pan; v.speed.rate = rate
        v.player.scheduleBuffer(b, at: nil, options: .interrupts, completionHandler: nil); v.player.play()
        if volume > 0.5, Self.signals.contains(name) { duck(for: min(2.5, Double(b.frameLength) / b.format.sampleRate)) }
    }
    func loop(_ name: String, volume: Float, rate: Float) {
        if loops[name] == nil { guard volume > 0 else { return }; loops[name] = (voice(to: endless), 0) }
        guard var l = loops[name] else { return }
        let was = l.volume, p = l.voice.player
        l.voice.speed.rate = rate; l.volume = volume; loops[name] = l
        if volume > 0 {
            p.volume = volume; if !p.isPlaying, engine.isRunning { run(name, l.voice) }
        } else if was > 0 {                                                                     // four small steps instead of a cut
            for (i, k) in [Float(0.6), 0.3, 0.1].enumerated() { after(0.015 * Double(i)) { if self.loops[name]?.volume == 0 { p.volume = was * k } } }
            after(0.045) { if self.loops[name]?.volume == 0 { p.stop() } }
        }
    }
    private func run(_ name: String, _ v: Voice) { if let b = buffers[name]?.first { v.player.scheduleBuffer(b, at: nil, options: .loops, completionHandler: nil); v.player.play() } }

    // MARK: Room for the great moments

    /// How much of music and loops is left: 1, less while a signal speaks (only the music), almost nothing while the whole game holds its breath.
    private var air: Float = 1, duckedUntil = 0.0, hushedUntil = 0.0, airing = 0
    private func duck(for seconds: Double) { duckedUntil = max(duckedUntil, CACurrentMediaTime() + seconds); breathe(); after(seconds) { self.breathe() } }
    /// The whole game holds its breath.
    func hush(_ seconds: Double) { hushedUntil = max(hushedUntil, CACurrentMediaTime() + seconds); breathe(); after(seconds) { self.breathe() } }
    private func breathe() {
        let now = CACurrentMediaTime() + 0.02, goal: Float = now < hushedUntil ? 0.2 : now < duckedUntil ? 0.63 : 1
        guard goal != air else { return }
        let long = goal < air ? 0.06 : 0.4, from = endless.outputVolume, to = goal < 0.5 ? goal : 1
        air = goal; airing += 1
        for m in [piece, follower].compactMap(\.self) { m.player.setVolume(level(m.name), fadeDuration: long) }
        guard from != to else { return }
        let steps = long < 0.1 ? 4 : 20, turn = airing
        for i in 1 ... steps { after(long * Double(i) / Double(steps)) { if self.airing == turn { self.endless.outputVolume = from + (to - from) * Float(i) / Float(steps) } } }
    }

    // MARK: Music

    private final class Piece {
        let name: String, player: AVAudioPlayer
        /// When its first note sounds or would have sounded, by `CACurrentMediaTime`. nil = it follows no clock.
        let zero: Double?
        /// Its beginning stands on the clock of the loudspeaker.
        var isSet = false
        init(_ n: String, _ p: AVAudioPlayer, _ z: Double?) { name = n; player = p; zero = z }
        var length: Double { player.duration }
        var isLoop: Bool { player.numberOfLoops < 0 }
    }
    /// What the game wants to hear, also while the music is off or another app plays.
    private var plan: (name: String?, next: String?, zero: Double?) = (nil, nil, nil)
    private var piece: Piece?, follower: Piece?, old: [AVAudioPlayer] = [], isUnplugged = false
    /// Always paused: as long as one player is, the clock of the loudspeaker (`deviceCurrentTime`) runs on through the silence of the countdown. It would fall back to 0 otherwise.
    private var clock: AVAudioPlayer?
    /// Without a follower these play once all the same: the rush ends with the match.
    private static let once: Set<String> = ["music_rush"]
    private func level(_ name: String) -> Float { musicVolume * (Self.levels[name] ?? 0.5) * air }
    private var mayPlay: Bool { isActive && musicVolume > 0 && !isUnplugged && !AVAudioSession.sharedInstance().secondaryAudioShouldBeSilencedHint }

    func music(_ name: String?, fade: Double, then next: String?, at time: Double? = nil) {
        let zero = time.map { CACurrentMediaTime() - $0 }
        if let name, name != piece?.name { isUnplugged = false }
        if let m = piece, let f = follower, f.name == name, f.isSet || m.length - m.player.currentTime < 0.25 { return }        // it comes by itself in this moment, and in time
        let isSame = name != nil && name == piece?.name
        plan = (name, next, isSame ? zero ?? piece?.zero : zero)
        if isSame, !isAstray { return }
        change(fade: isSame ? 0.4 : fade)
    }
    /// The piece that is playing is so far from the clock it should follow that an ear beside another phone would notice. Clock is compared with clock: what the player itself says about its place may be late by the way to the headphones.
    private var isAstray: Bool {
        guard let m = piece, let zero = plan.zero else { return false }
        let off = abs(zero - (m.zero ?? CACurrentMediaTime() - m.player.currentTime)), round = m.isLoop ? off.truncatingRemainder(dividingBy: m.length) : off
        return min(round, m.isLoop ? m.length - round : round) > 0.08
    }
    private func silence(_ fade: Double) {
        unset(); follower = nil
        guard let p = piece?.player else { return }
        let isWaiting = (piece?.zero ?? 0) > CACurrentMediaTime()                                // set for the bell, and there will be no bell
        piece = nil; if isWaiting { p.stop(); return }
        p.setVolume(0, fadeDuration: fade); old.append(p); after(fade + 0.1) { p.stop(); self.old.removeAll { $0 === p } }
    }
    private func change(fade: Double) {
        silence(fade)
        guard mayPlay, let name = plan.name, let p = player(name, isLast: plan.next == nil) else { return }
        if let zero = plan.zero, p.numberOfLoops == 0, CACurrentMediaTime() - zero > p.duration - 0.2 {     // it would be over by now
            guard let n = plan.next else { return }
            plan = (n, nil, zero + p.duration); return change(fade: fade)
        }
        let m = Piece(name, p, plan.zero), isMiddle = m.zero.map { CACurrentMediaTime() - $0 > 0.1 } ?? false; piece = m
        p.volume = isMiddle ? 0 : level(name)                                                     // a beginning is composed: its first stroke is never faded in
        run(m); if isMiddle { p.setVolume(level(name), fadeDuration: max(0.05, fade)) }
        if let n = plan.next, let q = player(n, isLast: true) { follower = Piece(n, q, m.zero.map { $0 + p.duration }); q.prepareToPlay(); watch(m) }
    }
    private func player(_ name: String, isLast: Bool) -> AVAudioPlayer? {
        guard let url = Bundle.main.url(forResource: name, withExtension: "flac"), let p = try? AVAudioPlayer(contentsOf: url) else { return nil }
        p.numberOfLoops = isLast && !Self.once.contains(name) ? -1 : 0; p.delegate = self
        return p
    }
    /// Begins, or goes on after a pause. A piece that follows a clock goes on where it has to be by now: a twentieth of a second later, but exactly there.
    private func run(_ m: Piece) {
        let p = m.player, soon = 0.05
        if clock == nil { clock = player("music_draw", isLast: false); clock?.volume = 0 }
        clock?.play(); clock?.pause(); p.prepareToPlay()
        guard let zero = m.zero else { p.play(); return }
        let place = CACurrentMediaTime() + soon - zero
        p.currentTime = place <= 0 ? 0 : m.isLoop ? place.truncatingRemainder(dividingBy: m.length) : min(place, m.length - 0.01)
        p.play(atTime: p.deviceCurrentTime + soon + max(0, -place))
    }
    /// In the last second of a piece its follower is put on the clock of the loudspeaker: no hole and no stumble between the two.
    private func watch(_ m: Piece) {
        Task {
            while let f = follower, piece === m, !f.isSet {
                let rest = m.length - m.player.currentTime
                if rest < 1, m.player.isPlaying { f.player.volume = level(f.name); f.isSet = f.player.play(atTime: m.player.deviceCurrentTime + max(0.005, rest)); if f.isSet { return } }
                try? await Task.sleep(for: .seconds(min(3, max(0.05, rest - 0.9))))
            }
        }
    }
    /// Takes a follower that waits for its moment off the clock again.
    private func unset() { if let f = follower, f.isSet { f.player.stop(); f.player.currentTime = 0; f.isSet = false } }

    private func refreshMusic() {
        guard isActive else { return }
        guard mayPlay else { return silence(0.2) }
        if let m = piece {
            m.player.setVolume(level(m.name), fadeDuration: 0.1)
            guard !m.player.isPlaying else { return }
            if let zero = m.zero, !m.isLoop, CACurrentMediaTime() - zero > m.length - 0.2 { change(fade: 0.3) } else { run(m); watch(m) }      // it has ended while nobody listened: on to the next
        } else {
            if plan.zero == nil, let n = plan.next { plan = (n, nil, nil) }                      // the fanfare is not blown twice
            change(fade: 0.4)
        }
    }
    nonisolated func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        let id = ObjectIdentifier(player)
        Task { @MainActor in
            guard let m = self.piece, ObjectIdentifier(m.player) == id else { return }
            let f = self.follower; self.piece = f; self.follower = nil; self.plan = (f?.name, nil, f?.zero)
            if let f, !f.isSet { f.player.volume = self.level(f.name); self.run(f) }
        }
    }
}

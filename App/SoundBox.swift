import AVFoundation
import UIKit
import os

/// Plays the sounds of `App/Sounds`: short effects, endless loops and music. It knows the names, the levels and what the game wants to hear.
/// `Mixer` adds everything up on the thread of the loudspeaker, `Loudspeaker` talks to the system on a queue of its own: no call of this class makes a picture wait.
/// Uses the "ambient" category: the silent switch works, and the player's own music keeps running.
final class SoundBox: NSObject {
    private let mixer = Mixer(), speaker: Loudspeaker
    /// What is heard very often has been recorded several times: `throw`, `throw-1`, `throw-2` are takes of one sound and are used in turns.
    private var sounds: [String: [Mixer.Tape]] = [:], turns: [String: Int] = [:]
    private var loops: [String: (place: Int?, volume: Float, rate: Float)] = [:]
    private var soundVolume: Float = 1, musicVolume: Float = 1
    private var isActive = true, isUnplugged = false, isStale = false, changes = 0
    /// Pieces were mastered to the same loudness; this is how far each of them stays behind the effects. The same numbers stand in `Preview/web/audio.js`.
    private static let levels: [String: Float] = ["music_title": 0.68, "music_match": 0.55, "music_rush": 0.65, "music_room": 0.58, "music_win": 0.68, "music_lose": 0.68, "music_draw": 0.68, "music_win_loop": 0.5, "music_lose_loop": 0.55]
    /// Signals for which the music steps back for a moment. Played at half the volume or less they are far away and count for nothing.
    private static let signals: Set<String> = ["horn", "golden_won", "sink", "whistle_end", "burp_big_0", "burp_big_1", "burp_big_2", "chomp", "incoming", "roller"]

    override init() {
        speaker = Loudspeaker(mixer)
        super.init()
        for (k, name) in Self.pieces.enumerated() { if let url = Bundle.main.url(forResource: name, withExtension: "flac"), let t = Self.head(url) { mixer.put(t, at: k, ready: 0) } }
        Task {
            sounds = await Self.read()
            for (name, l) in loops { loops[name] = nil; loop(name, volume: l.volume, rate: l.rate) }
            for name in Self.ready { await load(name) }
        }
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification, object: nil)
        center.addObserver(self, selector: #selector(rerouted), name: AVAudioSession.routeChangeNotification, object: nil)
        center.addObserver(self, selector: #selector(othersChanged), name: AVAudioSession.silenceSecondaryAudioHintNotification, object: nil)
        center.addObserver(self, selector: #selector(restart), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
        center.addObserver(self, selector: #selector(restart), name: .AVAudioEngineConfigurationChange, object: nil)
        start()
    }

    // MARK: Awake or not

    /// `anew` = with a new engine: the old one belonged to a loudspeaker or to a sound service that is gone, or somebody else has stopped it. What happened while the game was away is made up for when it comes back.
    private func start(anew: Bool = false) {
        if isActive { speaker.wake(anew: anew || isStale); isStale = false } else if anew { isStale = true }
    }
    /// Something took the loudspeaker away and has not given it back. A call that was answered from the banner reports its end only when it is over, while the game goes on: so we ask ourselves, once a second at most.
    private func revive() {
        if isActive, CACurrentMediaTime() - mixer.heard > 0.5, speaker.mayWake { start(anew: true) }
    }

    // The system calls these four, some of them from threads of its own.
    /// Headphones that connect change everything several times in a moment: one new engine, a quarter of a second behind the last change.
    @objc private nonisolated func restart() {
        Task { @MainActor in
            self.changes += 1; let mine = self.changes
            self.after(0.25) { if mine == self.changes { self.start(anew: true) } }
            for s in [1.5, 4] { self.after(s) { self.revive() } }
        }
    }
    @objc private nonisolated func interrupted(_ n: Notification) {
        let isOver = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue
        Task { @MainActor in
            if isOver { self.start(anew: true) } else { for s in [1.0, 3, 8] { self.after(s) { self.revive() } } }
        }
    }
    /// Headphones were pulled out: what was private does not go on in the room. The music is silent until the next piece or until they are back; the effects stay, they are the answers to the fingers.
    @objc private nonisolated func rerouted(_ n: Notification) {
        guard let why = (n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt).flatMap({ AVAudioSession.RouteChangeReason(rawValue: $0) }) else { return }
        let before = (n.userInfo?[AVAudioSessionRouteChangePreviousRouteKey] as? AVAudioSessionRouteDescription)?.outputs.map(\.portType) ?? []
        let wasPrivate = before.contains { [.headphones, .bluetoothA2DP, .bluetoothLE].contains($0) }
        Task { @MainActor in
            if why == .oldDeviceUnavailable, wasPrivate { self.isUnplugged = true } else if why == .newDeviceAvailable { self.isUnplugged = false } else { return }
            self.tell()
        }
    }
    /// The player starts or stops music of another app: ours gives way.
    @objc private nonisolated func othersChanged(_ n: Notification) {
        let plays = n.userInfo?[AVAudioSessionSilenceSecondaryAudioHintTypeKey] as? UInt == AVAudioSession.SilenceSecondaryAudioHintType.begin.rawValue
        mixer.set(others: plays)
    }

    func active(_ on: Bool) {
        isActive = on
        if on { isUnplugged = false; tell(); start() } else { speaker.rest() }
    }
    func setVolumes(sound: Float, music: Float) { soundVolume = sound; musicVolume = music; tell() }
    /// Music that must not be heard is played all the same, without a sound: so it is in the right place when it may be heard again, and no fanfare is blown twice.
    private func tell() { mixer.set(sound: soundVolume, music: isUnplugged ? 0 : musicVolume) }
    private func after(_ seconds: Double, _ f: @escaping @MainActor () -> Void) { Task { try? await Task.sleep(for: .seconds(seconds)); f() } }

    // MARK: Effects

    func play(_ name: String, volume: Float, rate: Float, pan: Float) {
        guard isActive, soundVolume > 0, let all = sounds[name] else { return }
        let now = CACurrentMediaTime(), turn = turns[name, default: 0], t = all[turn % all.count]
        guard now - mixer.heard < 0.5 else { return revive() }
        turns[name] = turn + 1; mixer.hit(Mixer.Hit(tape: t, volume: volume, rate: rate, pan: pan))
        if volume > 0.5, Self.signals.contains(name) { mixer.duck(until: now + min(2.5, Double(t.count) / t.rate)) }
    }
    func loop(_ name: String, volume: Float, rate: Float) {
        guard volume > 0 || loops[name] != nil else { return }
        if let l = loops[name], l.volume == volume, l.rate == rate { return }
        var place = loops[name]?.place
        if let place { mixer.loop(place, volume: volume, rate: rate) } else if let t = sounds[name]?.first { place = mixer.add(loop: Mixer.Endless(tape: t, volume: volume, rate: rate)) }
        loops[name] = (place, volume, rate)
    }
    /// The whole game holds its breath.
    func hush(_ seconds: Double) { mixer.hush(until: CACurrentMediaTime() + seconds) }

    // MARK: Music

    /// The pieces in the order of their places on the shelf of the mixer.
    private nonisolated static let pieces = ["music_title", "music_win", "music_lose", "music_draw", "music_room", "music_match", "music_rush", "music_win_loop", "music_lose_loop"]
    /// Without a follower these play once all the same: the rush ends with the match.
    private static let once: Set<String> = ["music_rush"]
    /// What has to be there on the bell or in the moment of the end is unpacked once, one after the other behind the effects, and stays: a busy phone may need seconds for a file.
    private static let ready = ["music_match", "music_rush", "music_win", "music_lose", "music_draw"]
    /// What the game wants to hear. `zero` = when its first note sounds or would have sounded, by `CACurrentMediaTime`; nil = as soon as it is there.
    private var plan: (name: String?, next: String?, zero: Double?, fade: Double) = (nil, nil, nil, 0.2)
    private var before: [String] = [], isLoading: Set<String> = [], isLoaded: Set<String> = []

    /// `time` = how many seconds of the piece should have been heard by now, below 0 = its first note comes in so many seconds. If it plays already and is in the right place, it just goes on.
    func music(_ name: String?, fade: Double, then next: String?, at time: Double? = nil) {
        let zero = time.map { CACurrentMediaTime() - $0 }
        if name != plan.name { before = [plan.name, plan.next].compactMap(\.self); if name != nil, isUnplugged { isUnplugged = false; tell() } }
        plan = (name, next, zero, fade); strike()
    }
    private func strike() {
        func piece(_ name: String?, isLast: Bool) -> Mixer.Piece? {
            guard let name, let k = Self.pieces.firstIndex(of: name) else { return nil }
            fetch(name)
            return Mixer.Piece(index: k, level: Self.levels[name] ?? 0.5, isLoop: isLast && !Self.once.contains(name))
        }
        mixer.play(piece(plan.name, isLast: plan.next == nil), then: piece(plan.next, isLast: true), zero: plan.zero, fade: plan.fade)
        after(plan.fade + 2) { self.tidy() }
    }
    private func fetch(_ name: String) { if !isLoaded.contains(name) { Task { await load(name) } } }
    private func load(_ name: String) async {
        guard let k = Self.pieces.firstIndex(of: name), !isLoaded.contains(name), isLoading.insert(name).inserted else { return }
        for pause in [0.2, 1, 3, 0] { if await Self.unpack(k, onto: mixer) { isLoaded.insert(name); break }; try? await Task.sleep(for: .seconds(pause)) }
        isLoading.remove(name)
    }
    /// Ten seconds of music are more than a megabyte: of the title, the room and the endless ends only what plays, what follows and what played before stays in memory.
    private func tidy() {
        let stay = Set(Self.ready + before + [plan.name, plan.next].compactMap(\.self))
        for name in isLoaded.subtracting(stay) { if let k = Self.pieces.firstIndex(of: name), let t = mixer.takeBack(k) { isLoaded.remove(name); Task.detached { t.samples?.deallocate() } } }
    }

    // MARK: Files

    private nonisolated static func tape(_ url: URL, isReady: (Mixer.Tape, Int) -> Void = { _, _ in }) -> Mixer.Tape? {
        guard let f = try? AVAudioFile(forReading: url, commonFormat: .pcmFormatInt16, interleaved: true), f.length > 0, let b = AVAudioPCMBuffer(pcmFormat: f.processingFormat, frameCapacity: AVAudioFrameCount(min(f.length, 32768))) else { return nil }
        let channels = Int(f.processingFormat.channelCount), count = Int(f.length), s = UnsafeMutablePointer<Int16>.allocate(capacity: count * channels), t = Mixer.Tape(samples: s, count: count, channels: channels, rate: f.processingFormat.sampleRate)
        s.initialize(repeating: 0, count: count * channels)
        var n = 0
        while n < count, (try? f.read(into: b)) != nil, b.frameLength > 0, let from = b.int16ChannelData?[0] {
            let m = min(Int(b.frameLength), count - n)
            (s + n * channels).update(from: from, count: m * channels); n += m; isReady(t, n)                // what is there can be played already
        }
        if n < count { isReady(t, count) }                                                                   // a file that breaks off ends in silence
        return t
    }
    @concurrent private static func read() async -> [String: [Mixer.Tape]] {
        var all: [String: [Mixer.Tape]] = [:]
        for url in Bundle.main.urls(forResourcesWithExtension: "wav", subdirectory: nil) ?? [] { if let t = tape(url) { all[String(url.deletingPathExtension().lastPathComponent.prefix { $0 != "-" }), default: []].append(t) } }
        return all
    }
    /// How long a piece is has to be known before its first note. It stands in the first bytes of the file: 20 bits rate, 3 bits sides, 5 bits depth, 36 bits samples.
    private static func head(_ url: URL) -> Mixer.Tape? {
        guard let d = try? FileHandle(forReadingFrom: url).read(upToCount: 26), d.count == 26, d.starts(with: Data("fLaC".utf8)) else { return nil }
        let x = d.suffix(8).reduce(UInt64(0)) { $0 << 8 | UInt64($1) }
        return Mixer.Tape(samples: nil, count: Int(x & 0xF_FFFF_FFFF), channels: Int(x >> 41 & 7) + 1, rate: Double(x >> 44))
    }
    @concurrent private static func unpack(_ k: Int, onto mixer: Mixer) async -> Bool {
        guard let url = Bundle.main.url(forResource: pieces[k], withExtension: "flac") else { return false }
        return tape(url) { mixer.put($0, at: k, ready: $1) } != nil
    }
}

/// Talks to the sound service of the system, on a queue of its own: some of its answers take a tenth of a second.
private nonisolated final class Loudspeaker: @unchecked Sendable {
    private let queue = DispatchQueue(label: "loudspeaker", qos: .userInteractive), mixer: Mixer
    private var engine: AVAudioEngine?
    /// Orders to wake that are not carried out yet, when the last one was, and whether the engine has run since.
    private let orders = OSAllocatedUnfairLock(initialState: (open: 0, done: 0.0, runs: false))

    init(_ m: Mixer) { mixer = m; queue.async { m.prepare() } }

    /// Finding wireless headphones can take a second or two: who is still waking up is not woken once more, and who has just got up is given time for the first sample.
    var mayWake: Bool { orders.withLock { $0.open == 0 && CACurrentMediaTime() - $0.done > ($0.runs ? 2.5 : 0.9) } }

    /// Lets the loudspeaker ask for samples.
    func wake(anew: Bool) {
        orders.withLock { $0.open += 1 }
        queue.async { [self] in
            let session = AVAudioSession.sharedInstance()
            if anew { engine?.stop(); engine = nil }
            if engine == nil {
                try? session.setCategory(.ambient, mode: .default); try? session.setPreferredIOBufferDuration(0.005)             // a sound must fall together with the finger
                try? session.setPrefersNoInterruptionsFromSystemAlerts(true)                                                     // a call that only rings in a banner does not silence a match
            }
            try? session.setActive(true)
            mixer.set(others: session.secondaryAudioShouldBeSilencedHint)                                                        // music of another app: known before our first note
            let e = engine ?? build(); engine = e
            if !e.isRunning { try? e.start() }
            let runs = e.isRunning; orders.withLock { $0.open -= 1; $0.done = CACurrentMediaTime(); $0.runs = runs }
        }
    }
    func rest() { queue.async { [self] in engine?.pause() } }

    private func build() -> AVAudioEngine {
        let e = AVAudioEngine(), format = AVAudioFormat(standardFormatWithSampleRate: Mixer.rate, channels: 2)!, node = Self.source(mixer, format)
        e.attach(node); e.connect(node, to: e.mainMixerNode, format: format)
        return e
    }
    /// The one thing that sounds. Its block runs on the thread of the loudspeaker and belongs to no actor.
    private static func source(_ mixer: Mixer, _ format: AVAudioFormat) -> AVAudioSourceNode {
        var base = mach_timebase_info_data_t(); mach_timebase_info(&base)
        let tick = Double(base.numer) / Double(base.denom) / 1e9
        return AVAudioSourceNode(format: format) { @Sendable _, time, frames, list in
            let sides = UnsafeMutableAudioBufferListPointer(list)
            guard sides.count == 2, let l = sides[0].mData?.assumingMemoryBound(to: Float.self), let r = sides[1].mData?.assumingMemoryBound(to: Float.self) else { return noErr }
            let host = time.pointee.mFlags.contains(.hostTimeValid) ? time.pointee.mHostTime : mach_absolute_time()
            mixer.render(l, r, Int(frames), at: Double(host) * tick)
            return noErr
        }
    }
}

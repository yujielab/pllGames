import AVFoundation
import UIKit

/// Plays the sounds of `App/Sounds`: short effects and endless loops through one audio engine, music through two players that fade into each other.
/// Uses the "ambient" category: the silent switch works, and the player's own music keeps running.
final class SoundBox: NSObject, AVAudioPlayerDelegate {
    private let engine = AVAudioEngine(), effects = AVAudioMixerNode()
    private var buffers: [String: AVAudioPCMBuffer] = [:]
    private struct Voice { let player: AVAudioPlayerNode, speed: AVAudioUnitVarispeed; var busyUntil = 0.0 }
    private var voices: [Voice] = [], loops: [String: (voice: Voice, volume: Float)] = [:]
    private var soundVolume: Float = 1, musicVolume: Float = 1
    private var track: (name: String, player: AVAudioPlayer)?, old: [AVAudioPlayer] = [], next: String?, wanted: String?
    private var isActive = true
    /// Pieces were mastered to the same loudness; this is how far each of them stays behind the effects.
    private static let levels: [String: Float] = ["music_title": 0.8, "music_match": 0.55, "music_rush": 0.65, "music_room": 0.7, "music_win_loop": 0.6, "music_lose_loop": 0.6]
    /// Signals for which the music steps back for a moment.
    private static let signals: Set<String> = ["horn", "golden_won", "sink", "whistle_end"]
    private var duckedUntil = 0.0

    override init() {
        super.init()
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.ambient, mode: .default); try? session.setPreferredIOBufferDuration(0.005)     // a sound must fall together with the finger
        Task { buffers = await Self.read().buffers; if isActive { start() } }
        engine.attach(effects); engine.connect(effects, to: engine.mainMixerNode, format: nil)
        voices = (0 ..< 14).map { _ in voice() }
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(restart), name: .AVAudioEngineConfigurationChange, object: engine)
        center.addObserver(self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification, object: nil)
        center.addObserver(self, selector: #selector(othersChanged), name: AVAudioSession.silenceSecondaryAudioHintNotification, object: nil)
        start()
    }
    /// All effects are mono files with 44.1 kHz.
    private let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!
    private nonisolated struct Loaded: @unchecked Sendable { var buffers: [String: AVAudioPCMBuffer] = [:] }           // written once before anybody else sees it
    @concurrent private static func read() async -> Loaded {
        var l = Loaded()
        for url in Bundle.main.urls(forResourcesWithExtension: "wav", subdirectory: nil) ?? [] {
            guard let f = try? AVAudioFile(forReading: url), let b = AVAudioPCMBuffer(pcmFormat: f.processingFormat, frameCapacity: AVAudioFrameCount(f.length)), (try? f.read(into: b)) != nil else { continue }
            l.buffers[url.deletingPathExtension().lastPathComponent] = b
        }
        return l
    }
    private func voice() -> Voice {
        let v = Voice(player: AVAudioPlayerNode(), speed: AVAudioUnitVarispeed())
        engine.attach(v.player); engine.attach(v.speed); engine.connect(v.player, to: v.speed, format: format); engine.connect(v.speed, to: effects, format: format)
        return v
    }
    private func start() {
        guard isActive else { return }
        try? AVAudioSession.sharedInstance().setActive(true); if !engine.isRunning { try? engine.start() }
        for (name, l) in loops where l.volume > 0 && !l.voice.player.isPlaying { run(name, l.voice) }
    }
    // The system calls these three from threads of its own.
    @objc private nonisolated func restart() { Task { @MainActor in self.start() } }
    @objc private nonisolated func interrupted(_ n: Notification) {
        guard n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue else { return }
        Task { @MainActor in self.start(); self.refreshMusic() }
    }
    /// The player starts or stops music of another app: ours gives way.
    @objc private nonisolated func othersChanged() { Task { @MainActor in self.refreshMusic() } }

    func active(_ on: Bool) {
        isActive = on
        if on { start(); refreshMusic() } else { track?.player.pause(); old.forEach { $0.stop() }; old = []; engine.pause() }
    }
    func setVolumes(sound: Float, music: Float) {
        soundVolume = sound; musicVolume = music; effects.outputVolume = sound; refreshMusic()
    }

    // MARK: Effects

    func play(_ name: String, volume: Float, rate: Float, pan: Float) {
        guard isActive, soundVolume > 0, engine.isRunning, let b = buffers[name] else { return }
        let now = CACurrentMediaTime()
        let i = voices.indices.min { voices[$0].busyUntil < voices[$1].busyUntil }!            // a free voice, or the one that ends first
        let v = voices[i]; voices[i].busyUntil = now + Double(b.frameLength) / b.format.sampleRate / Double(rate)
        v.player.stop(); v.player.volume = volume; v.player.pan = pan; v.speed.rate = rate
        v.player.scheduleBuffer(b, at: nil, options: .interrupts, completionHandler: nil); v.player.play()
        if Self.signals.contains(name) { duck(for: min(2.5, Double(b.frameLength) / b.format.sampleRate)) }
    }
    private func duck(for seconds: Double) {
        duckedUntil = CACurrentMediaTime() + seconds; track?.player.setVolume(level * 0.63, fadeDuration: 0.08)
        Task { try? await Task.sleep(for: .seconds(seconds)); if CACurrentMediaTime() >= self.duckedUntil - 0.05 { self.track?.player.setVolume(self.level, fadeDuration: 0.4) } }
    }
    /// Volume of the piece that is playing.
    private var level: Float { musicVolume * (track.flatMap { Self.levels[$0.name] } ?? 0.9) }
    func loop(_ name: String, volume: Float, rate: Float) {
        if loops[name] == nil { guard volume > 0 else { return }; loops[name] = (voice(), 0) }
        guard var l = loops[name] else { return }
        l.voice.player.volume = volume; l.voice.speed.rate = rate; l.volume = volume; loops[name] = l
        if volume <= 0 { l.voice.player.stop() } else if !l.voice.player.isPlaying, engine.isRunning { run(name, l.voice) }
    }
    private func run(_ name: String, _ v: Voice) { if let b = buffers[name] { v.player.scheduleBuffer(b, at: nil, options: .loops, completionHandler: nil); v.player.play() } }

    // MARK: Music

    func music(_ name: String?, fade: Double, then follow: String?) { wanted = name; next = follow; change(to: name, fade: fade) }
    private func change(to name: String?, fade: Double) {
        guard name != track?.name else { return }
        if let t = track {
            t.player.setVolume(0, fadeDuration: fade); old.append(t.player); let p = t.player
            Task { try? await Task.sleep(for: .seconds(fade + 0.1)); p.stop(); self.old.removeAll { $0 === p } }
        }
        track = nil
        guard let name, musicVolume > 0, isActive, !AVAudioSession.sharedInstance().secondaryAudioShouldBeSilencedHint, let url = Bundle.main.url(forResource: name, withExtension: "flac"), let p = try? AVAudioPlayer(contentsOf: url) else { return }
        p.numberOfLoops = next == nil ? -1 : 0; p.delegate = self; p.volume = 0; p.prepareToPlay(); p.play(); track = (name, p); p.setVolume(level, fadeDuration: max(0.05, fade))
    }
    private func refreshMusic() {
        if musicVolume <= 0 || AVAudioSession.sharedInstance().secondaryAudioShouldBeSilencedHint { change(to: nil, fade: 0.2); return }
        if let p = track?.player { p.setVolume(level, fadeDuration: 0.1); if isActive, !p.isPlaying { p.play() } } else { change(to: wanted, fade: 0.4) }
    }
    nonisolated func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        Task { @MainActor in if let n = self.next { self.next = nil; self.wanted = n; self.track = nil; self.change(to: n, fade: 0.05) } }
    }
}

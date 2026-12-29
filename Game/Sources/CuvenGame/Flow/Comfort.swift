import SpriteKit

/// The device the way the player wants it: everything passes through here, and the switches of the settings decide what arrives.
final class Comfort: Services {
    private let device: any Services
    var profile = Profile() { didSet { if profile.isSoundOn != oldValue.isSoundOn || profile.isMusicOn != oldValue.isMusicOn { device.setVolumes(sound: profile.isSoundOn ? 1 : 0, music: profile.isMusicOn ? 1 : 0) } } }
    init(_ d: any Services) { device = d }

    var language: Language { device.language }
    /// What the system says; the game asks `reduceMotion`.
    var isSystemCalm: Bool { device.reduceMotion }
    var reduceMotion: Bool { profile.isCalm }
    var canVibrate: Bool { device.canVibrate }
    var isTrial: Bool { device.isTrial }
    func feel(_ h: Haptic, strength: Double) { if profile.isVibrationOn { device.feel(h, strength: strength) } }
    func hold(_ h: Haptic?, strength: Double) { if h == nil || profile.isVibrationOn { device.hold(h, strength: strength) } }

    func play(_ sound: String, volume: Double, rate: Double, pan: Double) { device.play(sound, volume: volume, rate: rate, pan: pan) }
    func loop(_ sound: String, volume: Double, rate: Double) { device.loop(sound, volume: volume, rate: rate) }
    func music(_ track: String?, fade: Double, then next: String?) { device.music(track, fade: fade, then: next) }
    func music(_ track: String?, fade: Double, then next: String?, at time: Double?) { device.music(track, fade: fade, then: next, at: time) }
    func hush(_ seconds: Double) { device.hush(seconds) }
    func setVolumes(sound: Double, music: Double) { device.setVolumes(sound: sound, music: music) }
    func attention(_ a: Attention) { device.attention(a) }
    func pace(_ isLively: Bool) { device.pace(isLively) }
    func load(_ key: String) -> String? { device.load(key) }
    func save(_ key: String, _ value: String?) { device.save(key, value) }
    func share(_ text: String, link: String, from: CGRect) { device.share(text, link: link, from: from) }
    func copy(_ text: String) { device.copy(text) }
    func pasted() -> String? { device.pasted() }
    func openLink(_ link: String) { device.openLink(link) }
    func announce(_ text: String) { device.announce(text) }
    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) { device.post(url, token: token, answer: answer) }
    func socket(_ url: String, token: String, _ event: @escaping @MainActor (SocketEvent) -> Void) -> any SocketLine { device.socket(url, token: token, event) }
}

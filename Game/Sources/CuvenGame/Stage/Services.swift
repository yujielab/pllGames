import SpriteKit

/// What the game needs from the device. The app implements it with UIKit, AVFoundation and URLSession, the browser preview with a web page.
public protocol Services: AnyObject {
    var language: Language { get }
    /// True when the person has switched off animation in the system settings.
    var reduceMotion: Bool { get }
    /// An iPhone can, an iPad cannot: without it the settings show no switch for it.
    var canVibrate: Bool { get }

    func play(_ sound: String, volume: Double, rate: Double, pan: Double)
    /// Starts, changes or (volume 0) stops an endless sound such as the sizzling griddle.
    func loop(_ sound: String, volume: Double, rate: Double)
    /// Crossfades to another piece of music; nil = silence. `then` follows when a piece without loop has ended.
    func music(_ track: String?, fade: Double, then next: String?)
    func setVolumes(sound: Double, music: Double)
    func feel(_ h: Haptic)
    /// How much the player needs the screen now: whether it may go dark, and whether a swipe from its edge may leave the game at once.
    func attention(_ a: Attention)

    func load(_ key: String) -> String?
    func save(_ key: String, _ value: String?)

    /// Opens the share sheet. `from` is the button it belongs to, in the coordinates of the scene (y up).
    func share(_ text: String, link: String, from: CGRect)
    func copy(_ text: String)
    func openLink(_ link: String)
    /// Reads a sentence aloud when VoiceOver is on.
    func announce(_ text: String)

    /// Opens a room; answers with the status and the body of the server, or status 0 without connection.
    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void)
    func socket(_ url: String, token: String, _ event: @escaping @MainActor (SocketEvent) -> Void) -> any SocketLine
}

public enum SocketEvent: Sendable {
    case open
    case text(String)
    /// status = HTTP status when the server refused the upgrade, else 0; code = WebSocket close code, 0 when the line simply broke.
    case closed(status: Int, code: Int, body: String)
}
public protocol SocketLine: AnyObject {
    func send(_ text: String)
    func close()
}
public enum Attention: Sendable {
    /// Menus: the device goes to sleep as always.
    case relaxed
    /// Waiting for a friend: the screen stays on.
    case waiting
    /// A match: the screen stays on, and the system's swipes from the edges need a second try.
    case playing
}
public enum Haptic: Int, Sendable { case tap, soft, thud, heavy, success, warning, error }
public enum Language: String, Sendable, CaseIterable { case zh, en }

public extension Services {
    func share(_ text: String, link: String) { share(text, link: link, from: .null) }
}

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
    /// The same for a piece that follows a clock. `at` = how far it has got by now, in seconds: two phones on one table that both give the clock of the room play as one. A loop takes any number and counts round by round.
    /// Below zero = its first note sounds in that many seconds, exactly then. nil = from the beginning as soon as it is ready. Said again for the piece that is playing, it only puts the place right.
    func music(_ track: String?, fade: Double, then next: String?, at time: Double?)
    /// The whole game holds its breath: music and endless sounds nearly vanish within 0.06 s and are back 0.4 s after `seconds` are over. What `play` starts is not touched.
    func hush(_ seconds: Double)
    func setVolumes(sound: Double, music: Double)
    func feel(_ h: Haptic)
    /// A feeling in the hands. `strength` 0 to 1 makes the whole pattern weaker (a small wave, something far away); 1 = as it is written.
    func feel(_ h: Haptic, strength: Double)
    /// A hum that lasts: call it in every frame while the finger holds (`.sauce`) or the thing comes nearer (`.coming`), with how far it is (0 to 1). nil ends it at once; it also dies by itself 0.2 s after the last call.
    func hold(_ h: Haptic?, strength: Double)
    /// How much the player needs the screen now: whether it may go dark, and whether a swipe from its edge may leave the game at once.
    func attention(_ a: Attention)
    /// False = for some seconds nobody has touched anything and nothing moves that matters: sixty pictures a second are enough.
    func pace(_ isLively: Bool)

    func load(_ key: String) -> String?
    func save(_ key: String, _ value: String?)

    /// Opens the share sheet. `from` is the button it belongs to, in the coordinates of the scene (y up).
    func share(_ text: String, link: String, from: CGRect)
    func copy(_ text: String)
    /// What the person has copied elsewhere. Only after a tap on a key that says "paste": the system may ask whether that is all right.
    func pasted() -> String?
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
/// What the hands feel. Every name has one meaning and one pattern of its own (`App/Haptics.swift`), so that it can be told with closed eyes: whoever needs another moment asks for a name instead of borrowing one.
/// Crisp and rising = well done, dull and falling = a pity, a low hum = water, and what gets full ends its hum with a click.
public enum Haptic: String, Sendable, CaseIterable {
    // Menus and everything without a meaning of its own.
    case tap, soft, thud, heavy, tick
    /// The three signals every iPhone has, for menus only.
    case success, warning, error

    // The kitchen
    /// The patty is pressed flat: a blow, then the fat spits for half a second.
    case smash
    /// Turned, lifted, layered or sauced and nothing lost: two quick taps, the second one bright.
    case gold
    /// The same with a few points lost: one tap.
    case good
    /// Late patty, wobbly layer: a dull hum that sinks.
    case flaw
    /// Slipped, wrong layer, refused: two short low hums, "nuh-uh".
    case wrong
    /// The patty reaches the star, now it would be gold: a tiny bright double click.
    case star
    /// The loaded hook passes the middle of the bun: a dry tick in the thumb that holds it.
    case beat
    /// The thumb has let go of the hook: a click, and the rope runs out.
    case release
    /// With `hold` while the bottle is squeezed (strength = how full the line is), and the click when it is full.
    case sauce, sauceFull
    /// The upper bun lands.
    case lid
    /// Ding: the hardest tap there is, and it rings on.
    case bell

    // The wave
    /// She swallows a burger.
    case gulp
    /// The small burp, and the full act: breath held, stillness, eruption (0.9 s; the eruption comes 0.31 s after the call).
    case burp, bigBurp
    /// A swell reaches a shop: a blow and three ripples. strength = min(1, 0.4 + 2 * share of the water).
    case blow
    /// At 0:00 the wave looks from one to the other: one heartbeat. Say it every 0.7 s, in the end every 0.5 s.
    case heart
    /// Knock-out: her teeth close. The strongest of all, only there.
    case bite

    // Pranks
    /// I throw something: a click, and it flies away.
    case `throw`
    /// Something flies at me: a hum that grows for 0.6 s. With `hold` it lasts as long as it is held.
    case coming
    /// My prank has hit him: three quick light taps, a chuckle.
    case strike
    /// It has hit me: a heavy blow, and the head goes round for a second.
    case stunned
    /// A float is full: a hum that rises and clicks shut.
    case floatFull

    // News and time
    /// The golden order: six taps that grow like a drum roll.
    case golden
    /// One of the last ten seconds, and 3, 2, 1.
    case second, lastSecond
    /// A friend teases me from the other phone: twice `tap`, 0.11 s apart. Used by nothing else.
    case knock
}
public enum Language: String, Sendable, CaseIterable { case zh, en }

public extension Services {
    func music(_ track: String?, fade: Double, then next: String?) { music(track, fade: fade, then: next, at: nil) }
    func music(_ track: String?, fade: Double, then next: String?, at time: Double?) { music(track, fade: fade, then: next) }        // this and the next only until `Comfort` passes both on
    func hush(_ seconds: Double) {}
    func feel(_ h: Haptic) { feel(h, strength: 1) }
    func pace(_ isLively: Bool) {}                                                          // until `Comfort` passes it on
    func pasted() -> String? { nil }                                                         // until `Comfort` passes it on
    /// Ends the hum of `hold`.
    func release() { hold(nil, strength: 0) }
    func share(_ text: String, link: String) { share(text, link: link, from: .null) }
}

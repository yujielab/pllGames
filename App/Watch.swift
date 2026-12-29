#if DEBUG
import CuvenGame
import SpriteKit

/// Eyes for the tests on the simulator (`.github/lab.sh`), never part of the finished game. Launch arguments, they stand before "-debug":
///   -fresh          like on a new phone: nothing is saved yet
///   -log <file>     whatever the game prints goes into this file; a simulator writes into the folders of its Mac
///   -probe <file>   ten times a second: what is on the glass, and where (`Probe`)
///   -frames         how evenly the pictures come: one line for every part of the game, and one for every picture that keeps the player waiting
///   -goon           nobody is there to press "Keep playing": a break in practice ends by itself after four seconds
///   -orders <file>  every new line of this file is done at once, like the commands behind "-debug"; two words more: quit (give the match up), to-room
///   -net            the way to the friend: every change of the room, and once a second in a match what this phone believes the tide to be
final class Watch: NSObject {
    private static let words = ProcessInfo.processInfo.arguments
    private static func word(after name: String) -> String? { words.firstIndex(of: name).flatMap { $0 + 1 < words.count ? words[$0 + 1] : nil } }

    /// Before anything else happens.
    static func begin() {
        if words.contains("-fresh"), let me = Bundle.main.bundleIdentifier { UserDefaults.standard.removePersistentDomain(forName: me) }
        if let path = word(after: "-log") { let f = open(path, O_WRONLY | O_CREAT | O_APPEND, 0o644); if f >= 0 { dup2(f, STDOUT_FILENO); close(f) } }
    }

    private unowned let stage: Stage
    private let file = Watch.word(after: "-probe"), isCounting = Watch.words.contains("-frames"), goesOn = Watch.words.contains("-goon"), orders = Watch.word(after: "-orders"), tellsRoom = Watch.words.contains("-net")
    private var start = 0.0, last = 0.0, nextLook = 0.0, nextLine = 0.0, played = 0.0
    private var done = 0, line = "", second = 0
    private var scene = "", since = 0.0, pictures = 0, late = 0, longest = 0.0

    /// nil when nobody has asked for anything.
    init?(_ s: Stage) {
        stage = s; super.init()
        guard file != nil || isCounting || goesOn || orders != nil || tellsRoom else { return nil }
        if tellsRoom { print("SERVER \(Flow.home)") }
        CADisplayLink(target: self, selector: #selector(look)).add(to: .main, forMode: .common)
    }
    @objc private func look(_ l: CADisplayLink) {
        let now = l.timestamp; if start == 0 { start = now; print("WATCH \(Date().timeIntervalSince1970)") }
        if isCounting { count(now) }
        if tellsRoom { tellRoom() }
        last = now; guard now >= nextLook else { return }
        nextLook = now + 0.1
        if let file { try? Probe.state(stage).write(toFile: file, atomically: true, encoding: .utf8) }
        if let orders { obey(orders) }
        if stage.sheets.isEmpty { played = now } else if goesOn, now - played > 4, Probe.scene(stage) == "cooking" { played = now; print("BREAK ended at \(seconds(now - start)) s"); _ = stage.goBack() }
        fflush(nil)                                                                         // a line that waits in memory helps nobody
    }
    private func obey(_ path: String) {
        guard let text = try? String(contentsOfFile: path, encoding: .utf8) else { return }
        let all = text.split(separator: "\n"); guard all.count > done else { return }
        let new = all.dropFirst(done); done = all.count
        for o in new {
            print("ORDER \(clock) \(o)")
            switch o { case "quit": stage.flow.giveUp(); case "to-room": stage.flow.backToRoom(); default: Game.debug(String(o), stage) }
        }
    }
    private func tellRoom() {
        let l = Probe.line(stage); if l != line { line = l; print("ROOM \(clock) \(l)") }
        if let t = Probe.tide(stage), Int(t.time) != second { second = Int(t.time); print("TIDE \(clock) \(Int(t.time * 1000)) \(t.says)") }
    }
    /// Thousandths of a second since 1970: two simulators on one Mac have the same clock.
    private var clock: Int { Int(Date().timeIntervalSince1970 * 1000) }
    /// A picture that comes later than 25 thousandths of a second after the last one has missed its turn. A gap of two seconds is no picture: the app was asleep.
    private func count(_ now: Double) {
        let gap = last > 0 ? now - last : 0, part = Probe.scene(stage)
        if gap > 0, gap < 2 {
            pictures += 1; longest = max(longest, gap); if gap > 0.025 { late += 1 }
            if gap > 0.06 { print("HITCH \(ms(gap)) ms in \(scene) at \(seconds(now - start)) s") }
        }
        if part != scene {
            tell(now); scene = part; since = now; pictures = 0; late = 0; longest = 0; nextLine = now + 5; print("SCENE \(part) at \(seconds(now - start)) s")
        } else if now >= nextLine { nextLine = now + 5; tell(now) }                          // the last scene of a run has no end
    }
    private func tell(_ now: Double) {
        guard pictures > 0 else { return }
        print("FRAMES \(scene): \(pictures) in \(seconds(now - since)) s, late \(late), longest \(ms(longest)) ms")
    }
    private func ms(_ s: Double) -> Int { Int((s * 1000).rounded()) }
    private func seconds(_ s: Double) -> Double { (s * 10).rounded() / 10 }
}
#endif

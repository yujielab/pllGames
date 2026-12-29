import UIKit
import XCTest

/// What the game tells about itself in the file of `-probe` (App/Watch.swift, `Probe`). Boxes are x, y, width, height in points from the upper left corner.
nonisolated struct Glass: Decodable {
    struct Sign: Decodable { var label: String, box: [Double], on: Bool }
    struct Patty: Decodable { var stage: String, flag: Double? }
    struct Load: Decodable { var stage: String, food: String?, offset: Double? }
    struct Token: Decodable { var kind: String, full: Bool }
    struct Raid: Decodable { var kind: String, age: Double?, open: Bool }
    struct Boxes: Decodable { var spots: [[Double]], tokens: [[Double]], crates: [String: [Double]], bell: [Double], burger: [Double], menu: [Double]? }
    struct Match: Decodable {
        var running: Bool, clock: Double?, tide: Double?, serves: [Int], order: String?, spots: [Patty?], tray: Int, layers: [String?], wanted: String?, complete: Bool, stunned: Bool
        var load: Load?, floats: [Token], boxes: Boxes, defence: Raid?, intruder: [Double]?
    }
    var screen: String, sheets: [String], buttons: [Sign], match: Match?
    /// How many fingers have come down so far, and where the last one was. The size of the window.
    var touch: [Double]?
    var size: [Double]?
    /// How the picture lies: UIInterfaceOrientation.
    var facing: Int?
}

/// A player with one finger who looks before he touches. Taps, holds and the home button come from the system as from a hand; a button is found by the name that VoiceOver reads.
/// Settings of a run: LAB = folder for pictures and notes, DEVICE = first word of their names, SPEAK = zh or en.
@MainActor final class Player {
    let app = XCUIApplication()
    private(set) var zh = true
    private static let given = ProcessInfo.processInfo.environment
    static var isWhole: Bool { given["WHOLE"] == "1" }
    static var isPad: Bool { given["DEVICE"] == "pad" }
    /// Whoever turns the simulator turns the game: not so on the folding phone.
    static var canTurn: Bool { given["DEVICE"] != "duo" }
    static var speaksChinese: Bool { given["SPEAK"] != "en" }
    private let folder = Player.given["LAB"] ?? "/tmp", device = Player.given["DEVICE"] ?? "phone", name: String, began = Date()
    private var steps = 0, heard = 0, screen: XCUIScreen?

    /// `name` = first word of the pictures of this test.
    init(_ name: String) { self.name = name }

    /// Another one for every start: the last game still writes while it is being ended.
    private var glassFile: String { "\(folder)/\(device)-glass-\(Self.starts).json" }
    private static var starts = 0
    private var gameFile: String { "\(folder)/\(device)-game.txt" }
    private var orderFile: String { "\(folder)/\(device)-orders-\(Self.starts).txt" }

    // MARK: Beginning and end

    func start(_ flags: [String] = [], debug: String? = nil, chinese: Bool = Player.speaksChinese) {
        zh = chinese; heard = said.count; try? FileManager.default.removeItem(atPath: glassFile); Self.starts += 1
        app.launchArguments = ["-AppleLanguages", zh ? "(zh-Hans)" : "(en)", "-AppleLocale", zh ? "zh_CN" : "en_US", "-log", gameFile, "-probe", glassFile, "-orders", orderFile] + flags + (debug.map { ["-debug", $0] } ?? [])
        if device != "duo" { XCUIDevice.shared.orientation = .landscapeLeft }                    // the closed folding phone lies on its side by itself
        app.launch(); way = .straight; isDeaf = false; note("started \(debug ?? "") \(flags.joined(separator: " ")) in \(zh ? "Chinese" : "English")")
    }
    /// Pictures that were read from the disk in the middle of the game are a mistake too.
    func end() {
        for l in said.dropFirst(heard).split(separator: "\n") where l.hasPrefix("LATE") || l.hasPrefix("STILL") && l.contains("while active") { fail(String(l)) }
        note("end")                                                                             // the next start ends this game by itself
    }
    private var said: String { (try? String(contentsOfFile: gameFile, encoding: .utf8)) ?? "" }

    // MARK: Looking

    var glass: Glass? { FileManager.default.contents(atPath: glassFile).flatMap { try? JSONDecoder().decode(Glass.self, from: $0) } }
    var match: Glass.Match? { glass?.match }

    func pause(_ s: Double) { RunLoop.current.run(until: Date().addingTimeInterval(s)) }
    @discardableResult func wait(_ what: String, _ seconds: Double = 15, until on: () -> Bool) -> Bool {
        if sees(seconds, on) { return true }
        fail("waited \(Int(seconds)) s in vain for: \(what)"); picture("in-vain"); tree(); return false
    }
    /// The same without a red mark: whoever asks decides what it means.
    func sees(_ seconds: Double, _ on: () -> Bool) -> Bool {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end { if on() { return true }; pause(0.1) }
        return on()
    }
    /// The screen of this class is there and nothing lies on it.
    @discardableResult func arrives(_ screen: String, _ seconds: Double = 20) -> Bool { wait(screen, seconds) { glass.map { $0.screen == screen && $0.sheets.isEmpty } ?? false } }
    @discardableResult func opens(_ sheet: String, _ seconds: Double = 8) -> Bool { wait(sheet, seconds) { glass?.sheets.last == sheet } }

    /// Everything the system finds in the game, in one look.
    private var found: [any XCUIElementSnapshot] {
        var all: [any XCUIElementSnapshot] = []
        func visit(_ e: any XCUIElementSnapshot) { all.append(e); e.children.forEach(visit) }
        if let top = try? app.snapshot() { visit(top) }
        return all
    }
    /// Every button must be found by VoiceOver under its name, and nothing that can be pressed may be without one.
    private func checkNames() {
        var lost: [String] = [], nameless = 0, words: [String] = []
        for _ in 0 ..< 5 {                                                                     // the game renews its list for VoiceOver once a second
            let all = found, g = glass; var signs = g?.buttons.filter { $0.on && !$0.label.isEmpty } ?? []
            if let m = g?.match, m.running, g?.sheets.isEmpty == true { signs.append(.init(label: zh ? "菜单" : "Menu", box: m.boxes.menu ?? [], on: true)) }       // the wheel is painted by the kitchen, but it must have a name
            lost = signs.compactMap { s in
                let same = all.filter { $0.label == s.label }; if same.isEmpty { return s.label }
                guard s.box.count == 4 else { return nil }; let (x, y) = Self.middle(s.box)
                return same.contains { abs($0.frame.midX - x) < 20 && abs($0.frame.midY - y) < 20 } ? nil : "\(s.label) at \(Int(x)) \(Int(y)), only at \(same.map { "\(Int($0.frame.midX)) \(Int($0.frame.midY))" })"
            }
            nameless = all.count { [.button, .switch, .toggle].contains($0.elementType) && $0.label.isEmpty }
            words = all.dropFirst().map(\.label).filter { !$0.isEmpty }
            if lost.isEmpty, nameless == 0 { break }
            pause(0.6)
        }
        note("   names: \(words.joined(separator: " | "))")
        for l in lost { fail("VoiceOver does not find: \(l)") }
        if nameless > 0 { fail("\(nameless) buttons without a name") }
    }
    /// The whole tree of elements into the notes, for whoever has to find out what is wrong.
    func tree() { trees += 1; if trees <= 2 { note(app.debugDescription) } }
    private var trees = 0
    /// Apple's own check of names and sizes of what can be touched. Only a note: it reads painted words too.
    func audit() {
        try? app.performAccessibilityAudit(for: [.sufficientElementDescription, .hitRegion, .elementDetection]) { [self] issue in
            note("   audit: \(issue.compactDescription) \(issue.element.map { "\"\($0.label)\" \($0.frame)" } ?? "")"); return true
        }
    }

    // MARK: Touching

    // The test tool does not always know how the phone lies: after the home screen it says 844 x 390 and all the same sends the finger for x, y to y, 390 - x. The game tells where a finger has come down,
    // so one stray finger is enough to know the way for all others.
    private enum Way: CaseIterable { case straight, left, right, over }
    private var way = Way.straight, isDeaf = false
    private var size: (w: Double, h: Double) { (glass?.size).map { ($0[0], $0[1]) } ?? (844, 390) }
    /// Where a finger has to be sent so that it comes down at x, y.
    private func aim(_ x: Double, _ y: Double) -> (Double, Double) {
        let s = size; return switch way { case .straight: (x, y); case .left: (s.h - y, x); case .right: (y, s.w - x); case .over: (s.w - x, s.h - y) }
    }
    /// Where it comes down when it was sent to `p`; beyond the edge it stops at the edge.
    private func landing(_ p: (Double, Double), _ way: Way) -> (Double, Double) {
        let s = size, l = switch way { case .straight: p; case .left: (p.1, s.h - p.0); case .right: (s.w - p.1, p.0); case .over: (s.w - p.0, s.h - p.1) }
        return (min(max(l.0, 0), s.w), min(max(l.1, 0), s.h))
    }
    private func point(_ x: Double, _ y: Double) -> XCUICoordinate {
        let p = aim(x, y); return app.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0)).withOffset(CGVector(dx: p.0, dy: p.1))
    }
    @discardableResult private func tap(_ x: Double, _ y: Double) -> Bool {
        for _ in 0 ..< 3 {
            let before = glass?.touch?.first ?? 0, sent = aim(x, y); clocked(3) { point(x, y).tap() }
            for _ in 0 ..< 20 { if let t = glass?.touch, t[0] > before { break }; pause(0.05) }
            let how = "the finger for \(Int(x)) \(Int(y)), sent to \(Int(sent.0)) \(Int(sent.1)),"
            guard let t = glass?.touch, t[0] > before else { note("   LOST: \(how) never came down in the game, the tool sees \(app.frame.size)"); continue }
            if abs(t[1] - x) < 16, abs(t[2] - y) < 16 { return true }
            func off(_ w: Way) -> Double { let l = landing(sent, w); return abs(l.0 - t[1]) + abs(l.1 - t[2]) }
            let old = way; way = Way.allCases.min { off($0) < off($1) } ?? way
            note("   ASTRAY: \(how) came down at \(Int(t[1])) \(Int(t[2])), the tool sees \(app.frame.size): from now on \(way) instead of \(old), \(Int(off(way))) points off")
        }
        isDeaf = true; fail("no finger reaches \(Int(x)) \(Int(y))"); return false
    }
    /// Away from the game. The game itself has to say that it sleeps: on the folding phone the home button of the test tool does nothing at all, and a test that never left has proven nothing.
    @discardableResult func leave() -> Bool {
        let before = naps, ways: [(String, () -> Void)] = [
            ("the home button", { XCUIDevice.shared.press(.home) }),
            ("the settings of the system in front of it", { XCUIApplication(bundleIdentifier: "com.apple.Preferences").activate() }),
            ("the order to go home", { [orderFile] in try? "home\n".write(toFile: orderFile, atomically: true, encoding: .utf8) })]
        for (what, go) in ways {
            go(); if sees(8, { naps > before }) { note("   away by \(what)"); return true }
            note("   \(what): the game does not go away")
        }
        fail("nothing takes the game away from the glass"); return false
    }
    /// How often the game has gone to sleep so far, in its own words.
    private var naps: Int { said.components(separatedBy: " asleep,").count - 1 }
    /// Somebody turns the device in his hands and back (`true` = as at the start): an iPad stands upright then, a phone lies on its other side. Does the picture follow? It has some seconds for it.
    func turn(_ home: Bool) { XCUIDevice.shared.orientation = home ? .landscapeLeft : Self.isPad ? .portrait : .landscapeRight; note("   the device is turned \(home ? "back" : "away")"); pause(1.5); settle() }
    func faces(_ home: Bool, _ seconds: Double = 8) -> Bool {
        sees(seconds) { glass.map { g in g.facing == (home ? 3 : Self.isPad ? 1 : 4) && (g.size.map { ($0[0] > $0[1]) == (home || !Self.isPad) } ?? false) } ?? false }
    }
    /// From the home screen, or another app, back into the game.
    func comeBack() {
        app.activate(); wait("the game is in front again", 12) { app.state == .runningForeground }
        settle(); pause(1); note("   back in the game, the tool sees \(app.frame.size)")
    }

    /// Something is done at once in the game, like the commands behind `-debug`, see `Watch`.
    func order(_ what: String) {
        let old = (try? String(contentsOfFile: orderFile, encoding: .utf8)) ?? ""; try? (old + what + "\n").write(toFile: orderFile, atomically: true, encoding: .utf8); note("   order: \(what)")
    }

    // MARK: A Mac that stands still

    /// So many seconds the Mac has kept this finger waiting: whatever a touch or a picture took beyond the time it needs. Some days nothing at all happens on it for a minute, and then nobody can cook.
    private var stuck = 0.0, counted = 0.0
    private func clocked(_ time: Double, _ work: () -> Void) { let t = Date(); work(); stuck += max(0, Date().timeIntervalSince(t) - time) }
    /// Waits until the Mac answers again: three looks at the game in a row, none longer than three seconds. At most a minute.
    func settle() {
        let began = Date(); var quick = 0
        while quick < 3, Date().timeIntervalSince(began) < 60 { let t = Date(); _ = app.frame; _ = glass; quick = Date().timeIntervalSince(t) < 3 ? quick + 1 : 0; pause(0.1) }
        let s = Int(Date().timeIntervalSince(began)); if s > 4 { note("   the Mac \(quick < 3 ? "does not answer" : "answers") after \(s) s") }
    }
    private static func middle(_ b: [Double]) -> (Double, Double) { (b[0] + b[2] / 2, b[1] + b[3] / 2) }
    /// Beside something of the system that lies on the game: the game never hears of it.
    func poke(_ x: Double, _ y: Double) { point(x, y).tap() }
    func touch(_ box: [Double]) { let (x, y) = Self.middle(box); tap(x, y) }
    func hold(_ box: [Double], _ seconds: Double) { let (x, y) = Self.middle(box); clocked(seconds + 3) { point(x, y).press(forDuration: seconds) } }

    /// A finger on the thing with this name. The game says where its buttons are; whether VoiceOver knows them at the same place is asked once at every step (`checkNames`). The system's own places are no use here: after the home screen they are turned.
    @discardableResult func press(_ chinese: String, _ english: String, whole: Bool = false, within s: Double = 10) -> Bool {
        let word = zh ? chinese : english, isIt = { (l: String) in whole ? l == word : l.contains(word) }
        func finger(_ x: Double, _ y: Double) -> Bool { note("press \(word) at \(Int(x)) \(Int(y))"); return tap(x, y) }
        for _ in 0 ..< 30 {
            if let b = glass?.buttons.first(where: { $0.on && isIt($0.label) }) { let (x, y) = Self.middle(b.box); return finger(x, y) }
            if word == "菜单" || word == "Menu", let m = match, m.running, let b = m.boxes.menu {                                    // the wheel is painted by the kitchen
                if !app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", word)).firstMatch.waitForExistence(timeout: 4) { fail("VoiceOver does not find the wheel"); tree() }
                let (x, y) = Self.middle(b); return finger(x, y)
            }
            pause(s / 30)
        }
        fail("nothing here is called \(word)"); picture("missing"); tree(); return false
    }
    /// What VoiceOver says behind the name: on or off.
    func value(_ chinese: String, _ english: String) -> String? {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", zh ? chinese : english)).firstMatch.value as? String
    }

    // MARK: Cooking

    /// So many burgers more have to be served. When it comes to nothing while the Mac stood still, `again` begins a fresh match as soon as the Mac answers, at most twice. Nothing but served burgers makes it green.
    @discardableResult func cook(_ burgers: Int, seconds: Double, again: () -> Bool) -> Bool {
        var waits: [Int] = []
        while true {
            let goal = (match?.serves[0] ?? 0) + burgers
            if fry(seconds, until: { $0.serves[0] >= goal }) { counted = stuck; return true }
            let w = Int(stuck - counted); counted = stuck; waits.append(w)
            guard w >= 10, waits.count < 3, !isDeaf else { break }
            note("   try \(waits.count): \(goal) burgers are not served, but the Mac has kept the finger waiting \(w) s"); settle()
            guard again() else { break }
        }
        let held = waits.max() ?? 0 >= 10 ? ", nothing proven: the Mac kept the finger waiting \(waits.map { "\($0) s" }.joined(separator: ", "))" : ""
        fail("\(burgers) more served in \(Int(seconds)) s: not in \(waits.count) \(waits.count == 1 ? "try" : "tries")\(held)"); picture("not-served"); return false
    }
    /// The match has to come to its end, however it ends.
    @discardableResult func cookToTheEnd(_ seconds: Double) -> Bool {
        if fry(seconds, toTheEnd: true) { return true }
        fail("the match has not come to its end in \(Int(seconds)) s, the Mac kept the finger waiting \(Int(stuck - counted)) s"); return false
    }
    /// Cooks with the finger until `enough`, or `toTheEnd` until the match is over. Taps patties at the star, holds crates until they hang still over the plate, rings the bell, drives the gull away.
    private func fry(_ seconds: Double, toTheEnd: Bool = false, until enough: (Glass.Match) -> Bool = { _ in false }) -> Bool {
        let end = Date().addingTimeInterval(seconds); var count = -1
        while Date() < end, !isDeaf {
            guard let g = glass, let m = g.match else { if let s = glass?.screen, s != "MatchScreen" { if toTheEnd { return true }; break }; pause(0.1); continue }
            if m.serves[0] != count { count = m.serves[0]; note("   \(count) served, he \(m.serves[1]), \(Int(m.clock ?? 0)) s of the match, tide \(m.tide ?? 0)") }
            if enough(m) || toTheEnd && !m.running && (m.clock ?? 0) > 30 { return true }
            guard m.running, g.sheets.isEmpty, !m.stunned else { pause(0.1); continue }
            let flags = m.spots.map { p in p.flatMap { ["first", "second"].contains($0.stage) ? $0.flag : nil } ?? 0 }
            if let d = m.defence, d.open, (d.age ?? -1) >= -0.2 {
                if d.kind == "wave" { note("   holds on to the wave"); hold(m.boxes.burger, 2.6); continue }
                if d.kind == "ink" { note("   wipes the ink"); wipe(); continue }
                if let p = m.intruder { note("   shoos the \(d.kind)"); tap(p[0], p[1]); continue }
            }
            if let i = flags.firstIndex(where: { $0 >= 0.94 }), !(m.spots[i]?.stage == "second" && m.tray >= 3) { touch(m.boxes.spots[i]); note("   patty \(i): \(m.spots[i]?.stage ?? "") \(flags[i])"); pause(0.2); continue }
            if m.complete { touch(m.boxes.bell); note("   rings for \(m.order ?? "")"); pause(0.3); continue }
            if let i = m.floats.firstIndex(where: \.full) { touch(m.boxes.tokens[i]); note("   throws the \(m.floats[i].kind)"); pause(0.3); continue }
            if m.spots.count(where: { $0 != nil }) + m.tray < 2, let i = m.spots.firstIndex(where: { $0 == nil }) { touch(m.boxes.spots[i]); pause(0.2); continue }
            // a hold lasts longer than a patty waits: not when one is nearly there
            if let w = m.wanted, w != "B", m.load == nil, let crate = m.boxes.crates[w], !flags.contains(where: { $0 > 0.55 }) {
                let before = m.layers.count; hold(crate, "khm".contains(w) ? 1.3 : 1.65)
                pause(0.35); note("   \(w): \((match?.layers.count ?? 0) > before ? "lies on it" : "NOT on it")"); continue
            }
            pause(0.08)
        }
        return match.map(enough) ?? false
    }
    private func wipe() {
        guard let s = glass?.size else { return }; let w = s[0], h = s[1]
        for y in [0.35, 0.6] { clocked(4) { point(w * 0.2, h * y).press(forDuration: 0.02, thenDragTo: point(w * 0.8, h * (y + 0.1))) } }
    }

    // MARK: Notes and pictures

    /// A step is reached: a picture of it, all names, and the game still stands.
    func step(_ what: String, after s: Double = 0.8, names: Bool = true) {
        pause(s); note("STEP \(what)")
        if app.state != .runningForeground { fail("the game is not in front any more, state \(app.state.rawValue)") }
        clocked(10) { picture(what); if names { checkNames() } }
    }
    func picture(_ what: String) {
        steps += 1
        let shot = lit.screenshot(), whole = shot.image, size = CGSize(width: whole.size.width * 1.5, height: whole.size.height * 1.5), format = UIGraphicsImageRendererFormat(); format.scale = 1
        let small = UIGraphicsImageRenderer(size: size, format: format).image { _ in whole.draw(in: CGRect(origin: .zero, size: size)) }          // drawn anew: a picture of a phone on its side is stored upright
        let title = "\(device)-\(name)-\(steps < 10 ? "0" : "")\(steps)-\(what)"
        if let data = small.jpegData(compressionQuality: 0.8) { try? data.write(to: URL(fileURLWithPath: "\(folder)/\(title).jpg")) }
        XCTContext.runActivity(named: title) { let a = XCTAttachment(image: small); a.name = title; a.lifetime = .keepAlways; $0.add(a) }
    }
    /// The display on which the game runs: a phone that folds has two of them. The finger of the test tool only reaches the outer one, so it stays closed here.
    private var lit: XCUIScreen {
        if let screen { return screen }
        let all = XCUIScreen.screens, mine = app.frame.size; guard all.count > 1, mine.width > 0 else { return .main }
        let sizes = all.map { $0.screenshot().image.size }; note("displays \(sizes), the game is \(mine)")
        let i = sizes.firstIndex { abs(max($0.width, $0.height) - max(mine.width, mine.height)) < 3 }; let s = i.map { all[$0] } ?? .main
        screen = s; return s
    }
    func note(_ t: String) {
        let s = Date().timeIntervalSince(began), line = "\(name) \(Double(Int(s * 10)) / 10) s  \(t)\n"; print("FLOW " + line, terminator: "")
        let path = "\(folder)/\(device)-steps.txt"; if !FileManager.default.fileExists(atPath: path) { FileManager.default.createFile(atPath: path, contents: nil) }
        if let f = FileHandle(forWritingAtPath: path) { _ = try? f.seekToEnd(); try? f.write(contentsOf: Data(line.utf8)); try? f.close() }
    }
    func fail(_ t: String) { note("FAILED: " + t); XCTFail("\(name): \(t)") }
}

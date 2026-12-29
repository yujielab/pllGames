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
}

/// A player with one finger who looks before he touches. Taps, holds and the home button come from the system as from a hand; a button is found by the name that VoiceOver reads.
/// Settings of a run: LAB = folder for pictures and notes, DEVICE = first word of their names, SPEAK = zh or en.
@MainActor final class Player {
    let app = XCUIApplication()
    private(set) var zh = true
    private static let given = ProcessInfo.processInfo.environment
    static var isWhole: Bool { given["WHOLE"] == "1" }
    static var speaksChinese: Bool { given["SPEAK"] != "en" }
    private let folder = Player.given["LAB"] ?? "/tmp", device = Player.given["DEVICE"] ?? "phone", name: String, began = Date()
    private var steps = 0, heard = 0, screen: XCUIScreen?

    /// `name` = first word of the pictures of this test.
    init(_ name: String) { self.name = name }

    private var glassFile: String { "\(folder)/\(device)-glass.json" }
    private var gameFile: String { "\(folder)/\(device)-game.txt" }

    // MARK: Beginning and end

    func start(_ flags: [String] = [], debug: String? = nil, chinese: Bool = Player.speaksChinese) {
        zh = chinese; heard = said.count; try? FileManager.default.removeItem(atPath: glassFile)
        app.launchArguments = ["-AppleLanguages", zh ? "(zh-Hans)" : "(en)", "-AppleLocale", zh ? "zh_CN" : "en_US", "-log", gameFile, "-probe", glassFile] + flags + (debug.map { ["-debug", $0] } ?? [])
        if device != "duo" { XCUIDevice.shared.orientation = .landscapeLeft }                    // the inner display of the folding phone lies on its side by itself
        app.launch(); belief = .zero; note("started \(debug ?? "") \(flags.joined(separator: " ")) in \(zh ? "Chinese" : "English")")
    }
    /// Pictures that were read from the disk in the middle of the game are a mistake too.
    func end() {
        for l in said.dropFirst(heard).split(separator: "\n") where l.hasPrefix("LATE") || l.hasPrefix("STILL") && l.contains("while active") { fail(String(l)) }
        app.terminate(); note("end")
    }
    private var said: String { (try? String(contentsOfFile: gameFile, encoding: .utf8)) ?? "" }

    // MARK: Looking

    var glass: Glass? { FileManager.default.contents(atPath: glassFile).flatMap { try? JSONDecoder().decode(Glass.self, from: $0) } }
    var match: Glass.Match? { glass?.match }

    func pause(_ s: Double) { RunLoop.current.run(until: Date().addingTimeInterval(s)) }
    @discardableResult func wait(_ what: String, _ seconds: Double = 15, until on: () -> Bool) -> Bool {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end { if on() { return true }; pause(0.1) }
        if on() { return true }
        fail("waited \(Int(seconds)) s in vain for: \(what)"); picture("in-vain"); tree(); return false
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

    // The test tool sometimes takes the phone for upright although the game lies on its side: after the home screen, and on the inner display of the folding phone. Then every place has to be turned here.
    private enum Way: CaseIterable { case straight, left, right, over }
    private var belief = CGSize.zero, way = Way.straight, isClosed = false
    /// How big the tool takes the game to be, and what that probably means.
    private func look() {
        belief = app.frame.size; let lies = (glass?.size).map { $0[0] > $0[1] } ?? true
        way = !lies || belief.width >= belief.height ? .straight : device == "duo" ? .right : .left
    }
    /// The place in the tool's eyes of a place in the game.
    private func turned(_ x: Double, _ y: Double, _ way: Way) -> (Double, Double) {
        switch way { case .straight: (x, y); case .left: (belief.width - y, x); case .right: (y, belief.height - x); case .over: (belief.width - x, belief.height - y) }
    }
    private func point(_ x: Double, _ y: Double) -> XCUICoordinate {
        let p = turned(x, y, way); return app.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0)).withOffset(CGVector(dx: p.0, dy: p.1))
    }
    /// A finger, and the game tells where it has come down. From one finger that went astray one can see how the tool holds the phone; then it comes once more.
    @discardableResult private func tap(_ x: Double, _ y: Double) -> Bool {
        if belief.width < 1 { look() }
        for _ in 0 ..< 6 {
            let before = glass?.touch?.first ?? 0, sent = turned(x, y, way); point(x, y).tap()
            for _ in 0 ..< 12 { if let t = glass?.touch, t[0] > before { break }; pause(0.05) }
            let all = Way.allCases, next = all[(all.firstIndex(of: way)! + 1) % all.count], how = "the finger for \(Int(x)) \(Int(y)), sent to \(Int(sent.0)) \(Int(sent.1)) \(way) in \(belief),"
            if let t = glass?.touch, t[0] > before, abs(t[1] - x) < 16, abs(t[2] - y) < 16 { return true }
            if app.frame.size != belief { let old = belief; look(); note("   \(how) did not arrive: the tool saw \(old), now \(belief), next \(way)"); continue }
            guard let t = glass?.touch, t[0] > before else { note("   LOST: \(how) never came down in the game"); way = next; continue }
            way = all.first { let p = turned(t[1], t[2], $0); return $0 != way && abs(p.0 - sent.0) < 16 && abs(p.1 - sent.1) < 16 } ?? next
            note("   ASTRAY: \(how) came down at \(Int(t[1])) \(Int(t[2])), next \(way)")
        }
        if device == "duo", !isClosed, let old = glass?.size {                                   // the last resort: played on the small display
            isClosed = true; hinge(0); wait("the closed phone", 15) { (glass?.size).map { $0[0] < old[0] - 50 } ?? false }; pause(2); screen = nil; look(); return false
        }
        fail("no finger reaches \(Int(x)) \(Int(y))"); return false
    }
    /// A test has no hand for the hinge: `.github/lab.sh` reads this line and folds the phone.
    func hinge(_ angle: Int) { note("HINGE \(angle)") }
    /// From the home screen, or another app, back into the game.
    func comeBack() {
        app.activate(); wait("the game is in front again", 12) { app.state == .runningForeground }
        if device != "duo" { XCUIDevice.shared.orientation = .landscapeLeft }
        pause(0.5); look(); note("   back in the game, the tool sees \(belief), so the finger goes \(way)")
    }
    private static func middle(_ b: [Double]) -> (Double, Double) { (b[0] + b[2] / 2, b[1] + b[3] / 2) }
    /// Beside something of the system that lies on the game: the game never hears of it.
    func poke(_ x: Double, _ y: Double) { point(x, y).tap() }
    func touch(_ box: [Double]) { let (x, y) = Self.middle(box); tap(x, y) }
    func hold(_ box: [Double], _ seconds: Double) { let (x, y) = Self.middle(box); point(x, y).press(forDuration: seconds) }

    /// A finger on the thing with this name. The game says where its buttons are; whether VoiceOver knows them at the same place is asked once at every step (`checkNames`). What the game does not tell is looked for in VoiceOver's list.
    @discardableResult func press(_ chinese: String, _ english: String, whole: Bool = false, within s: Double = 10) -> Bool {
        let word = zh ? chinese : english, wasClosed = isClosed, isIt = { (l: String) in whole ? l == word : l.contains(word) }
        func finger(_ x: Double, _ y: Double) -> Bool { note("press \(word) at \(Int(x)) \(Int(y))"); return tap(x, y) || isClosed != wasClosed && press(chinese, english, whole: whole, within: s) }       // a phone that has just been closed has its buttons elsewhere
        for _ in 0 ..< (word == "菜单" || word == "Menu" ? 1 : 30) {
            if let b = glass?.buttons.first(where: { $0.on && isIt($0.label) }) { let (x, y) = Self.middle(b.box); return finger(x, y) }
            pause(0.1)
        }
        let e = app.descendants(matching: .any).matching(NSPredicate(format: whole ? "label == %@" : "label CONTAINS %@", word)).firstMatch
        guard e.waitForExistence(timeout: s) else {
            fail("nothing here is called \(word)"); picture("missing"); tree()
            if word == "菜单" || word == "Menu", let b = match?.boxes.menu { let (x, y) = Self.middle(b); return finger(x, y) }                // the name is missing, but the wheel is there
            return false
        }
        let f = e.frame; return finger(Double(f.midX), Double(f.midY))
    }
    /// What VoiceOver says behind the name: on or off.
    func value(_ chinese: String, _ english: String) -> String? {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", zh ? chinese : english)).firstMatch.value as? String
    }

    // MARK: Cooking

    /// Cooks with the finger until `enough`, or `toTheEnd` until the match is over. Taps patties at the star, holds crates until they hang still over the plate, rings the bell, drives the gull away.
    @discardableResult func cook(_ what: String, seconds: Double, toTheEnd: Bool = false, until enough: (Glass.Match) -> Bool = { _ in false }) -> Bool {
        let end = Date().addingTimeInterval(seconds); var count = -1
        while Date() < end {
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
        if let m = match, enough(m) { return true }
        fail("cooked \(Int(seconds)) s in vain for: \(what)"); return false
    }
    private func wipe() {
        guard let s = glass?.size else { return }; let w = s[0], h = s[1]
        for y in [0.35, 0.6] { point(w * 0.2, h * y).press(forDuration: 0.02, thenDragTo: point(w * 0.8, h * (y + 0.1))) }
    }

    // MARK: Notes and pictures

    /// A step is reached: a picture of it, all names, and the game still stands.
    func step(_ what: String, after s: Double = 0.8, names: Bool = true) {
        pause(s); note("STEP \(what)")
        if app.state != .runningForeground { fail("the game is not in front any more, state \(app.state.rawValue)") }
        picture(what); if names { checkNames() }
    }
    func picture(_ what: String) {
        steps += 1
        let shot = lit.screenshot(), whole = shot.image, size = CGSize(width: whole.size.width * 1.5, height: whole.size.height * 1.5), format = UIGraphicsImageRendererFormat(); format.scale = 1
        let small = UIGraphicsImageRenderer(size: size, format: format).image { _ in whole.draw(in: CGRect(origin: .zero, size: size)) }          // drawn anew: a picture of a phone on its side is stored upright
        let title = "\(device)-\(name)-\(steps < 10 ? "0" : "")\(steps)-\(what)"
        if let data = small.jpegData(compressionQuality: 0.8) { try? data.write(to: URL(fileURLWithPath: "\(folder)/\(title).jpg")) }
        XCTContext.runActivity(named: title) { let a = XCTAttachment(image: small); a.name = title; a.lifetime = .keepAlways; $0.add(a) }
    }
    /// The display on which the game runs: a phone that folds has two of them.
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

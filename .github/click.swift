import AppKit

// A finger for the inner display of the folding phone. The test tool never reaches it, so the mouse of the Mac presses into the window that shows the phone (since Xcode 27 that is the Device Hub, before it was the Simulator), and the game tells where it has come down.
// click <file of -probe>: three presses anywhere show how the window lies over the game; then a practice match is started, cooked for a moment and left again.
struct Glass: Decodable {
    struct Sign: Decodable { var label: String, box: [Double], on: Bool }
    struct Patty: Decodable { var stage: String }
    struct Boxes: Decodable { var spots: [[Double]], crates: [String: [Double]], menu: [Double] }
    struct Match: Decodable { var running: Bool, spots: [Patty?], layers: [String?], wanted: String?, boxes: Boxes }
    var screen: String, sheets: [String], buttons: [Sign], match: Match?, touch: [Double], size: [Double]
}
let file = CommandLine.arguments[1]
func glass() -> Glass? { FileManager.default.contents(atPath: file).flatMap { try? JSONDecoder().decode(Glass.self, from: $0) } }
func wait(_ seconds: Double, until on: () -> Bool) -> Bool {
    let end = Date().addingTimeInterval(seconds)
    while Date() < end { if on() { return true }; usleep(50_000) }
    return on()
}
func mouse(_ type: CGEventType, _ p: CGPoint) { CGEvent(mouseEventSource: CGEventSource(stateID: .hidSystemState), mouseType: type, mouseCursorPosition: p, mouseButton: .left)?.post(tap: .cghidEventTap) }
func press(_ p: CGPoint, _ seconds: Double) { mouse(.mouseMoved, p); usleep(200_000); mouse(.leftMouseDown, p); usleep(UInt32(seconds * 1_000_000)); mouse(.leftMouseUp, p) }
/// Presses there and says where in the game it was felt.
func feel(_ p: CGPoint, _ seconds: Double = 0.08) -> CGPoint? {
    let before = glass()?.touch.first ?? 0; press(p, seconds)
    guard wait(2, until: { (glass()?.touch.first ?? 0) > before }), let g = glass() else { return nil }
    return CGPoint(x: g.touch[1], y: g.touch[2])
}
func short(_ p: CGPoint) -> String { "\(Int(p.x)) \(Int(p.y))" }
func stop(_ why: String) -> Never { print("STOPPED: \(why)"); exit(1) }

print("the Mac lets this program press: \(CGPreflightPostEventAccess()), trusted: \(AXIsProcessTrusted())")
func shows(_ name: String?) -> Bool { name.map { $0.contains("Simulator") || $0.contains("Hub") } ?? false }
NSWorkspace.shared.runningApplications.first { $0.activationPolicy == .regular && shows($0.localizedName) }?.activate(options: [.activateAllWindows]); sleep(2)
let all = (CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]]) ?? []
var windows: [CGRect] = []
for w in all where shows(w[kCGWindowOwnerName as String] as? String) {
    guard let d = w[kCGWindowBounds as String] as? NSDictionary, let r = CGRect(dictionaryRepresentation: d as CFDictionary) else { continue }
    print("window \(r), layer \(w[kCGWindowLayer as String] ?? "?")"); windows.append(r)
}
guard let window = windows.max(by: { $0.width * $0.height < $1.width * $1.height }), window.width > 100 else { stop("no window shows the phone; there are \(Set(all.compactMap { $0[kCGWindowOwnerName as String] as? String }).sorted())") }
guard let closed = glass() else { stop("the game tells nothing") }
print("the game: \(closed.screen), \(closed.size), fingers so far \(closed.touch)")
// The hub starts with the phone closed. Its own button opens it: the second of the three at the bottom (closed, open, half open)
for (u, v) in [(0.692, 0.961), (0.7, 0.955), (0.685, 0.965)] where (glass()?.size.first ?? 0) < 900 {
    press(CGPoint(x: window.minX + window.width * u, y: window.minY + window.height * v), 0.08); _ = wait(12) { (glass()?.size.first ?? 0) > 900 }
}
guard let first = glass(), first.size[0] > 900 else { stop("the hub does not open the phone, the game still has \(glass()?.size ?? [])") }
print("opened: the game now has \(first.size)"); sleep(3)

// three places that do not lie on one line, felt well inside of the display. On the left the hub has its list of phones, there nothing is pressed
var here: [CGPoint] = [], there: [CGPoint] = []
for (u, v) in [(0.6, 0.5), (0.7, 0.55), (0.62, 0.66), (0.5, 0.42), (0.75, 0.4), (0.55, 0.6), (0.65, 0.35), (0.8, 0.6), (0.45, 0.5), (0.6, 0.75), (0.7, 0.28)] where here.count < 3 {
    let p = CGPoint(x: window.minX + window.width * u, y: window.minY + window.height * v)
    guard let l = feel(p) else { print("pressed \(short(p)): not felt"); continue }
    print("pressed \(short(p)): came down at \(short(l))")
    guard l.x > 2, l.y > 2, l.x < first.size[0] - 2, l.y < first.size[1] - 2 else { continue }
    if here.count == 2, abs((there[1].x - there[0].x) * (l.y - there[0].y) - (there[1].y - there[0].y) * (l.x - there[0].x)) < 2000 { continue }
    here.append(p); there.append(l)
}
guard here.count == 3 else { stop("no finger of the mouse reaches the game") }
/// The place on the Mac's desk of a place in the game.
func place(_ q: CGPoint) -> CGPoint {
    let a = CGPoint(x: there[1].x - there[0].x, y: there[1].y - there[0].y), b = CGPoint(x: there[2].x - there[0].x, y: there[2].y - there[0].y), c = CGPoint(x: q.x - there[0].x, y: q.y - there[0].y)
    let d = a.x * b.y - a.y * b.x, s = (c.x * b.y - c.y * b.x) / d, t = (a.x * c.y - a.y * c.x) / d
    return CGPoint(x: here[0].x + s * (here[1].x - here[0].x) + t * (here[2].x - here[0].x), y: here[0].y + s * (here[1].y - here[0].y) + t * (here[2].y - here[0].y))
}
var wrong = 0
func check(_ what: String, _ isRight: Bool) { print((isRight ? "PROVEN: " : "FAILED: ") + what); if !isRight { wrong += 1 } }
func finger(_ box: [Double], _ seconds: Double = 0.08) {
    let q = CGPoint(x: box[0] + box[2] / 2, y: box[1] + box[3] / 2), l = feel(place(q), seconds)
    print("   finger for \(short(q)): \(l.map { "came down at \(short($0))" } ?? "never came down")")
}
func sign(_ word: String) { if wait(5, until: { glass()?.buttons.contains { $0.on && $0.label.contains(word) } == true }), let b = glass()?.buttons.first(where: { $0.on && $0.label.contains(word) }) { print("sign \(b.label)"); finger(b.box) } else { print("no sign \(word)") } }

func opens(_ sheet: String) -> Bool { wait(8) { glass()?.sheets.last == sheet } }
if glass()?.sheets.isEmpty == false { sign("关闭"); _ = wait(4) { glass()?.sheets.isEmpty == true } }        // one of the three presses may have opened something
sign("练习"); check("the sign for practice opens the sheet on the inner display", opens("PracticeSheet")); sleep(2)
sign("新手"); check("the match begins", wait(40) { glass()?.match?.running == true })
if let m = glass()?.match {
    finger(m.boxes.spots[0]); check("a tap puts a patty on the griddle", wait(3) { glass()?.match?.spots.first.flatMap { $0 } != nil })
    if let w = glass()?.match?.wanted, let crate = m.boxes.crates[w], let n = glass()?.match?.layers.count { finger(crate, 1.65); check("holding the crate \(w) puts a layer on the plate", wait(3) { (glass()?.match?.layers.count ?? 0) > n }) }
    finger(m.boxes.menu); check("the wheel opens the break", opens("MatchMenu")); sleep(1)
    sign("不练了"); check("and leads home", wait(15) { glass()?.screen == "TitleScreen" })
}
print(wrong == 0 ? "ALL PROVEN on the inner display, \(glass()?.size ?? [])" : "\(wrong) things failed"); exit(wrong == 0 ? 0 : 1)

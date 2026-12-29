import XCTest

/// The real game with a real finger, from the title to the result and back. Runs in `.github/lab.sh flow`; what was done and the picture of every step lie in its folder.
/// On a Mac: Cmd-U in Xcode with a simulator, everything ends up in /tmp.
nonisolated final class FlowTests: XCTestCase {
    override func setUp() { continueAfterFailure = true }

    /// A new phone: the practice sign leads to the lesson, "Skip" into the first match, the wheel to a break and home.
    @MainActor func test1Newcomer() {
        let p = Player("newcomer"); p.start(["-fresh"])
        guard p.arrives("TitleScreen", 30) else { return p.end() }
        p.step("title", after: 3)
        p.press("练习", "Practice"); guard p.arrives("MatchScreen") else { return p.end() }
        p.wait("the lesson lets me touch the griddle", 20) { p.match?.running == true && isLesson(p) }
        p.step("lesson", after: 1.5)
        for _ in 0 ..< 12 where p.match?.spots.contains(where: { $0 != nil }) != true { if let b = p.match?.boxes.spots.first { p.touch(b) }; p.pause(1.2) }      // first the teacher shows it, an early finger only hurries her
        p.wait("a patty on the griddle", 3) { p.match?.spots.contains { $0 != nil } == true }
        p.step("lesson-patty", after: 0.6)
        p.press("跳过", "Skip"); guard p.wait("the first match", 25, until: { p.match.map { $0.running && ($0.clock ?? 0) > 0 } == true && !isLesson(p) }) else { return p.end() }
        p.step("match", after: 0)
        p.cook(1, seconds: 75) { again(p) }
        p.step("served", after: 0.2)

        guard runs(p) else { return p.end() }
        p.press("菜单", "Menu"); p.opens("MatchMenu"); p.step("break")
        let a = p.match?.clock ?? -1; p.pause(1.5); if let b = p.match?.clock, abs(b - a) > 0.05 { p.fail("the match goes on behind the menu: \(a) \(b)") }
        p.press("接着打", "Keep playing"); goesOn(p, after: a)
        home(p)
        p.end()
    }
    /// Whoever has played before chooses a rival, plays with the finger to the end, is called away in between, and wants to play again.
    @MainActor func test2Match() {
        let p = Player("match"); p.start(debug: "played")
        guard p.arrives("TitleScreen", 30) else { return p.end() }
        p.pause(2.5); p.press("练习", "Practice"); p.opens("PracticeSheet"); p.step("rivals", after: 1.4)
        p.press("新手", "Beginner"); guard p.wait("the match", 25, until: { p.match?.running == true }) else { return p.end() }
        p.cook(2, seconds: 80) { again(p) }
        p.step("cooking", after: 0)

        // away in the middle of the match: the game takes a break by itself and waits for whoever comes back
        guard runs(p), p.leave() else { return p.end() }
        p.pause(5); p.picture("home")
        p.comeBack()
        p.step("back-from-home", after: 1.2); p.note("   on top: \(p.glass?.sheets ?? []), clock \(p.match?.clock ?? -1)")
        p.opens("MatchMenu"); let a = p.match?.clock ?? 0
        p.press("接着打", "Keep playing"); goesOn(p, after: a)

        guard Player.isWhole else { p.cook(1, seconds: 60) { again(p) }; home(p); return p.end() }
        p.cookToTheEnd(210)
        p.step("ending", after: 1, names: false)
        guard p.arrives("ResultScreen", 30) else { return p.end() }
        p.step("result-early", after: 1.5, names: false); p.step("result", after: 8)
        p.press("再来一局", "Rematch"); guard p.wait("the next match", 25, until: { p.match?.running == true }) else { return p.end() }
        p.step("again", after: 1); home(p)
        p.end()
    }
    /// The switches keep what they are told, also when the game is started again.
    @MainActor func test3Settings() {
        let p = Player("settings"); p.start(debug: "played")
        guard p.arrives("TitleScreen", 30) else { return p.end() }
        let on = Player.speaksChinese ? "开" : "On", off = Player.speaksChinese ? "关" : "Off"
        p.pause(2.5); p.press("设置", "Settings"); p.opens("SettingsSheet"); p.step("sheet", after: 1.2)
        p.press("音乐", "Music", whole: true); p.wait("music is off", 5) { p.value("音乐", "Music") == off }
        p.press("左手模式", "Left-handed", whole: true); p.wait("left-handed is on", 5) { p.value("左手模式", "Left-handed") == on }
        p.step("switched")
        p.press("怎么玩", "How to play"); p.opens("HelpSheet"); p.step("help", after: 1.2)
        p.press("关闭", "Close", whole: true); p.arrives("TitleScreen", 8); p.end()

        p.start(); guard p.arrives("TitleScreen", 30) else { return p.end() }
        p.pause(2.5); p.press("设置", "Settings"); p.opens("SettingsSheet"); p.pause(1.5)
        if p.value("音乐", "Music") != off { p.fail("the music is on again after a new start: \(p.value("音乐", "Music") ?? "nothing")") }
        p.press("音乐", "Music", whole: true); p.press("左手模式", "Left-handed", whole: true); p.wait("both are as before", 5) { p.value("音乐", "Music") == on && p.value("左手模式", "Left-handed") == off }
        p.press("关闭", "Close", whole: true); p.arrives("TitleScreen", 8); p.step("title")
        p.end()
    }
    /// One room on the real server: the code comes, the cook changes, the share sheet of the system opens and closes, and the room is left again. Then a code that nobody has.
    @MainActor func test4Room() {
        let p = Player("room"); p.start(debug: "played")
        guard p.arrives("TitleScreen", 30) else { return p.end() }
        p.pause(2.5); p.press("约朋友", "Play a friend"); guard p.arrives("RoomScreen") else { return p.end() }
        let hasCode = p.wait("six digits from the server", 25) { p.glass?.buttons.contains { $0.on && $0.label.count(where: \.isNumber) == 6 } == true }
        p.step("open", after: 1.5)
        p.press("下一个厨师", "Next chef"); p.step("next-chef", after: 1.2)
        if hasCode {
            p.press("发给朋友", "Send to a friend")
            if p.wait("the share sheet", 15, until: { p.isSharing }) { p.pause(2.5); p.picture("share"); p.tree(); p.closeShare() }
            p.step("after-share", after: 1)
        }
        p.press("离开", "Leave", whole: true); guard p.arrives("TitleScreen") else { return p.end() }
        p.step("title-again", after: 2)

        p.press("进房间", "Join a room"); p.opens("JoinSheet"); p.step("keys", after: 1.2)
        for d in "100000" { p.press(String(d), String(d), whole: true); p.pause(0.1) }
        p.step("no-such-room", after: 4)
        p.press("关闭", "Close", whole: true); p.arrives("TitleScreen", 8)
        p.end()
    }
    /// Every screen in the other language: all buttons have their names there too.
    @MainActor func test5OtherLanguage() {
        guard !Player.isWhole else { return }                                                  // the run that plays a whole match has no time for it
        let p = Player("other"), other = !Player.speaksChinese
        for (name, debug) in [("title", "title"), ("settings", "title;wait 2;settings"), ("rivals", "title;wait 2;practice"), ("help", "title;wait 2;help"), ("join", "title;wait 2;join"), ("roster", "roster"),
                              ("room", "room alone"), ("room-friend", "room friend"), ("result", "result win"), ("result-practice", "result lose practice"), ("match", "practise normal")] {
            p.start(debug: "played;" + debug, chinese: other)
            p.wait("something on the glass", 25) { p.glass?.buttons.isEmpty == false || p.match?.running == true }
            p.step(name, after: name.hasPrefix("result") ? 8 : 4.5); p.audit(); p.end()
        }
    }

    /// An iPad turns the game with itself, but not while somebody plays: whoever leans back in the middle of a match keeps his griddle where it is.
    @MainActor func test6Turn() {
        guard Player.isPad else { return }
        let p = Player("turn"); p.start(["-fresh"], debug: "played")                           // fresh: a room that an earlier test did not leave would call the player back into it
        guard p.arrives("TitleScreen", 30) else { return p.end() }
        if !p.lies(true) { p.fail("the title does not lie flat on a flat iPad") }
        p.step("flat", after: 2.5); p.turn(false); if !p.lies(false) { p.fail("the title does not turn with the iPad") }
        p.step("upright", after: 2.5); p.turn(true); if !p.lies(true) { p.fail("the title does not turn back with the iPad") }

        guard again(p) else { return p.end() }
        p.pause(2); p.turn(false); if p.lies(false, 4) { p.fail("the picture turns in the middle of a match") }
        p.step("held-in-the-match", after: 0, names: false); goesOn(p, after: p.match?.clock ?? 0)
        guard again(p) else { return p.end() }                                                 // out by the menu and in once more: between the two matches it may follow the hand
        p.step("upright-match", after: 1.5, names: false); if !p.lies(false, 1) { p.fail("after the match the picture does not follow the iPad") }
        p.turn(true); if p.lies(true, 4) { p.fail("the picture turns in the middle of the second match") }
        home(p); if !p.lies(true) { p.fail("at the title the picture does not follow the iPad") }
        p.end()
    }

    /// The button "Skip" is only there in the lesson.
    @MainActor private func isLesson(_ p: Player) -> Bool { p.glass?.buttons.contains { $0.label == (p.zh ? "跳过" : "Skip") } == true }
    /// The match runs again: its clock has moved. Eight seconds from the moment on when the Mac answers.
    @MainActor private func goesOn(_ p: Player, after clock: Double) { p.settle(); p.wait("the match goes on", 8) { p.glass?.sheets.isEmpty == true && (p.match?.clock ?? 0) > clock + 0.5 } }
    /// What comes next needs a match that runs. On a slow Mac the last one may be lost by now, then a fresh one has to do.
    @MainActor private func runs(_ p: Player) -> Bool { p.match?.running == true || again(p) }
    /// Out of the old match, wherever it stands (running, on its break, or over), and from the title into a fresh one against the beginner.
    @MainActor private func again(_ p: Player) -> Bool {
        func on(_ zh: String, _ en: String) -> [Double]? { p.glass?.buttons.first { $0.on && $0.label.contains(p.zh ? zh : en) }?.box }
        let isHome = { p.glass?.screen == "TitleScreen" && p.glass?.sheets.isEmpty == true }
        for _ in 0 ..< 12 where !isHome() {
            if p.glass?.sheets.last == "MatchMenu" { if let b = on("不练了", "End practice") { p.touch(b); _ = p.sees(12, isHome) } }
            else if p.match?.running == true, let b = p.match?.boxes.menu { p.touch(b); _ = p.sees(6) { p.glass?.sheets.last == "MatchMenu" } }
            else if let b = on("回首页", "Main menu") { p.touch(b); _ = p.sees(12, isHome) }
            p.pause(1)
        }
        guard p.arrives("TitleScreen") else { return false }
        p.note("   a fresh match"); p.pause(1.5); p.press("练习", "Practice"); guard p.opens("PracticeSheet") else { return false }
        p.pause(1.2); p.press("新手", "Beginner"); return p.wait("the match", 25) { p.match?.running == true }
    }
    /// Out of a practice match by its menu.
    @MainActor private func home(_ p: Player) {
        guard runs(p) else { return }
        p.press("菜单", "Menu"); p.opens("MatchMenu"); p.pause(0.8)
        p.press("不练了", "End practice"); p.arrives("TitleScreen"); p.step("home-again", after: 2)
    }
}

/// The share sheet belongs to the system, its parts have other names in every version: it is there as soon as there is something the game never has.
@MainActor extension Player {
    var isSharing: Bool { [app.collectionViews, app.cells, app.navigationBars].contains { $0.count > 0 } }
    func closeShare() {
        let words = zh ? ["关闭", "取消", "完成"] : ["Close", "Cancel", "Done"]
        if Self.isPad { note("on the iPad it is a balloon without a button: a tap beside it"); poke(8, 8) }          // looking for a button took the slow Mac a minute, and then the test was over
        else if let b = (["header.closeButton"] + words).lazy.map({ self.app.buttons[$0].firstMatch }).first(where: { $0.exists }) { note("closes the share sheet with \(b.label)"); b.tap() } else {
            note("no button to close the share sheet: a tap beside it"); poke(8, 8)
        }
        pause(1.5); if isSharing { note("still there: pulls it down"); app.swipeDown(velocity: .fast); pause(1.5) }
        if isSharing { fail("the share sheet does not go away"); tree() }
    }
}

/// An experiment: the device is turned while a match holds the picture. What makes the picture follow it when the match is over? `-turns` names the remedy, see `GameController.follow`.
nonisolated final class TurnTests: XCTestCase {
    override func setUp() { continueAfterFailure = true }
    @MainActor func testTurns() {
        var good: [String] = []
        for remedy in 0 ... 4 {
            let p = Player("remedy\(remedy)"), start = XCUIDevice.shared.orientation; p.start(["-fresh", "-turns", "\(remedy)"], debug: "played")
            guard p.arrives("TitleScreen", 60) else { p.end(); continue }
            p.pause(3); let first = p.glass?.facing
            func say(_ what: String) { p.note("   \(what): the picture is \(p.glass?.facing ?? 0), \(p.glass?.size ?? [])") }
            say("title, the device was \(start.rawValue)")
            // nobody turns anything: the picture has to stay as it is
            p.order("practise easy"); p.wait("the match", 25) { p.match?.running == true }; p.pause(3); p.order("title"); p.pause(5); say("after a match without a turn")
            if p.glass?.facing != first { p.fail("remedy \(remedy): the picture turns although nobody has turned anything") }
            // turned in the middle of a match
            p.order("practise easy"); p.wait("the match", 25) { p.match?.running == true }; p.pause(4)
            XCUIDevice.shared.orientation = Player.isPad ? .portrait : .landscapeRight; p.pause(4); say("turned in the match"); let held = p.glass?.facing == first
            p.order("title"); p.pause(7); say("after the match"); let follows = p.glass?.facing != first; p.picture("after")
            // and later everything goes on as always
            XCUIDevice.shared.orientation = .landscapeLeft; p.pause(4); say("turned back at the title"); let back = p.glass?.facing == first
            XCUIDevice.shared.orientation = Player.isPad ? .portrait : .landscapeRight; p.pause(4); say("turned at the title"); let again = p.glass?.facing != first
            XCUIDevice.shared.orientation = .landscapeLeft; p.pause(3); say("turned back once more")
            good.append("REMEDY \(remedy): held \(held), follows \(follows), turns back \(back), turns again \(again), back again \(p.glass?.facing == first)"); p.note(good.last!); p.end()
        }
    }
}

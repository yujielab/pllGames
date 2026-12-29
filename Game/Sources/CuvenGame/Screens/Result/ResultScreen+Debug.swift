import CuvenCore

/// Results without a match, for pictures and tests.
extension ResultScreen {
    /// result <name> [practice] [pile]: shows a result of `ResultStory.sample`. `pile` = none (a match that changes nothing), first (nobody wears anything yet, the default), second (the loser has one layer),
    /// lid (he has two, the lid follows), gull (the lid lands on the gull), pass (the winner has two, they jump over), eat (the loser has worn the whole burger). head:<kind> = another headline.
    /// `wins:42` = I have won four matches and he two. `ducks` = three lucky ducks swim beside the loser, `hint` = the first ones ever.
    /// A second command `result state <name>` changes the friend on the same screen: here, wants, asked, start, away, gone, lost, room (he is in the room already; also `room asked`, `room wants`), hurry (the choice ends in three seconds); `result shake` = the phone is shaken, `result shake friend` = his.
    public static func debug(_ words: [String], _ stage: Stage) {
        if words.first == "shake", let r = stage.screen as? ResultScreen { return words.last == "friend" ? r.shakeDry(by: .friend) : stage.shaken() }
        if words.first == "state", let r = stage.screen as? ResultScreen {
            var s = r.state; s.line = .fine; s.me.isReady = false; s.friend = .init(chef: r.story.rival)
            switch words.last {
            case "wants": s.friend?.isReady = true
            case "ducks": r.tapDucks(); return
            case "hurry": r.deadline = r.clock + 3; return
            case "asked": s.me.isReady = true
            case "start": s.me.isReady = true; s.friend?.isReady = true
            case "away": s.friend?.isHere = false; s.friend?.isElsewhere = true
            case "gone": s.friend = nil
            case "lost": s.line = .lost
            default: break
            }
            r.preview = s; if r.isNextDoor != words.contains("room") { r.isNextDoor.toggle(); r.refresh() }
            return
        }
        let isPractice = words.contains("practice"), kind = words.first { $0.hasPrefix("head:") }.map { String($0.dropFirst(5)) }
        let s = ResultStory.sample(words.first ?? "win", head: kind, me: stage.flow.profile.chef, isPractice: isPractice), hasWon = s.outcome == .win
        var room = RoomState(line: .fine, code: "482913", me: .init(chef: s.me), friend: .init(chef: s.rival)), before: RoomState.Pile?
        room.wins = isPractice ? [0, 0] : [hasWon ? 4 : 3, hasWon || s.outcome == .draw ? 2 : 4]
        if let w = words.first(where: { $0.hasPrefix("wins:") })?.dropFirst(5).compactMap(\.wholeNumberValue), w.count == 2 { room.wins = Array(w) }
        func pile(_ of: String, onLoser: Bool = true) -> RoomState.Pile { .init(isMine: hasWon != onLoser, of: of) }
        let isOver = s.outcome == .draw || words.contains("gaveup") || words.contains("quit") || words.contains("none")
        if isOver { before = pile("LT"); room.pile = before }
        else if words.contains("second") { before = pile("L"); room.pile = before; room.offer = .init(isMine: hasWon, of: "TOE") }
        else if words.contains("lid") { before = pile("LE"); room.pile = pile("LE^") }
        else if words.contains("gull") { before = pile("LE"); room.pile = nil; room.isLidOnGull = true }
        else if words.contains("pass") { before = pile("TC", onLoser: false); room.pile = pile("TC^") }
        else if words.contains("eat") { before = pile("LE^"); room.offer = .init(isMine: hasWon, of: "TOC") }
        else { room.offer = .init(isMine: hasWon, of: "LTE") }
        if words.contains("ducks") { room.me.pond = hasWon ? 0 : 3; room.friend?.pond = hasWon ? 3 : 0 }
        lastWorn = before
        let r = Textures.shared.naming { ResultScreen(s, tally: isPractice ? nil : (room.wins[0], room.wins[1]), preview: room) }; r.isNovice = words.contains("hint"); stage.put(r); r.appeared()
    }
}

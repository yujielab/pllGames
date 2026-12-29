import CuvenCore

/// The end of a match seen from my side of the water: who has won, what the match is remembered for, and the numbers.
/// All words of the result screen that depend on the match come from here.
public struct ResultStory: Equatable, Sendable {
    public enum Outcome: Sendable {
        case win, lose
        /// Lost on time by less than a tenth of the tide.
        case close
        case draw
    }
    public let outcome: Outcome
    /// Mine first, then the rival's.
    public let served, best, pranks: [Int]
    /// The winner stands on the left; after a draw it is me. Numbers and heads stand on the side of their cook.
    public var isMineLeft: Bool { outcome == .win || outcome == .draw }
    func leftFirst<T>(_ a: [T]) -> [T] { isMineLeft ? a : a.reversed() }
    public let me: Chef, rival: Chef, isPractice: Bool
    /// The one on the pier and the one in the water; after a draw me and the rival.
    var winner: Chef { isMineLeft ? me : rival }
    var loser: Chef { isMineLeft ? rival : me }
    /// The shop of the loser went down before the time was up: he has been in the water for a while.
    var isSunk: Bool { why == .tide }
    /// The rarest thing that is true about this match; nil after a match that somebody has given up, or from a newer server that knows more of them.
    public let headline: Phrase?
    /// It counts the burgers and says that the wave is still hungry.
    private let isHungry: Bool
    /// The cook of whom the headline tells, with the face he makes about it; nil = both of them.
    let hero: Sprite?
    private let why: Wire.Why, percent: Int

    public init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat, isPractice: Bool) {
        func mineFirst(_ a: [Int]) -> [Int] { a.count == 2 ? [a[seat.rawValue], a[seat.other.rawValue]] : [0, 0] }
        served = mineFirst(r.serves); best = mineFirst(r.best); pranks = mineFirst(r.landed)
        self.me = me; self.rival = rival; self.isPractice = isPractice; why = r.why; percent = max(1, abs(r.tide) / 10)
        outcome = r.w < 0 ? .draw : r.w == seat.rawValue ? .win : r.why == .time && abs(r.tide) < 100 ? .close : .lose
        headline = r.head.flatMap(Self.words); isHungry = r.head?.k == "total"
        // a fact about somebody carries his face: proud of what he has done, shocked at what the gull has done to him
        hero = r.head.flatMap { h in h.s.map { let c = $0 == seat.rawValue ? me : rival; return h.k == "nabs" ? c.looks.panic : c.looks.happy } }
    }
    private static func words(_ h: Wire.Head) -> Phrase? {
        let n = h.n ?? 0
        return switch h.k {
        case "blitz": Phrase("\(n) 秒结束战斗！", "All over in \(n) seconds!")
        case "comeback": Phrase("绝地翻盘！", "What a comeback!")
        case "last": n < 2 ? Phrase("最后一秒翻盘！", "Snatched it in the last second!") : Phrase("最后 \(n) 秒翻盘！", "Snatched it with \(n) seconds left!")
        case "atlast": Phrase("连输 \(n) 局，终于赢了！", "Lost \(n) in a row. Then this!")
        case "level": Phrase("\(n) 比 \(n)，谁也别想走！", "\(n) all. Nobody goes home!")
        case "turns": Phrase("大浪来回换了 \(n) 次边！", "The wave switched sides \(n) times!")
        case "rally": Phrase("一条鱼来回飞了 \(n) 趟！", "One fish, \(n) flights!")
        case "crash": n < 2 ? Phrase("恶作剧空中撞车！", "Pranks collided mid-air!") : Phrase("空中相撞 \(n) 次！", "\(n) crashes in mid-air!")
        case "golden": Phrase("全靠那张金单！", "The golden order did it!")
        case "streak": Phrase("连出 \(n) 个神汉堡！", "\(n) superb burgers in a row!")
        case "nabs": Phrase("海鸥叼走 \(n) 块肉，没给钱！", "The gull took \(n) patties. No tip!")
        case "gold": n == 1 ? Phrase("1 个汉堡全是金勾！", "One burger, all gold checks!") : Phrase("\(n) 个汉堡全是金勾！", "\(n) burgers, all gold checks!")
        case "close": Phrase("就差一片菜叶！", "By a lettuce leaf!")
        case "total": n == 0 ? nil : n == 1 ? Phrase("喂了 1 个，浪还没饱！", "One burger and still hungry!") : Phrase("你俩喂了 \(n) 个，浪还没饱！", "You two fed it \(n) burgers. Still hungry!")
        default: nil
        }
    }
    /// The word on the ribbon.
    public var title: Phrase {
        switch outcome {
        case .win: Say.Result.win
        case .lose: Say.Result.lose
        case .close: Say.Result.close
        case .draw: Say.Result.draw
        }
    }
    /// The same as a drawn picture that follows the waves of the cloth; there is none for a near miss.
    func drawnTitle(_ l: Language) -> Sprite? {
        switch outcome {
        case .win: l == .zh ? .wordWinZh : .wordWinEn
        case .lose: l == .zh ? .wordLoseZh : .wordLoseEn
        case .draw: l == .zh ? .wordDrawZh : .wordDrawEn
        case .close: nil
        }
    }
    /// The joke below the headline. `number` = how many matches these two have played, so that both phones tell the same one and the next match another one.
    /// None below "By a lettuce leaf!": the banner says it already, a third time is no joke.
    func joke(_ number: Int) -> Phrase? {
        if outcome == .close, headline?.zh == Self.words(.init(k: "close"))?.zh { return nil }
        return line(number)
    }
    private func line(_ number: Int) -> Phrase {
        let all: [Phrase] = switch (outcome, why) {
        case (.win, .left): Say.Story.friendLeft
        case (.win, .tide): Say.Story.flooded
        case (.win, _): Say.Story.ahead
        case (.close, _): Say.Story.close
        case (.lose, .left): Say.Story.iLeft
        case (.lose, .tide): Say.Story.sunk
        case (.lose, _): Say.Story.behind
        case (.draw, _): Say.Story.draw
        }
        // no stuffed wave below a headline that says how hungry it is
        let fit = isHungry ? all.filter { !$0.zh.contains("撑") } : all, p = (fit.isEmpty ? title : fit[number % fit.count]).with(["n": String(percent)])
        return isPractice ? Phrase(p.zh.replacing("朋友", with: rival.name.zh), p.en.replacing("Your friend", with: rival.name.en)) : p
    }
    /// What the loser mumbles; every tap on him brings the next one.
    func excuse(_ number: Int) -> Phrase? {
        let all = Say.Loser.lines["\(loser)"] ?? []
        return outcome == .draw || all.isEmpty ? nil : all[number % all.count]
    }
    /// What the computer's cook says after I have beaten him, as long as no friend has been here.
    var farewell: Phrase {
        switch loser {
        case .cuven: Phrase("我歇会儿，|去找朋友打！", "I need a rest.|Go fight a friend!")
        case .keel: Phrase("我让着你的。|去找朋友试试！", "I let you win.|Try that on a friend!")
        case .granny: Phrase("别欺负老太太，|去淹朋友的店！", "Leave an old lady alone, dear.|Go flood a friend!")
        case .cook: Phrase("赢我不算，|去赢朋友！", "Beating me doesn’t count.|Beat a friend!")
        }
    }
    /// What a friend says who has already agreed to another match: the winner dares me, after a draw he just asks.
    var call: Phrase { outcome == .draw ? Phrase("再来一局？我准备好了！", "Rematch? I’m ready!") : Phrase("还敢来吗？", "Dare to go again?") }
    /// The whole result in one breath, for VoiceOver.
    func spoken(_ number: Int) -> Phrase {
        let first = headline ?? line(number), stop = first.en.last.map { "!?.".contains($0) } == true ? "" : "."
        return Phrase("\(title.zh)\(first.zh)\(stop.isEmpty ? "" : "。")出餐 \(served[0]) 对 \(served[1])，最佳汉堡 \(best[0]) 对 \(best[1])，恶作剧得手 \(pranks[0]) 对 \(pranks[1])。", "\(title.en) \(first.en)\(stop) Served \(served[0]) to \(served[1]), best burger \(best[0]) to \(best[1]), pranks \(pranks[0]) to \(pranks[1]).")
    }
    /// Pieces of music: one that ends, and the loop after it.
    var music: (first: String, then: String?) {
        switch outcome {
        case .win: ("music_win", "music_win_loop")
        case .lose, .close: ("music_lose", "music_lose_loop")
        case .draw: ("music_draw", "music_room")
        }
    }

    /// The results by name, for debug commands: win, lose, close, draw, big (long numbers), and the same with other reasons. A second word is the kind of a headline: `lose blitz`.
    public static func sample(_ name: String, head: String? = nil, me: Chef, isPractice: Bool) -> ResultStory {
        let rival: Chef = me == .keel ? .granny : .keel
        func story(_ w: Int, _ why: Wire.Why, _ tide: Int, _ serves: [Int], _ best: [Int], _ landed: [Int], _ k: String?, _ n: Int? = nil) -> ResultStory {
            let isBoth = ["rally", "crash", "level", "turns", "close", "total"].contains(head ?? k), hero: Int? = isBoth ? nil : (head ?? k) == "nabs" ? 1 - max(0, w) : max(0, w)
            return ResultStory(Wire.Result(w: w, why: why, tide: tide, serves: serves, best: best, landed: landed, head: (head ?? k).map { Wire.Head(k: $0, n: n ?? 12, s: hero) }), me: me, rival: rival, seat: .host, isPractice: isPractice)
        }
        return switch name {
        case "lose": story(1, .tide, -1000, [9, 14], [88, 97], [1, 3], "streak", 7)
        case "late": story(1, .time, -420, [11, 14], [88, 97], [1, 3], "gold", 4)
        case "close": story(1, .time, -40, [13, 13], [91, 92], [2, 3], "last", 3)
        case "draw": story(-1, .time, 0, [12, 12], [100, 100], [2, 2], "total", 24)
        case "big": story(0, .tide, 1000, [38, 27], [100, 94], [12, 10], "rally", 6)
        case "time": story(0, .time, 420, [14, 11], [97, 88], [3, 1], "nabs", 3)
        case "gaveup": story(0, .left, 300, [8, 5], [97, 88], [3, 1], nil)
        case "quit": story(1, .left, -300, [5, 8], [88, 97], [1, 3], nil)
        default: story(0, .tide, 1000, [11, 9], [97, 88], [4, 3], "comeback")
        }
    }
}

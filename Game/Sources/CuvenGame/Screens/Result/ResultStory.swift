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
    /// The rarest thing that is true about this match; nil after a match that somebody has given up, or from a newer server that knows more of them.
    public let headline: Phrase?
    private let why: Wire.Why, percent: Int

    public init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat, isPractice: Bool) {
        func mineFirst(_ a: [Int]) -> [Int] { a.count == 2 ? [a[seat.rawValue], a[seat.other.rawValue]] : [0, 0] }
        served = mineFirst(r.serves); best = mineFirst(r.best); pranks = mineFirst(r.landed)
        self.me = me; self.rival = rival; self.isPractice = isPractice; why = r.why; percent = max(1, abs(r.tide) / 10)
        outcome = r.w < 0 ? .draw : r.w == seat.rawValue ? .win : r.why == .time && abs(r.tide) < 100 ? .close : .lose
        headline = r.head.flatMap(Self.words)
    }
    private static func words(_ h: Wire.Head) -> Phrase? {
        let n = h.n ?? 0
        return switch h.k {
        case "blitz": Phrase("才 \(n) 秒就淹了！", "Washed out in \(n) seconds!")
        case "comeback": Phrase("绝地翻盘！", "What a comeback!")
        case "last": Phrase("最后 \(n) 秒翻盘！", "Snatched it with \(n) \(n == 1 ? "second" : "seconds") left!")
        case "rally": Phrase("一条鱼来回飞了 \(n) 趟！", "One fish, \(n) flights!")
        case "crash": Phrase("恶作剧空中撞车！", "Pranks collided mid-air!")
        case "golden": Phrase("全靠那张金单！", "The golden order did it!")
        case "streak": Phrase("连出 \(n) 个神汉堡！", "\(n) superb burgers in a row!")
        case "nabs": Phrase("阿偷叼走 \(n) 块肉，没给钱！", "The gull took \(n) patties. Unpaid!")
        case "gold": Phrase("\(n) 个汉堡全是金勾！", n == 1 ? "One burger, every tick gold!" : "\(n) burgers, every tick gold!")
        case "close": Phrase("就差一片菜叶！", "By a lettuce leaf!")
        case "total": n == 0 ? nil : Phrase("喂了 \(n) 个，浪还没饱！", n == 1 ? "One burger and still hungry!" : "\(n) burgers and still hungry!")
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
    func joke(_ number: Int) -> Phrase {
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
        let p = (all.isEmpty ? title : all[number % all.count]).with(["n": String(percent)])
        return isPractice ? Phrase(p.zh.replacing("朋友", with: rival.name.zh), p.en.replacing("Your friend", with: rival.name.en)) : p
    }
    /// What the loser mumbles; every tap on him brings the next one.
    func excuse(_ number: Int) -> Phrase? {
        let loser = outcome == .win ? rival : me, all = Say.Loser.lines["\(loser)"] ?? []
        return outcome == .draw || all.isEmpty ? nil : all[number % all.count]
    }
    /// What a friend says who has already agreed to another match: the winner dares me, after a draw he just asks.
    var call: Phrase { outcome == .draw ? Phrase("再来一局？我准备好了！", "Rematch? I’m ready!") : Phrase("还敢来吗？", "Dare to go again?") }
    /// The whole result in one breath, for VoiceOver.
    func spoken(_ number: Int) -> Phrase {
        let first = headline ?? joke(number), stop = first.en.last.map { "!?.".contains($0) } == true ? "" : "."
        return Phrase("\(title.zh)\(first.zh)\(stop.isEmpty ? "" : "。")出餐 \(served[0]) 对 \(served[1])，最佳汉堡 \(best[0]) 对 \(best[1])，恶作剧 \(pranks[0]) 对 \(pranks[1])。", "\(title.en) \(first.en)\(stop) Served \(served[0]) to \(served[1]), best burger \(best[0]) to \(best[1]), pranks \(pranks[0]) to \(pranks[1]).")
    }
    /// Pieces of music: one that ends, and the loop after it.
    var music: (first: String, then: String?) {
        switch outcome {
        case .win: ("music_win", "music_win_loop")
        case .lose, .close: ("music_lose", "music_lose_loop")
        case .draw: ("music_draw", nil)
        }
    }

    /// The results by name, for debug commands: win, lose, close, draw, big (long numbers), and the same with other reasons. A second word is the kind of a headline: `lose blitz`.
    public static func sample(_ name: String, head: String? = nil, me: Chef, isPractice: Bool) -> ResultStory {
        let rival: Chef = me == .keel ? .granny : .keel
        func story(_ w: Int, _ why: Wire.Why, _ tide: Int, _ serves: [Int], _ best: [Int], _ landed: [Int], _ k: String?, _ n: Int? = nil) -> ResultStory {
            ResultStory(Wire.Result(w: w, why: why, tide: tide, serves: serves, best: best, landed: landed, head: (head ?? k).map { Wire.Head(k: $0, n: n ?? 12) }), me: me, rival: rival, seat: .host, isPractice: isPractice)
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

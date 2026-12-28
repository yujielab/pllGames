import CuvenCore

/// The end of a match seen from my side of the water: who has won, why, and the numbers.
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
    /// One line: how it came to this.
    public let reason: Phrase
    public let me: Chef, rival: Chef, isPractice: Bool

    public init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat, isPractice: Bool) {
        func mineFirst(_ a: [Int]) -> [Int] { a.count == 2 ? [a[seat.rawValue], a[seat.other.rawValue]] : [0, 0] }
        served = mineFirst(r.serves); best = mineFirst(r.best); pranks = mineFirst(r.landed)
        self.me = me; self.rival = rival; self.isPractice = isPractice
        outcome = r.w < 0 ? .draw : r.w == seat.rawValue ? .win : r.why == .time && abs(r.tide) < 100 ? .close : .lose
        let zh = isPractice ? rival.name.zh : "朋友", en = isPractice ? rival.name.en : "your friend"
        reason = switch (outcome, r.why) {
        case (.win, .left): Say.Net.friendGaveUp
        case (.win, .tide): Phrase("你把\(zh)的店淹了", "You sank \(en)’s shop")
        case (.win, _): Phrase("时间到，潮水停在\(zh)家门口", "The tide stopped at \(en)’s door")
        case (.close, _): Phrase("时间到，只差 \(max(1, abs(r.tide) / 10))% 的潮水", "You were only \(max(1, abs(r.tide) / 10))% short")
        case (.lose, .left): Phrase("这局你先收摊了", "You closed up early this time")
        case (.lose, .tide): Phrase("\(zh)把你的店淹了", "\(isPractice ? en : "Your friend") sank your shop")
        case (.lose, _): Phrase("时间到，潮水停在你家门口", "The tide stopped at your door")
        case (.draw, _): Phrase("时间到，潮水停在正中间", "The tide stopped right in the middle")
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
    /// What a friend says who has already agreed to another match.
    static let call = Phrase("再来一局？我准备好了！", "Rematch? I’m ready!")
    /// The whole result in one breath, for VoiceOver.
    public var spoken: Phrase {
        let head = reason == Say.Net.friendGaveUp ? Phrase(reason.zh, "\(reason.en) ") : Phrase("\(title.zh)\(reason.zh)。", "\(title.en) \(reason.en). ")          // the first one already says that I have won
        return Phrase("\(head.zh)出餐 \(served[0]) 对 \(served[1])，最佳汉堡 \(best[0]) 对 \(best[1])，恶作剧 \(pranks[0]) 对 \(pranks[1])。", "\(head.en)Served \(served[0]) to \(served[1]), best burger \(best[0]) to \(best[1]), pranks \(pranks[0]) to \(pranks[1]).")
    }
    /// Pieces of music: one that ends, and the loop after it.
    var music: (first: String, then: String?) {
        switch outcome {
        case .win: ("music_win", "music_win_loop")
        case .lose, .close: ("music_lose", "music_lose_loop")
        case .draw: ("music_draw", nil)
        }
    }

    /// The results by name, for debug commands: win, lose, close, draw, big (long numbers), and the same with other reasons.
    public static func sample(_ name: String, me: Chef, isPractice: Bool) -> ResultStory {
        let rival: Chef = me == .keel ? .granny : .keel
        func story(_ w: Int, _ why: Wire.Why, _ tide: Int, _ serves: [Int], _ best: [Int], _ landed: [Int]) -> ResultStory {
            ResultStory(Wire.Result(w: w, why: why, tide: tide, serves: serves, best: best, landed: landed), me: me, rival: rival, seat: .host, isPractice: isPractice)
        }
        return switch name {
        case "lose": story(1, .tide, -1000, [9, 14], [88, 97], [1, 3])
        case "late": story(1, .time, -420, [11, 14], [88, 97], [1, 3])
        case "close": story(1, .time, -40, [13, 13], [91, 92], [2, 3])
        case "draw": story(-1, .time, 0, [12, 12], [100, 100], [2, 2])
        case "big": story(0, .tide, 1000, [38, 27], [100, 94], [12, 10])
        case "time": story(0, .time, 420, [14, 11], [97, 88], [3, 1])
        case "gaveup": story(0, .left, 300, [8, 5], [97, 88], [3, 1])
        case "quit": story(1, .left, -300, [5, 8], [88, 97], [1, 3])
        default: story(0, .tide, 1000, [11, 9], [97, 88], [4, 3])
        }
    }
}

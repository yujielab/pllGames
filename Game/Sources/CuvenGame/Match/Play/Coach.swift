import CuvenCore

/// Adds up what my burgers of one match have lost, and knows the one thing that would help most. Only in practice: nobody wants to be taught in front of a friend.
struct Coach {
    private enum Fault: CaseIterable { case late, early, crooked, sauce, wrong, meat }
    private static let harder = Phrase("没得挑！敢不敢来更难的？", "Nothing to fix. Ready for a harder one?"), perfect = Phrase("没得挑！", "Nothing to fix!"),
                       slow = Phrase("味道没毛病！下次边叠边煎。", "No mistakes! Fry while you build.")

    private var lost: [Fault: Double] = [:], burgers = 0
    /// Seconds in which the next row was a patty and none was ready.
    private var waited = 0.0

    mutating func served(_ s: Kitchen.Served) {
        burgers += 1
        for (l, mark) in zip(s.layers, s.marks) where mark != .gold {
            let fault: Fault = !l.isRight ? .wrong : l.beef.map { $0.look == .pale ? .early : .late } ?? (l.food.isSauce ? .sauce : .crooked)
            lost[fault, default: 0] += mark == .good ? 1 : mark == .flaw ? 3 : 5
        }
    }
    mutating func watch(_ k: Kitchen, _ dt: Double) { if k.wanted == .patty, k.tray.isEmpty, k.load == nil { waited += dt } }

    /// `told` = what I have heard after the last matches, the newest at the end: nobody hears the same thing three times in a row, then comes the second worst. Whoever has lost without a mistake was too slow.
    func advice(after told: [Phrase], isHard: Bool, hasLost: Bool) -> Phrase? {
        guard burgers > 0 else { return nil }
        var all = lost; if waited > 15 { all[.meat] = waited / 4 }
        // whoever has won hears of a fault only if it came back in every other burger: three crooked slices at the beginning are forgotten
        let least = hasLost ? 3 : max(3, 1.5 * Double(burgers))
        let list = Fault.allCases.filter { all[$0, default: 0] >= least }.sorted { all[$0]! > all[$1]! }.map(words)
        return list.first { told.suffix(2) != [$0, $0] } ?? list.first ?? (hasLost ? Self.slow : isHard ? Self.perfect : Self.harder)
    }
    private func words(_ f: Fault) -> Phrase {
        switch f {
        case .late: Phrase("听到「叮」就翻，肉就不会焦。", "Flip on the ding and it won’t burn.")
        case .early: Phrase("等旗子爬到星星再翻。", "Wait until the flag reaches the star.")
        case .crooked: Phrase("吊车晃到正中间再松手。", "Let go when the tray is in the middle.")
        case .sauce: Phrase("酱要按满一整条。", "Squeeze until the line is full.")
        case .wrong: Phrase("放错了？点一下汉堡就拿掉。", "Wrong layer? Tap the burger to take it off.")
        case .meat: Phrase("铁板放满四块，就不用等肉。", "Fill the griddle and you never wait.")
        }
    }
}

import SpriteKit

/// Breaks a paragraph into as few lines as possible and makes them about equally long. Never inside a word, never before a closing mark or after an opening one,
/// never between a number and its unit; gladly after a comma or a full stop. So no line ever holds a single lone character.
@MainActor enum LineBreaks {
    /// Something that stays together, with its width and the width of the space before it.
    private struct Atom { var text: String, width: Double, gap = 0.0, isGlued = false }
    private static let closing: Set<Character> = ["，", "。", "！", "？", "：", "；", "、", "）", "」", "』", "》", "”", "’", "…", "—", "·", ",", ".", "!", "?", ":", ";", ")", "%"]
    private static let opening: Set<Character> = ["（", "「", "『", "《", "“", "‘", "("]
    private static let fullStops: Set<Character> = ["。", "！", "？", "…", ".", "!", "?"], stops = fullStops.union(["，", "：", "；", ",", ":", ";"])
    /// Chinese writes no spaces between words. These occur in our longer texts and must not be torn apart.
    private static let words: [[Character]] = """
    对面的店 巨浪 这儿 吃得香 到点 领先 撞掉 你的 飞来 上次的房间 点一下 扔过去 甩回去 箱子 盾牌 点它 拿掉 那层 迎面 飞鱼 爪印瓶 招牌酱 泼回去 从下往上 四十秒 单子 就来淹我的店 淹了你就赢 三明治 最后一口
    无线数据 站酷庆科黄油体 站酷快乐体 开放字体许可证 三分钟 过一会儿 恶作剧 正中间 送过去 推到底 最上面 房间号 两个人 看不见 放不下 本游戏 第一次 点这里 对一下 等一下 一会儿 再等等
    朋友 房间 数字 链接 设置 游戏 流量 更新 电脑 汉堡 铁板 旗子 星星 翻面 起锅 按住 芝士 吊车 松手 酱瓶 挤满 为止 摇铃 出餐 海鸥 偷肉 赶走 潮水 对面 大浪 用力 码头 停电 设备 窗口 人物 比赛 牛肉
    上次 两人 直接 碰头 发给 复制 粘贴 进来 六个 马上 暂时 离开 可以 再发 一次 输入 正在 没有 没能 这个 这局 这间 或者 已经 现在 认输 接着 那儿 还没 还在 最后 继续 真的 学会 什么 掉线 走开 连上 上网 回来 不算
    太久 看看 打开 再试 我们 再来 才能 留着 一局 一块 一点 另一台 字体 使用 食材 倒霉 擦掉 抓稳 店里 赢了 升职 脚底 鼻子 特别 最高分 自己 每天 上班 冲浪 写在 手上 先让 三道浪 分数 婆婆 幸运小鸭
    """.split(whereSeparator: \.isWhitespace).map(Array.init)
    private static func isWide(_ c: Character) -> Bool { (c.unicodeScalars.first?.value ?? 0) > 0x2E80 }

    /// `width` = longest line in units of the font size.
    static func lines(_ s: String, font: String, width: Double) -> [String] {
        s.split(separator: "\n", omittingEmptySubsequences: false).flatMap { broken(String($0), font, width) }
    }
    private static func broken(_ s: String, _ font: String, _ width: Double) -> [String] {
        let list = atoms(s, font), n = list.count
        guard n > 1 else { return [s] }
        var ends = [0.0]; for a in list { ends.append(ends.last! + a.gap + a.width) }
        func length(_ i: Int, _ j: Int) -> Double { ends[j] - ends[i] - list[i].gap }                    // atoms i ..< j as one line
        // How many lines does it take at least?
        var count = 1, start = 0
        for j in 1 ... n where length(start, j) > width && j - 1 > start { count += 1; start = j - 1 }
        guard count > 1 else { return [s] }
        // Best way to cut the first j atoms into k lines.
        let goal = ends[n] / Double(count); var best = Array(repeating: Array(repeating: (cost: Double.infinity, from: 0), count: n + 1), count: count + 1); best[0][0].cost = 0
        for k in 1 ... count {
            for j in k ... n {
                for i in (k - 1) ..< j where best[k - 1][i].cost < .infinity {
                    let l = length(i, j); if l > width, j - i > 1 { continue }
                    let off = (l - goal) / goal, end = list[j - 1].text.last ?? " ", before = j - 1 > i ? list[j - 2].text.last ?? " " : " "
                    // Gladly after a sentence or a comma, never right after the first word of a new sentence.
                    let bonus = j == n ? 0 : fullStops.contains(end) ? 0.4 : stops.contains(end) ? (isWide(end) ? 0.22 : 0.12) : fullStops.contains(before) ? -0.4 : stops.contains(before) && !isWide(before) ? -0.1 : 0
                    let c = best[k - 1][i].cost + off * off - bonus + (l < 2.2 ? 1 : 0)
                    if c < best[k][j].cost { best[k][j] = (c, i) }
                }
            }
        }
        guard best[count][n].cost < .infinity else { return [s] }
        var out: [String] = [], j = n
        for k in stride(from: count, to: 0, by: -1) { let i = best[k][j].from; out.append(list[i ..< j].enumerated().map { ($0.offset > 0 && $0.element.gap > 0 ? " " : "") + $0.element.text }.joined()); j = i }
        return out.reversed()
    }
    private static func atoms(_ s: String, _ font: String) -> [Atom] {
        var out: [Atom] = [], hasSpace = false, isOpen = false
        let all = Array(s); var isInside = Array(repeating: false, count: all.count), at = 0
        while at < all.count {
            let word = isWide(all[at]) ? words.first { all[at...].starts(with: $0) } : nil
            if let word { for i in (at + 1) ..< (at + word.count) { isInside[i] = true } }
            at += word?.count ?? 1
        }
        for (i, c) in all.enumerated() {
            if c == " " { hasSpace = true; continue }
            let last = out.last?.text.last, digit = last?.isNumber ?? false
            // A number keeps its unit, with or without a space in between.
            let isUnit = (digit && isWide(c) && !closing.contains(c)) || (hasSpace && c.isNumber && last.map { isWide($0) && !stops.contains($0) } ?? false)
            let joins = !hasSpace && last != nil && (closing.contains(c) || isOpen || isInside[i] || (!isWide(c) && !isWide(last!))) || isUnit
            if joins, !out.isEmpty { out[out.count - 1].text += (hasSpace ? " " : "") + String(c) } else { out.append(Atom(text: String(c), width: 0, gap: hasSpace ? 1 : 0)) }
            hasSpace = false; isOpen = opening.contains(c)
        }
        let space = measure("n n", font) - measure("nn", font)
        for i in out.indices { out[i].width = measure(out[i].text, font); out[i].gap *= space }
        return out
    }

    private static var known: [String: Double] = [:]
    /// Width of a text at size 1.
    static func measure(_ s: String, _ font: String) -> Double {
        let key = font + s; if let w = known[key] { return w }
        let w = Double(LetterRow.width(s, font: font, size: 100)) / 100; if known.count > 1500 { known = [:] }
        known[key] = w; return w
    }
}

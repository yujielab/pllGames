import SpriteKit

/// Breaks a paragraph into as few lines as possible and makes them about equally long. Never inside a word, never before a closing mark or after an opening one,
/// never between a number and its unit; gladly after a comma or a full stop. So no line ever holds a single lone character.
@MainActor enum LineBreaks {
    /// Something that stays together, with its width and the width of the space before it.
    private struct Atom { var text: String, width: Double, gap = 0.0, isGlued = false }
    private static let closing: Set<Character> = ["，", "。", "！", "？", "：", "；", "、", "）", "」", "』", "》", "”", "’", "…", "—", "·", ",", ".", "!", "?", ":", ";", ")", "%"]
    private static let opening: Set<Character> = ["（", "「", "『", "《", "“", "‘", "("]
    private static let stops: Set<Character> = ["，", "。", "！", "？", "：", "；", "…", ".", "!", "?", ",", ":", ";"]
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
                    let off = (l - goal) / goal, isStop = j < n && stops.contains(list[j - 1].text.last ?? " ")
                    let c = best[k - 1][i].cost + off * off - (isStop ? 0.12 : 0) + (l < 2.2 ? 1 : 0)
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
        for c in s {
            if c == " " { hasSpace = true; continue }
            let last = out.last?.text.last, digit = last?.isNumber ?? false
            // A number keeps its unit, with or without a space in between.
            let isUnit = (digit && isWide(c) && !closing.contains(c)) || (hasSpace && c.isNumber && last.map { isWide($0) && !stops.contains($0) } ?? false)
            let joins = !hasSpace && last != nil && (closing.contains(c) || isOpen || (!isWide(c) && !isWide(last!))) || isUnit
            if joins, !out.isEmpty { out[out.count - 1].text += (hasSpace ? " " : "") + String(c) } else { out.append(Atom(text: String(c), width: 0, gap: hasSpace ? 1 : 0)) }
            hasSpace = false; isOpen = opening.contains(c)
        }
        let space = measure("n n", font) - measure("nn", font)
        for i in out.indices { out[i].width = measure(out[i].text, font); out[i].gap *= space }
        return out
    }

    private static let ruler = SKLabelNode()
    private static var known: [String: Double] = [:]
    /// Width of a text at size 1.
    static func measure(_ s: String, _ font: String) -> Double {
        let key = font + s; if let w = known[key] { return w }
        ruler.fontName = font; ruler.fontSize = 100; ruler.text = s
        let w = Double(ruler.frame.width) / 100; if known.count > 1500 { known = [:] }
        known[key] = w; return w
    }
}

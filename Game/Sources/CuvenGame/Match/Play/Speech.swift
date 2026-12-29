import CuvenCore
import SpriteKit

/// A cook talks out of his porthole beside the duel bar: the teacher in the lesson, or my own cook when he notices something.
final class Speech {
    let node = SKNode()
    private let table: Table, side: Side
    /// Where the balloon hangs in the window. The wave makes room for it.
    private(set) var frame: CGRect?
    private var bubble: Bubble?, phrase: Phrase?, left = 0.0, sinceHush = 9.0, clear: () -> Box? = { nil }, isAside = false, isEarly = false

    init(_ t: Table, _ s: Side) { table = t; side = s }
    var isOpen: Bool { bubble != nil }

    /// A new sentence pushes the last one back into the porthole. `seconds` = how long it stays, `clear` = what the teacher must not hide, because he talks about it; asked again in another window.
    /// `isAside` = as far as possible out of the way of somebody who comes flying from the other shop. `isEarly` = the kitchen is not there yet and the camera still moves: the words hang on the bar.
    func say(_ p: Phrase, for seconds: Double = .infinity, isAside: Bool = false, isEarly: Bool = false, clear: @escaping () -> Box? = { nil }) {
        hush(); phrase = p; left = seconds; self.clear = clear; self.isAside = isAside; self.isEarly = isEarly; let wait = max(0, 0.17 - sinceHush)              // the old balloon has gone before the new one comes
        let b = make(p), calm = table.isCalm; bubble = b; node.addChild(b.node)
        b.node.run(.sequence([.wait(forDuration: wait), .call { b.pop(calm: calm) }]))
        if side == .rival { table.speaker = side }; table.services.announce(table.say(p))                       // my own name plate stays: the balloon hangs below it
    }
    func hush() {
        guard let b = bubble else { return }
        sinceHush = 0; bubble = nil; phrase = nil; frame = nil; b.node.removeAllActions(); b.hide(calm: table.isCalm); if table.speaker == side { table.speaker = nil }
        b.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()]))
    }
    func update(_ dt: Double) { sinceHush += dt; if isOpen { left -= dt; if left <= 0 { hush() } } }
    /// Another window: the same words, broken into lines again. They stand there at once, and what was on its way back into the mouth is gone.
    func layout() {
        let old = bubble; node.removeAllChildren(); guard let p = phrase, let old else { return }
        let b = make(p); bubble = b; node.addChild(b.node); b.follow(old)
    }

    /// What a finger may need at any moment while he talks: the two floats, and the bell with its gallows.
    private var controls: [Box] { let l = table.layout, b = l.bell; return l.tokens.map { $0.inset(-4) } + [Box(b.x, b.y - 46, b.w, b.h + 46)] }

    private func make(_ p: Phrase) -> Bubble { let text = table.say(p); return side == .me ? mine(text) : his(text) }

    /// Mine hangs below my name plate and keeps to the left of the wave (on wide windows, where the wave rolls beside my porthole, to the right of it).
    /// Where floats or bell are in the way it moves beside them, and on a low window a little further down, under the clock.
    private func mine(_ text: String) -> Bubble {
        let l = table.layout, w = table.window, big = l.isRegular, ring = table.point(.porthole(.me)), isBeside = big && ring.x > 280
        let left = isBeside ? ring.x - 34 : w.free.minX + 8, right = isBeside ? CGFloat(l.clock.x) - 8 : ring.x + (big ? 34 : 25)
        let c = card(text, line: right - left), half = c.size.width / 2, side: CGFloat = big ? 34 : 27, chin: CGFloat = big ? 26 : 18
        let lo = max(w.free.minX + 3 + half, ring.x - side - c.reach), hi = min(w.free.maxX - 3 - half, ring.x + side + c.reach)
        let home = max(lo, min(hi, isAside && !l.isMirrored ? lo : max(left + half, min(right - half, ring.x))))
        let clock = Box(l.clock.x - 10, l.clock.y, l.clock.w + 20, l.clock.h + (big ? 20 : 28))
        var place = (x: home, top: CGFloat(big ? 104 : 70))
        for top in (big ? [82, 104] : [52, 70]) as [CGFloat] {
            let y = Double(w.height - ring.y + top), rows = (controls + [clock]).filter { $0.maxY > y - 4 && $0.y < y + Double(c.size.height) + 4 }
            if let x = free(home, half, lo ... max(lo, hi), rows) { place = (x, top); break }
        }
        let tip = CGPoint(x: ring.x + (place.x < ring.x ? -side : side), y: ring.y - chin)
        return balloon(c, at: tip, middle: place.x, below: place.top - chin)
    }
    /// The nearest middle to `x` at which a balloon touches none of these. nil = there is none.
    private func free(_ x: CGFloat, _ half: CGFloat, _ range: ClosedRange<CGFloat>, _ things: [Box]) -> CGFloat? {
        let gap: CGFloat = 5; var best: CGFloat?
        func fits(_ c: CGFloat) -> Bool { range.contains(c) && things.allSatisfy { c + half < CGFloat($0.x) || c - half > CGFloat($0.maxX) } }
        for c in [x] + things.map({ CGFloat($0.x) - gap - half }) + things.map({ CGFloat($0.maxX) + gap + half }) where fits(c) && abs(c - x) < abs((best ?? .infinity) - x) { best = c }
        return best
    }

    /// His hangs below his porthole, in the free sky to the right of his shop. Where that is only a narrow strip, and for left hands, where the wave and the thief are on that side, it hangs beside his mouth.
    /// If it would hide what he talks about, it lies under his counter.
    private func his(_ text: String) -> Bubble {
        let l = table.layout, w = table.window, big = l.isRegular, ring = table.point(.porthole(.rival)), high = CGFloat(l.bar.h), bay = BayFrame(w, l), u = bay.unit, face = table.point(.rivalChef)
        let lo = l.isMirrored ? ring.x - 34 : CGFloat(l.rival.maxX) + 8, hi = w.free.maxX - 8, side: CGFloat = l.isMirrored ? -1 : 1
        var b: Bubble
        if isEarly || side > 0 && hi - lo > 150 {
            // on the largest iPads the cook leans further out of the window: the balloon stays off that face
            let c = card(text, line: hi - lo), half = c.size.width / 2, aside = l.isMirrored ? 0 : max(0, w.width - 1200) * 0.34
            let tip = CGPoint(x: ring.x + (big ? 25 : 20), y: ring.y - high * 0.62), x = max(lo + half, min(hi - half, max(tip.x, lo + half + aside)))
            b = balloon(c, at: tip, middle: x, below: high * 1.04 + 4)
        } else {
            let tip = CGPoint(x: face.x + side * (isAside ? 126 : 76) * u, y: face.y + 8 * u), end = side > 0 ? hi + 5 : w.free.minX + 3
            let c = card(text, line: abs(end - tip.x) + 14), half = c.size.width / 2, x = side * min(side * tip.x + c.reach, side * end - half)
            b = balloon(c, at: tip, middle: x, below: c.tail)
        }
        guard let clear = clear(), let f = frame, f.insetBy(dx: -4, dy: -4).intersects(CGRect(x: clear.x, y: Double(w.height) - clear.maxY, width: clear.w, height: clear.h)) else { return b }
        let tip = CGPoint(x: face.x, y: face.y - 106 * u), c = card(text, line: 230), half = c.size.width / 2
        let x = side > 0 ? min(face.x, CGFloat(clear.x) - 6 - half) : max(face.x, CGFloat(clear.maxX) + 6 + half)
        b = balloon(c, at: tip, middle: x, below: max(14, c.tail)); return b
    }

    /// A balloon before it is drawn. `reach` = how far to the side of the mouth its middle can lie: the tail grows only a little; `tail` = how far below the mouth it begins at least.
    private typealias Card = (text: String, font: CGFloat, wrap: CGFloat, size: CGSize, reach: CGFloat, tail: CGFloat)
    /// As few lines as possible, two if they are long enough and never more than three, and then as large as possible: it is read at one glance. `line` = room for the balloon from side to side.
    private func card(_ text: String, line room: CGFloat) -> Card {
        let big = table.layout.isRegular, font = Face.text.font(for: text).name, least: CGFloat = big ? 18 : 14, base: CGFloat = big ? 22 : 15.5
        func line(_ size: CGFloat) -> CGFloat { max(size * 6, min(room, big ? 420 : 300) - size * 2.4) }
        func rows(_ size: CGFloat) -> [String] { lines(text, font, Double(line(size) / size)) }
        var size = base; let most = min(3, max(2, rows(least).count))
        while size > least, rows(size).count > most { size -= 0.5 }
        let whole = rows(size).joined(separator: "\n"), words = Lettering(whole, size: size, face: .text, wrap: line(size))
        let wide = max(words.width + size * 2.2, size * 5.4), high = max(words.height + size * 1.6, size * 2.8), k = min(size / 28, high / 146, wide / 236)
        return (whole, size, line(size), CGSize(width: wide, height: high), 75 * k + max(0, wide / 2 - 108 * k), 45 * k)
    }
    /// Whoever talks takes a breath after a full stop, or after a colon if there is none: a new line begins there. What is still too long breaks after a comma, and only then between two words.
    private func lines(_ text: String, _ font: String, _ width: Double) -> [String] {
        func cut(_ s: String, after marks: String) -> [String] {
            var out = [""]; for c in s { if out[out.count - 1].isEmpty, c == " " { continue }; out[out.count - 1].append(c); if marks.contains(c) { out.append("") } }
            return out.filter { !$0.isEmpty }
        }
        func fits(_ s: String) -> Bool { LineBreaks.lines(s, font: font, width: width).count == 1 }
        let stops = cut(text, after: "。！？.!?"), pieces = stops.count > 1 ? stops : cut(text, after: "：:")
        return pieces.flatMap { p in let parts = cut(p, after: "，,：:"); return !fits(p) && parts.count == 2 && parts.allSatisfy(fits) ? parts : LineBreaks.lines(p, font: font, width: width) }
    }
    /// `middle` = where the balloon lies in the window, `below` = how far under the mouth it begins.
    private func balloon(_ c: Card, at tip: CGPoint, middle: CGFloat, below: CGFloat) -> Bubble {
        let b = Bubble(c.text, size: c.font, width: c.wrap, up: false, shift: middle - tip.x, reach: c.size.height + below); b.node.position = tip
        frame = CGRect(x: middle - c.size.width / 2, y: tip.y - below - c.size.height, width: c.size.width, height: c.size.height); return b
    }
}

import CuvenCore
import SpriteKit

/// A cook talks out of his porthole beside the duel bar: the teacher in the lesson, or my own cook when he notices something.
final class Speech {
    let node = SKNode()
    private let table: Table, side: Side
    private var bubble: Bubble?, phrase: Phrase?, left = 0.0, sinceHush = 9.0, clear: Box?

    init(_ t: Table, _ s: Side) { table = t; side = s }
    var isOpen: Bool { bubble != nil }

    /// A new sentence pushes the last one back into the porthole. `seconds` = how long it stays, `clear` = what it must not hide, because it is about that.
    func say(_ p: Phrase, for seconds: Double = .infinity, clear: Box? = nil) {
        hush(); phrase = p; left = seconds; self.clear = clear; let wait = max(0, 0.17 - sinceHush)              // the old balloon has gone before the new one comes
        let b = make(p), calm = table.isCalm; bubble = b; node.addChild(b.node)
        b.node.run(.sequence([.wait(forDuration: wait), .call { b.pop(calm: calm) }]))
        table.speaker = side; table.services.announce(table.say(p))
    }
    func hush() {
        guard let b = bubble else { return }
        sinceHush = 0; bubble = nil; phrase = nil; b.node.removeAllActions(); b.hide(calm: table.isCalm); if table.speaker == side { table.speaker = nil }
        b.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()]))
    }
    func update(_ dt: Double) { sinceHush += dt; if isOpen { left -= dt; if left <= 0 { hush() } } }
    /// Another window: the same words, broken into lines again.
    func layout() {
        guard let p = phrase, let old = bubble else { return }
        old.node.removeFromParent(); let b = make(p); bubble = b; node.addChild(b.node); b.pop(calm: true)
    }

    /// The balloon hangs below the porthole: it begins under the name plate, and its tail comes from the edge of the ring.
    /// Mine keeps to the left of the wave (on wide windows, where the wave rolls beside my porthole, to the right of it), the friend's to the right of his shop.
    private func make(_ p: Phrase) -> Bubble {
        let l = table.layout, w = table.window, big = l.isRegular, gap: CGFloat = 8, text = table.say(p), ring = table.point(.porthole(side)), high = CGFloat(l.bar.h)
        let isMine = side == .me, isBeside = isMine && big && ring.x > 280
        let lo = isMine ? isBeside ? ring.x - 34 : w.free.minX + gap : l.isMirrored ? ring.x - 34 : CGFloat(l.rival.maxX) + gap
        let hi = isMine ? isBeside ? CGFloat(l.clock.x) - gap : ring.x + (big ? 34 : 25) : w.free.maxX - gap
        let tip = CGPoint(x: ring.x + (isMine && !isBeside ? -1 : 1) * (big ? 25 : 20), y: ring.y - high * 0.62), b = balloon(text, at: tip, from: lo, to: hi, below: high * 1.04 + 4)
        guard let clear, tip.y - b.size.height < w.point(0, clear.y - 46).y else { return b }
        // On a low window that would hide what he talks about: he says it from his shop, and the balloon lies between him and the burger.
        return balloon(text, at: w.point(l.rival.midX, l.rival.maxY - 6), from: CGFloat(clear.x) - 236, to: CGFloat(clear.x) - 6, below: 14)
    }
    /// As large as possible, but at most two lines, three in English: it is read at one glance. `below` = how far under the mouth the balloon begins.
    private func balloon(_ text: String, at tip: CGPoint, from lo: CGFloat, to hi: CGFloat, below: CGFloat) -> Bubble {
        let big = table.layout.isRegular, font = Face.text.font(for: text).name, most = table.services.language == .zh ? 2 : 3, least: CGFloat = big ? 18 : 14
        var size: CGFloat = big ? 22 : 15.5
        func line() -> CGFloat { min(hi - lo, big ? 420 : 300) - size * 2.4 }
        while size > least, LineBreaks.lines(text, font: font, width: line() / size).count > most { size -= 0.5 }
        let words = Lettering(text, size: size, face: .text, wrap: line()), tall = max(words.height + size * 1.6, size * 2.8), half = max(words.width + size * 2.2, size * 5.4) / 2
        let b = Bubble(text, size: size, width: line(), up: false, shift: max(lo + half, min(hi - half, tip.x)) - tip.x, reach: tall + below)
        b.node.position = tip; return b
    }
}

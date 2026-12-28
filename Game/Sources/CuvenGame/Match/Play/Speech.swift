import CuvenCore
import SpriteKit

/// A cook talks out of his porthole beside the duel bar: the teacher in the lesson, or my own cook when he notices something.
final class Speech {
    let node = SKNode()
    private let table: Table, side: Side
    private var bubble: Bubble?, phrase: Phrase?, left = 0.0

    init(_ t: Table, _ s: Side) { table = t; side = s }
    var isOpen: Bool { bubble != nil }

    /// A new sentence pushes the last one back into the porthole. `seconds` = how long it stays.
    func say(_ p: Phrase, for seconds: Double = .infinity) {
        let wait = isOpen ? 0.14 : 0; hush(); phrase = p; left = seconds
        let b = make(p), calm = table.isCalm; bubble = b; node.addChild(b.node)
        b.node.run(.sequence([.wait(forDuration: wait), .call { b.pop(calm: calm) }]))
        table.services.announce(table.say(p))
    }
    func hush() {
        guard let b = bubble else { return }
        bubble = nil; phrase = nil; b.node.removeAllActions(); b.hide(calm: table.isCalm)
        b.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()]))
    }
    func update(_ dt: Double) { if isOpen { left -= dt; if left <= 0 { hush() } } }
    /// Another window: the same words, broken into lines again.
    func layout() {
        guard let p = phrase, let old = bubble else { return }
        old.node.removeFromParent(); let b = make(p); bubble = b; node.addChild(b.node); b.pop(calm: true)
    }

    /// The balloon hangs below the porthole, beside the cook over there and the next ticket, and above bell and floats.
    private func make(_ p: Phrase) -> Bubble {
        let l = table.layout, w = table.window, size: CGFloat = l.isRegular ? 22 : 15.5, gap: CGFloat = 8
        let lo = side == .me ? w.free.minX + gap : CGFloat(l.rival.maxX) + gap, hi = side == .me ? CGFloat(min(l.rival.x, l.nextTicket.x)) - 4 : w.free.maxX - gap
        var tip = table.point(.porthole(side)); tip.y -= CGFloat(l.bar.h) * 0.3
        let line = min(hi - lo, l.isRegular ? 420 : 300) - size * 2.4, half = Bubble(table.say(p), size: size, width: line, up: false).size.width / 2
        let b = Bubble(table.say(p), size: size, width: line, up: false, shift: max(lo + half, min(hi - half, tip.x)) - tip.x)
        b.node.position = tip; return b
    }
}

import SpriteKit

/// Words in comic bursts and the small notes. A word never leaves the window and never lies on another one.
final class Shouts {
    /// A small remark: jumps up a little, stays until it has been read, fades.
    private final class Note {
        let text: String, node = SKNode(), hold: Double, isCalm: Bool, isNews: Bool, rect: CGRect; var age = 0.0
        init(_ s: String, _ l: Lettering, _ r: CGRect, _ h: Double, _ c: Bool, _ n: Bool) { text = s; rect = r; hold = h; isCalm = c; isNews = n; node.addChild(l.node) }
    }
    private var words: [ShoutedWord] = [], notes: [Note] = []
    private let layer: SKNode
    init(_ n: SKNode) { layer = n }

    /// Points between a word and the edge of the window.
    static let margin: CGFloat = 8
    /// Where words may be: the window below the boards at the top.
    private func sky(_ fx: Effects) -> CGRect {
        let w = fx.window, m = Self.margin, low = w.safe.bottom + m, left = w.safe.left + m
        return CGRect(x: left, y: low, width: max(40, w.width - w.safe.right - m - left), height: max(40, w.height - max(w.safe.top, fx.ceiling) - m - low))
    }
    /// Shows a word and returns where it has found room.
    @discardableResult func say(_ text: String, at p: CGPoint, _ look: Effects.Shout, hold: Double, rooms: [CGRect], spot: Effects.Spot?, in fx: Effects) -> CGPoint {
        if look == .prank, let old = words.last(where: { $0.text == text && $0.look == look && $0.age < $0.hold }) { old.sayAgain(for: hold); old.spot = spot; return old.home }
        while words.count > 2 { words.removeFirst().node.removeFromParent() }
        let choice = (rooms.isEmpty ? [sky(fx)] : rooms).map { (free: $0, word: ShoutedWord(text, look, hold: hold, hasRoom: !rooms.isEmpty, free: $0.size, fx)) }
        guard let (free, n) = choice.max(by: { $0.word.size < $1.word.size }) else { return p }
        put(n, near: p, in: free); n.frame = sky(fx); n.spot = spot; words.append(n); layer.addChild(n.node); n.node.zPosition = 60 + CGFloat(words.count) * 3; n.show()
        return n.home
    }
    /// To the nearest place in the free rectangle where it covers no other word.
    private func put(_ n: ShoutedWord, near p: CGPoint, in free: CGRect) {
        let area = free.insetBy(dx: n.half.width, dy: n.half.height)
        func inside(_ q: CGPoint) -> CGPoint { area.isNull ? CGPoint(x: free.midX, y: free.midY) : CGPoint(x: min(max(q.x, area.minX), area.maxX), y: min(max(q.y, area.minY), area.maxY)) }
        var best = inside(p), least = CGFloat.infinity
        for ring in 0 ..< 5 { for i in 0 ..< (ring == 0 ? 1 : 12) {
            let a = CGFloat(i) * .pi / 6, r = CGFloat(ring) * n.half.height * 0.7, q = inside(CGPoint(x: p.x + cos(a) * r * 1.5, y: p.y + sin(a) * r)); n.home = q
            let covered = words.reduce(CGFloat(0)) { let c = $1 === n || $1.age >= $1.hold ? .null : $1.rect.intersection(n.rect); return $0 + (c.isNull ? 0 : c.width * c.height) }
            let cost = covered * 4 + hypot(q.x - p.x, q.y - p.y); if cost < least { least = cost; best = q }
        } }
        n.home = best
    }
    /// Somebody has to do something at once: a praise would stand in the way.
    var isOrdering: Bool { words.contains { $0.look == .prank && $0.age < $0.hold } }
    /// Where that plate stands.
    var order: CGRect? { before != nil ? nil : words.first { $0.look == .prank && $0.age < $0.hold }.map { CGRect(x: $0.home.x - $0.half.width, y: $0.home.y - $0.half.height, width: 2 * $0.half.width, height: 2 * $0.half.height) } }
    func hush(_ look: Effects.Shout) { for n in words where n.look == look { n.age = max(n.age, n.hold) } }
    func hushNotes() { for n in notes where !n.isNews { n.age = max(n.age, n.hold - 0.2) } }
    /// Something is written over the bay that everybody has to read: a big word, or a note with news.
    var hasNews: Bool { words.contains { $0.look != .prank } || notes.contains(where: \.isNews) }
    func note(_ text: String, at p: CGPoint, color: SKColor, hold: Double, isNews: Bool, in fx: Effects) {
        if let old = notes.first(where: { $0.text == text && $0.age < $0.hold }) { old.age = min(old.age, 0.1); return }
        let w = fx.window, size: CGFloat = w.height > 560 ? 24 : 18, longest = min(w.width * 0.3, size * 11), isLong = LetterRow.width(text, font: Face.sign.font(for: text).name, size: size) > longest
        let l = Lettering(text, size: size, color: color, outline: (Palette.ink, size / 8), wrap: isLong ? longest : nil), half = CGSize(width: l.width / 2 + 6, height: l.height / 2 + 6)
        if isLong { l.node.position.y = l.height / 2 }                                       // the origin of a paragraph is its upper edge
        let free = sky(fx).insetBy(dx: half.width, dy: half.height), q = CGPoint(x: min(max(p.x, free.minX), free.maxX), y: min(max(p.y, free.minY), free.maxY - Self.rise))
        let n = Note(text, l, CGRect(x: q.x - half.width, y: q.y - half.height, width: 2 * half.width, height: 2 * half.height), hold, fx.isCalm, isNews)
        notes.removeAll { if $0.rect.intersects(n.rect) { $0.node.removeFromParent(); return true }; return false }          // the newer one is right
        n.node.zPosition = 70; notes.append(n); layer.addChild(n.node); show(n)
    }
    private static let rise: CGFloat = 20
    private func show(_ n: Note) {
        let up = n.isCalm ? 1 : Ease.out(Ease.clamp(n.age / 0.3)), out = Ease.ramp(n.age, n.hold - 0.2, n.hold)
        n.node.position = CGPoint(x: n.rect.midX, y: n.rect.midY + CGFloat(up + (n.isCalm ? 0 : 0.4 * out)) * Self.rise); n.node.alpha = CGFloat(1 - out)
        n.node.setScale(n.isCalm ? 1 : CGFloat(max(0.01, Ease.back(Ease.clamp(n.age / 0.18), 2.4))))
    }
    /// The window has changed, and this is the one in which the words have found their places.
    private var before: Window?
    /// First everything else finds its new place. With the next picture the words follow what they belong to.
    func layout(from old: Window) { if before == nil { before = old }; notes.forEach { $0.age = $0.hold } }
    /// They are set again in the new size, as old as they are. One that belongs to nothing goes along with the window; one with a room of its own goes when nobody can tell where that is now.
    private func settle(from old: Window, _ fx: Effects) {
        let all = words; words = []
        for n in all {
            n.node.removeFromParent(); guard n.age < n.hold else { continue }
            let s = n.spot?(); if s == nil, n.spot != nil || n.hasRoom { continue }
            let p = s?.at ?? CGPoint(x: n.home.x / max(1, old.width) * fx.window.width, y: n.home.y / max(1, old.height) * fx.window.height)
            say(n.text, at: p, n.look, hold: n.hold, rooms: s?.rooms ?? [], spot: n.spot, in: fx); words.last?.age = n.age; words.last?.show()
        }
    }
    func clear() { words.forEach { $0.node.removeFromParent() }; notes.forEach { $0.node.removeFromParent() }; words = []; notes = []; before = nil }

    func update(_ dt: Double, in fx: Effects) {
        if let old = before { before = nil; settle(from: old, fx) }
        for n in words {
            n.age += dt; n.show()
            if n.age > n.hold + 0.12, !n.hasBurst { n.hasBurst = true; if !n.isCalm, n.look != .bad { fx.burst(.impact, at: n.home, power: n.half.width / fx.unit / 150, inFront: true) } }
        }
        words.removeAll { if $0.age > $0.hold + 0.3 { $0.node.removeFromParent(); return true }; return false }
        for n in notes { n.age += dt; show(n) }
        notes.removeAll { if $0.age >= $0.hold { $0.node.removeFromParent(); return true }; return false }
    }
}

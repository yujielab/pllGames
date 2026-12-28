import SpriteKit

/// Words in comic bursts and the small notes. A word never leaves the window and never lies on another one.
final class Shouts {
    /// One word: the burst and its letters (Chinese: every character, English: every word), which pop up one after the other.
    private final class Word {
        let node = SKNode(), burst: SKSpriteNode, look: Effects.Shout, hold: Double, isCalm: Bool, room: CGRect?
        /// Half of the burst at its usual size, in points.
        let full: CGSize
        var letters: [(node: SKNode, x: CGFloat)] = [], home = CGPoint.zero, half = CGSize.zero, age = 0.0, hasBurst = false
        init(_ s: Sprite, unit: CGFloat, _ l: Effects.Shout, _ h: Double, _ r: CGRect?, _ c: Bool) {
            burst = s.node(scale: unit); full = CGSize(width: s.width * unit / 2, height: s.height * unit / 2); half = full; look = l; hold = h; room = r; isCalm = c; node.addChild(burst)
        }
        var rect: CGRect { CGRect(x: home.x - half.width, y: home.y - half.height, width: 2 * half.width, height: 2 * half.height) }
    }
    private final class Note { let line: Lettering; var home: CGPoint, age = 0.0, isCalm: Bool; init(_ l: Lettering, _ p: CGPoint, _ c: Bool) { line = l; home = p; isCalm = c } }
    private var words: [Word] = [], notes: [Note] = []
    private let layer: SKNode
    init(_ n: SKNode) { layer = n }

    /// The bursts and the room for letters in them, in art units.
    private static let bursts: [(sprite: Sprite, room: CGSize)] = zip(Sprite.burst, [CGSize(width: 190, height: 94), CGSize(width: 296, height: 112), CGSize(width: 424, height: 132)]).map { ($0, $1) }
    /// The best size of the letters. A burst is taken when they come out at least nearly as large in it.
    private static let best: CGFloat = 76
    private static let ruler = SKLabelNode()
    /// Width of a piece of text at size 1.
    private static func width(_ s: String) -> CGFloat { ruler.fontName = Face.sign.font(for: s).name; ruler.fontSize = 100; ruler.text = s; return ruler.frame.width / 100 }

    /// Shows a word and returns where it has found room.
    @discardableResult func say(_ text: String, at p: CGPoint, _ look: Effects.Shout, hold: Double, room: CGRect?, in fx: Effects) -> CGPoint {
        let isLatin = text.allSatisfy(\.isASCII), gap: CGFloat = isLatin ? 0.24 : 0
        let parts = isLatin ? text.split(separator: " ").map(String.init) : text.map { $0 == "！" ? "!" : String($0) }
        let widths = parts.map(Self.width), wide = widths.reduce(0, +) + gap * CGFloat(max(0, parts.count - 1))
        func fit(_ b: CGSize) -> CGFloat { min(b.width / max(0.1, wide), b.height) }
        let b = Self.bursts.first { fit($0.room) >= Self.best * 0.85 } ?? Self.bursts[2], size = min(fit(b.room), Self.best * 1.15) * fx.unit
        let n = Word(b.sprite, unit: fx.unit, look, hold, room, fx.isCalm)
        var x = -wide * size / 2
        for (s, w) in zip(parts, widths) {
            let l = Lettering(s, size: size, color: look == .bad ? Palette.cream : Palette.foam, outline: (Palette.ink, size * 0.11), shadow: (Palette.ink, CGVector(dx: size * 0.03, dy: -size * 0.06)))
            l.node.position = CGPoint(x: x + w * size / 2, y: 0); l.node.zPosition = 1 + CGFloat(n.letters.count) * 0.1; n.letters.append((l.node, l.node.position.x)); n.node.addChild(l.node); x += (w + gap) * size
        }
        if look == .bad { n.burst.color = Palette.hex(0xB9A9C9); n.burst.colorBlendFactor = 1 }
        while words.count > 2 { words.removeFirst().node.removeFromParent() }
        put(n, near: p, fx); words.append(n); layer.addChild(n.node); n.node.zPosition = 60 + CGFloat(words.count) * 3; show(n)
        return n.home
    }
    /// Into its room, or to the nearest place in the window where it covers no other word.
    private func put(_ n: Word, near p: CGPoint, _ fx: Effects) {
        let w = fx.window, full = n.full
        if let r = n.room {
            let s = min(1.15, r.width / 2 / full.width, r.height / 2 / full.height); n.half = CGSize(width: full.width * s, height: full.height * s)
            n.home = CGPoint(x: min(max(p.x, r.minX + n.half.width), r.maxX - n.half.width), y: min(max(p.y, r.minY + n.half.height), r.maxY - n.half.height)); n.node.position = n.home; return
        }
        func inside(_ q: CGPoint) -> CGPoint {
            CGPoint(x: min(max(q.x, w.safe.left + full.width + 4), w.width - w.safe.right - full.width - 4), y: min(max(q.y, w.safe.bottom + full.height + 4), w.height - max(w.safe.top, fx.ceiling) - full.height - 4))
        }
        var best = inside(p), least = CGFloat.infinity
        for ring in 0 ..< 5 { for i in 0 ..< (ring == 0 ? 1 : 12) {
            let a = CGFloat(i) * .pi / 6, r = CGFloat(ring) * full.height * 0.7, q = inside(CGPoint(x: p.x + cos(a) * r * 1.5, y: p.y + sin(a) * r)); n.home = q
            let covered = words.reduce(CGFloat(0)) { let c = $1 === n ? .null : $1.rect.intersection(n.rect); return $0 + (c.isNull ? 0 : c.width * c.height) }
            let cost = covered * 4 + hypot(q.x - p.x, q.y - p.y); if cost < least { least = cost; best = q }
        } }
        n.home = best; n.node.position = best
    }
    func hush(_ look: Effects.Shout) { for n in words where n.look == look { n.age = max(n.age, n.hold) } }
    func note(_ text: String, at p: CGPoint, color: SKColor, window w: Window, calm: Bool) {
        if let old = notes.first(where: { $0.line.text == text && $0.age < 0.5 }) { old.age = min(old.age, 0.1); return }
        let l = Lettering(text, size: w.height > 560 ? 24 : 18, color: color, outline: (Palette.ink, 3)), h = l.width / 2 + 6
        let q = CGPoint(x: min(max(p.x, w.safe.left + h), w.width - w.safe.right - h), y: min(max(p.y, w.safe.bottom + 14), w.height - w.safe.top - 60))
        if notes.count > 3 { notes.removeFirst().line.node.removeFromParent() }
        let n = Note(l, q, calm); l.node.position = q; l.node.zPosition = 70; notes.append(n); layer.addChild(l.node)
    }
    /// The window has changed: words without a room of their own move inside, the others have lost their place.
    func layout(_ fx: Effects) { for n in words { if n.room != nil { n.age = max(n.age, n.hold) } else { put(n, near: n.home, fx) } } }
    func clear() { words.forEach { $0.node.removeFromParent() }; notes.forEach { $0.line.node.removeFromParent() }; words = []; notes = [] }

    func update(_ dt: Double, in fx: Effects) {
        for n in words {
            n.age += dt; show(n)
            if n.age > n.hold + 0.12, !n.hasBurst { n.hasBurst = true; if !n.isCalm, n.look != .bad { fx.burst(.impact, at: n.home, power: n.half.width / fx.unit / 150, inFront: true) } }
        }
        words.removeAll { if $0.age > $0.hold + 0.3 { $0.node.removeFromParent(); return true }; return false }
        for n in notes {
            n.age += dt; let t = n.age / 0.9
            n.line.node.position = CGPoint(x: n.home.x, y: n.home.y + (n.isCalm ? 0 : 34 * CGFloat(Ease.out(Ease.clamp(t))))); n.line.node.alpha = CGFloat(1 - Ease.ramp(t, 0.7, 1))
            if !n.isCalm { let s = CGFloat(Ease.back(Ease.clamp(n.age / 0.18), 2.4)); n.line.node.xScale = s; n.line.node.yScale = s }
        }
        notes.removeAll { if $0.age > 0.9 { $0.line.node.removeFromParent(); return true }; return false }
    }
    private func show(_ n: Word) {
        let out = Ease.clamp((n.age - n.hold) / 0.3), size = n.half.width / max(1, n.full.width), tilt: CGFloat = 0.1
        if n.isCalm { n.node.setScale(size); n.node.zRotation = tilt; n.node.alpha = CGFloat(min(Ease.clamp(n.age / 0.15), 1 - out)); return }
        // the burst jumps up turned, the letters follow one by one; then everything trembles like a drawing on twos
        let up = Ease.clamp(n.age / 0.24), beat = Double(Int(n.age * 12)), shake = n.age < n.hold ? 1.0 : 0
        let pop = CGFloat(Ease.back(up, 2.8)); n.node.zRotation = tilt - CGFloat(1 - Ease.out(up)) * 0.5 + CGFloat(sin(beat * 2.4) * 0.016 * shake)
        for (i, l) in n.letters.enumerated() {
            let t = Ease.clamp((n.age - 0.05 - Double(i) * 0.04) / 0.2), s = CGFloat(Ease.back(t, 3)); l.node.setScale(max(0.001, s))
            l.node.zRotation = CGFloat(sin(beat * 1.7 + Double(i) * 2) * 0.035 * shake) + (i % 2 == 0 ? 0.03 : -0.03)
            l.node.position = CGPoint(x: l.x, y: CGFloat(1 - Ease.out(t)) * -30 * abs(n.burst.xScale))
        }
        if n.look == .bad {
            n.node.position = CGPoint(x: n.home.x, y: n.home.y - CGFloat(out * out) * 120); n.node.zRotation -= CGFloat(out) * 0.4; n.node.setScale(max(0.01, pop) * size); n.node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1))
        } else { n.node.setScale(max(0.01, pop * size * CGFloat(out < 0.35 ? 1 + 0.14 * Ease.out(out / 0.35) : 1.14 * (1 - Ease.into(Ease.ramp(out, 0.35, 0.9)))))) }
    }
}

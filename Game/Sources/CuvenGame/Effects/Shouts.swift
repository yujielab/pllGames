import SpriteKit

/// Words in comic bursts and the small notes. A word never leaves the window and never lies on another one.
final class Shouts {
    /// One word: the burst and its letters (Chinese: every character, English: every word), which pop up one after the other.
    private final class Word {
        let node = SKNode(), text: String, look: Effects.Shout, hold: Double, isCalm: Bool, room: CGRect?, half: CGSize
        /// Points per art unit of the burst.
        let scale: CGFloat
        var letters: [(node: SKNode, x: CGFloat)] = [], home = CGPoint.zero, age = 0.0, hasBurst = false
        var rect: CGRect { CGRect(x: home.x - half.width, y: home.y - half.height, width: 2 * half.width, height: 2 * half.height) }

        /// The bursts and the room for letters in them, in art units, and the usual size of the letters.
        private static let bursts: [(sprite: Sprite, room: CGSize)] = zip(Sprite.burst, [CGSize(width: 190, height: 94), CGSize(width: 296, height: 112), CGSize(width: 424, height: 132)]).map { ($0, $1) }
        private static let best: CGFloat = 88
        private static func width(_ s: String) -> CGFloat { LetterRow.width(s, font: Face.sign.font(for: s).name, size: 100) / 100 }

        /// Takes the smallest burst in which the letters come out about as large as in any other, when it has to fit into `free`.
        init(_ s: String, _ l: Effects.Shout, hold h: Double, room r: CGRect?, free: CGSize, _ fx: Effects) {
            text = s; look = l; hold = h; room = r; isCalm = fx.isCalm
            let isLatin = s.allSatisfy(\.isASCII), gap: CGFloat = isLatin ? 0.24 : 0
            let parts = isLatin ? s.split(separator: " ").map(String.init) : s.map { $0 == "！" ? "!" : String($0) }
            let widths = parts.map(Self.width), wide = max(0.1, widths.reduce(0, +) + gap * CGFloat(max(0, parts.count - 1)))
            // in a low place the burst gets broader than it is drawn
            let plans = Self.bursts.map { b in
                let y = min(1.15 * fx.unit, free.height / b.sprite.height), x = min(1.15 * fx.unit, free.width / b.sprite.width, 1.32 * y)
                let letters = min(b.room.width * x / wide, b.room.height * y), k = min(1, Self.best * fx.unit / letters)
                return (sprite: b.sprite, x: x * k, y: min(y * k, x * k), size: letters * k)
            }
            let most = plans.map(\.size).max() ?? 0, plan = plans.first { $0.size >= 0.92 * most } ?? plans[0], size = plan.size, burst = plan.sprite.node()
            scale = plan.y; half = CGSize(width: plan.sprite.width * plan.x / 2, height: plan.sprite.height * plan.y / 2); burst.xScale = plan.x; burst.yScale = plan.y; node.addChild(burst)
            if l == .bad { burst.color = Palette.hex(0xB9A9C9); burst.colorBlendFactor = 1 }
            var x = -wide * size / 2
            for (part, w) in zip(parts, widths) {
                let row = Lettering(part, size: size, color: l == .bad ? Palette.cream : Palette.foam, outline: (Palette.ink, size * 0.11), shadow: (Palette.ink, CGVector(dx: size * 0.03, dy: -size * 0.06)))
                row.node.position = CGPoint(x: x + w * size / 2, y: 0); row.node.zPosition = 1 + CGFloat(letters.count) * 0.1; letters.append((row.node, row.node.position.x)); node.addChild(row.node); x += (w + gap) * size
            }
        }
    }
    private final class Note { let line: Lettering; var home: CGPoint, age = 0.0, isCalm: Bool; init(_ l: Lettering, _ p: CGPoint, _ c: Bool) { line = l; home = p; isCalm = c } }
    private var words: [Word] = [], notes: [Note] = []
    private let layer: SKNode
    init(_ n: SKNode) { layer = n }

    /// Where words may be: the window below the boards at the top.
    private func sky(_ fx: Effects) -> CGRect {
        let w = fx.window, low = w.safe.bottom + 4, left = w.safe.left + 4
        return CGRect(x: left, y: low, width: max(40, w.width - w.safe.right - 4 - left), height: max(40, w.height - max(w.safe.top, fx.ceiling) - 4 - low))
    }
    /// Shows a word and returns where it has found room.
    @discardableResult func say(_ text: String, at p: CGPoint, _ look: Effects.Shout, hold: Double, room: CGRect?, in fx: Effects) -> CGPoint {
        while words.count > 2 { words.removeFirst().node.removeFromParent() }
        let free = room ?? sky(fx), n = Word(text, look, hold: hold, room: room, free: free.size, fx)
        put(n, near: p, in: free); words.append(n); layer.addChild(n.node); n.node.zPosition = 60 + CGFloat(words.count) * 3; show(n)
        return n.home
    }
    /// To the nearest place in the free rectangle where it covers no other word.
    private func put(_ n: Word, near p: CGPoint, in free: CGRect) {
        let area = free.insetBy(dx: n.half.width, dy: n.half.height)
        func inside(_ q: CGPoint) -> CGPoint { area.isNull ? CGPoint(x: free.midX, y: free.midY) : CGPoint(x: min(max(q.x, area.minX), area.maxX), y: min(max(q.y, area.minY), area.maxY)) }
        var best = inside(p), least = CGFloat.infinity
        for ring in 0 ..< 5 { for i in 0 ..< (ring == 0 ? 1 : 12) {
            let a = CGFloat(i) * .pi / 6, r = CGFloat(ring) * n.half.height * 0.7, q = inside(CGPoint(x: p.x + cos(a) * r * 1.5, y: p.y + sin(a) * r)); n.home = q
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
    /// The window has changed: the words are set again in the new size. One with a room of its own has lost its place.
    func layout(_ fx: Effects, from old: Window) {
        let all = words; words = []
        for n in all {
            n.node.removeFromParent(); guard n.room == nil, n.age < n.hold else { continue }
            say(n.text, at: CGPoint(x: n.home.x / max(1, old.width) * fx.window.width, y: n.home.y / max(1, old.height) * fx.window.height), n.look, hold: n.hold, room: nil, in: fx); words.last?.age = n.age; words.last.map(show)
        }
    }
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
        let out = Ease.clamp((n.age - n.hold) / 0.3), tilt: CGFloat = 0.1
        if n.isCalm { n.node.zRotation = tilt; n.node.alpha = CGFloat(min(Ease.clamp(n.age / 0.15), 1 - out)); return }
        // the burst jumps up turned, the letters follow one by one; then everything trembles like a drawing on twos
        let up = Ease.clamp(n.age / 0.24), beat = Double(Int(n.age * 12)), shake = n.age < n.hold ? 1.0 : 0
        let pop = CGFloat(Ease.back(up, 2.8)); n.node.zRotation = tilt - CGFloat(1 - Ease.out(up)) * 0.5 + CGFloat(sin(beat * 2.4) * 0.016 * shake)
        for (i, l) in n.letters.enumerated() {
            let t = Ease.clamp((n.age - 0.05 - Double(i) * 0.04) / 0.2), s = CGFloat(Ease.back(t, 3)); l.node.setScale(max(0.001, s))
            l.node.zRotation = CGFloat(sin(beat * 1.7 + Double(i) * 2) * 0.035 * shake) + (i % 2 == 0 ? 0.03 : -0.03)
            l.node.position = CGPoint(x: l.x, y: CGFloat(1 - Ease.out(t)) * -30 * n.scale)
        }
        if n.look == .bad {
            n.node.position = CGPoint(x: n.home.x, y: n.home.y - CGFloat(out * out) * 120); n.node.zRotation -= CGFloat(out) * 0.4; n.node.setScale(max(0.01, pop)); n.node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1))
        } else { n.node.setScale(max(0.01, pop * CGFloat(out < 0.35 ? 1 + 0.14 * Ease.out(out / 0.35) : 1.14 * (1 - Ease.into(Ease.ramp(out, 0.35, 0.9)))))) }
    }
}

import SpriteKit

/// Words in comic bursts and the small notes. A word never leaves the window and never lies on another one.
final class Shouts {
    private final class Word {
        let node = SKNode(), burst: SKSpriteNode, lettering: Lettering
        var home = CGPoint.zero, half = CGSize.zero, age = 0.0, hold = 0.8, look = Effects.Shout.good, base: CGFloat = 1, tilt: CGFloat = 0, isCalm = false
        init(_ s: Sprite, _ l: Lettering) { burst = s.node(); lettering = l; node.addChild(burst); l.node.zPosition = 1; node.addChild(l.node) }
        var rect: CGRect { CGRect(x: home.x - half.width, y: home.y - half.height, width: 2 * half.width, height: 2 * half.height) }
    }
    private final class Note { let line: Lettering; var home: CGPoint, age = 0.0, isCalm: Bool; init(_ l: Lettering, _ p: CGPoint, _ c: Bool) { line = l; home = p; isCalm = c } }
    private var words: [Word] = [], notes: [Note] = []
    private let layer: SKNode
    init(_ n: SKNode) { layer = n }

    func say(_ text: String, at p: CGPoint, _ look: Effects.Shout, hold: Double, unit: CGFloat, window: Window, calm: Bool) {
        let size = 64 * unit, l = Lettering(text, size: size, color: look == .bad ? Palette.cream : Palette.foam, outline: (Palette.ink, 7 * unit))
        let w = l.width / unit, s: Sprite = w < 150 ? Sprite.burst[0] : w < 240 ? Sprite.burst[1] : Sprite.burst[2]
        let room: CGFloat = s == Sprite.burst[0] ? 160 : s == Sprite.burst[1] ? 250 : 360
        l.maxWidth = room * unit
        let n = Word(s, l); n.look = look; n.hold = hold; n.isCalm = calm; n.tilt = calm ? 0 : .random(in: -0.09 ... 0.09)
        n.burst.setScale(unit); n.half = CGSize(width: s.width * unit * 0.5, height: s.height * unit * 0.5)
        while words.count > 2 { words.removeFirst().node.removeFromParent() }
        n.home = place(n, near: p, window); n.node.position = n.home; n.node.zPosition = 60 + CGFloat(words.count) * 2; n.node.setScale(0.01)
        words.append(n); layer.addChild(n.node)
    }
    /// The nearest place in the window where the word covers no other word.
    private func place(_ n: Word, near p: CGPoint, _ w: Window) -> CGPoint {
        func inside(_ q: CGPoint) -> CGPoint {
            CGPoint(x: min(max(q.x, w.safe.left + n.half.width + 4), w.width - w.safe.right - n.half.width - 4), y: min(max(q.y, w.safe.bottom + n.half.height + 4), w.height - w.safe.top - n.half.height - 4))
        }
        var best = inside(p), least = CGFloat.infinity
        for ring in 0 ..< 5 { for i in 0 ..< (ring == 0 ? 1 : 12) {
            let a = CGFloat(i) * .pi / 6, r = CGFloat(ring) * n.half.height * 0.7, q = inside(CGPoint(x: p.x + cos(a) * r * 1.5, y: p.y + sin(a) * r)); n.home = q
            let covered = words.reduce(CGFloat(0)) { let c = $1.rect.intersection(n.rect); return $0 + (c.isNull ? 0 : c.width * c.height) }
            let cost = covered * 4 + hypot(q.x - p.x, q.y - p.y); if cost < least { least = cost; best = q }
        } }
        return best
    }
    func note(_ text: String, at p: CGPoint, color: SKColor, window w: Window, calm: Bool) {
        if let old = notes.first(where: { $0.line.text == text && $0.age < 0.5 }) { old.age = min(old.age, 0.1); return }
        let l = Lettering(text, size: w.height > 560 ? 24 : 18, color: color, outline: (Palette.ink, 3)), h = l.width / 2 + 6
        let q = CGPoint(x: min(max(p.x, w.safe.left + h), w.width - w.safe.right - h), y: min(max(p.y, w.safe.bottom + 14), w.height - w.safe.top - 60))
        if notes.count > 3 { notes.removeFirst().line.node.removeFromParent() }
        let n = Note(l, q, calm); l.node.position = q; l.node.zPosition = 70; notes.append(n); layer.addChild(l.node)
    }
    func layout(_ w: Window) { for n in words { n.home = place(n, near: n.home, w) } }
    func clear() { words.forEach { $0.node.removeFromParent() }; notes.forEach { $0.line.node.removeFromParent() }; words = []; notes = [] }

    func update(_ dt: Double) {
        for n in words { n.age += dt; show(n) }
        words.removeAll { if $0.age > $0.hold + 0.3 { $0.node.removeFromParent(); return true }; return false }
        for n in notes {
            n.age += dt; let t = n.age / 0.9
            n.line.node.position = CGPoint(x: n.home.x, y: n.home.y + (n.isCalm ? 0 : 34 * CGFloat(Ease.out(Ease.clamp(t))))); n.line.node.alpha = CGFloat(1 - Ease.ramp(t, 0.7, 1))
            if !n.isCalm { let s = CGFloat(Ease.back(Ease.clamp(n.age / 0.18), 2.4)); n.line.node.xScale = s; n.line.node.yScale = s }
        }
        notes.removeAll { if $0.age > 0.9 { $0.line.node.removeFromParent(); return true }; return false }
    }
    private func show(_ n: Word) {
        let out = Ease.clamp((n.age - n.hold) / 0.3)
        if n.isCalm { n.node.setScale(1); n.node.alpha = CGFloat(min(Ease.clamp(n.age / 0.15), 1 - out)); n.node.position = n.home; return }
        let pop = CGFloat(Ease.back(Ease.clamp(n.age / 0.26), 3)), beat = Double(Int(n.age * 14))
        let jitter = n.age < n.hold ? CGFloat(sin(beat * 2.4)) * 0.018 : 0
        n.node.zRotation = n.tilt + jitter; n.burst.zRotation = -jitter * 2.2
        n.node.position = n.home
        if n.look == .bad { n.node.position.y -= CGFloat(out * out) * 120; n.node.zRotation += CGFloat(out) * 0.35; n.node.setScale(pop); n.node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1)) }
        else { n.node.setScale(pop * (1 + CGFloat(Ease.windUp(out)) * 0.5)); n.node.alpha = CGFloat(1 - Ease.ramp(out, 0.55, 1)) }
    }
}

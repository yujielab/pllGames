import SpriteKit

/// The banner between two poles, with its word on it. It falls into the picture in one piece and swings out; the word rides on the waves of the cloth: drawn in one piece, or written with letters.
/// Art units of the stage.
final class ResultRibbon {
    let node = SKNode()
    private let cloth: SKSpriteNode, isGrey: Bool
    private var letters: [(node: SKNode, home: CGPoint, tilt: CGFloat)] = []
    private var drop = Spring(620, frequency: 2.3, damping: 0.58), swing = Spring(0, frequency: 1.1, damping: 0.16), clock = 0.0, isDown = false, hasHit = false
    /// It has reached its place for the first time.
    var landed: @MainActor () -> Void = {}

    /// `drawn` = the word as a picture that is bent along the cloth; without one it is written with letters.
    init(_ text: String, drawn: Sprite?, isGrey: Bool) {
        self.isGrey = isGrey; cloth = (isGrey ? Sprite.ribbonGrey : .ribbon).node(); node.addChild(cloth); node.isHidden = true
        guard let drawn else { write(text); return }
        let n = SKNode(); n.addChild(drawn.node(scale: min(1, 520 / drawn.width))); n.zPosition = 1; cloth.addChild(n); letters = [(n, .zero, 0)]
    }
    /// Height of the middle of the cloth at x, measured in the picture: the coral one waves, the wet one sags.
    private func wave(_ x: CGFloat) -> CGFloat { isGrey ? -20 + 20 * pow(x / 225, 2) : -8 + 9 * cos(2 * .pi * x / 225) }

    private func write(_ text: String) {
        let signs = Array(text), room: CGFloat = 446, air: CGFloat = text.unicodeScalars.contains { $0.value > 0x2E80 } ? 0.05 : 0.1           // Latin letters need more room for their outlines
        func make(_ size: CGFloat) -> [(Lettering?, CGFloat)] {
            signs.map { c in
                if c == " " { return (nil, size * 0.3) }
                let l = Lettering(String(c), size: size, color: Palette.cream, face: .hand, outline: (Palette.seaDeep, size * 0.06), shadow: (Palette.seaDeep, CGVector(dx: size * 0.04, dy: -size * 0.05)))
                return (l, l.width + size * air)
            }
        }
        var row = make(104); let full = row.reduce(0) { $0 + $1.1 }
        let size = full > room ? 104 * room / full : 104; if size < 104 { row = make(size) }
        var x = -row.reduce(0) { $0 + $1.1 } / 2
        for (l, w) in row {
            defer { x += w }
            guard let l else { continue }
            let at = x + w / 2, slope = (wave(at + 12) - wave(at - 12)) / 24, odd = letters.count % 2 == 0
            let n = SKNode(); n.addChild(l.node); n.zPosition = CGFloat(letters.count) * 0.1 + 1; n.position = CGPoint(x: at, y: wave(at) + (odd ? 2 : -2)); n.zRotation = atan(slope) * 1.3 + (odd ? 0.03 : -0.03)
            cloth.addChild(n); letters.append((n, n.position, n.zRotation))
        }
    }
    /// Hangs something on the cloth, so that both are one piece: it falls, swings and fades with it. `scale` = one unit of `n` in art units.
    func hang(_ n: SKNode, at p: CGPoint, scale: CGFloat, z: CGFloat) { n.position = p; n.setScale(scale); n.zPosition = z; if n.parent !== cloth { n.removeFromParent(); cloth.addChild(n) } }
    func fall(calm: Bool) {
        node.isHidden = false; drop.goal = 0; isDown = true
        if calm { drop.jump(to: 0); node.alpha = 0; node.run(.fadeIn(withDuration: 0.3)) } else { swing.velocity = 0.5 }
    }
    /// A finger has pushed it.
    func pull(_ side: Double) { swing.velocity += 1.4 * side }

    func step(_ dt: Double, calm: Bool) {
        guard isDown else { return }
        clock += dt; drop.step(dt); swing.step(dt)
        cloth.position.y = CGFloat(drop.value); cloth.zRotation = calm ? 0 : CGFloat(swing.value * 0.09 + sin(clock * 0.9) * 0.006)
        if !hasHit, drop.value <= 1 { hasHit = true; landed() }
        guard !calm else { return }
        for (i, l) in letters.enumerated() { l.node.position.y = l.home.y + CGFloat(sin(clock * 2.6 - Double(i) * 0.7)) * 2.2; l.node.zRotation = l.tilt + CGFloat(sin(clock * 2.6 - Double(i) * 0.7 + 1)) * 0.012 }
    }
    /// The word gets a blow.
    func jolt() { for l in letters { l.node.run(.squash(amount: 0.16)) } }
}

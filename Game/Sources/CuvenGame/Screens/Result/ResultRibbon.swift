import SpriteKit

/// The banner between two poles. It falls into the picture, swings out, and then its letters hop on one after the other; they ride on the waves of the cloth.
/// Art units of the stage.
final class ResultRibbon {
    let node = SKNode()
    private let cloth: SKSpriteNode, isGrey: Bool
    private var letters: [(node: SKNode, home: CGPoint, tilt: CGFloat)] = []
    private var drop = Spring(620, frequency: 2, damping: 0.5), swing = Spring(0, frequency: 1.1, damping: 0.16), clock = 0.0, isDown = false
    /// Told for every letter that lands.
    var clicked: @MainActor (Int) -> Void = { _ in }

    init(_ text: String, isGrey: Bool) {
        self.isGrey = isGrey; cloth = (isGrey ? Sprite.ribbonGrey : .ribbon).node(); node.addChild(cloth); node.isHidden = true
        write(text)
    }
    /// Height of the middle of the cloth at x, measured in the picture: the coral one waves, the wet one sags.
    private func wave(_ x: CGFloat) -> CGFloat { isGrey ? -20 + 20 * pow(x / 225, 2) : -8 + 9 * cos(2 * .pi * x / 225) }

    private func write(_ text: String) {
        let signs = Array(text), room: CGFloat = 436
        func make(_ size: CGFloat) -> [(Lettering?, CGFloat)] {
            signs.map { c in
                if c == " " { return (nil, size * 0.3) }
                let l = Lettering(String(c), size: size, color: Palette.cream, outline: (Palette.ink, size * 0.1), shadow: (Palette.ink, CGVector(dx: size * 0.05, dy: -size * 0.07)))
                return (l, l.width + size * 0.05)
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
            n.isHidden = true; cloth.addChild(n); letters.append((n, n.position, n.zRotation))
        }
    }
    /// Falls from above. Afterwards the letters come.
    func fall(calm: Bool) {
        node.isHidden = false; drop.goal = 0; isDown = true
        if calm { drop.jump(to: 0); node.alpha = 0; node.run(.fadeIn(withDuration: 0.3)) } else { swing.velocity = 0.5 }
        for (i, l) in letters.enumerated() {
            if calm { l.node.isHidden = false; continue }
            l.node.setScale(0.01)
            l.node.run(.sequence([.wait(forDuration: 0.34 + Double(i) * 0.24 / Double(max(4, letters.count)) * 1.4), .call { [weak self] in l.node.isHidden = false; self?.clicked(i) }, .pop(duration: 0.3)]))
        }
    }
    /// A finger has pushed it.
    func pull(_ side: Double) { swing.velocity += 1.4 * side }
    func hop(calm: Bool) { if !calm { for (i, l) in letters.enumerated() { l.node.run(.sequence([.wait(forDuration: Double(i) * 0.05), .squash(amount: 0.3)])) } } }

    func step(_ dt: Double, calm: Bool) {
        guard isDown else { return }
        clock += dt; drop.step(dt); swing.step(dt)
        cloth.position.y = CGFloat(drop.value); cloth.zRotation = calm ? 0 : CGFloat(swing.value * 0.09 + sin(clock * 0.9) * 0.006)
        guard !calm else { return }
        for (i, l) in letters.enumerated() { l.node.position.y = l.home.y + CGFloat(sin(clock * 2.6 - Double(i) * 0.7)) * 2.2; l.node.zRotation = l.tilt + CGFloat(sin(clock * 2.6 - Double(i) * 0.7 + 1)) * 0.012 }
    }
}

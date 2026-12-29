import SpriteKit

/// A word of white foam that rides on a burp of the big wave: out of the mouth, growing all the way, and on the wall that it hits it bursts, letter by letter.
final class FoamWord {
    let node = SKNode()
    private(set) var isOver = false
    private static let flight = 0.5
    private var letters: [(node: SKNode, x: CGFloat)] = []
    private let from: CGPoint, to: CGPoint, size: CGFloat, isCalm: Bool
    private var age = 0.0

    /// `to` = the point on the wall that the first letter hits.
    init(_ text: String, from a: CGPoint, to b: CGPoint, size s: CGFloat, calm: Bool) {
        let parts = text.map { $0 == "！" ? "!" : String($0) }, font = Face.sign.font(for: text).name, widths = parts.map { LetterRow.width($0, font: font, size: s) + s * 0.04 }, long = widths.reduce(0, +)
        from = a; to = CGPoint(x: b.x + (b.x > a.x ? -0.5 : 0.5) * long, y: b.y); size = s; isCalm = calm; node.zPosition = 58; var x = -long / 2
        for (part, w) in zip(parts, widths) {
            let l = Lettering(part, size: s, color: Palette.foam, outline: (Palette.seaDeep, s * 0.13), shadow: (Palette.seaDeep, CGVector(dx: s * 0.03, dy: -s * 0.07)))
            letters.append((l.node, x + w / 2)); node.addChild(l.node); x += w
        }
    }
    func update(_ dt: Double, in fx: Effects) {
        let was = age; age += dt; let f = Self.flight, last = Double(letters.count) * 0.055, p = Ease.clamp(age / f), way = Ease.out(p), k = CGFloat(Ease.mix(0.22, 1, way))
        if isCalm { node.position = CGPoint(x: (from.x + to.x) / 2, y: (from.y + to.y) / 2); for l in letters { l.node.position.x = l.x }; node.alpha = CGFloat(min(Ease.clamp(age / 0.15), 1 - Ease.ramp(age, 0.6, 0.8))); isOver = age > 0.8; return }
        node.position = CGPoint(x: Ease.mix(from.x, to.x, way), y: Ease.mix(from.y, to.y, way)); node.setScale(k)
        for (i, l) in letters.enumerated() {
            // the letter in front hits first
            let turn = Double(to.x > from.x ? letters.count - 1 - i : i), hit = f + 0.1 + turn * 0.055, flat = CGFloat(Ease.ramp(age, hit - 0.06, hit))
            l.node.isHidden = age >= hit; l.node.position = CGPoint(x: l.x, y: CGFloat(sin(age * 13 - turn * 0.9)) * size * 0.12); l.node.zRotation = CGFloat(sin(age * 11 + turn) * 0.12)
            l.node.xScale = CGFloat(Ease.back(Ease.clamp((age - turn * 0.02) / 0.16), 2)) * (1 - 0.5 * flat); l.node.yScale = CGFloat(Ease.back(Ease.clamp((age - turn * 0.02) / 0.16), 2)) * (1 + 0.35 * flat)
            if was < hit, age >= hit { let q = CGPoint(x: node.position.x + l.x * k, y: node.position.y); fx.burst(.surf, at: q, power: 0.4, inFront: true); fx.burst(.suds, at: q, power: 0.9, inFront: true) }
        }
        isOver = age > f + 0.1 + last
    }
}

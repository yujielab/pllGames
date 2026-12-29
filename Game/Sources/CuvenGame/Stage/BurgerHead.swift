import SpriteKit

/// The burger on the head of whoever lost the last match: toppings from the bottom up as letters (L T O P C E), '^' = the lid.
/// It is a child of the picture of a cook, so it moves, turns and flips with him. Whenever that picture changes, tell it which one is showing: all of them bring the mark "crown".
final class BurgerHead: SKNode {
    private final class Piece {
        let letter: Character, sprite: SKSpriteNode
        /// Above its place while it hops or falls; how far it has been left behind by the head; flat after landing. In units of the pieces.
        var air = Faller(0, gravity: 2600, bounce: 0.3), lag = Spring(0, frequency: 3.4, damping: 0.3), flat = Spring(0, frequency: 5, damping: 0.4), isNew = false
        init(_ c: Character, _ s: Sprite) { letter = c; sprite = s.node() }
    }
    private(set) var letters = ""
    /// Reduced motion: everything lies still.
    var isCalm = false
    /// A new piece has landed on his head.
    var landed: @MainActor () -> Void = {}
    private var pieces: [Piece] = [], place: Mark?, showing: Sprite?

    /// The pieces are drawn for a skull 185 wide. How much higher the next one sits.
    private static let skull: CGFloat = 185
    private static func rise(_ c: Character) -> CGFloat { c == "C" ? 26 : 30 }
    private static func picture(_ c: Character) -> Sprite? {
        switch c {
        case "L": .pileLettuce
        case "T": .pileTomato
        case "O": .pileOnion
        case "P": .pilePickles
        case "C": .pileCheddar
        case "E": .pileEgg
        case "^": .pileLid
        default: nil
        }
    }

    /// Puts these pieces on. Those he already wears stay where they are; with `falling` the new ones drop onto him one after the other.
    func wear(_ of: String, falling: Bool = false) {
        guard of != letters else { return }
        let old = letters; letters = of
        let same = zip(old, of).prefix { $0.0 == $0.1 }.count; for p in pieces[min(same, pieces.count)...] { p.sprite.removeFromParent() }
        pieces = Array(pieces.prefix(same))
        for c in of.dropFirst(same) {
            guard let s = Self.picture(c) else { continue }
            let p = Piece(c, s); p.sprite.zPosition = CGFloat(pieces.count) * 0.1; addChild(p.sprite)
            if falling, !isCalm { p.isNew = true; p.air.height = 300 + 190 * Double(pieces.count - same) }
            pieces.append(p)
        }
        lay()
    }
    /// The picture of the cook that is showing now. One without a head has no mark: then the burger is gone too.
    func sit(on picture: Sprite) {
        guard picture != showing else { return }
        showing = picture
        guard let m = picture.mark("crown") else { isHidden = true; place = nil; return }
        let k = m.width / Self.skull
        // the head has moved on: the higher a piece, the more it stays behind
        if let o = place, !isCalm { let d = Double((o.x - m.x) / k + (m.angle - o.angle) * 60); for (i, p) in pieces.enumerated() { p.lag.value = max(-9, min(9, p.lag.value + d * 0.1 * Double(i + 1))) } }
        place = m; isHidden = false; position = m.point; zRotation = m.angle; setScale(k)
    }
    /// All of it jumps, the top piece highest: he has been hit, poked, or he jumps for joy.
    func hop(_ power: Double = 1) {
        guard !isCalm else { return }
        for (i, p) in pieces.enumerated() where p.air.height < 40 { p.air.speed = power * (330 + 130 * Double(i)); p.lag.velocity += power * (i % 2 == 0 ? 90 : -120) }
    }
    func step(_ dt: Double) {
        guard !pieces.isEmpty, !isHidden else { return }
        for p in pieces {
            let speed = p.air.speed
            if p.air.step(dt), speed < -120 { p.flat.velocity += min(50, -speed / 22); if p.isNew { p.isNew = false; landed() } }
            p.lag.step(dt); p.flat.step(dt)
        }
        lay()
    }
    private func lay() {
        var y: CGFloat = 0
        for (i, p) in pieces.enumerated() {
            // laid on by hand: no two of them are quite straight
            let slip: CGFloat = [0, 3, -2][i % 3], lean: CGFloat = [0, -0.03, 0.045][i % 3], lag = CGFloat(p.lag.value), flat = CGFloat(p.flat.value)
            p.sprite.position = CGPoint(x: slip + lag, y: y + CGFloat(p.air.height)); p.sprite.zRotation = lean - lag * 0.008
            p.sprite.xScale = 1 + flat * 0.12; p.sprite.yScale = 1 - flat * 0.16; y += Self.rise(p.letter)
        }
    }
}

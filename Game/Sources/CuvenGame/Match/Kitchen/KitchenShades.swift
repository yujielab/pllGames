import SpriteKit

/// The sun stands high on the left: everything on my counter throws one hard shadow on the wood, to the lower right. That is what makes it stand there.
/// A shadow follows its thing in every frame and takes the colour of the hour: navy by day, violet in the evening light, nearly black in the storm.
final class KitchenShades {
    let node = SKNode()
    private struct Cast { let picture: SKSpriteNode, thing: SKNode, far: CGFloat, onlyBig: Bool }
    private var casts: [Cast] = [], gold = Spring(0, frequency: 0.6, damping: 1), storm = Spring(0, frequency: 0.35, damping: 1), tone = 0.0
    private var reach = CGPoint.zero, isBig = true
    private let rail = Sprite.rail.cast.map { Slices($0, base: CGSize(width: 700, height: 40), caps: 70) }

    init() { if let rail { node.addChild(rail); rail.alpha = Shade.alpha; for case let n as SKSpriteNode in rail.children { n.colorBlendFactor = 1; n.color = Shade.day } } }
    /// `far` = how far the thing is away from the wood, 1 = it stands on it. `onlyBig` = in low windows it hangs in front of the water, where nothing can catch its shadow.
    func add(_ s: Sprite, of thing: SKNode, far: CGFloat = 1, onlyBig: Bool = false) {
        guard let n = Shade.of(s, z: 0) else { return }
        node.addChild(n); casts.append(Cast(picture: n, thing: thing, far: far, onlyBig: onlyBig))
    }
    /// The thing has got another shape.
    func show(_ s: Sprite, for thing: SKNode) { if let c = s.cast { casts.first { $0.thing === thing }?.picture.show(c) } }
    func layout(_ p: KitchenPlan, isBig: Bool) {
        self.isBig = isBig; let k = min(1.2, p.board.unit / 0.7); reach = CGPoint(x: Shade.shift.x * k, y: Shade.shift.y * k)
        rail?.isHidden = !isBig; rail?.setScale(p.crane.unit); rail?.resize(width: (p.rail.upperBound - p.rail.lowerBound) / p.crane.unit)
        rail?.position = CGPoint(x: (p.rail.lowerBound + p.rail.upperBound) / 2 + reach.x, y: p.crane.at.y + reach.y)
    }

    func update(_ dt: Double, in kitchen: SKNode, isGolden: Bool, isHighTide: Bool) {
        gold.goal = isGolden ? 1 : 0; storm.goal = isHighTide ? 1 : 0; gold.step(dt); storm.step(dt); paint(Ease.clamp(gold.value), Ease.clamp(storm.value))
        for c in casts {
            guard isBig || !c.onlyBig, let (at, turn, x, y, alpha) = place(c.thing, in: kitchen) else { c.picture.isHidden = true; continue }
            c.picture.isHidden = false; c.picture.position = CGPoint(x: at.x + reach.x * c.far, y: at.y + reach.y * c.far); c.picture.zRotation = turn; c.picture.xScale = x; c.picture.yScale = y; c.picture.alpha = Shade.alpha * alpha
        }
    }
    /// The colours of `Shade` as numbers, to blend them.
    private static let hours: (UInt32, UInt32, UInt32) = (0x17355E, 0x7A4A64, 0x1C2F4F)
    private func paint(_ g: Double, _ s: Double) {
        let now = g + 10 * s; guard abs(now - tone) > 0.004 else { return }
        tone = now
        func part(_ shift: UInt32) -> CGFloat { func of(_ c: UInt32) -> Double { Double(c >> shift & 255) / 255 }; return CGFloat(Ease.mix(Ease.mix(of(Self.hours.0), of(Self.hours.1), g), of(Self.hours.2), s)) }
        let c = SKColor(red: part(16), green: part(8), blue: part(0), alpha: 1)
        for k in casts { k.picture.color = c }; for case let n as SKSpriteNode in rail?.children ?? [] { n.color = c }
    }
    /// Where a thing stands, how it is turned and scaled and how much of it is to be seen, all of it from the kitchen. nil = it is hidden.
    private func place(_ thing: SKNode, in kitchen: SKNode) -> (CGPoint, CGFloat, CGFloat, CGFloat, CGFloat)? {
        var at = CGPoint.zero, turn: CGFloat = 0, x: CGFloat = 1, y: CGFloat = 1, alpha: CGFloat = 1, n: SKNode? = thing
        while let up = n, up !== kitchen {
            if up.isHidden || up.alpha < 0.05 { return nil }
            let a = CGPoint(x: at.x * up.xScale, y: at.y * up.yScale), c = cos(up.zRotation), s = sin(up.zRotation)
            at = CGPoint(x: up.position.x + a.x * c - a.y * s, y: up.position.y + a.x * s + a.y * c); turn = (up.xScale * up.yScale < 0 ? -turn : turn) + up.zRotation; x *= up.xScale; y *= up.yScale; alpha *= up.alpha; n = up.parent
        }
        return n == nil ? nil : (at, turn, x, y, alpha)
    }
}

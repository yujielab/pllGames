import SpriteKit

/// The drawing of the fish in both directions: turning in the air, lying on wood, slapping, blown up from the third throw on.
/// `node` stands where the belly touches the ground; in the air it turns about its middle.
final class Fish {
    let node = SKNode()
    private let picture = Sprite.fishTurn[0].node(), leg: Int
    /// All the air has gone into the slap: he stays thin.
    private var isSpent = false
    static func isFat(_ leg: Int) -> Bool { leg >= 2 }
    private var isRound: Bool { Self.isFat(leg) && !isSpent }
    /// It swells from round to round, and its whistle gets higher.
    static func size(_ leg: Int) -> CGFloat { isFat(leg) ? min(1.5, 0.84 + 0.09 * CGFloat(leg)) : 0.95 }
    static func pitch(_ leg: Int) -> Double { min(1.6, 1 + 0.09 * Double(leg)) }
    init(_ leg: Int) { self.leg = leg; node.addChild(picture); node.zPosition = 4 }

    /// Middle and back, in window points.
    var middle: CGPoint { CGPoint(x: node.position.x, y: node.position.y + rise * abs(node.yScale)) }
    var top: CGFloat { node.position.y + 2.2 * rise * abs(node.yScale) }
    private var rise: CGFloat { Self.isFat(leg) ? 104 : 62 }

    /// In the air: `time` runs the drawn turn, a fat one spins by the part `p` of its way.
    func turn(_ time: Double, _ p: Double) {
        node.zRotation = 0
        if isRound { pose(.fishPuffed, 1); picture.anchorPoint.y = 0.5; picture.position.y = rise; picture.zRotation = CGFloat(-p * 4 * .pi) } else { pose(Sprite.fishTurn[Int(max(0, time) * 15) % 8], 1.5); picture.position.y = rise }
    }
    func lie(_ time: Double, winds: Bool) { pose(isRound ? .fishPuffed : winds ? Sprite.fishSlap[0] : Sprite.fishFlop[Int(max(0, time) * 10) % 4], 1) }
    func slap() { isSpent = true; pose(Sprite.fishSlap[1], 1) }
    /// Seconds after the slap: a fat one goes off like a balloon that somebody has let go, with loops of `size` points and three farts. False = he jumps like any other fish.
    func deflate(_ t: Beat, _ start: Double, _ long: Double, way: Arc, loop size: CGFloat, _ s: Scenery, volume: Double) -> Bool {
        guard Self.isFat(leg), !s.isCalm else { return false }
        for i in 0 ..< 3 where t.hits(start + 0.15 * Double(i) + 0.02) { s.play("puff", x: node.position.x, volume: volume, rate: 1.3 + 0.2 * Double(i)); s.fx.burst(.puff, at: node.position, power: abs(node.yScale) / s.unit) }
        let p = Ease.clamp((t.now - start) / long), a = p * 4 * .pi, r = Double(size) * sin(p * .pi), q = way.at(p)
        turn(t.now, p); node.position = CGPoint(x: q.x + CGFloat(sin(a) * r), y: q.y + CGFloat((1 - cos(a)) * r)); node.zRotation = CGFloat(p * 5 * .pi); return true
    }
    /// `k` = size of the picture: the turning ones are drawn smaller than the others.
    private func pose(_ s: Sprite, _ k: CGFloat) { picture.show(s); picture.setScale(k); picture.position.y = 0; picture.zRotation = 0 }
    /// Size, and squash (above 0) or stretch (below 0).
    func scale(_ size: CGFloat, _ k: Double, flipped: Bool = false) { node.xScale = size * CGFloat(1 + k) * (flipped ? -1 : 1); node.yScale = size * CGFloat(1 - k) }
    /// From the third throw on it leaves white puffs behind, from the fifth on it is so fast that it smokes.
    func smoke(_ air: Beat, _ s: Scenery) {
        guard Self.isFat(leg), !s.isCalm, air.now < -0.12, air.every(0.075, from: -s.flight(leg) + 0.05) else { return }
        s.fx.burst(leg >= 4 ? .smoke : .puff, at: middle, power: abs(node.yScale) / s.unit * (leg >= 4 ? 0.5 : 0.8))
    }
}

/// The rally: at every slap a short burst says how often the fish has flown by now, ×2, ×3, ×4, right where the hand has hit it.
final class Tally {
    /// Seconds.
    private static let hold = 0.5
    let node = SKNode()
    private let s: Scenery, spot: Mooring, plate = Sprite.burst[0].node(z: 0), isFar: Bool
    private var age = 0.0
    private var size: CGFloat { isFar ? max(0.42 * s.unit, 0.24) : s.unit }
    /// `far` = the other cook has slapped it, over there everything is smaller.
    init(_ leg: Int, at p: CGPoint, _ s: Scenery, far: Bool) {
        self.s = s; isFar = far; spot = Mooring(p, s) { far ? s.shop : s.table.point(.burgerTop) }; let letters = Lettering("×\(leg + 1)", size: 92, color: leg < 4 ? Palette.foam : Palette.coral, outline: (Palette.ink, 12), shadow: (Palette.ink, CGVector(dx: 4, dy: -6)))
        letters.node.zPosition = 1; node.addChild(plate); node.addChild(letters.node); node.zPosition = 8; update(0)
    }
    func update(_ dt: Double) {
        age += dt; let out = Ease.ramp(age, Self.hold - 0.12, Self.hold); node.isHidden = age >= Self.hold
        let w = s.table.window, half = plate.size.width / 2 * size + 4, p = spot.now, isCalm = s.isCalm
        node.position = CGPoint(x: min(max(p.x, w.free.minX + half), w.free.maxX - half), y: min(p.y, s.roof + 30 * s.unit - half))
        node.setScale(size * CGFloat(isCalm ? 1 : max(0.01, Ease.back(Ease.clamp(age / 0.14), 3)) * (1 + 0.35 * out))); node.alpha = CGFloat(1 - out); node.zRotation = isCalm ? 0 : CGFloat(0.1 - 0.16 * age)
    }
}

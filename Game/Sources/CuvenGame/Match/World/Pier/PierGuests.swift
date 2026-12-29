import SpriteKit

// What the sea does on the planks besides running: drops from the rope, steam where it touches the hot griddle. Units of the planks, y 0 = the rope.

/// One drop swells at the rope, falls and leaves a ring.
final class Drip {
    let node = SKNode()
    private let drop = Sprite.dripWater[0].node(), ring = Sprite.deckRing.node()
    private var time = 0.0, deep: CGFloat = 60
    private(set) var isOn = false

    init() { node.addChild(ring); node.addChild(drop); drop.zRotation = -.pi / 2; drop.zPosition = 0.001; node.isHidden = true }
    func fall(from p: CGPoint, by d: CGFloat) { node.position = p; deep = d; time = 0; isOn = true; node.isHidden = false; update(0) }
    func update(_ dt: Double) {
        guard isOn else { return }
        time += dt; let swell = Ease.out(min(1, time / 0.4)), t = max(0, time - 0.45), y = 900 * t * t, land = (Double(deep) / 900).squareRoot(), after = t - land
        drop.isHidden = after > 0; drop.setScale(0.36 * CGFloat(swell)); drop.xScale = 0.36 * CGFloat(swell * (0.7 + min(0.7, t * 3))); drop.position.y = -CGFloat(y)
        ring.isHidden = after <= 0; if after > 0 { let q = min(1, after / 0.42); ring.position.y = -deep; ring.setScale(0.25 + 0.75 * CGFloat(Ease.out(q))); ring.alpha = 1 - q; if q >= 1 { isOn = false; node.isHidden = true } }
    }
}

/// Where the water touches the griddle it hisses and goes up in wisps, from behind its back edge.
final class GriddleSteam {
    let node = SKNode()
    private let wisps = (0 ..< 2).map { Sprite.steam[$0].node() }
    private var time = 0.0, strength = 0.0
    init() { for w in wisps { w.isHidden = true; node.addChild(w) } }
    private var places = 0
    /// The free places at the back edge of the griddle, best one first.
    func layout(_ x: [CGFloat], y: CGFloat) { places = min(x.count, wisps.count); for (w, x) in zip(wisps, x) { w.position = CGPoint(x: x, y: y) } }
    /// `power` = how high the water stands at this moment, 0...1.
    func update(_ dt: Double, isOn: Bool, power: Double, isCalm: Bool) {
        time += dt; let goal = isOn ? 0.35 + 0.65 * power : 0; strength += (goal - strength) * min(1, dt * 3); node.isHidden = strength < 0.02; guard !node.isHidden else { return }
        for (i, w) in wisps.enumerated() { w.isHidden = i >= places; if !isCalm { w.show(Sprite.steam[(Int(time * 6) + 2 * i) % Sprite.steam.count]) }; w.setScale(1 + 0.35 * CGFloat(strength) - 0.18 * CGFloat(i)); w.alpha = 0.95 * strength }
    }
}

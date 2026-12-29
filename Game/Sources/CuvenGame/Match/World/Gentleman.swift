import CuvenCore
import SpriteKit

/// Hats off: after the big wave has swallowed a shop only the hat of the cook comes back and floats there. Then it rises by itself, because somebody stands under it who knows how to behave.
/// Origin = where the hat floats.
final class Gentleman {
    let node = SKNode()
    private let hat: SKSpriteNode, fish = Sprite.goldfishHat.node(), words: Bubble, shift: CGFloat, play: (String) -> Void
    private var time = 0.0, bow = Spring(0, frequency: 2.2, damping: 0.3)
    /// He has the size of the cooks in their window.
    private static let scale: CGFloat = 0.82

    /// `unit` = points per unit of the bay, for the words.
    init(_ c: Chef, words w: String, unit: CGFloat, isMirrored: Bool, play p: @escaping (String) -> Void) {
        // the narrow paper hat of Minnow sits a little further to the side
        hat = c.endHat.node(z: 0.2); shift = c == .cook || c == .cuven ? -14 : 0; play = p; words = Bubble(w, size: 17, width: 200, shift: isMirrored ? -70 : 70)
        node.addChild(fish); node.addChild(hat); node.addChild(words.node); fish.isHidden = true; words.node.zPosition = 1; node.xScale = isMirrored ? -1 : 1; fit(unit)
    }
    /// The letters keep their size, also when the window changes.
    func fit(_ unit: CGFloat) { words.node.xScale = node.xScale / unit; words.node.yScale = 1 / unit }
    func update(_ dt: Double, isCalm: Bool) {
        let old = time, k = Self.scale, m = Sprite.goldfishHat.mark("hat") ?? Mark(-26, 238, -15); time += dt; func now(_ t: Double) -> Bool { old < t && time >= t }
        let rise = isCalm ? 1 : Ease.back(Ease.ramp(time, 0.5, 0.74), 1.3), alone = Ease.out(Ease.ramp(time, 0.28, 0.48)), rock = (1 - alone) * 0.09 * sin(time * 6)
        if now(0.5) { play("gurgle") }; if now(0.72) { play("hat_off"); bow.velocity = 9; words.pop(calm: isCalm) }
        let b = isCalm ? 0 : bow.step(dt), up = Ease.ramp(time, 0.5, 0.74)
        fish.isHidden = up <= 0; if !fish.isHidden { emerge(CGFloat(min(1, rise))); fish.alpha = isCalm ? up : 1; fish.zRotation = 0.07 * b; fish.position.x = -10 * max(0, time - 0.8) }
        hat.setScale(k * 0.96); let high = m.y * k
        hat.position = CGPoint(x: (m.x + shift) * k * CGFloat(up) + fish.position.x, y: Ease.mix(8 + 34 * alone + 3 * sin(time * 5), high, rise) + 14 * b); hat.zRotation = rock + m.angle * CGFloat(up) + 0.06 * b
        words.node.position = CGPoint(x: 26 + fish.position.x, y: high + 34)
    }
    /// So much of him is above the water. What would be below is cut off.
    private func emerge(_ part: CGFloat) {
        let s = Sprite.goldfishHat, h = s.height * part; fish.setScale(1); fish.texture = SKTexture(rect: CGRect(x: 0, y: 1 - part, width: 1, height: part), in: s.texture); fish.size = CGSize(width: s.width, height: max(1, h))
        fish.anchorPoint = CGPoint(x: s.anchor.x, y: part < 1 ? 0.02 : s.anchor.y); fish.setScale(Self.scale)
    }
}

extension Chef {
    /// His hat without him, in the units of the window pictures. Origin = middle of its lower rim.
    var endHat: Sprite { switch self { case .cuven: .cuvenEndHat; case .keel: .keelEndHat; case .granny: .grannyEndHat; case .cook: .cookEndHat } }
}

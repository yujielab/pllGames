import CuvenCore
import SpriteKit

/// My own cook. One never sees him in a match, because one looks through his eyes. When it is over he comes up before the lens: he cheers, or he swims and has an excuse.
/// Lies in the coordinates of the window, in points.
final class Victor {
    let node = SKNode()
    /// If I have lost the match before this one I still wear it.
    let hat = BurgerHead()
    /// Name and volume of what one hears of him.
    final var plays: (String, Double) -> Void = { _, _ in }
    private let picture = SKSpriteNode(texture: nil, size: .zero)
    private var time = 0.0, stares = false, frame = 0, height = Spring(-1, frequency: 1.9, damping: 0.42), stretch = Spring(0, frequency: 3.4, damping: 0.3), bubble: Bubble?, said: Window?
    init() { node.isHidden = true; node.addChild(picture); hat.zPosition = 0.1; picture.addChild(hat) }

    /// He comes up in the lower corner in which the result will show him, stands there with his mouth open and looks at what floats on the water. Then he laughs. The edge of the window hides that he ends at the hip.
    func cheer(_ dt: Double, chef: Chef, window w: Window, isLeft: Bool, laughs: Bool, isCalm: Bool) {
        let i = laughs ? 1 + Int(time * 3.6) % 2 : 0; if i != frame { frame = i; stretch.velocity += i == 0 ? 0 : 2.8; if i == 1 { hat.hop(0.5) } }
        let unit = min(w.height * 0.5, w.width * 0.295) / 320, x = 8 + reach(chef) * unit + (isLeft ? w.safe.left : w.safe.right)
        stand(dt, i == 0 ? chef.gape : chef.endCheer[i - 1], chef, unit, at: CGPoint(x: isLeft ? x : w.width - x, y: -34 * unit), isLeft: isLeft, isCalm: isCalm, turn: laughs ? 0.035 * sin(time * 5) : 0)
    }
    /// How far his ladle, spatula or thumb goes out to his side of the window, in the units of his pictures: the widest of them, and when he laughs he leans.
    private func reach(_ c: Chef) -> CGFloat {
        func out(_ s: Sprite, _ leans: CGFloat) -> CGFloat { (c.looks.looksRight ? s.anchor.x : 1 - s.anchor.x) * s.width + leans * s.height }
        return c.endCheer.map { out($0, 0.032) }.reduce(out(c.gape, 0), max)
    }
    /// He comes up out of the water that stands before the lens and rides on it, spits it out, hiccups, and says that it was not his fault. `surface` in points from below. His words lie in the calm water under him.
    func swim(_ dt: Double, chef: Chef, excuse: String, surface: CGFloat, window w: Window, isLeft: Bool, isCalm: Bool) {
        if time == 0 { plays("drop_wet", 0.8) }
        // he loses the snorkel, and a moment later he stares at us and has something to say about it
        let c = (time + 0.3).truncatingRemainder(dividingBy: 1.85), i = c < 1.4 ? 0 : 1; if i != frame { frame = i; stares = false; if i == 1 { stretch.velocity += 5; plays("gurgle", 0.5) } }
        if c > 1.58, !stares { stares = true; plays("voice_\(chef)_3", 0.45) }
        let unit = Self.unit(w), x = 10 + 184 * unit + (isLeft ? w.safe.left : w.safe.right)
        stand(dt, chef.endSunk[i], chef, unit, at: CGPoint(x: isLeft ? x : w.width - x, y: surface - (88 + (isCalm ? 0 : 7 * sin(time * 2.1 + 2))) * unit), isLeft: isLeft, isCalm: isCalm, turn: 0.03 * sin(time * 1.9))
        if time > 0.4, said != w {
            let b = Bubble(excuse, size: max(16, min(25, w.height * 0.036)), width: w.width * 0.32, up: false, shift: isLeft ? 90 : -90); b.node.zPosition = 6; node.addChild(b.node); said = w
            if let old = bubble { b.follow(old) } else { b.pop(calm: isCalm); plays("pop", 0.6) }; bubble = b
        }
        bubble?.node.position = CGPoint(x: picture.position.x + (isLeft ? 70 : -70) * unit, y: surface - 24 * unit)
    }
    /// Points per unit of the picture in which he swims.
    static func unit(_ w: Window) -> CGFloat { min(w.height * 0.4, w.width * 0.28) / 320 }
    private func stand(_ dt: Double, _ s: Sprite, _ chef: Chef, _ unit: CGFloat, at p: CGPoint, isLeft: Bool, isCalm: Bool, turn: Double) {
        time += dt; height.goal = 0; let h = isCalm ? 0 : height.step(dt), q = isCalm ? 0 : stretch.step(dt), flip: CGFloat = chef.looks.looksRight == isLeft ? 1 : -1
        node.isHidden = false; node.alpha = isCalm ? min(1, time * 2) : 1; picture.show(s); hat.isCalm = isCalm; hat.sit(on: s); hat.step(dt); picture.bathe()
        picture.position = CGPoint(x: p.x, y: p.y + 380 * min(0.08, h) * unit); picture.xScale = flip * unit * (1 - 0.14 * q); picture.yScale = unit * (1 + 0.2 * q); picture.zRotation = isCalm ? 0 : turn
    }
}

private extension Chef {
    /// In the units of the window pictures: he stands there with his mouth open. Two finer pictures each: he cheers, and he stands in the water up to his chest and spits.
    var gape: Sprite { switch self { case .cuven: .cuvenEmpty; case .keel: .keelEmpty; case .granny: .grannyEmpty; case .cook: .cookEmpty } }
    var endCheer: [Sprite] { switch self { case .cuven: Sprite.cuvenEndCheer; case .keel: Sprite.keelEndCheer; case .granny: Sprite.grannyEndCheer; case .cook: Sprite.cookEndCheer } }
    var endSunk: [Sprite] { switch self { case .cuven: Sprite.cuvenEndSunk; case .keel: Sprite.keelEndSunk; case .granny: Sprite.grannyEndSunk; case .cook: Sprite.cookEndSunk } }
}

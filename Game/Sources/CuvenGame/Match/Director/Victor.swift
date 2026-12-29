import CuvenCore
import SpriteKit

/// My own cook. One never sees him in a match, because one looks through his eyes. When it is over he comes up before the lens: he cheers, or he swims and has an excuse.
/// Lies in the coordinates of the window, in points.
final class Victor {
    let node = SKNode()
    private let picture = SKSpriteNode(texture: nil, size: .zero)
    private var time = 0.0, frame = 0, height = Spring(-1, frequency: 1.9, damping: 0.42), stretch = Spring(0, frequency: 3.4, damping: 0.3), bubble: Bubble?
    init() { node.isHidden = true; node.addChild(picture) }

    /// He stands in a lower corner, behind the edge of the window, so that nobody sees that he ends at the hip. `size` = his height as a part of the window.
    func cheer(_ dt: Double, chef: Chef, window w: Window, isLeft: Bool, size: CGFloat, isCalm: Bool) {
        let i = Int(time * 3.6) % 2; if i != frame { frame = i; stretch.velocity += 2.6 }
        stand(dt, chef.endCheer[i], chef, w, isLeft: isLeft, size: size, isCalm: isCalm, sinks: 0, turn: 0.035 * sin(time * 5))
    }
    /// He comes up out of the water that stands before the lens, spits it out, hiccups, and says that it was not his fault.
    func swim(_ dt: Double, chef: Chef, excuse: String, window w: Window, isCalm: Bool) {
        let i = (time + 0.3).truncatingRemainder(dividingBy: 1.85) < 1.4 ? 0 : 1; if i != frame { frame = i; if i == 1 { stretch.velocity += 5 } }
        stand(dt, chef.endSunk[i], chef, w, isLeft: false, size: 0.56, isCalm: isCalm, sinks: isCalm ? 0 : 9 * sin(time * 2.4), turn: 0.03 * sin(time * 1.9))
        if time > 0.45, bubble == nil { let b = Bubble(excuse, size: w.height < 500 ? 15 : 19, width: 240, shift: -110); b.node.zPosition = 3; node.addChild(b.node); bubble = b; b.pop(calm: isCalm) }
        bubble?.node.position = CGPoint(x: picture.position.x - 60 * abs(picture.xScale), y: picture.position.y + 262 * picture.yScale)
    }
    private func stand(_ dt: Double, _ s: Sprite, _ chef: Chef, _ w: Window, isLeft: Bool, size: CGFloat, isCalm: Bool, sinks: CGFloat, turn: Double) {
        time += dt; height.goal = 0
        let unit = min(w.height * size, w.width * size * 0.72) / 320, h = isCalm ? 0 : height.step(dt), q = isCalm ? 0 : stretch.step(dt), flip: CGFloat = chef.looks.looksRight == isLeft ? 1 : -1, x = 52 + 184 * unit
        node.isHidden = false; node.alpha = isCalm ? min(1, time * 2) : 1; picture.show(s)
        picture.position = CGPoint(x: isLeft ? x : w.width - x, y: (-34 + 380 * min(0.08, h) - sinks) * unit); picture.xScale = flip * unit * (1 - 0.14 * q); picture.yScale = unit * (1 + 0.2 * q); picture.zRotation = isCalm ? 0 : turn
    }
}

private extension Chef {
    /// Two pictures each, in the units of the window pictures but finer: he cheers, and he stands in the water up to his chest and spits.
    var endCheer: [Sprite] { switch self { case .cuven: Sprite.cuvenEndCheer; case .keel: Sprite.keelEndCheer; case .granny: Sprite.grannyEndCheer; case .cook: Sprite.cookEndCheer } }
    var endSunk: [Sprite] { switch self { case .cuven: Sprite.cuvenEndSunk; case .keel: Sprite.keelEndSunk; case .granny: Sprite.grannyEndSunk; case .cook: Sprite.cookEndSunk } }
}

import SpriteKit

/// The water that stands before the lens when my shop has gone under: two rows of crests, the deep below them, air, and what the water has carried off. When the big wave drops on me it is over everything first.
/// Lies in the coordinates of the window, in points.
final class Flood {
    let node = SKNode()
    private static let color = Palette.hex(0x19789B)
    /// Everything that has a surface, and one colour over the whole window for the calm version.
    private let sea = SKNode(), sheet = SKSpriteNode(color: Flood.color, size: .zero)
    private let crest = [Sprite.seaFront.node(z: 1), Sprite.seaFront.node(z: 3)], deep = SKSpriteNode(color: Flood.color, size: .zero), veil = Sprite.fade.node(z: 5), haze = Sprite.fade.node(z: 3.5)
    private var loose: [Loose] = [], air: [(node: SKSpriteNode, x: CGFloat, y: Double, speed: Double)] = []
    private var time = 0.0, size = CGSize.zero, unit: CGFloat = 1, isMirrored = false
    /// Points per unit of what floats here: it has the right size beside my own cook, also in an upright window, where the water is painted much larger.
    private var near: CGFloat = 1

    init() {
        node.addChild(sea); node.addChild(sheet); sheet.zPosition = 7; sheet.isHidden = true; deep.anchorPoint = CGPoint(x: 0.5, y: 1); deep.zPosition = 4
        // only the middle of the narrow picture is stretched, or its sides would show as a shine at the edges of the window
        for n in [veil, haze] { n.color = Self.color; n.colorBlendFactor = 1; n.texture = SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture) }
        for n in crest + [deep, veil, haze] { sea.addChild(n) }
        for (i, s) in [Sprite.bottleKetchup, Sprite.lifebuoyRed, Sprite.bunTurn[0], Sprite.crateLettuce].enumerated() { let l = Loose(s, i); sea.addChild(l.node); loose.append(l) }
        for i in 0 ..< 16 { let n = Sprite.bubble.node(z: 6); sea.addChild(n); air.append((n, .random(in: 0 ... 1), .random(in: 0 ... 1), .random(in: 0.35 ... 0.8))); n.alpha = i % 2 == 0 ? 1 : 0.7 }
        sea.isHidden = true
    }
    func layout(_ w: Window, isMirrored m: Bool) {
        isMirrored = m; near = 0.85 * Victor.unit(w); size = w.size; sheet.size = w.size; sheet.position = CGPoint(x: w.width / 2, y: w.height / 2); unit = max(w.height / 1080, w.width / 2350) * 1.15; deep.size = CGSize(width: w.width * 1.3, height: w.height * 1.3); veil.size = CGSize(width: w.width * 1.3, height: 190 * unit)
        // the lower edge of the painted crests disappears in the deep
        haze.setScale(1); haze.size = CGSize(width: w.width * 1.3, height: 60 * unit); haze.yScale = -1
        for c in crest { c.setScale(unit) }
    }
    /// `level` = height of the surface, 0 = bottom of the window, 1 = top. `cover` = the big wave has dropped on the lens: 1 = there is nothing but water, and then it sinks to the level. The calm version does not rise and sink, it fades.
    func update(_ dt: Double, level: Double, cover: Double = 0, isCalm: Bool) {
        time += dt; deep.alpha = 0.72 + 0.28 * cover; sheet.alpha = isCalm ? cover : 0; sheet.isHidden = sheet.alpha < 0.002
        lie(dt, at: isCalm ? level : level + (1.2 - level) * cover, alpha: isCalm ? Ease.ramp(time, 0.2, 1) : 1)
        if level > 0 { for l in loose { l.update(dt, surface: size.height * CGFloat(level), window: size, unit: near, isMirrored: isMirrored) } }
    }
    private func lie(_ dt: Double, at level: Double, alpha: Double) {
        sea.alpha = alpha; sea.isHidden = level < 0.002 || alpha < 0.002; guard !sea.isHidden else { return }
        let y = size.height * CGFloat(level), roll = { (i: Double) in 7 * sin(self.time * 2.1 + i * 2) }
        for (i, c) in crest.enumerated() { c.position = CGPoint(x: size.width / 2 - 768 * unit + (i == 0 ? -60 : 60) * unit * sin(time * 0.9), y: y + ((i == 0 ? 508 : 484) + roll(Double(i))) * unit) }
        let foot = y - (99 - roll(1)) * unit; deep.position = CGPoint(x: size.width / 2, y: foot); veil.position = deep.position; haze.position = deep.position
        for i in air.indices {
            air[i].y += dt * air[i].speed; if air[i].y > 1 { air[i].y = 0; air[i].x = .random(in: 0 ... 1) }
            let a = air[i], h = foot * a.y; a.node.isHidden = foot < 40 * unit; a.node.position = CGPoint(x: size.width * a.x + 9 * unit * sin(time * 5 + Double(i)), y: h); a.node.setScale(unit * (0.5 + 0.8 * a.y) * (0.6 + 0.6 * a.speed))
        }
    }

    /// Something that has come loose and floats: it shoots up out of the water, falls back and rocks on the waves.
    private final class Loose {
        let node: SKSpriteNode
        private let place: CGFloat, start: Double, lean: CGFloat, phase: Double, isLying: Bool
        private var time = 0.0, height = Spring(-150, frequency: 1.1, damping: 0.32)
        init(_ s: Sprite, _ i: Int) {
            height.goal = 0; node = s.node(z: 2); place = [0.39, 0.6, 0.79, 0.93][i]; start = [0.95, 0.7, 1.25, 1.05][i]; lean = [-1.15, 0.1, 2.9, -0.2][i]; phase = Double(i) * 1.7; isLying = i == 0; node.isHidden = true
        }
        /// They float on the side of my own cook. On the other one the big wave looks over the water.
        func update(_ dt: Double, surface: CGFloat, window: CGSize, unit: CGFloat, isMirrored: Bool) {
            time += dt; guard time > start else { return }; node.bathe()
            let y = height.step(dt); node.isHidden = false; node.setScale(unit * 0.95); node.zRotation = lean + 0.12 * sin(time * 1.6 + phase)
            node.position = CGPoint(x: window.width * (isMirrored ? 1 - place : place) + 16 * unit * sin(time * 0.7 + phase), y: surface + (y + (isLying ? 6 : -8) + 9 * sin(time * 2.1 + phase)) * unit)
        }
    }
}

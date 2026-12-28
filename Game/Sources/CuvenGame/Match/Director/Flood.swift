import SpriteKit

/// The water that rises over my own kitchen when my shop goes under: two rows of crests, the deep below them through which the kitchen still shines, air, and what the water has carried off.
/// Lies in the coordinates of the window, in points.
final class Flood {
    let node = SKNode()
    private static let color = Palette.hex(0x1A779A)
    private let crest = [Sprite.seaFront.node(z: 1), Sprite.seaFront.node(z: 3)], deep = SKSpriteNode(color: Flood.color, size: .zero), veil = Sprite.fade.node(z: 5)
    private var loose: [Loose] = [], air: [(node: SKSpriteNode, x: CGFloat, y: Double, speed: Double)] = []
    private var level = 0.0, time = 0.0, size = CGSize.zero, unit: CGFloat = 1

    init() {
        deep.anchorPoint = CGPoint(x: 0.5, y: 1); deep.alpha = 0.72; deep.zPosition = 4; veil.color = Self.color; veil.colorBlendFactor = 1
        // only the middle of the narrow picture is stretched, or its sides would show as a shine at the edges of the window
        veil.texture = SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture)
        for n in crest + [deep, veil] { node.addChild(n) }
        for (i, s) in [Sprite.crateTomato, Sprite.bottleKetchup, Sprite.lifebuoyRed, Sprite.layerBunTop, Sprite.crateLettuce].enumerated() { let l = Loose(s, i); node.addChild(l.node); loose.append(l) }
        for i in 0 ..< 16 { let n = Sprite.bubble.node(z: 6); node.addChild(n); air.append((n, .random(in: 0 ... 1), .random(in: 0 ... 1), .random(in: 0.35 ... 0.8))); n.alpha = i % 2 == 0 ? 1 : 0.7 }
        node.isHidden = true
    }
    func layout(_ w: Window) {
        size = w.size; unit = max(w.height / 1080, w.width / 2350) * 1.15; deep.size = CGSize(width: w.width * 1.3, height: w.height * 1.3); veil.size = CGSize(width: w.width * 1.3, height: 190 * unit)
        for c in crest { c.setScale(unit) }
    }
    /// `goal` = height of the surface, 0 = bottom of the window, 1 = top. The calm version does not rise, it fades in.
    func update(_ dt: Double, goal: Double, isCalm: Bool) {
        time += dt; level += (goal - level) * (isCalm ? 1 : min(1, dt * 2.6)); node.alpha = isCalm ? Ease.ramp(time, 0.2, 1) : 1; node.isHidden = level < 0.002; guard !node.isHidden else { return }
        let y = size.height * CGFloat(level), roll = { (i: Double) in 7 * sin(self.time * 2.1 + i * 2) }
        for (i, c) in crest.enumerated() { c.position = CGPoint(x: size.width / 2 - 768 * unit + (i == 0 ? -60 : 60) * unit * sin(time * 0.9), y: y + ((i == 0 ? 508 : 484) + roll(Double(i))) * unit) }
        let foot = y - (99 - roll(1)) * unit; deep.position = CGPoint(x: size.width / 2, y: foot); veil.position = deep.position
        for l in loose { l.update(dt, surface: y, window: size, unit: unit) }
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
            height.goal = 0; node = s.node(z: 2); place = [0.13, 0.36, 0.6, 0.79, 0.93][i]; start = [0.5, 0.95, 0.7, 1.25, 1.05][i]; lean = [0.16, -1.15, 0.1, 2.9, -0.2][i]; phase = Double(i) * 1.7; isLying = i == 1; node.isHidden = true
        }
        func update(_ dt: Double, surface: CGFloat, window: CGSize, unit: CGFloat) {
            time += dt; guard time > start else { return }
            let y = height.step(dt); node.isHidden = false; node.setScale(unit * 0.95); node.zRotation = lean + 0.12 * sin(time * 1.6 + phase)
            node.position = CGPoint(x: window.width * place + 16 * unit * sin(time * 0.7 + phase), y: surface + (y + (isLying ? 6 : -8) + 9 * sin(time * 2.1 + phase)) * unit)
        }
    }
}

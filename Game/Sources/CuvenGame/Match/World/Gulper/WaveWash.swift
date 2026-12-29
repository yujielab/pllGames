import CuvenCore
import SpriteKit

/// The big wave has dropped on the lens and there is nothing but water: my spatula, my patty and my bun tumble past, so that nobody doubts whose kitchen it was.
/// `node` lies in the coordinates of the window, in points.
final class WaveWash {
    let node = SKNode()
    /// A thing that is torn along: where it comes in and where it goes out as parts of the window, y from below, when it comes, its width as a part of the window's height, and turns per second.
    private struct Thing { let pictures: [Sprite], from: CGPoint, to: CGPoint, start: Double, wide: Double, turns: Double }
    private static let things = [
        Thing(pictures: [Sprite.spatulaTurn[0]], from: CGPoint(x: 0.2, y: 0.95), to: CGPoint(x: 0.56, y: -0.25), start: 0.04, wide: 0.36, turns: 1.1),
        Thing(pictures: Sprite.fallPatty, from: CGPoint(x: 0.8, y: 1.05), to: CGPoint(x: 0.64, y: -0.25), start: 0.05, wide: 0.34, turns: -0.5),
        Thing(pictures: Sprite.bunTurn, from: CGPoint(x: 0.42, y: 1.3), to: CGPoint(x: 0.26, y: -0.25), start: 0.07, wide: 0.3, turns: 0.6),
    ]
    private static let lasts = 0.72
    private let nodes = WaveWash.things.map { $0.pictures[0].node() }
    private var time: Double?

    init() { for n in nodes { n.color = Palette.hex(0x19789B); n.colorBlendFactor = 0.28; n.isHidden = true; node.addChild(n) } }
    func start() { time = 0 }

    /// Past the lens from the top to the bottom, always below the surface when the water sinks again.
    func update(_ dt: Double, window w: Window, isMirrored: Bool) {
        guard let now = time.map({ $0 + dt }) else { return }
        time = now > Self.lasts + 0.1 ? nil : now
        for (t, n) in zip(Self.things, nodes) {
            let u = (now - t.start) / Self.lasts; n.isHidden = u < 0 || u >= 1 || time == nil; guard !n.isHidden else { continue }
            let x = Ease.mix(t.from.x, t.to.x, u) + 0.02 * sin(u * 9), p = t.pictures[Int(now * 14) % t.pictures.count]
            n.show(p); n.setScale(CGFloat(t.wide) * w.height / t.pictures[0].width); n.zRotation = CGFloat(t.turns * 2 * .pi * u) * (isMirrored ? -1 : 1)
            n.position = CGPoint(x: w.width * CGFloat(isMirrored ? 1 - x : x), y: w.height * CGFloat(Ease.mix(t.from.y, t.to.y, u)))
        }
    }
}

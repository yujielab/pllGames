import SpriteKit

/// The lucky ducks of the friend sit on his window sill and watch the match. They quack when he sends a burger and shut their eyes when my swell comes.
/// Origin = the sill where they sit, the first one next to the cook.
final class BayDucks {
    let node = SKNode()
    private let ducks = (0 ..< 3).map { _ in Sprite.duck[0].node(scale: 0.42) }
    private var jumps = (0 ..< 3).map { _ in Spring(0, frequency: 3.2, damping: 0.3) }, count = 0, time = 0.0, quack = 0.0, scare = 0.0, seats: [CGFloat] = [0, 34, 68]

    init() { for (i, n) in ducks.enumerated() { n.isHidden = true; n.zPosition = 0.1 * CGFloat(i); node.addChild(n) } }
    func show(_ n: Int) { guard n != count else { return }; for i in count ..< max(count, min(3, n)) { jumps[i].value = 40 }; count = min(3, n) }
    func cheer() { quack = 0.7 }
    func duck() { scare = 0.8 }

    /// `side` = the half of the sill where they sit, 1 = right. `water` = height of the sea above the sill, nil when it is dry.
    func update(_ dt: Double, side: CGFloat, water: CGFloat?, isCalm: Bool) {
        time += dt; quack = max(0, quack - dt); scare = max(0, scare - dt)
        for (i, n) in ducks.enumerated() {
            n.isHidden = i >= count; guard i < count else { continue }
            let k = Double(i), isLoud = quack > 0 && Int(quack * 9 + k) % 2 == 0, sleeps = (time + k * 1.7).truncatingRemainder(dividingBy: 3.4) < 0.13
            n.show(Sprite.duck[isLoud ? 1 : scare > 0 || sleeps ? 2 : 0]); let up = isCalm ? 0 : max(0, jumps[i].step(dt)), bob: Double = isCalm ? 0 : 3 * sin(time * 2.1 + k), sea: CGFloat = water.map { $0 + 6 + CGFloat(bob) } ?? 0
            let hop: Double = isCalm || quack <= 0 ? 0 : 7 * abs(sin(quack * 14 + k)), sway: Double = water == nil || isCalm ? 0 : 0.09 * sin(time * 1.8 + k), high = CGFloat(up + hop) - 4
            n.position = CGPoint(x: side * seats[i], y: high + sea); n.xScale = -side * 0.42; n.zRotation = CGFloat(sway)
        }
    }
}

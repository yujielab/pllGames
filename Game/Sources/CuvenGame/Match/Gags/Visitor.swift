import CuvenCore
import SpriteKit

/// The gull on a short visit: he comes over the water, lands at the edge of my pier, turns to the middle of the window, and leaves over its outer edge.
final class Visitor {
    let node: SKSpriteNode, stand: Perch
    private let s: Scenery, wings: [Sprite]
    /// He stands and looks to the right: his pictures look to the left.
    private let isRight: Bool
    init(_ sc: Scenery, _ frames: [Sprite]) { s = sc; wings = frames; stand = Perch(sc); isRight = stand.side > 0; node = frames[0].node(z: 3) }

    /// In one bow from over there to `b`; he grows on the way, for he comes nearer. Over my own edge he comes straight in.
    func come(_ p: Double, from a: CGPoint, size z: CGFloat, to b: CGPoint, now: Double) {
        let u = stand.size, isOver = (a.x - b.x) * stand.side < 0, turn: CGFloat = isOver ? -1 : 1
        let way = Arc(a: a, b: s.shift(a, -130 * stand.side * turn, isOver ? 60 : 170), c: CGPoint(x: b.x + 220 * u * stand.side * turn, y: b.y + 150 * u), d: b).below(s.roof)
        node.position = way.at(p * 0.6 + Ease.out(p) * 0.4); node.play(wings, now, fps: 16); node.zRotation = -0.2 * stand.side * turn * CGFloat(sin(p * .pi))
        node.squash(CGFloat(Ease.mix(Double(z), Double(u), p)), -0.1 * sin(p * .pi), flipped: isRight == isOver)
    }
    /// The feet are down: a bump, a little dust, and he swings out. `t` = seconds since then.
    func lands(_ b: Beat, _ at: Double) { if b.hits(at) { s.play("drop_soft", x: stand.at.x, volume: 0.7, rate: 0.8); s.fx.burst(.dust, at: stand.point(0, -150), power: 0.5) } }
    /// Stands (or hovers) and looks to the middle. `k` = squash, `tilt` above 0 = leans back.
    func stay(_ p: Sprite, at b: CGPoint, _ k: Double = 0, tilt: Double = 0) { node.show(p); node.position = b; node.zRotation = CGFloat(tilt) * stand.side; node.squash(stand.size, k, flipped: isRight) }
    /// A crouch, and he is gone.
    func go(_ p: Double, from a: CGPoint, now: Double) {
        let u = stand.size, x = isRight ? -200 * u : s.table.window.width + 200 * u, y = min(s.roof, a.y + 190 * u), k = CGFloat(Ease.windUp(p, 1.1))
        node.position = CGPoint(x: a.x + (x - a.x) * k, y: a.y + (y - a.y) * CGFloat(Ease.out(max(0, p - 0.15) / 0.85))); node.play(wings, now, fps: 16); node.zRotation = 0.16 * stand.side
        node.squash(u, p < 0.2 ? 0.22 : -0.12, flipped: !isRight); node.isHidden = p >= 1
    }
    /// A swing that dies away: `k` at the start, `t` seconds ago.
    static func swing(_ k: Double, _ t: Double, _ speed: Double = 32) -> Double { t < 0 ? 0 : k * exp(-t * 10) * cos(t * speed) }
}

/// What is left of a fish: his idea of money. It hops like a coin, lies there for a while and tips over the edge into the sea.
final class Bone {
    let node = Sprite.bone.node(z: 2)
    private let place: CGPoint, size: CGFloat, side: CGFloat
    private var coin = Faller(1, gravity: 1500, bounce: 0.45), turn = 0.0
    /// Seconds after it was put down until it falls into the water, and until it is under.
    let stays: Double; static let falls = 0.34
    /// Here it lies beside his feet, and here nothing may cover it.
    static func spot(_ s: Scenery, _ p: Perch) -> CGRect { s.face(-255 ... -105, -170 ... -80, at: p.at, p.size, looks: p.side) }
    init(at p: CGPoint, size z: CGFloat, side d: CGFloat, stays t: Double) { place = p; size = z; side = d; stays = t; coin.speed = 270; node.isHidden = true }

    /// `t` = seconds since it was put down.
    func lie(_ t: Double, _ dt: Double, _ s: Scenery) {
        let fall = max(0, t - stays); node.isHidden = t < 0 || fall > Self.falls; guard !node.isHidden else { return }
        if coin.step(dt) { s.play("bone", x: place.x, volume: 0.35, rate: 1.25) }; if !coin.isDown { turn += dt }
        node.position = CGPoint(x: place.x, y: place.y + size * CGFloat(coin.height + 90 * fall - 900 * fall * fall)); node.setScale(size * CGFloat(1 - 0.9 * fall)); node.xScale *= -side
        node.zRotation = (coin.isDown ? 0 : CGFloat(sin(turn * 26) * 0.5 * max(0.15, 1 - turn * 2.4))) + CGFloat(fall * 7) * side; node.zPosition = fall > 0.1 ? 0.5 : 2
        if fall > Self.falls - 0.03 { splash(s) }
    }
    private var isWet = false
    private func splash(_ s: Scenery) { guard !isWet else { return }; isWet = true; s.play("drop_wet", x: place.x, volume: 0.3, rate: 1.5); s.fx.burst(.splash, at: CGPoint(x: node.position.x, y: s.edge), power: 0.25) }
}

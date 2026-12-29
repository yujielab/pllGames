import SpriteKit

/// The roller is the naughty nephew of the big wave: the same eyes under brows of foam, only smaller and with worse intentions.
final class RollerFace {
    enum Mood { case sly, gleeful, startled, hurt }
    let node = SKNode()
    private struct Eye { let ball: SKSpriteNode, pupil: SKSpriteNode, lid: SKSpriteNode, brow: SKSpriteNode }
    private let eyes: [Eye]
    private var x = Spring(0, frequency: 6, damping: 0.7), y = Spring(0, frequency: 6, damping: 0.7), up = Spring(0, frequency: 4.5, damping: 0.4), lids = -1, time = 0.0

    init() {
        eyes = (0 ..< 2).map { i in Eye(ball: Sprite.gulperEye[i].node(z: 0), pupil: Sprite.gulperPupil.node(z: 0.5), lid: Sprite.gulperLid[0].node(z: 1), brow: Sprite.gulperBrow.node(z: 2)) }
        for (i, e) in eyes.enumerated() {
            let at = CGPoint(x: i == 0 ? -56 : 40, y: i == 0 ? 0 : 5)
            for n in [e.ball, e.pupil, e.lid, e.brow] { n.position = at; n.zPosition += i == 0 ? 3 : 0; node.addChild(n) }
            e.lid.isHidden = true; e.brow.xScale = i == 0 ? 1 : -0.85; e.brow.yScale = i == 0 ? 1 : 0.85
        }
    }
    /// Where the eyes sit in the two pictures of the standing roller, seen from its foot: in the wall of water, and above the lip that curls over.
    static let seats = [CGPoint(x: -4, y: 196), CGPoint(x: -6, y: 330)]

    /// In a low window the clock hangs where the eyes would be. There they look past it: beside it, and with their brows below the bar.
    /// `x` = where the clock ends on that side, `side` = 1 to the right of it or -1, `top` = the height below which the brows stay.
    struct Nook { let x: CGFloat, side: CGFloat, top: CGFloat }
    /// So far the brows reach above the middle of the eyes, and the eyes to the left and to the right of it.
    static let brow: CGFloat = 111
    private static let left: CGFloat = 106, right: CGFloat = 83, size: CGFloat = 0.92

    /// Rides on the crest and stares at `goal`.
    func ride(_ crest: SKSpriteNode, curled: Bool, at goal: CGPoint, _ mood: Mood, _ dt: Double, calm: Bool, nook: Nook? = nil) {
        time += dt; let seat = Self.seats[curled ? 1 : 0], k = crest.xScale, size = Self.size * k
        var p = CGPoint(x: crest.position.x + seat.x * k, y: crest.position.y + seat.y * crest.yScale)
        if let n = nook {
            p.y -= 0.8 * max(0, p.y + Self.brow * size - n.top)
            p.x = n.side > 0 ? max(p.x, n.x + Self.left * size) : min(p.x, n.x - Self.right * size)
        }
        node.position = p; node.setScale(size); node.alpha = crest.alpha
        let way = CGVector(dx: goal.x - node.position.x, dy: goal.y - node.position.y), long = max(1, hypot(way.dx, way.dy))
        x.goal = Double(way.dx / long); y.goal = Double(way.dy / long); x.step(dt); y.step(dt); up.goal = mood == .startled ? 26 : mood == .gleeful ? 12 : mood == .hurt ? -8 : -6; up.step(dt)
        let blinks = time.truncatingRemainder(dividingBy: 1.3) > 1.2 && mood == .sly, wide = mood == .startled ? 0.6 : 1
        for (i, e) in eyes.enumerated() {
            let far = i == 1, turn: CGFloat = mood == .sly ? (far ? -0.12 : 0.24) : mood == .startled ? -0.16 : mood == .hurt ? 0.3 : -0.08
            let lid: Int? = mood == .hurt ? 7 : blinks ? 3 : mood == .gleeful ? 6 : mood == .sly ? (far ? 0 : 1) : nil
            e.lid.isHidden = lid == nil; if let lid { e.lid.show((far ? Sprite.gulperFarlid : Sprite.gulperLid)[lid]) }
            let seat = e.ball.position; e.pupil.position = CGPoint(x: seat.x + CGFloat(x.value) * (far ? 18 : 21), y: seat.y + CGFloat(y.value) * (far ? 24 : 27) - 6)
            e.pupil.setScale(CGFloat(wide) * (far ? 0.88 : 1)); e.brow.zRotation = far ? -turn : turn
            e.brow.position = CGPoint(x: seat.x, y: seat.y + (far ? 60 : 68) + CGFloat(up.value) + (calm ? 0 : CGFloat(sin(time * 9 + Double(i))) * 2))
        }
    }
}

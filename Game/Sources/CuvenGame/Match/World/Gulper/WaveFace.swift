import SpriteKit

/// The living face of the rolling wave: two eyes that look, blink and mean something, brows of foam, a tongue in the barrel.
final class WaveFace {
    enum Mood { case calm, eager, sad, cross, sly, startled, joyful, squints }

    let node = SKNode()
    var mood = Mood.calm { didSet { if mood != oldValue { pose() } } }
    /// Where it looks, -1 ... 1 to the right and up, seen from the front of the picture.
    var gaze = CGPoint(x: 0.4, y: -0.1)
    /// Size of the pupils, 1 = as drawn: large when it sees something good.
    var delight = 1.0
    /// The tongue hangs out further, 0 ... 1.
    var appetite = 0.0
    private let near = Eye(0), far = Eye(1), tongue = Sprite.gulperTongue[0].node(z: 1)
    private var side = 1.0, frame = 0, nextBlink = 1.4, blink = 9.0, isHard = false, lick = 9.0

    /// Where each eye sits in the six rolling drawings, the near one first: x, y, turn in degrees. The same numbers as `eyesAt` in Art/toon/bay/gulper_acts.mjs.
    private static let seats: [(near: (CGFloat, CGFloat, CGFloat), far: (CGFloat, CGFloat, CGFloat))] = [
        ((-52.6, 219.9, -2.2), (30.4, 222.1, -9.2)), ((-59.8, 223.7, -0.6), (23.2, 228.3, -7.6)), ((-66.5, 227.6, 0.8), (16.3, 234.2, -6.2)),
        ((-64.7, 225.9, 0.4), (18.2, 232, -6.6)), ((-54.4, 220.6, -1.8), (28.6, 223.4, -8.8)), ((-49.5, 217.3, -2.8), (33.6, 218.7, -9.8)),
    ]

    init() { node.addChild(tongue); for e in [far, near] { node.addChild(e.node); node.addChild(e.brow) } }

    func sit(_ i: Int) { frame = i; near.sit(Self.seats[i].near); far.sit(Self.seats[i].far) }
    /// Both eyes shut for a moment. `hard` = pressed shut, it has hurt.
    func shut(hard: Bool = false) { if blink > 0.3 || hard { blink = 0; isHard = hard } }
    /// Licks its lip once.
    func licks() { if lick > 0.6 { lick = 0 } }

    /// Lids (picture, nil = open) and brows (up, turned: + = cross) for the near and the far eye.
    private func pose() {
        let p: (near: (Int?, Double, Double), far: (Int?, Double, Double)) = switch mood {
        case .calm: ((nil, 0, 0), (nil, 0, 0))
        case .eager: ((nil, 13, -9), (nil, 14, -9))
        case .sad: ((4, -4, -22), (4, 2, -24))
        case .cross: ((5, -14, 20), (5, -10, 20))
        case .sly: ((1, -9, 12), (0, 22, -12))
        case .startled: ((nil, 27, -12), (nil, 29, -12))
        case .joyful: ((6, 8, -8), (6, 9, -8))
        case .squints: ((1, -8, 10), (2, -10, 12))
        }
        for (e, q) in [(near, p.near), (far, p.far)] { e.lids = q.0; e.up.goal = q.1; e.turn.goal = q.2 }
    }

    func update(_ dt: Double, side s: Double) {
        side = s; blink += dt; nextBlink -= dt; lick += dt
        if nextBlink <= 0 { shut(); nextBlink = Double.random(in: 0 ... 1) < 0.2 ? 0.22 : .random(in: 1.7 ... 5.2) }
        let lids: Int? = isHard ? (blink < 0.34 ? 7 : blink < 0.4 ? 2 : nil) : blink < 0.04 ? 1 : blink < 0.12 ? 3 : blink < 0.17 ? 2 : nil
        // the look stays inside the eye, whatever it is told
        let r = max(1, hypot(gaze.x, gaze.y)), look = CGPoint(x: gaze.x / r, y: gaze.y / r)
        for e in [near, far] { e.update(dt, look: look, lids: lids, size: mood == .startled ? 0.62 : delight, side: side) }
        let row = appetite > 0.55 ? [1, 2, 1, 1, 2, 1] : [0, 1, 0, 0, 1, 0]
        tongue.show(Sprite.gulperTongue[lick < 0.08 ? 1 : lick < 0.36 ? 3 : lick < 0.44 ? 0 : row[frame]])
        if lick < 0.36 { tongue.yScale = 1 + 0.08 * CGFloat(sin(lick * 40)) } else if tongue.yScale != 1 { tongue.yScale = 1 }
    }

    /// One eye with its brow. 0, 0 of `node` = its middle.
    private final class Eye {
        let node = SKNode(), brow: SKSpriteNode
        var lids: Int?, up = Spring(0, frequency: 4.4, damping: 0.42), turn = Spring(0, frequency: 4, damping: 0.45)
        private let isFar: Bool, ball: SKSpriteNode, pupil: SKSpriteNode, lid = Sprite.gulperLid[0].node(), width: CGFloat, height: CGFloat
        private var x = Spring(0.4, frequency: 7, damping: 0.8), y = Spring(-0.1, frequency: 7, damping: 0.8), size = Spring(1, frequency: 5, damping: 0.5), shown = -1, seat = CGPoint.zero

        init(_ i: Int) {
            isFar = i == 1; width = [88, 74][i]; height = [128, 114][i]
            ball = Sprite.gulperEye[i].node(); pupil = Sprite.gulperPupil.node(); brow = Sprite.gulperBrow.node(z: 10); node.zPosition = isFar ? 2 : 4
            for (n, z) in [(ball, 0), (pupil, 0.5), (lid, 1)] as [(SKSpriteNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
            lid.isHidden = true
        }
        func sit(_ s: (CGFloat, CGFloat, CGFloat)) { seat = CGPoint(x: s.0, y: s.1); node.position = seat; node.zRotation = s.2 * .pi / 180 }
        func update(_ dt: Double, look: CGPoint, lids blink: Int?, size k: Double, side: Double) {
            x.goal = look.x * side; y.goal = look.y; size.goal = k; x.step(dt); y.step(dt); size.step(dt)
            pupil.position = CGPoint(x: x.value * width * 0.25, y: y.value * height * 0.22 - height * 0.06)
            pupil.xScale = side * size.value * (isFar ? 0.86 : 1); pupil.yScale = size.value * (isFar ? 0.89 : 1)          // the light on it comes from the upper left, whichever way the wave looks
            let l = blink ?? lids ?? -1
            if l != shown { shown = l; lid.isHidden = l < 0; if l >= 0 { lid.show((isFar ? Sprite.gulperFarlid : Sprite.gulperLid)[l]) } }
            up.step(dt); turn.step(dt)
            brow.position = CGPoint(x: seat.x + (isFar ? 7.4 : -2), y: seat.y + height / 2 + 6 + up.value); brow.xScale = isFar ? -0.85 : 1; brow.yScale = isFar ? 0.85 : 1
            brow.zRotation = CGFloat((isFar ? turn.value - 10 : 8 - turn.value) * .pi / 180)
        }
    }
}

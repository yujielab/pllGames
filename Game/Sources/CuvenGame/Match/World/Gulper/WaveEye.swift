import SpriteKit

/// One eye of the big wave with its brow of foam: ball, pupil and lid. 0, 0 of `node` = its middle. The same eye looks out of the rolling wave and out of the great mouth at the end.
final class WaveEye {
    let node = SKNode(), brow: SKSpriteNode
    /// The lid that lies on it: number of the picture, nil = open.
    var lids: Int?, up = Spring(0, frequency: 4.4, damping: 0.42), turn = Spring(0, frequency: 4, damping: 0.45)
    private let isFar: Bool, ball: SKSpriteNode, pupil: SKSpriteNode, lid = Sprite.gulperLid[0].node(), width: CGFloat, height: CGFloat, grown: CGSize
    private var x = Spring(0.4, frequency: 7, damping: 0.8), y = Spring(-0.1, frequency: 7, damping: 0.8), size = Spring(1, frequency: 5, damping: 0.5), shown = -1, seat = CGPoint.zero

    /// 0 = the near eye, 1 = the far one. `grown` = how much broader and taller than drawn.
    init(_ i: Int, grown g: CGSize = CGSize(width: 1, height: 1)) {
        isFar = i == 1; width = [88, 74][i]; height = [128, 114][i]; grown = g
        ball = Sprite.gulperEye[i].node(); pupil = Sprite.gulperPupil.node(); brow = Sprite.gulperBrow.node(z: 10); node.zPosition = isFar ? 2 : 4; node.xScale = g.width; node.yScale = g.height
        for (n, z) in [(ball, 0), (pupil, 0.5), (lid, 1)] as [(SKSpriteNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
        lid.isHidden = true
    }
    /// x, y and turn in degrees.
    func sit(_ s: (CGFloat, CGFloat, CGFloat)) { seat = CGPoint(x: s.0, y: s.1); node.position = seat; node.zRotation = s.2 * .pi / 180 }
    /// Lid, and the brow: up, and turned (+ = cross).
    func take(_ m: WaveFace.Mood) {
        (lids, up.goal, turn.goal) = switch m {
        case .calm: (nil, 0, 0)
        case .eager: (nil, 13, -9)
        case .sad: isFar ? (4, 2, -24) : (4, -4, -22)
        case .cross: isFar ? (5, -10, 20) : (5, -14, 20)
        case .sly: isFar ? (0, 22, -12) : (1, -9, 12)
        case .startled: (nil, 28, -12)
        case .joyful: (6, 8, -8)
        case .squints: isFar ? (2, -10, 12) : (1, -8, 10)
        case .asleep: (3, -10, isFar ? 6 : -6)
        case .dozes: (2, -8, -4)
        case .peeks: isFar ? (2, -10, -4) : (nil, 18, -12)
        }
    }
    /// `side` = -1 when the picture is mirrored: the light on the pupil comes from the upper left, whichever way the wave looks.
    func update(_ dt: Double, look: CGPoint, lids blink: Int?, size k: Double, side: Double) {
        x.goal = look.x * side; y.goal = look.y; size.goal = k; x.step(dt); y.step(dt); size.step(dt)
        pupil.position = CGPoint(x: x.value * width * 0.25, y: y.value * height * 0.22 - height * 0.06)
        pupil.xScale = side * size.value * (isFar ? 0.86 : 1); pupil.yScale = size.value * (isFar ? 0.89 : 1)
        let l = blink ?? lids ?? -1
        if l != shown { shown = l; lid.isHidden = l < 0; if l >= 0 { lid.show((isFar ? Sprite.gulperFarlid : Sprite.gulperLid)[l]) } }
        up.step(dt); turn.step(dt); let g = grown.width
        brow.position = CGPoint(x: seat.x + (isFar ? 7.4 : -2) * g, y: seat.y + height / 2 * grown.height + (6 + up.value) * g); brow.xScale = (isFar ? -0.85 : 1) * g; brow.yScale = (isFar ? 0.85 : 1) * g
        brow.zRotation = CGFloat((isFar ? turn.value - 10 : 8 - turn.value) * .pi / 180)
    }
}

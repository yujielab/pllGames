import SpriteKit

/// Nabs lies on top of the big burger, below the two noses that press against each other. He keeps his countenance; when it gets tight his eyes pop out,
/// and when nobody minds him he slips away below and steals a bite. Art units; the point of the node is his elbow on the bun.
final class DuelGull {
    let node = SKNode()
    private let body = Sprite.duelGull[0].node()
    private var lid: SKSpriteNode?
    /// Top of his head in each picture, and how it leans.
    private static let crown: [(at: CGPoint, turn: CGFloat)] = [(CGPoint(x: -6, y: 84), 0.05), (CGPoint(x: -4, y: 92), 0.1), (CGPoint(x: -16, y: 91), 0.4)]
    /// The lid of the last burger has fallen on him instead of on a cook. It lies in front of the sparks.
    var wearsLid = false {
        didSet {
            guard wearsLid != oldValue else { return }
            lid?.removeFromParent(); lid = nil; squash.velocity -= 5; if wearsLid { let l = Sprite.pileLid.node(scale: 0.42, z: 6); body.addChild(l); lid = l; crown() }
        }
    }
    private var clock = 0.0, tight = 0.0, snack = Double.random(in: 5 ... 8), bite = 0.0, shown = 0, squash = Spring(0, frequency: 4.2, damping: 0.28)
    /// He has a piece of the bun in his beak.
    var bitten: @MainActor () -> Void = {}

    init() { node.addChild(body); node.setScale(Self.size) }
    /// So small that his head ends below the noses, and how far in front of the highest point of the bun he lies.
    static let size: CGFloat = 0.92, step: CGFloat = 12
    private func crown() { lid?.position = Self.crown[shown].at; lid?.zRotation = Self.crown[shown].turn }
    /// The noses press harder, or a finger has hit him.
    func squeeze(_ seconds: Double) { tight = max(tight, seconds); bite = 0; squash.velocity -= 6 }
    /// Now he takes a bite, whatever the others do.
    func eat() { tight = 0; snack = 0 }

    /// `isTight` = both press as hard as they can. `isHungry` = nobody guards the burger: he bites more often.
    func step(_ dt: Double, isTight: Bool, isHungry: Bool, calm: Bool) {
        clock += dt; tight -= dt; bite -= dt; snack -= dt * (isHungry ? 2.5 : 1)
        let isPressed = isTight || tight > 0
        if snack <= 0, !isPressed { bite = 1.25; snack = .random(in: 8 ... 13); bitten() }
        let now = isPressed ? 1 : bite > 0 ? 2 : 0
        if now != shown { shown = now; body.show(Sprite.duelGull[now]); crown(); squash.value = 0.9; squash.velocity = 0 }
        guard !calm else { return }
        squash.step(dt); body.yScale = CGFloat(1 - squash.value * 0.2 + sin(clock * 2.6) * 0.008); body.xScale = CGFloat(1 + squash.value * 0.14)
        body.position.x = isPressed ? sin(clock * 75) > 0 ? 2 : -2 : 0
    }
}

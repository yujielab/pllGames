import SpriteKit

/// Both are ready and glare at each other: that is the moment the gull has waited for. He takes the burger from between the noses and leaves to the right,
/// where the wave comes from an instant later. In the lesson of my friend he does the same with the burger that has grown there; then he comes from the sky.
/// Art units of the stage; the node stands where the burger stood.
final class BurgerThief {
    let node = SKNode()
    /// Points on the time axis: his eyes pop, he is in the air, the heads turn up after him, nothing holds the noses apart any more.
    enum Beat { case fright, lift, stare, bump }
    private let bird = Sprite.gullHover[0].node(), burger = Sprite.duelBurger.node()
    private var clock = -1.0, beat = 0, cargo: SKNode?, from = CGPoint.zero, to = CGPoint.zero
    private static let beats: [(at: Double, what: Beat)] = [(0.08, .fright), (0.16, .lift), (0.24, .stare), (0.36, .bump)]
    /// From here on the burger is gone.
    private(set) var hasIt = false
    var happens: @MainActor (Beat) -> Void = { _ in }

    private static var seat: CGPoint { let bun = Sprite.duelBurger.mark("gull")?.point ?? CGPoint(x: 3, y: 218); return CGPoint(x: bun.x, y: bun.y + 112) }

    init() {
        // his feet on the bun, his beak to the right; he is as big as the one who sat there
        bird.setScale(0.72); bird.xScale = -0.72; bird.position = Self.seat; bird.zPosition = 1
        node.addChild(burger); node.addChild(bird); node.isHidden = true
    }
    /// `to` = outside the right edge. `other` = another burger than the big one; he needs `coming` seconds until he is there.
    func start(from a: CGPoint, to b: CGPoint, cargo other: SKNode? = nil) {
        guard !isBusy else { return }
        reset(); clock = other == nil ? 0 : 0.16 - Self.coming; beat = 0; from = a; to = b
        burger.isHidden = other != nil; cargo = other; if let other { other.zPosition = Self.behindHands - Self.high; node.addChild(other); node.isHidden = false; node.position = a }
    }
    /// Another window has another edge.
    func leaves(to b: CGPoint) { to = b }
    static let coming = 0.42
    /// Where he flies: in front of all boards. The burger that he fetches lies behind the hands until he has it.
    static let high: CGFloat = 250, behindHands: CGFloat = 12
    var isBusy: Bool { clock >= -Self.coming && clock < 0.7 }
    /// The burger is back on its barrel.
    func reset() { clock = -1; hasIt = false; node.isHidden = true; node.alpha = 1; node.setScale(1); node.zRotation = 0; bird.position = Self.seat; cargo?.removeFromParent(); cargo = nil; burger.isHidden = false }

    func step(_ dt: Double, calm: Bool) {
        guard clock >= -Self.coming else { return }
        clock += dt
        if cargo != nil, !hasIt, !calm {                                                            // he dives from the upper left onto the burger
            let k = Ease.clamp(1 - (0.16 - clock) / Self.coming), e = CGFloat(1 - k * k * (3 - 2 * k)); bird.position = CGPoint(x: Self.seat.x - 520 * e, y: Self.seat.y + 460 * e); bird.zRotation = -0.5 * e; bird.show(Sprite.gullHover[Int(clock * 12 + 9) % 2])
        }
        while beat < Self.beats.count, clock >= Self.beats[beat].at { let b = Self.beats[beat].what; beat += 1; if b == .lift { hasIt = true; node.isHidden = false; cargo?.zPosition = 0 }; happens(b) }
        guard hasIt, !node.isHidden else { return }
        let t = clock - 0.16
        if calm { node.position = from; node.alpha = CGFloat(max(0, 1 - t / 0.2)); if t > 0.2 { finish() }; return }
        // a jerk upwards first, then away in a curve that gets faster and faster, nearer to the camera
        let k = Ease.clamp(t / 0.42), x = pow(k, 1.9), y = Ease.out(min(1, k * 1.25))
        node.position = CGPoint(x: from.x + (to.x - from.x) * CGFloat(x), y: from.y + (to.y - from.y) * CGFloat(y)); node.setScale(CGFloat(1 + 0.3 * k)); node.zRotation = CGFloat(-0.16 * sin(k * .pi) + 0.1 * k)
        bird.show(Sprite.gullHover[Int(clock * 15) % 2]); burger.zRotation = CGFloat(sin(clock * 21)) * 0.07; if k >= 1 { finish() }
    }
    /// The barrel stays empty until the match begins. Only after somebody else's burger the big one may come.
    private func finish() { node.isHidden = true; if cargo != nil { reset() } }
}

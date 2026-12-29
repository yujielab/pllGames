import SpriteKit

/// The big wave of the match on a visit: it comes up behind the pier of the title because it has smelt the burger.
/// Units: its own drawing, origin = its foot on the water. It belongs between the sea and the pier of the panorama: the planks hide everything below the water line.
final class SeaGuest {
    enum Face { case left, right, lick, open, gulp, chew, full, burp, pardon }
    let node = SKNode()
    /// Middle of the open mouth, and of the mouth that burps to the left.
    static let mouth = CGPoint(x: 62, y: 96), burper = CGPoint(x: -165, y: 140)
    /// How far below the pier it waits.
    private static let depth = 440.0
    private let body = Sprite.titleWaveLeft.node()
    private var face = Face.left, isTurned = false
    /// 1 = up, 0 = under the pier; low and wide (+) or tall and thin (-).
    private var height = Spring(0, frequency: 1.25, damping: 0.42), squash = Spring(0, frequency: 2.7, damping: 0.24)
    private var clock = 0.0, untilBlink = 1.0

    init() { node.addChild(body); node.isHidden = true }
    var isUp: Bool { height.goal > 0 }

    /// Comes up out of the water.
    func rise() { node.isHidden = false; height.goal = 1; show(.left, push: 0); squash.value = -0.16 }
    /// Goes down again.
    func sink() { height.goal = 0 }
    /// Is gone at once.
    func vanish() { height.goal = 0; height.jump(to: 0); squash.jump(to: 0); node.isHidden = true }
    /// Another face, with a jolt that goes through the whole wave. `isTurned` = it looks to the left.
    func show(_ f: Face, isTurned t: Bool = false, push: Double = 1.6) { face = f; isTurned = t; clock = 0; untilBlink = .random(in: 0.7 ... 1.4); squash.velocity += push }
    /// Something in its belly kicks, or a finger does.
    func jolt(_ v: Double) { squash.velocity += v }
    /// Is this point, in the units of the drawing, on the wave?
    func contains(_ p: CGPoint) -> Bool { !node.isHidden && height.value > 0.6 && abs(p.x) < 210 && p.y > -20 && p.y < 310 }

    private var picture: Sprite {
        switch face {
        case .left: untilBlink < 0 ? .titleWaveBlink : .titleWaveLeft
        case .right: untilBlink < 0 ? .titleWaveBlink : .titleWaveRight
        case .lick: .titleWaveLick
        case .open: .titleWaveOpen
        case .gulp: .titleWaveGulp
        case .chew: Sprite.titleWaveChew[Int(clock * 6) % 2]
        case .full: .titleWaveFull
        case .burp: Sprite.titleWaveBurp[Int(clock * 12) % 2]
        case .pardon: .titleWavePardon
        }
    }
    func update(_ dt: Double) {
        guard !node.isHidden else { return }
        clock += dt; height.step(dt); squash.step(dt); untilBlink -= dt; if untilBlink < -0.12 { untilBlink = .random(in: 1.2 ... 2.6) }
        guard isUp || height.value > 0.01 else { return vanish() }
        body.show(picture)
        // Where it would jump out of the water it only grows longer: its lower edge has to stay below the planks.
        let s = max(-0.25, min(0.3, squash.value)), breath = 0.014 * sin(clock * 2.6), over = max(0, height.value - 1)
        body.xScale = (isTurned ? -1 : 1) * (1 + s * 0.8 - breath * 0.6 - over * 0.3); body.yScale = 1 - s + breath + over
        body.position = CGPoint(x: face == .full ? 5 * sin(clock * 47) : 0, y: -(1 - min(1, height.value)) * Self.depth)
    }
}

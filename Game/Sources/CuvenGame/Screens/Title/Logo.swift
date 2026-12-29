import CuvenCore
import SpriteKit

/// The lettering of the game with the small board of the subtitle hanging below it on two ropes.
/// It drops in, bounces, sways; a finger makes it wobble like jelly. Units: art units, origin = middle of the lettering.
final class Logo {
    let node = SKNode()
    private let word = SKNode(), tag = SKNode(), services: any Services
    private var calm: Bool { services.reduceMotion }
    private var drop = Spring(1, frequency: 1.45, damping: 0.6), squash = Spring(0, frequency: 3.1, damping: 0.2), sway = Spring(0, frequency: 0.55, damping: 0.16), hang = Spring(0, frequency: 0.95, damping: 0.1)
    private var wait = 0.0, clock = 0.0, lastY = 0.0, hasLanded = false

    init(_ s: any Services) {
        services = s
        let board = Sprite.logoTag.node(at: CGPoint(x: 0, y: -84)), text = Lettering(s.say(Say.Title.name), size: 45, color: Palette.foam, face: .hand, outline: (Palette.hex(0x5A2F16), 4), shadow: (Palette.hex(0x5A2F16), CGVector(dx: 2, dy: -4)), maxWidth: 224)
        text.node.position = CGPoint(x: 1, y: -85); text.node.zRotation = -0.018; text.node.zPosition = 1
        tag.addChild(board); tag.addChild(text.node); tag.position = CGPoint(x: 20, y: -194); tag.setScale(1.05)
        word.addChild(Sprite.logo.node(z: 2)); word.addChild(tag); node.addChild(word); node.isHidden = true
    }
    func enter(after s: Double) { wait = s }
    /// Hangs there already; the breaker has just gone over it.
    func stand() { wait = 0; drop.jump(to: 0); hasLanded = true; sway.velocity = -0.05; hang.velocity = -2.4 }
    /// From the middle to the tip of the paper boat.
    static let top = 230.0
    /// The box of the lettering, for the finger.
    let area = CGRect(x: -370, y: -210, width: 740, height: 360)
    func poke(at x: CGFloat) {
        guard drop.value < 0.2 else { return }
        services.play("wobble", volume: 0.7, rate: 1.1, pan: 0); services.feel(.soft)
        if calm { word.run(.pop()) } else { squash.velocity = -2.2; sway.velocity += Double(x) / 900; hang.velocity += 3 }
    }
    func update(_ dt: Double) {
        if wait > 0 { wait -= dt; return }
        node.isHidden = false; clock += dt
        if calm {
            drop.jump(to: 0); squash.jump(to: 0); sway.jump(to: 0); hang.jump(to: 0); hasLanded = true; lastY = 0
            word.alpha = Ease.clamp(clock / 0.4); word.position.y = 0; word.zRotation = 0; tag.zRotation = 0; if !word.hasActions() { word.setScale(1) }; return
        }
        word.alpha = 1
        drop.goal = 0; drop.step(dt)
        let y = drop.value * 820, speed = (y - lastY) / max(dt, 0.001); lastY = y
        // The first time it passes its place it hits the end of its ropes: flat for a moment, then jelly.
        if !hasLanded, drop.value <= 0 { hasLanded = true; squash.velocity = -2.6; sway.velocity = 0.10; hang.velocity = 3.4; services.play("land_4", volume: 0.6, rate: 0.9, pan: 0) }
        squash.step(dt); sway.goal = 0.010 * sin(clock * 0.9); sway.step(dt)
        hang.goal = -sway.value * 0.8 + 0.03 * sin(clock * 1.35 + 1); hang.step(dt)
        let k = squash.value * 0.5 + min(0.16, max(-0.05, -speed / 26000))
        word.position.y = y; word.xScale = 1 - k; word.yScale = 1 + k; word.zRotation = sway.value; tag.zRotation = hang.value * 0.6
    }
}

import CuvenCore
import SpriteKit

/// A burger in the air over the bay: from the hand of the cook into the mouth of the wave, or back to whoever has made it when the wave spits it out.
final class Toss {
    /// Both ends are asked for again and again, because hand and mouth move. `from` and `to` in the units of the node's parent.
    struct Way {
        var from: () -> CGPoint, to: () -> CGPoint, start: CGFloat, end: CGFloat, height: CGFloat, duration: Double, turns: Double
        /// How much larger it is at the top of its arc: it comes closer to us.
        var swells: CGFloat = 0
    }
    let node = Sprite.burgerSpin[0].node()
    private(set) var isOn = false
    private var way = Way(from: { .zero }, to: { .zero }, start: 1, end: 1, height: 0, duration: 1, turns: 0), time = 0.0, landed: (() -> Void)?, load: SKNode?

    init() { node.isHidden = true }
    /// `load` = what flies in the place of the round burger.
    func fly(_ w: Way, load n: SKNode? = nil, after d: Double = 0, landed l: @escaping () -> Void) {
        drop(); way = w; time = -d; landed = l; isOn = true; node.isHidden = true; load = n; if let n { node.texture = nil; node.size = .zero; node.addChild(n) }
    }
    func stop() { isOn = false; landed = nil; node.isHidden = true; drop() }
    private func drop() { load?.removeFromParent(); load = nil }
    func update(_ dt: Double) {
        guard isOn else { return }
        time += dt; let t = time / way.duration; guard t >= 0 else { return }
        if t >= 1 { isOn = false; node.isHidden = true; drop(); let l = landed; landed = nil; l?(); return }
        let a = way.from(), b = way.to(), f = Sprite.burgerSpin
        node.isHidden = false; if load == nil { node.show(f[Int(time * 16) % f.count]) }; node.setScale(Ease.mix(way.start, way.end, t) + 4 * way.swells * t * (1 - t)); node.zRotation = -way.turns * 2 * .pi * t
        node.position = CGPoint(x: Ease.mix(a.x, b.x, t), y: Ease.mix(a.y, b.y, t) + 4 * way.height * t * (1 - t))
    }
}

/// A burger that sticks where it has hit, slides down, leaves a trail of sauce, and falls off.
final class Splat {
    let node = SKNode()
    private let burger = SKNode(), smear = Sprite.splatSmear.node()
    private var time = 9.0, size: CGFloat = 1, way: CGFloat = 0
    private static let sticks = 0.3, slides = 0.95, falls = 0.32

    init() { node.addChild(smear); burger.zPosition = 0.2; node.addChild(burger); node.isHidden = true }
    /// `way` = how far it slides before it falls off. `layers` = what was in it, when one knows that.
    func hit(at p: CGPoint, scale: CGFloat, way w: CGFloat, of layers: [Kitchen.Layer] = []) {
        node.position = p; size = scale; way = w; time = 0; burger.removeAllChildren()
        burger.addChild(layers.isEmpty ? Sprite.splatBurger.node() : SplatBurger.node(layers)); smear.show(layers.isEmpty ? Sprite.splatSmear : SplatBurger.trail(layers))
    }
    func clear() { time = 9; node.isHidden = true }
    func update(_ dt: Double) {
        let slide = Ease.ramp(time, Self.sticks, Self.sticks + Self.slides), fall = Ease.ramp(time, Self.sticks + Self.slides, Self.sticks + Self.slides + Self.falls)
        node.isHidden = fall >= 1; guard fall < 1 else { return }
        time += dt; let flat = max(0, 1 - time / 0.22), down = way * slide * slide
        burger.position = CGPoint(x: 0, y: -down - 420 * fall * fall); burger.zRotation = 0.12 * sin(time * 5) * slide - 1.1 * fall
        burger.xScale = size * (1 + 0.45 * flat * flat - 0.06 * slide); burger.yScale = size * (1 - 0.3 * flat + 0.1 * slide)
        smear.position = CGPoint(x: 0, y: -down); smear.xScale = size; smear.yScale = max(0.01, min(1.15 * size, down / 190)); smear.alpha = 1 - fall
    }
}

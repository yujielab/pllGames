import SpriteKit

/// What answers when a finger touches the painting itself: planks, water, the wall of the shop and its bell, the sky. Nothing on the title is dead.
/// Works in window points; `u` = points per art unit of the backdrop, `middle` = middle of the window.
final class Toys {
    private let fx: Effects, services: any Services, chase: Chase, fish = Sprite.fishFly[0].node(z: 2)
    private var u: CGFloat = 1, middle = CGPoint.zero, taps = 0

    init(_ chase: Chase, services s: any Services, in screen: Screen) {
        self.chase = chase; services = s; fx = Effects(services: s)
        // The water is painted behind the railing, so what jumps out of it has to stay there too. Everything else flies in front of the two runners.
        fx.back.zPosition = 9; fx.front.zPosition = 100; screen.addChild(fx.back); screen.addChild(fx.front); fish.isHidden = true; fx.back.addChild(fish)
    }
    func layout(_ w: Window) { u = w.cover; middle = CGPoint(x: w.width / 2, y: w.height / 2); fx.unit = u; fx.layout(w) }
    func update(_ dt: Double) { fx.update(dt) }
    func burst(_ b: Effects.Burst, at p: CGPoint, power: CGFloat) { fx.burst(b, at: p, power: power, inFront: true) }

    func touch(at p: CGPoint) {
        let q = CGPoint(x: (p.x - middle.x) / u, y: (p.y - middle.y) / u), pan = Double(max(-1, min(1, q.x / 900)))
        taps += 1; services.feel(.soft)
        if q.y < -262 {
            // The planks give, and whoever runs on them hops.
            fx.burst(.dust, at: p, power: 0.55, inFront: true); services.play("land_\(Int.random(in: 0 ... 2))", volume: 0.45, rate: .random(in: 0.9 ... 1.15), pan: pan); chase.quake()
        } else if abs(q.x + 205) < 46, abs(q.y - 26) < 52 {
            fx.burst(.gleam, at: p, power: 0.6, inFront: true); services.play("bell", volume: 0.5, rate: 1.05, pan: pan)
        } else if q.x < -170 {
            fx.burst(.puff, at: p, power: 0.8, inFront: true); services.play("press_\(taps % 2)", volume: 0.45, rate: .random(in: 0.85 ... 1.05), pan: pan)
        } else if q.y < -34 {
            fx.burst(.splash, at: p, power: 0.62); services.play("drop_wet", volume: 0.5, rate: .random(in: 0.9 ... 1.15), pan: pan)
            if taps % 2 == 1 { leap(from: p, pan: pan) }
        } else {
            chase.bits.feather(from: CGPoint(x: q.x / chase.node.xScale, y: (q.y - chase.node.position.y) / chase.node.yScale)); services.play("gull_flap", volume: 0.35, rate: .random(in: 1 ... 1.2), pan: pan)
        }
    }
    /// A fish from the bay looks who is knocking: up in an arc, and back into the water a little further on.
    private func leap(from p: CGPoint, pan: Double) {
        guard fish.isHidden, !services.reduceMotion else { return }
        let u = u, far = CGFloat.random(in: 150 ... 210) * u, high = CGFloat.random(in: 150 ... 200) * u, side: CGFloat = p.x > middle.x ? 1 : -1
        fish.isHidden = false; fish.position = p; services.play("fish_flop_0", volume: 0.35, rate: 1.25, pan: pan)
        fish.run(.loop(Sprite.fishFly, fps: 12), withKey: "swim")
        fish.run(.sequence([
            .tween(0.78, { $0 }) { _ in { n, t in
                n.position = CGPoint(x: p.x - side * far * t, y: p.y - 26 * u + 4 * high * t * (1 - t)); n.zRotation = side * (0.75 - 1.5 * t); n.xScale = side * 0.36 * u; n.yScale = 0.36 * u * min(1, 0.55 + 3 * min(t, 1 - t))
            } },
            .on { [weak self] n in n.isHidden = true; n.removeAction(forKey: "swim"); self?.fx.burst(.splash, at: CGPoint(x: n.position.x, y: p.y), power: 0.5); self?.services.play("drop_wet", volume: 0.35, rate: 1.2, pan: pan) },
        ]))
    }
}

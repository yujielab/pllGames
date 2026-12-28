import CuvenCore
import SpriteKit

/// The recipes: which bits a burst throws, and how they fly.
extension Effects {
    private func any(_ a: CGFloat, _ b: CGFloat) -> CGFloat { .random(in: a ... b) }
    private func time(_ a: Double, _ b: Double) -> Double { .random(in: a ... b) }

    func scatter(_ b: Burst, at p: CGPoint, power: CGFloat, front: Bool) {
        let k = unit * power, calm = isCalm
        /// Throws `n` bits in all directions between two angles (degrees, 90 = up). `v` in art units per second.
        func spray(_ n: Int, _ from: CGFloat, _ to: CGFloat, _ v: ClosedRange<CGFloat>, _ make: (Int, CGFloat) -> Bit) {
            for i in 0 ..< (calm ? max(1, n / 3) : n) {
                let a = (from + (to - from) * (CGFloat(i) + any(0.15, 0.85)) / CGFloat(n)) * .pi / 180, speed = any(v.lowerBound, v.upperBound) * k * (calm ? 0.3 : 1)
                var bit = make(i, a); bit.at = CGPoint(x: p.x + cos(a) * 14 * k, y: p.y + sin(a) * 14 * k); bit.speed = CGVector(dx: cos(a) * speed, dy: sin(a) * speed); bit.gravity *= calm ? 0.2 : 1
                air.add(bit, front: front)
            }
        }
        func put(_ bit: Bit) { var b = bit; b.at = CGPoint(x: p.x + b.at.x * k, y: p.y + b.at.y * k); b.speed = CGVector(dx: b.speed.dx * k, dy: b.speed.dy * k); air.add(b, front: front) }
        let fall = 1500 * unit

        switch b {
        case .spark:
            put(Bit(frames: Sprite.spark, fps: 12, size: 0.8 * k, end: 1.05 * k, life: 0.36, fadeOut: 0.08))
            spray(6, 20, 160, 380 ... 620) { _, _ in Bit(frames: [.starLead], gravity: fall, angle: any(0, 6), spin: any(-12, 12), size: any(0.5, 0.9) * k, end: 0.2 * k, life: time(0.4, 0.65)) }
        case .stars:
            spray(7, 0, 360, 420 ... 640) { _, _ in Bit(frames: [.starLead], gravity: fall * 0.5, drag: 2.5, angle: any(0, 6), spin: any(-14, 14), size: any(0.9, 1.4) * k, end: 0.3 * k, life: time(0.5, 0.8)) }
        case .dust:
            put(Bit(frames: Sprite.cloudDust, fps: 12, size: 0.8 * k, end: 1.1 * k, life: 0.36, fadeOut: 0.1))
        case .steam:
            put(Bit(frames: Sprite.steam, fps: 6, loops: true, speed: CGVector(dx: 0, dy: 110), drag: 1, size: 0.6 * k, end: 1.1 * k, life: 1, fadeIn: 0.12, fadeOut: 0.5, alpha: 0.9))
        case .smoke:
            put(Bit(frames: Sprite.smoke, fps: 8, loops: true, speed: CGVector(dx: 0, dy: 130), drag: 0.8, size: 0.7 * k, end: 1.2 * k, life: 1.2, fadeIn: 0.12, fadeOut: 0.5))
        case .grease:
            put(Bit(frames: Sprite.sizzle, fps: 12, loops: true, size: 0.9 * k, life: 0.34, fadeOut: 0.1))
        case .crumbs(let f):
            let s: Sprite = f == .patty ? Sprite.crumb[3] : f == .lettuce || f == .pickles ? Sprite.crumb[1] : f == .tomato ? Sprite.confetti[3] : Sprite.crumb[0]
            spray(6, 15, 165, 260 ... 520) { _, _ in Bit(frames: [s], gravity: fall, angle: any(0, 6), spin: any(-10, 10), size: any(0.5, 0.95) * k, life: time(0.45, 0.7)) }
        case .drops(let f):
            let c: SKColor? = f == .ketchup ? nil : f == .mustard ? Palette.yellow : Palette.wood
            spray(6, 20, 160, 240 ... 460) { _, _ in Bit(frames: [f == .ketchup ? Sprite.crumb[2] : Sprite.drop[0]], gravity: fall, size: any(0.6, 1) * k, life: time(0.4, 0.6), stretch: 0.6, color: c) }
        case .splash:
            put(Bit(frames: Sprite.splash, fps: 12, size: 0.42 * k, life: 0.5, fadeOut: 0.12))
            spray(9, 40, 140, 420 ... 860) { _, _ in Bit(frames: [Sprite.drop[0]], gravity: fall, size: any(0.8, 1.5) * k, life: time(0.5, 0.9), stretch: 0.5) }
        case .water:
            spray(7, 30, 150, 260 ... 560) { _, _ in Bit(frames: [Sprite.drop[0]], gravity: fall, size: any(0.7, 1.3) * k, life: time(0.4, 0.7), stretch: 0.5) }
        case .feathers:
            spray(7, 10, 170, 260 ... 560) { i, _ in Bit(frames: [Sprite.feather[i % 2]], gravity: fall * 0.16, drag: 2.6, angle: any(0, 6), spin: any(-3, 3), size: any(0.6, 1) * k, life: time(1.1, 1.9), fadeOut: 0.3, sway: 90 * k) }
        case .ink:
            spray(10, 0, 360, 260 ... 620) { _, _ in Bit(frames: [Sprite.drop[0]], gravity: fall * 0.8, size: any(0.7, 1.7) * k, life: time(0.4, 0.7), stretch: 0.5, color: Palette.dusk) }
        case .confetti:
            let w = window.width
            for i in 0 ..< (calm ? 14 : 44) {
                air.add(Bit(frames: [Sprite.confetti[i % 6]], at: CGPoint(x: any(0, w), y: window.height + any(10, 60)), speed: CGVector(dx: any(-30, 30), dy: any(-190, -90)), angle: any(0, 6), spin: any(-3, 3), size: any(0.55, 1) * unit, life: time(2.6, 4), delay: time(0, 1.6), fadeOut: 0.3, sway: 40, tumble: any(0.5, 1.4), z: 80), front: true)
            }
        case .impact:
            spray(9, 0, 360, 900 ... 1300) { _, a in Bit(frames: [Sprite.drop[0]], drag: 7, angle: 0, size: 0.6 * k, end: 0.2 * k, life: 0.22, fadeOut: 0.06, stretch: 1.6, color: Palette.foam) }
        }
    }

    /// One of my prank floats bursts open: glass, water and a bang.
    func pop(_ p: Prank, at q: CGPoint) {
        burst(.impact, at: q, power: 1.1, inFront: true); burst(.water, at: q, power: 1.2, inFront: true); burst(.stars, at: q, power: 0.8, inFront: true); burst(.dust, at: q, power: 0.9)
        if p == .ink { burst(.ink, at: q, power: 0.8, inFront: true) }
        if p == .gull { burst(.feathers, at: q, power: 0.8, inFront: true) }
    }
}

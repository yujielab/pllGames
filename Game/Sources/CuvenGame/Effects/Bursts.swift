import CuvenCore
import SpriteKit

/// The recipes: which bits a burst throws, and how they fly. Sizes and speeds in art units, scaled by `unit` and `power`.
extension Effects {
    private func any(_ a: CGFloat, _ b: CGFloat) -> CGFloat { .random(in: a ... b) }
    private func time(_ a: Double, _ b: Double) -> Double { .random(in: a ... b) }

    func scatter(_ b: Burst, at p: CGPoint, power: CGFloat, front: Bool) {
        let k = unit * power, calm = isCalm, fall = 1500 * unit
        /// Throws `n` bits between two angles (degrees, 90 = up).
        func spray(_ n: Int, _ from: CGFloat, _ to: CGFloat, _ v: ClosedRange<CGFloat>, _ make: (Int) -> Bit) {
            for i in 0 ..< (calm ? max(1, n / 3) : n) {
                let a = (from + (to - from) * (CGFloat(i) + any(0.15, 0.85)) / CGFloat(calm ? max(1, n / 3) : n)) * .pi / 180, speed = .random(in: v) * k * (calm ? 0.3 : 1)
                var bit = make(i); bit.at = CGPoint(x: p.x + cos(a) * 14 * k, y: p.y + sin(a) * 14 * k); bit.speed = CGVector(dx: cos(a) * speed, dy: sin(a) * speed)
                if calm { bit.gravity *= 0.2; bit.fadeIn = 0.1 }
                air.add(bit, front: front)
            }
        }
        /// One bit; its place and speed are given in art units, seen from the middle of the burst.
        func put(_ bit: Bit) {
            var b = bit; b.at = CGPoint(x: p.x + b.at.x * k, y: p.y + b.at.y * k); b.speed = CGVector(dx: b.speed.dx * k, dy: b.speed.dy * k)
            if calm { b.speed = CGVector(dx: b.speed.dx * 0.3, dy: b.speed.dy * 0.3); b.fadeIn = max(b.fadeIn, 0.1) }
            air.add(b, front: front)
        }
        func star() -> Bit { let s = any(0.42, 0.68) * k; return Bit(frames: Sprite.starTurn, fps: time(12, 18), loops: true, gravity: fall * 0.6, drag: 1.6, angle: any(0, 6), spin: any(-4, 4), size: s, end: s * 0.45, life: time(0.55, 0.85)) }
        func drop(_ f: [Sprite], _ i: Int, _ small: CGFloat, _ big: CGFloat) -> Bit { Bit(frames: [f[i % 3 == 2 ? 1 : 0]], gravity: fall, size: any(small, big) * k, life: time(0.42, 0.72), stretch: 0.35) }
        func crumb(_ f: [Sprite], _ i: Int) -> Bit { Bit(frames: [f[i % f.count]], gravity: fall, angle: any(0, 6), spin: any(-11, 11), size: any(0.6, 0.95) * k, life: time(0.45, 0.72)) }

        switch b {
        case .spark:
            put(Bit(frames: Sprite.spark, fps: 12, size: 0.85 * k, end: 1.05 * k, life: 0.36, fadeOut: 0.08))
            spray(5, 25, 155, 420 ... 640) { _ in star() }
        case .stars: spray(6, 10, 350, 460 ... 680) { _ in star() }
        case .dust:
            put(Bit(frames: Sprite.cloudDust, fps: 12, size: 0.8 * k, end: 1.1 * k, life: 0.36, fadeOut: 0.1))
            for x: CGFloat in [-1, 1] { put(Bit(frames: Sprite.puffDust, fps: 9, at: CGPoint(x: 46 * x, y: 8), speed: CGVector(dx: any(270, 400) * x, dy: any(10, 70)), drag: 4.5, size: 0.35 * k, end: 0.7 * k, life: 0.44, delay: 0.03)) }
        case .puff: put(Bit(frames: Sprite.puffDust, fps: 9, speed: CGVector(dx: any(-20, 20), dy: 60), drag: 2, angle: any(-0.4, 0.4), size: 0.5 * k, end: 0.8 * k, life: 0.44))
        case .steam:                                                                 // rises beside and behind the food, never in front of its crust
            for (i, x) in ([-66, 62, 8] as [CGFloat]).prefix(calm ? 2 : 3).enumerated() {
                put(Bit(frames: Sprite.puffWisp, fps: 4.4, at: CGPoint(x: x + any(-6, 6), y: i == 2 ? 44 : 12), speed: CGVector(dx: x * 0.4, dy: any(70, 110)), drag: 1.2, size: any(0.7, 0.85) * k, end: any(1, 1.2) * k, width: i == 1 ? -1 : 1, life: 0.9, delay: Double(i) * 0.07, fadeIn: 0.1, fadeOut: 0.5, alpha: 0.6))
            }
        case .smoke:
            for i in 0 ..< 2 { put(Bit(frames: Sprite.smoke, fps: 8, loops: true, at: CGPoint(x: any(-18, 18), y: 0), speed: CGVector(dx: any(-14, 14), dy: 130), drag: 0.8, size: 0.6 * k, end: (1.15 - 0.3 * CGFloat(i)) * k, life: 1.2, delay: Double(i) * 0.24, fadeIn: 0.12, fadeOut: 0.5)) }
        case .grease:
            put(Bit(frames: Sprite.sizzle, fps: 12, loops: true, size: 0.9 * k, life: 0.34, fadeOut: 0.1))
            spray(5, 25, 155, 260 ... 460) { drop(Sprite.dripFat, $0, 0.45, 0.8) }
        case .crumbs(let f): f.isSauce ? scatter(.drops(f), at: p, power: power, front: front) : spray(7, 15, 165, 280 ... 540) { crumb(f.crumbs, $0) }
        case .bun: spray(6, 15, 165, 240 ... 460) { crumb(Sprite.bitBun, $0) }
        case .drops(let f): spray(7, 20, 160, 260 ... 500) { drop(f.juice, $0, 0.6, 1.05) }
        case .splash:
            put(Bit(frames: Sprite.plop, fps: 11, size: k, life: 0.52, fadeOut: 0.14))
            spray(6, 45, 135, 520 ... 820) { drop(Sprite.dripWater, $0, 0.7, 1.1) }
        case .surf:
            put(Bit(frames: Sprite.splash, fps: 12, size: 0.5 * k, life: 0.56, fadeOut: 0.14))
            for i in 0 ..< (calm ? 3 : 9) {
                let side = CGFloat(i) / (calm ? 1 : 4) - 1; var bit = drop(Sprite.dripWater, i, 0.5, 1.7)
                bit.at = CGPoint(x: side * 120 + any(-14, 14), y: any(-6, 26)); bit.speed = CGVector(dx: side * any(180, 420), dy: any(560, 980)); bit.delay = time(0, 0.07); put(bit)
            }
        case .water: spray(7, 25, 155, 280 ... 580) { drop(Sprite.dripWater, $0, 0.6, 1.1) }
        case .feathers: spray(7, 10, 170, 280 ... 600) { Bit(frames: [Sprite.feather[$0 % 2]], gravity: fall * 0.16, drag: 2.6, angle: any(0, 6), spin: any(-2, 2), size: any(0.6, 1) * k, life: time(1.2, 2), fadeOut: 0.3, sway: 100 * k) }
        case .ink: spray(10, 0, 360, 280 ... 640) { drop(Sprite.dripInk, $0, 0.7, 1.4) }
        case .flakes: spray(8, 0, 360, 40 ... 160) { Bit(frames: [Sprite.flake[$0 % 2]], gravity: fall * 0.35, drag: 1, angle: any(0, 6), spin: any(-6, 6), size: any(0.5, 1) * k, life: time(0.5, 0.9), fadeOut: 0.25, sway: 40 * k) }
        case .glass: spray(7, 0, 360, 360 ... 700) { Bit(frames: [Sprite.shard[$0 % 4]], gravity: fall, angle: any(0, 6), spin: any(-12, 12), size: any(0.8, 1.15) * k, life: time(0.5, 0.8)) }
        case .gleam: for i in 0 ..< (calm ? 2 : 4) { put(Bit(frames: Sprite.gleam, fps: 11, at: CGPoint(x: any(-90, 90), y: any(-60, 60)), size: any(0.7, 1.2) * k, life: 0.36, delay: Double(i) * 0.08, fadeOut: 0.06)) }
        case .suds:
            for i in 0 ..< (calm ? 1 : 3) {
                let s = any(0.6, 1.3) * k
                put(Bit(frames: [Sprite.suds[i % 2]], at: CGPoint(x: any(-60, 60), y: any(-30, 40)), speed: CGVector(dx: any(-50, 50), dy: any(90, 190)), drag: 0.9, size: s * 0.5, end: s, life: time(0.5, 1.2), delay: Double(i) * 0.04, fadeIn: 0.05, fadeOut: 0.05, sway: 50 * k))
            }
        case .confetti:
            for i in 0 ..< (calm ? 14 : 44) {
                air.add(Bit(frames: [Sprite.confetti[i % 6]], at: CGPoint(x: any(0, window.width), y: window.height + any(10, 60)), speed: CGVector(dx: any(-30, 30), dy: any(-190, -90)), angle: any(0, 6), spin: any(-3, 3), size: any(0.55, 1) * unit, life: time(2.6, 4), delay: time(0, 1.6), fadeOut: 0.3, sway: 40, tumble: any(0.5, 1.4), z: 80), front: true)
            }
        case .impact:
            for i in 0 ..< (calm ? 5 : 9) {
                let a = (CGFloat(i) + any(0.25, 0.75)) / (calm ? 5 : 9) * 2 * .pi, far: CGFloat = i % 2 == 0 ? 1 : 0.72
                put(Bit(frames: [Sprite.streak[i % 2]], at: CGPoint(x: cos(a) * 52, y: sin(a) * 52), speed: CGVector(dx: cos(a) * 760 * far, dy: sin(a) * 760 * far), drag: 7, angle: a, size: 0.95 * far * k, end: 0.35 * k, life: 0.24, fadeOut: 0.07))
            }
        }
    }

    /// A roller breaks over a counter as wide as `wide`: foam all along the edge, and nine drops in three sizes that fly outwards in arcs. `p` = the middle of the edge.
    func breaker(at p: CGPoint, wide: CGFloat, power: CGFloat) {
        let k = unit * power, calm = isCalm
        for x: CGFloat in [-0.4, -0.14, 0.14, 0.4] { air.add(Bit(frames: Sprite.splash, fps: 12, at: CGPoint(x: p.x + x * wide, y: p.y), size: 0.55 * k, life: 0.56, delay: Double(abs(x)) * 0.12, fadeOut: 0.14), front: true) }
        for i in 0 ..< (calm ? 0 : 9) {
            let side = CGFloat(i) / 4 - 1, big = [1.05, 0.62, 0.36][(i * 2) % 3], out = side == 0 ? 0.12 : side
            air.add(Bit(frames: [Sprite.dripWater[i % 2]], at: CGPoint(x: p.x + side * 0.36 * wide + any(-12, 12), y: p.y + 14 * k), speed: CGVector(dx: out * any(300, 460) * k, dy: (760 + 420 * (1 - abs(side)) - 260 * CGFloat(big)) * k),
                        gravity: 1500 * unit, size: CGFloat(big) * 1.7 * k, life: time(0.62, 0.85), delay: time(0, 0.06), stretch: 0.35), front: true)
        }
    }
    /// One of my prank floats bursts open: glass, rope and water fly, and a little of what was inside.
    func pop(_ p: Prank, at q: CGPoint) {
        services.feel(.throw); burst(.impact, at: q, power: 1.1, inFront: true); burst(.glass, at: q, inFront: true); burst(.water, at: q, power: 1.2, inFront: true); burst(.puff, at: q, power: 1.8, inFront: true)
        if p == .ink { burst(.ink, at: q, power: 0.8, inFront: true) }
        if p == .gull { burst(.feathers, at: q, power: 0.8, inFront: true) }
    }
}

extension Food {
    /// The bits that fly when it lands hard or is grabbed.
    var crumbs: [Sprite] {
        switch self {
        case .lettuce: Sprite.bitLettuce
        case .tomato: Sprite.bitTomato
        case .onion: Sprite.bitOnion
        case .pickles: Sprite.bitPickles
        case .cheddar: Sprite.bitCheddar
        case .egg: Sprite.bitEgg
        case .patty: Sprite.bitPatty
        case .ketchup, .house, .mustard: juice
        }
    }
    /// What squirts out of it.
    var juice: [Sprite] {
        switch self {
        case .ketchup, .tomato: Sprite.dripKetchup
        case .house: Sprite.dripHouse
        case .mustard, .cheddar, .egg: Sprite.dripMustard
        case .patty: Sprite.dripFat
        case .lettuce, .onion, .pickles: Sprite.dripWater
        }
    }
}

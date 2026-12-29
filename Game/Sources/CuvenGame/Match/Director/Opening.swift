import SpriteKit

/// The flight at the start: high over the bay, down along the gull's way to the rival's shop, a look at him, and back over the water behind our own counter.
/// Only the clock of the match decides where the camera is, so it lands exactly on the bell, also when the match begins late.
struct Opening {
    typealias Shot = CameraRig.Shot
    /// Seconds of the match clock.
    static let start = -3.7
    let bay: BayFrame

    /// Moments and places of the camera. In between it runs along a smooth curve.
    /// The look in the middle is a portrait of both stars: the big wave with its number on the left, his shop on the right.
    private var keys: [(at: Double, shot: Shot)] {
        let x = Double(bay.sill.x)
        return [
            (Self.start, Shot(x: x - 420, y: 640, zoom: 0.96, roll: 0.035)),
            (-2.75, Shot(x: x - 90, y: 330, zoom: 1.12, roll: -0.022)),
            (-2.05, Self.pair(bay, closer: 0.8, aside: 0.44, up: 104)),
            (-1.3, Self.pair(bay)),
            (-0.34, Shot(x: 0, y: -10, zoom: 0.965, roll: -0.004)),
            (0, .rest),
        ]
    }
    /// Both of them in one picture. The match ends in the same frame in which it begins.
    static func pair(_ b: BayFrame, closer: Double = 0.85, aside: Double = 0.42, up: Double = 100) -> Shot {
        let w = Double(b.half.width), zoom = closer * min(1.9, w / 420); return Shot(x: Double(b.sill.x) - (b.isMirrored ? -aside : aside) * w / zoom, y: Double(b.sill.y) + up, zoom: zoom)
    }
    func shot(at clock: Double) -> Shot {
        let k = keys, at = k.map(\.at); guard clock > at[0] else { return k[0].shot }; guard clock < 0 else { return .rest }
        let i = at.lastIndex { $0 <= clock } ?? 0
        /// A curve through all values. It is flying already when the curtain opens, hardly moves during the look at the two, and ends at rest.
        func curve(_ v: [Double]) -> Double {
            func slope(_ j: Int) -> Double { j == 0 ? (v[1] - v[0]) / (at[1] - at[0]) : j == v.count - 1 ? 0 : (v[j + 1] - v[j - 1]) / (at[j + 1] - at[j - 1]) * (j == 3 ? 0.25 : 1) }
            let d = at[i + 1] - at[i], t = (clock - at[i]) / d, t2 = t * t, t3 = t2 * t
            return v[i] * (2 * t3 - 3 * t2 + 1) + slope(i) * d * (t3 - 2 * t2 + t) + v[i + 1] * (3 * t2 - 2 * t3) + slope(i + 1) * d * (t3 - t2)
        }
        return Shot(x: curve(k.map(\.shot.x)), y: curve(k.map(\.shot.y)), zoom: exp(curve(k.map { log($0.shot.zoom) })), roll: curve(k.map(\.shot.roll)))
    }
    /// Where a sheet at this depth must lie to be seen at `p` in the first picture, given in halves of the window.
    func beneath(_ p: CGPoint, depth: Double) -> CGPoint {
        let s = keys[0].shot, gap = 1 - (1 - 1 / s.zoom) * depth
        return CGPoint(x: Double(p.x * bay.half.width) * gap + s.x * depth, y: Double(p.y * bay.half.height) * gap + s.y * depth)
    }
    /// Our counter comes up from below at the end, a little too high, and settles.
    func counter(at clock: Double) -> Shot {
        let t = Ease.ramp(clock, -0.98, -0.06)
        return Shot(y: -bay.below(1.35) * (1 - Ease.back(t, 0.9)), zoom: 1 + 0.35 * (1 - Ease.out(t)))
    }
}

/// The gull has stolen a burger and shows the way with it: he passes close by the camera, then right over the nose of the sleeping wave, and eats it far away behind the shop.
final class Guide {
    let node = SKNode()
    /// One hears him eat.
    var eats: () -> Void = {}
    private let bird = Sprite.gullHover[0].node(), burger = Sprite.burgerSpin[0].node(at: CGPoint(x: 0, y: -210), scale: 0.62, z: -0.1)
    private var time = 0.0, isFed = false
    /// Seconds of the match clock: he comes, he is over the nose, he is gone. When the 3 jumps into the bubble he has just passed it.
    private static let comes = -4.4, smells = -3.05, gone = -2.05

    init() { node.isHidden = true; node.zPosition = 80; node.addChild(bird); node.addChild(burger) }
    /// `nose` = where the wave lies in the window, from its middle, in units of the bay. The number of the countdown hangs beside it: the bird keeps clear of that. For left-handers he comes from the other end, because the number hangs on the other side.
    func update(_ dt: Double, clock: Double, nose: CGPoint, half: CGSize, isMirrored: Bool) {
        time += dt; let t = Ease.ramp(clock, Self.comes, Self.gone); node.isHidden = t <= 0 || t >= 1; if clock > -1.7, clock < -1, !isFed { isFed = true; eats() }; guard !node.isHidden else { return }
        let m = (Self.smells - Self.comes) / (Self.gone - Self.comes)
        /// The smooth curve through the three places.
        func way(_ a: Double, _ b: Double, _ c: Double) -> Double { a * (t - m) * (t - 1) / m + b * t * (t - 1) / (m * (m - 1)) + c * t * (t - m) / (1 - m) }
        let s = exp(way(log(1.3), log(0.46), log(0.1))), w = Double(half.width), h = Double(half.height), out = isMirrored ? -1.0 : 1
        node.position = CGPoint(x: out * way(-w - 380, out * Double(nose.x) + 40, w * 0.8), y: way(-h * 0.05, Double(nose.y) + 150, h * 0.66) + 14 * sin(time * 9) * s)
        bird.show(Sprite.gullHover[Int(time * 9) % 2]); burger.zRotation = 0.13 * sin(time * 5.5)
        node.xScale = -s * out; node.yScale = s; node.zRotation = out * (0.06 + 0.08 * sin(time * 2.2)); node.alpha = 1 - Ease.ramp(t, 0.9, 1)
    }
}

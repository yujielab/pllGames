import SpriteKit

/// The flight at the start: high over the bay, down along the gull's way to the rival's shop, a look at him, and back over the water behind our own counter.
/// Only the clock of the match decides where the camera is, so it lands exactly on the bell, also when the match begins late.
struct Opening {
    typealias Shot = CameraRig.Shot
    /// Seconds of the match clock.
    static let start = -3.7
    let bay: BayFrame

    /// Moments and places of the camera. In between it runs along a smooth curve.
    /// The shop stays on the right side of the picture, because the big numbers of the countdown stand in the middle: his grin must not be covered.
    private var keys: [(at: Double, shot: Shot)] {
        let x = Double(bay.sill.x), y = Double(bay.sill.y), wide = Double(bay.half.width), close = min(1.9, wide / 420), aside = { (part: Double, zoom: Double) in part * wide / zoom }
        return [
            (Self.start, Shot(x: x - aside(0.52, 0.96), y: 640, zoom: 0.96, roll: 0.035)),
            (-2.75, Shot(x: x - aside(0.5, 1.12), y: 330, zoom: 1.12, roll: -0.022)),
            (-2.05, Shot(x: x - aside(0.47, close * 0.93), y: y + 104, zoom: close * 0.93, roll: 0)),
            (-1.3, Shot(x: x - aside(0.45, close), y: y + 100, zoom: close, roll: 0.008)),
            (-0.34, Shot(x: 0, y: -10, zoom: 0.965, roll: -0.004)),
            (0, .rest),
        ]
    }
    func shot(at clock: Double) -> Shot {
        let k = keys, at = k.map(\.at); guard clock > at[0] else { return k[0].shot }; guard clock < 0 else { return .rest }
        let i = at.lastIndex { $0 <= clock } ?? 0
        /// A curve through all values that starts and ends at rest and hardly moves during the look at the rival.
        func curve(_ v: [Double]) -> Double {
            func slope(_ j: Int) -> Double { j == 0 || j == v.count - 1 ? 0 : (v[j + 1] - v[j - 1]) / (at[j + 1] - at[j - 1]) * (j == 3 ? 0.25 : 1) }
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

/// Nabs the gull shows the way: he passes close by the camera, flies ahead of it and gets small.
final class Guide {
    let node = Sprite.gullFly[0].node()
    private var time = 0.0
    init() { node.isHidden = true; node.zPosition = 80 }
    func update(_ dt: Double, clock: Double, sill: CGPoint, half: CGSize) {
        time += dt; let t = Ease.ramp(clock, -3.95, -1.6); node.isHidden = t <= 0 || t >= 1; guard !node.isHidden else { return }
        let f = Sprite.gullFly, near = 1 - Ease.out(t), a = CGPoint(x: -half.width - 380, y: -half.height * 0.1), b = CGPoint(x: half.width * 0.8, y: half.height * 0.66)
        node.show(f[Int(time * 11) % f.count]); let s = 0.1 + 1.25 * near; node.alpha = 1 - Ease.ramp(t, 0.86, 1)
        node.position = CGPoint(x: Ease.mix(a.x, b.x, Ease.mix(t, Ease.out(t), 0.5)), y: Ease.mix(a.y, b.y, t) + half.height * 0.3 * sin(.pi * t) + 14 * sin(time * 9) * s)
        node.xScale = -s; node.yScale = s; node.zRotation = 0.1 + 0.12 * sin(time * 2.2)
    }
}

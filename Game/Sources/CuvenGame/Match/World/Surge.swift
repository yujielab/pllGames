import SpriteKit

/// The swell that a burp sends across the bay to one of the two shops.
final class Surge {
    /// The way from the mouth of the wave to a shop. Near is big, far is small.
    struct Trip { var from: CGPoint, to: CGPoint, start: CGFloat, end: CGFloat, duration: Double }
    let node = SKNode()
    private(set) var isOn = false
    var at: CGPoint { swell.position }
    /// The colour of the hour lies on it as on the big wave.
    var light = SKColor.white { didSet { swell.color = light; swell.colorBlendFactor = 1 } }
    private let swell = Sprite.surge[0].node()
    private var trip = Trip(from: .zero, to: .zero, start: 1, end: 1, duration: 1), time = 0.0, arrive: (() -> Void)?

    init() { node.addChild(swell); swell.isHidden = true }
    func start(_ t: Trip, arrive a: @escaping () -> Void) { trip = t; time = 0; arrive = a; isOn = true }
    func update(_ dt: Double) {
        guard isOn else { return }
        time += dt; let u = time / trip.duration; if u >= 1, let a = arrive { arrive = nil; a() }
        // going away it seems to slow down, coming closer it seems to speed up
        let t = min(1, u), s = trip.end < trip.start ? 1 - pow(1 - t, 1.6) : pow(t, 1.5), k = Ease.mix(trip.start, trip.end, s), rise = Ease.out(Ease.ramp(u, 0, 0.3)), fall = Ease.ramp(time, trip.duration, trip.duration + 0.18)
        swell.isHidden = fall >= 1; swell.show(Sprite.surge[Int(time * 11) % Sprite.surge.count])
        swell.position = CGPoint(x: Ease.mix(trip.from.x, trip.to.x, s), y: Ease.mix(trip.from.y, trip.to.y, s)); swell.alpha = (1 - fall) * min(1, u * 7)
        swell.xScale = k * (1 + 0.45 * fall); swell.yScale = k * max(0.02, rise * (1 - fall) * (1 + 0.1 * sin(time * 11)))
        if fall >= 1 { isOn = false }
    }
}

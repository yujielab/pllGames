import SpriteKit

/// The swell that one burger sends across the bay, with the burger riding on its crest.
final class Surge {
    /// The way from one shop to the other. Near is big, far is small.
    struct Trip {
        var from: CGPoint, to: CGPoint, start: CGFloat, end: CGFloat, duration: Double
        /// Seconds until the burger is in the water. `thrown` = where it leaves the hand of its cook, `flight` seconds before that (nil = somebody else shows that).
        var delay = 0.0, thrown: CGPoint?, flight = 0.24
        /// A bad burger moves nothing: it goes under with a plop.
        var isDud = false
    }
    let node = SKNode()
    private(set) var isOn = false
    private let swell = Sprite.surge[0].node(), rider = Sprite.burgerSpin[0].node(scale: 0.34)
    private var trip = Trip(from: .zero, to: .zero, start: 1, end: 1, duration: 1), time = 0.0, plop: (() -> Void)?, arrive: (() -> Void)?

    init() { rider.zPosition = -1; swell.addChild(rider); node.addChild(swell); swell.isHidden = true; swell.color = .clear }

    func start(_ t: Trip, plop p: @escaping () -> Void, arrive a: @escaping () -> Void) { trip = t; time = -t.delay; plop = p; arrive = a; isOn = true }
    func update(_ dt: Double) {
        guard isOn else { return }
        time += dt; let r = Sprite.burgerSpin; swell.isHidden = true; rider.show(r[abs(Int(time * 14)) % r.count])
        if time < 0 { toss(); return }
        if let p = plop { plop = nil; p() }
        if trip.isDud { sink(); return }
        let u = time / trip.duration; if u >= 1, let a = arrive { arrive = nil; a() }
        // going away it seems to slow down, coming closer it seems to speed up
        let t = min(1, u), s = trip.end < trip.start ? 1 - pow(1 - t, 1.9) : pow(t, 1.8), k = Ease.mix(trip.start, trip.end, s), rise = Ease.out(Ease.ramp(u, 0, 0.24)), fall = Ease.ramp(u, 1, 1.2)
        swell.isHidden = false; swell.show(Sprite.surge[Int(time * 9) % Sprite.surge.count])
        swell.position = CGPoint(x: Ease.mix(trip.from.x, trip.to.x, s), y: Ease.mix(trip.from.y, trip.to.y, s)); swell.alpha = (1 - fall) * min(1, u * 9)
        swell.xScale = k * (1 + 0.45 * fall); swell.yScale = k * max(0.02, rise * (1 - fall) * (1 + 0.1 * sin(time * 11)))
        rider.position = CGPoint(x: 30 * sin(time * 4), y: 96 + 7 * sin(time * 7)); rider.zRotation = 0.16 * sin(time * 5.2); rider.setScale(0.34)
        if fall >= 1 { stop() }
    }
    private func toss() {
        let u = 1 + time / trip.flight; guard let p = trip.thrown, u >= 0 else { return }
        let k = trip.start; swell.isHidden = false; swell.texture = nil; swell.alpha = 1; swell.setScale(k); swell.position = CGPoint(x: Ease.mix(p.x, trip.from.x, u), y: Ease.mix(p.y, trip.from.y, u) + 40 * sin(.pi * u))
        rider.position = .zero; rider.zRotation = -4 * u; rider.setScale(0.34)
    }
    private func sink() {
        let u = time / 0.9; swell.isHidden = false; swell.texture = nil; swell.setScale(trip.start); swell.position = CGPoint(x: trip.from.x, y: trip.from.y + 34 * (1 - Ease.into(u)) + 5 * sin(time * 16)); swell.alpha = 1 - Ease.ramp(u, 0.6, 1)
        rider.position = .zero; rider.zRotation = 0.3 * sin(time * 9); rider.setScale(0.34); if u >= 1 { stop() }
    }
    private func stop() { isOn = false; swell.isHidden = true }
}

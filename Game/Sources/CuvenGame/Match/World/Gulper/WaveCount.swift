import SpriteKit

/// The soap bubble at the nose of the big wave before the bell. The numbers of the countdown stand in it: it is largest exactly on the second, and with the bell it bursts. Lengths in units of the bay.
final class WaveCount {
    let node = SKNode()
    private let ball = Sprite.countBubble.node(z: 1), digits = [Sprite.digit[0].node(), Sprite.digit[0].node()]
    /// Seconds since the number has changed, and since the bubble has burst.
    private var number = 0, age = 9.0, burst = 9.0, r = 138.0
    private(set) var middle = CGPoint.zero
    /// The lesson tells a story before the bell and counts nothing.
    var isMute = false

    init() { node.isHidden = true; for n in [ball] + digits { node.addChild(n) }; for d in digits { d.isHidden = true } }

    /// How far it is from the middle to the skin, one, two, three and four seconds before the bell.
    private static let reach = [138.0, 126, 104, 58]
    /// `left` = seconds until the bell, `nose` = its nose in the bay, `side` = the way it looks. `size` = 1 as large as drawn, less beside a small wave; `sides` = between them the whole ball has to stay.
    func show(_ dt: Double, left: Double, nose: CGPoint, side: Double, size: Double, sides: ClosedRange<Double>, isCalm: Bool) {
        node.isHidden = false; burst = 9; age += dt
        let n = min(4, max(1, Int(left.rounded(.up)))), u = Ease.clamp(Double(n) - left), big = Self.reach[n - 1], next = Self.reach[max(0, n - 2)]
        r = size * Ease.mix(big, next, Ease.inOut(Ease.ramp(u, 0.45, 1))) * (isCalm ? 1 : 1 - 0.15 * sin(.pi * u))
        let skin = 1.03 * r, x = max(sides.lowerBound + skin, min(sides.upperBound - skin, nose.x + side * 0.8 * r))
        middle = CGPoint(x: x, y: nose.y + 0.62 * r); let k = r / 138, wobble = isCalm ? 0 : 0.02 * sin(left * 11); ball.position = middle; ball.show(Sprite.countBubble); ball.xScale = k * (1 + wobble); ball.yScale = k * (1 - wobble)
        if n != number { number = n; age = 0; digits[1].isHidden = digits[0].isHidden; digits[1].show(Sprite.digit[min(2, n)]); digits[0].isHidden = n > 3 || isMute; if n < 4 { digits[0].show(Sprite.digit[n - 1]) } }
        let high = 1.38 * r / 413, pops = isCalm ? 1 : age < 0.08 ? Ease.mix(0.4, 1.15, age / 0.08) : Ease.mix(1.15, 1, Ease.clamp((age - 0.08) / 0.06)), fades = isCalm ? 0.1 : 0.05
        digits[0].setScale(high * pops); digits[0].alpha = isCalm ? Ease.clamp(age / 0.1) : 1; digits[1].setScale(high); digits[1].alpha = 1 - Ease.clamp(age / fades); if age > fades { digits[1].isHidden = true }
        for d in digits { d.position = middle }
    }
    /// The bell: nothing is left of it but a crown of spray.
    func bursts() { burst = 0; for d in digits { d.isHidden = true }; ball.show(Sprite.gulperBubble[1]); ball.setScale(r / 40) }
    func update(_ dt: Double) { burst += dt; if burst > 0.09, burst < 8 { node.isHidden = true } }
}

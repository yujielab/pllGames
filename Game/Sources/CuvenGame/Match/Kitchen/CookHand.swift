import SpriteKit

/// A white glove with the spatula that comes from the lower left, does one thing to a patty and goes again.
/// Two of them serve each place, so that a quick player never sees a hand jump back.
final class CookHand {
    enum Act { case press, flip, toss }
    let node = Sprite.spatulaFlip[4].node()
    private(set) var act: Act?
    private var time = 0.0, slow = 1.0
    /// Seconds in which the three things happen. Kitchen and sounds know the same marks.
    enum Press { static let drop = 0.10, touch = 0.13, give = 0.185, smash = 0.25, lift = 0.375, end = 0.45 }
    enum Flip { static let under = 0.05, up = 0.10, slap = 0.42 }
    enum Toss { static let up = 0.07 }
    /// Out of the picture, seen from the patty.
    private static let away = CGPoint(x: -215, y: -185)

    init() { node.isHidden = true }
    var isFree: Bool { act == nil }
    /// `slow` = seconds of the kitchen per second of the drawing board.
    func start(_ a: Act, slow: Double = 1) { act = a; time = 0; self.slow = slow; node.isHidden = false }
    /// Goes at once, because the patty is gone.
    func leave() { if act == .press, time < Press.end * slow { time = Press.end * slow } }

    /// `place` = the patty.
    func update(_ dt: Double, at place: CGPoint, calm: Bool) {
        guard let a = act else { return }
        time += dt; let t = time / slow
        var p = CGPoint.zero, s = Sprite.spatulaFlip[4], size = CGSize(width: 1, height: 1), end = 0.62
        /// On a line between two points, both seen from the patty.
        func go(_ a: CGPoint, _ b: CGPoint, _ k: Double) { p = CGPoint(x: Ease.mix(a.x, b.x, k), y: Ease.mix(a.y, b.y, k)) }
        switch a {
        case .press:
            let over = CGPoint(x: 62, y: 74); end = 0.63
            if t < Press.touch { go(Self.away, over, Ease.out(Ease.ramp(t, 0.01, 0.10))); p.y += 14 * Ease.ramp(t, 0.09, Press.touch) }
            else if t < Press.give { s = Sprite.spatulaPress[0] }
            else if t < Press.smash { s = Sprite.spatulaPress[1]; let k = Ease.ramp(t, Press.give, Press.smash); size = CGSize(width: 1 - 0.05 * k, height: 1 + 0.07 * k) }
            else if t < Press.lift { s = Sprite.spatulaPress[2]; let k = t - Press.smash, q = 0.13 * exp(-k * 26) * cos(k * 70); size = CGSize(width: 1 + q, height: 1 - q); p.x = calm ? 0 : sin(k * 160) * 4 * exp(-k * 18) }
            else if t < Press.end { s = Sprite.spatulaPress[3] }
            else { go(over, Self.away, Ease.into(Ease.ramp(t, Press.end, end))) }
        case .flip:
            if t < Flip.under { s = Sprite.spatulaFlip[0]; go(CGPoint(x: -74, y: -52), CGPoint(x: -8, y: -4), Ease.out(t / Flip.under)) }
            else if t < Flip.up { s = Sprite.spatulaFlip[1]; go(CGPoint(x: 0, y: -2), CGPoint(x: 8, y: -12), Ease.ramp(t, Flip.under, Flip.up)) }
            else if t < 0.16 { s = Sprite.spatulaFlip[2] } else if t < 0.25 { s = Sprite.spatulaFlip[3] }
            else { go(.zero, Self.away, Ease.into(Ease.ramp(t, 0.27, 0.46))); end = 0.46 }
        case .toss:
            if t < 0.035 { s = Sprite.spatulaFlip[0]; go(CGPoint(x: -60, y: -42), CGPoint(x: -6, y: -4), t / 0.035) }
            else if t < Toss.up { s = Sprite.spatulaFlip[1]; go(CGPoint(x: 2, y: -2), CGPoint(x: 8, y: -14), Ease.ramp(t, 0.035, Toss.up)) }
            else if t < 0.13 { s = Sprite.spatulaFlip[2]; p = CGPoint(x: 6, y: 10) } else if t < 0.21 { s = Sprite.spatulaFlip[3]; p = CGPoint(x: 4, y: 8) }
            else { go(.zero, Self.away, Ease.into(Ease.ramp(t, 0.22, 0.4))); end = 0.4 }
        }
        node.show(s); node.position = CGPoint(x: place.x + p.x, y: place.y + p.y); node.xScale = size.width; node.yScale = size.height
        let left = end - t; node.alpha = Ease.clamp(min(left / 0.05, calm ? t / 0.08 : 1)); if left <= 0 { act = nil; node.isHidden = true }
    }
}

import CuvenCore
import SpriteKit

/// The end of every third match, for the one who has won: the other shop has gone down, only its chimney comes up again. The gull sits on it and drinks the sea with a straw.
final class GullDrinks: Gag {
    /// Long enough for the curtain to find him still there.
    let node = SKNode(), behind = SKNode(), length = 3.2
    private(set) var words: Bubble?
    private let s: Scenery, guest = Sprite.gullStraw[0].node(z: 3), place: CGPoint, size: CGFloat, isRight: Bool
    private static let up = 0.26, sucks = 0.36, full = 0.76

    init(_ sc: Scenery) {
        // beside the head of the wave, which for left-handers comes up on the other side: there his chimney has drifted out to sea. When all is calm the wave stays where the shop was: then he sits behind its back
        let isCalm = sc.table.isCalm, at = sc.shift(sc.shop, sc.table.layout.isMirrored ? -450 : 30, -84)
        s = sc; isRight = sc.table.layout.isMirrored != isCalm; let out: CGFloat = isRight ? -1 : 1; size = sc.unit * CGFloat(Scenery.far) * 1.7; place = isCalm ? CGPoint(x: sc.table.window.width * (isRight ? 0.17 : 0.83), y: at.y) : at
        behind.addChild(guest); let b = Bubble(sc.table.say(Say.Curtain.refill), size: sc.table.layout.isRegular ? 21 : 15)
        // above his brows: one has to see how good it tastes
        b.node.position = CGPoint(x: place.x - 62 * size * out, y: min(place.y + 366 * size, sc.table.window.height - b.size.height - 8)); b.node.zPosition = 9; words = b
    }
    func still() { guest.show(Sprite.gullStraw[1]); guest.position = place; guest.squash(size, 0, flipped: isRight) }

    func play(_ t: Beat) {
        let now = t.now, k = now - Self.full, up = Ease.back(Ease.clamp(now / Self.up), 1.9), bob = 4 * sin(now * 3.2)
        if t.hits(0) { s.play("gurgle", x: place.x, volume: 0.7, rate: 1.2); s.fx.burst(.splash, at: place, power: 0.8) }
        if t.hits(Self.sucks) { s.play("slurp", x: place.x) }
        if t.hits(Self.full) { words?.pop(); s.play("burp_0", x: place.x, volume: 0.7); s.table.services.feel(.burp, strength: 0.4); s.fx.burst(.water, at: s.shift(place, -60 * (isRight ? -1 : 1), 20), power: 0.5) }
        let isFull = k >= 0, draw = isFull ? 0 : Ease.ramp(now, Self.sucks, Self.full), swell = isFull ? Visitor.swing(0.26, k) + 0.012 * sin(k * 7) : -0.07 * draw + (draw > 0 ? 0.02 * sin(now * 70) : 0)
        guest.dip(Sprite.gullStraw[isFull ? 1 : 0], 1 - min(1, max(0.02, up))); guest.position = CGPoint(x: place.x, y: place.y + CGFloat(bob) * size); guest.zRotation = 0.03 * CGFloat(sin(now * 2.6)); guest.squash(size, swell - 0.5 * max(0, up - 1), flipped: isRight)
        if t.hits(length - 0.2) { words?.hide() }
    }
}

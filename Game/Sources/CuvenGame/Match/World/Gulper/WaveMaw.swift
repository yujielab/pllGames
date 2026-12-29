import SpriteKit

/// The great mouth at the end of a match. The shop of the loser stands in it: `behind` lies behind the shop, `front` before it. Both belong to the camera, which moves and hides them as it likes.
/// 0, 0 = middle of the shop's window sill; at scale 1 the mouth fits round the shop.
final class WaveMaw {
    let behind = SKNode(), front = SKNode()
    private let head = SKNode(), lip = SKNode()
    /// Where it looks.
    var gaze = CGPoint(x: 0, y: -0.9)
    var mood = WaveFace.Mood.eager { didSet { near.take(mood); far.take(mood) } }
    /// 0 = below the water, 1 = the mouth stands open. It may be opened further.
    private var up = Spring(0, frequency: 3.4, damping: 0.58), at = CGPoint.zero, size = 1.0, isCalm = false, isLeaving = false
    private let near = WaveEye(0, grown: CGSize(width: 1.8, height: 1.36)), far = WaveEye(1, grown: CGSize(width: 1.8, height: 1.36))
    private var isOn = false { didSet { head.isHidden = !isOn; lip.isHidden = !isOn } }
    /// So far it lies below the sill before it rises.
    private static let depth = 720.0

    init() {
        behind.addChild(head); front.addChild(lip); head.addChild(Sprite.gulperMaw.node()); lip.addChild(Sprite.gulperMawLip.node()); head.isHidden = true; lip.isHidden = true
        near.sit((-92, 436, 7)); far.sit((70, 446, -5)); for e in [far, near] { head.addChild(e.node); head.addChild(e.brow) }
    }
    /// It shoots up at this place, out of the water or, when a part of it is there already, from this height; `isCalm` = it only appears there.
    func rise(at p: CGPoint, scale s: Double, isCalm c: Bool, from h: Double = 0) { at = p; size = s; isCalm = c; isLeaving = false; up.value = c ? 1 : h; up.velocity = c ? 0 : 11; up.goal = 1; for n in [head, lip] { n.alpha = c ? 0 : 1 }; isOn = true }
    /// As wide as it goes.
    func gape() { if !isCalm { up.velocity += 2.6 } }
    func hide() { if isCalm { isLeaving = true } else { isOn = false } }
    /// Moves on, for example at the player.
    func move(to p: CGPoint, scale s: Double) { at = p; size = s }

    func update(_ dt: Double) {
        guard isOn else { return }
        let h = max(0, up.step(dt)), rise = min(1, h), tall = h > 1 ? 1 + 0.7 * (h - 1) : 0.8 + 0.2 * rise, look = gaze
        for n in [head, lip] { n.alpha = Ease.clamp(n.alpha + (isLeaving ? -1 : 1) * dt / 0.22); n.position = CGPoint(x: at.x, y: at.y - Self.depth * (1 - rise) * size); n.yScale = size * tall; n.xScale = size * (1.5 - 0.5 * tall) }
        for e in [near, far] { e.update(dt, look: look, lids: nil, size: 1.12, side: 1) }
        if isLeaving, head.alpha <= 0 { isOn = false }
    }
}

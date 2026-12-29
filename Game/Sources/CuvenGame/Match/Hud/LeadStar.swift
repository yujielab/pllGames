import CuvenCore
import SpriteKit

/// The star of the leader. It sits on the ring of his porthole and flies over in a high arc when the lead changes hands. That needs a clear lead: a few drops more or less change nothing.
final class LeadStar {
    let node = SKNode()
    /// It has landed at this side.
    var lands: (Side) -> Void = { _ in }
    private let picture = Sprite.starLead.node()
    private static let lead = 0.15
    /// Whose star it is, and from where it flies: from the other one, or from the middle when it is the first.
    private var side: Side?, last: Side?, flight = 1.0, time = 0.0, bounce = Spring(1, frequency: 3.6, damping: 0.25)

    init() { node.addChild(picture); picture.isHidden = true }
    private func seat(_ s: Side, _ p: HudPlan) -> CGPoint { let h = p.portholes[s == .me ? 0 : 1]; return CGPoint(x: h.at.x + (s == .me ? -41 : 41) * h.unit, y: h.at.y + 33 * h.unit) }

    /// `tide` = as far as the bar shows it: the star waits until the foam has crossed the middle.
    func update(_ dt: Double, tide: Double, middle: CGPoint, plan p: HudPlan, isCalm: Bool) {
        time += dt; let now: Side? = tide >= Self.lead ? .me : tide <= -Self.lead ? .rival : side
        if now != side, let now { last = side; side = now; flight = isCalm ? 1 : 0; if isCalm { lands(now) } }
        guard let side else { return }
        let before = flight; flight = min(1, flight + dt / 0.62); if before < 1, flight == 1 { bounce.value = 1.5; lands(side) }
        let a = last.map { seat($0, p) } ?? middle, b = seat(side, p), t = CGFloat(Ease.inOut(flight)), unit = p.portholes[0].unit, arc = sin(.pi * t), turn: CGFloat = side == .me ? 1 : -1
        picture.isHidden = false; node.position = CGPoint(x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - 52 * unit * arc)
        node.setScale(unit * (1.12 + 0.9 * arc) * CGFloat(isCalm ? 1 : bounce.step(dt))); node.zRotation = turn * (0.21 - 4 * .pi * (1 - t)) + (isCalm ? 0 : CGFloat(0.05 * sin(time * 2.3)))
    }
}

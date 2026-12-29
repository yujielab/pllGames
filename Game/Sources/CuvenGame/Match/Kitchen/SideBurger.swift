import SpriteKit

/// The burger I had begun when the golden order came. It slides off the board on its paper, stands small and in sight further back on the deck, between ticket and crane,
/// and slides home the same way when the golden one is served.
final class SideBurger {
    let node = SKNode(), paper = Sprite.napkin.node()
    /// What is on the paper, nil = nothing waits here.
    private(set) var tower: Tower?
    /// It waits, or is still on its way there.
    var isWaiting: Bool { tower != nil && !isGoingHome }
    /// Between board and deck: the board lies below it, the crane hangs above it.
    var isOnItsWay: Bool { tower != nil && (isGoingHome || age < Self.long) }
    private var isGoingHome = false, age = 0.0, was = 0.0
    /// The place on the deck and its size, seen from the board and compared with it.
    private var goal = CGPoint.zero, small = 0.4
    /// Seconds one way takes: it draws back first, then it goes.
    static let long = 0.48
    private static let back = 0.1

    init() { node.addChild(paper); node.isHidden = true }
    func layout(_ p: KitchenPlan) {
        node.position = p.board.at; node.setScale(p.board.unit); small = Double(p.aside.unit / p.board.unit)
        goal = CGPoint(x: (p.aside.at.x - p.board.at.x) / p.board.unit, y: (p.aside.at.y - p.board.at.y) / p.board.unit)
    }

    /// Off the board.
    func take(_ t: Tower) { tower = t; t.node.removeFromParent(); t.node.zPosition = 1; node.addChild(t.node); node.isHidden = false; isGoingHome = false; age = 0; was = 0 }
    /// It starts for home after `wait` seconds.
    func goHome(after wait: Double) { isGoingHome = true; age = -wait }

    /// `size` = how large the burger is on the board. True in the frame in which it has arrived, there or at home.
    func update(_ dt: Double, size: Double, calm: Bool) -> Bool {
        guard let tower else { return false }
        let old = age; age += dt; let t = min(1, max(0, age) / Self.long), k = isGoingHome ? 1 - way(t, calm) : way(t, calm)
        // whatever stands on something that starts or stops leans the other way
        if !calm { tower.shove(x: (was - k) * Double(goal.x) * 2.2) }; was = k
        let s = Ease.mix(1, small, k), flat = calm ? 0 : 0.12 * sin(.pi * min(1, max(0, age) / Self.back))
        let at = CGPoint(x: Double(goal.x) * k, y: Double(goal.y) * k + (calm ? 0 : 26 * sin(.pi * Ease.clamp(k))))
        paper.position = at; paper.setScale(s); tower.node.position = at; tower.node.zRotation = 0
        tower.node.xScale = s * size * (1 + flat * 0.5); tower.node.yScale = s * size * (1 - flat); node.alpha = calm ? abs(2 * t - 1) : 1
        guard old < Self.long, age >= Self.long else { return false }
        if isGoingHome { self.tower = nil; node.isHidden = true }
        return true
    }
    /// How far it is. Calm: it fades out here and in there.
    private func way(_ t: Double, _ calm: Bool) -> Double {
        if calm { return t < 0.5 ? 0 : 1 }
        let b = Self.back / Self.long, u = Ease.ramp(t, b, 1), w = u * u * (3 - 2 * u)
        return t < b ? -0.05 * sin(.pi / 2 * t / b) : Ease.mix(-0.05, 1, 1 - (1 - w) * (1 - w)) + 0.04 * sin(.pi * Ease.ramp(u, 0.6, 1))
    }
}

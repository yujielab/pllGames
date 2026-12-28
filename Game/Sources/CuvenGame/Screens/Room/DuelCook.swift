import SpriteKit

/// One of the two big cooks of the room, nose first. Art units; `node` belongs into the stage of the backdrop.
/// He stands on his hips below the picture: leaning, squashing and stretching turn round that point, so the nose does the acting.
final class DuelCook {
    let node = SKNode()
    let side: Side
    private(set) var chef: Chef
    /// Nobody is there yet: only a dark shape with a question mark.
    private(set) var isShape = false
    /// Distance from the place nose to nose, in art units outwards. 1000 = outside the picture.
    var distance: CGFloat = 1000 { didSet { out.goal = distance } }
    var isReady = false
    /// The phone of this player does not answer: he goes grey and leans back.
    var isAway = false
    var isCalm = false

    private let hip = SKNode(), figure: SKSpriteNode, mark = Lettering("?", size: 330, color: Palette.foam, face: .digit, outline: (Palette.ink, 16))
    private var out = Spring(1000, frequency: 2.1, damping: 0.62), lean = Spring(0, frequency: 2.6, damping: 0.34), squash = Spring(0, frequency: 3.4, damping: 0.3), duck = Spring(0, frequency: 2.6, damping: 0.5)
    private var clock = Double.random(in: 0 ... 5), blink = 2.0, tint = 0.0, change: (chef: Chef, isShape: Bool, after: Double)?
    /// Hips seen from the tip of the nose.
    private static let hips = CGPoint(x: -320, y: -610)
    /// Tips of the two noses in the approved picture.
    static func nose(_ s: Side) -> CGPoint { s == .me ? Backdrop.at(748, 480) : Backdrop.at(792, 484) }

    init(_ c: Chef, side: Side) {
        chef = c; self.side = side; figure = c.looks.duel[0].node(at: CGPoint(x: -Self.hips.x, y: -Self.hips.y))
        hip.position = Self.hips; hip.addChild(figure); node.addChild(hip); node.xScale = side == .me ? 1 : -1
        mark.node.position = CGPoint(x: 120, y: 640); mark.node.zPosition = 1; mark.node.isHidden = true; hip.addChild(mark.node)
        if side == .rival { mark.node.xScale = -1 }
    }
    /// Another cook takes the place: this one dives, the next one shoots up.
    func become(_ c: Chef, isShape shape: Bool = false, atOnce: Bool = false) {
        guard c != (change?.chef ?? chef) || shape != (change?.isShape ?? isShape) else { return }
        if atOnce { change = nil; duck.jump(to: 0); put(c, shape) } else { change = (c, shape, 0.15); duck.goal = -1; duck.velocity = -9 }
    }
    private func put(_ c: Chef, _ shape: Bool) {
        chef = c; isShape = shape; figure.show(c.looks.duel[0]); mark.node.isHidden = !shape; tint = shape ? 1 : 0; paint()
    }
    /// Runs in from outside, head down.
    func charge() { out.velocity = -5200; lean.velocity = -1.5 }
    /// Gets a knock on the nose.
    func hit(_ power: Double = 1) { lean.velocity += 2.6 * power; squash.velocity += 5 * power; out.velocity += 900 * power }
    /// Makes himself big for a moment.
    func puff() { squash.velocity -= 6; lean.velocity -= 1.2 }

    /// `push` = the noses wander together to the left (-) or right (+), in art units.
    func step(_ dt: Double, push: Double) {
        clock += dt; out.step(dt); squash.step(dt)
        if var c = change { c.after -= dt; change = c; if c.after <= 0 { change = nil; put(c.chef, c.isShape); duck.value = -1; duck.velocity = 0; duck.goal = 0; squash.velocity -= 3 } }
        duck.step(dt)
        let own = side == .me ? 1.0 : -1
        // whoever is pushed leans back; a cook who waits alone sways slowly
        lean.goal = (isAway ? 0.05 : 0) - own * push * 0.0011 + (isCalm ? 0 : sin(clock * 1.3 + own) * 0.009) + (isReady ? -0.012 : 0)
        lean.step(dt)
        let n = Self.nose(side), breath = isCalm ? 0 : sin(clock * 2.3) * 0.006, proud = isReady && !isCalm ? abs(sin(clock * 5.2)) * 0.014 : 0
        node.position = CGPoint(x: n.x + CGFloat(push - own * out.value), y: n.y + CGFloat(min(0.04, duck.value)) * 900)
        hip.zRotation = CGFloat(lean.value); hip.xScale = CGFloat(1 + squash.value * 0.16 - breath); hip.yScale = CGFloat(1 - squash.value * 0.16 + breath + proud)
        if isShape { mark.node.zRotation = CGFloat(sin(clock * 2)) * 0.07; mark.node.yScale = CGFloat(1 + abs(sin(clock * 2.6)) * 0.06) }
        else {
            blink -= dt
            if blink <= 0 { blink = figure.texture === chef.looks.duel[1].texture ? .random(in: 1.8 ... 4.2) : 0.13; figure.show(chef.looks.duel[blink < 1 ? 1 : 0]) }
            let grey = isAway ? 0.75 : 0.0; if abs(tint - grey) > 0.01 { tint += (grey - tint) * min(1, dt * 6); paint() }
        }
    }
    private func paint() {
        figure.color = isShape ? Palette.dusk : Palette.hex(0x8C86B8); figure.colorBlendFactor = CGFloat(tint); figure.alpha = isShape ? 0.62 : 1
    }
}

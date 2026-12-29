import SpriteKit

/// The breaker that rolls over the picture from right to left when the screen changes. Its front covers the window (`close`),
/// its tail gives it free again (`open`). In between it stays as long as the next screen needs, and the water keeps streaming.
/// It has its own clock: a hiccup while the next screen is built does not make it jump. Lies in window points, y up.
final class Curtain: SKNode {
    private enum Phase { case comes, closed, leaves, gone }

    /// Seconds until the window is covered, and until it is free again.
    private var comes: Double { isCalm ? 0.26 : 0.42 }
    private var leaves: Double { isCalm ? 0.3 : 0.5 }
    /// Asked for calm: the water does not roll, it fades in and out.
    var isCalm: Bool
    private var window: Window, phase: Phase, time = 0.0, unit: CGFloat = 1, last: CGFloat = 0
    /// How fast the water streams to the left, units per second, and how much of its drawing is seen.
    private var stream = 0.0, detail = 1.0
    private var covered: (() -> Void)?, done: (() -> Void)?, isWanted = false

    private let sheet = SKSpriteNode(color: Palette.sea, size: .zero), front = Sprite.curtainFront.node(z: 3), tail = Sprite.curtainTail.node(z: 3)
    private let marks = SKNode()
    /// Brush marks and bubbles: place in the window (0...1), pace, seed.
    private struct Drift { let node: SKSpriteNode, reach: CGFloat, size: CGFloat; var x: Double, y: Double; let pace: Double, seed: Double }
    private var flows: [Drift] = [], bubbles: [Drift] = [], beads: [SKSpriteNode] = []

    /// `isClosed` = the app has just started: at first it is the plain colour of the launch screen.
    init(window: Window, calm: Bool, isClosed: Bool = false) {
        self.window = window; isCalm = calm; phase = isClosed ? .closed : .gone; detail = isClosed ? 0 : 1; super.init()
        sheet.anchorPoint = .zero; for n in [sheet, marks, front, tail] as [SKNode] { addChild(n) }; marks.zPosition = 1
        for i in 0 ..< 10 { flows.append(Drift(node: Sprite.curtainFlow[i % 3].node(), reach: 330, size: 0.6 + 0.12 * CGFloat(i % 4), x: Double(i) * 0.18, y: 0.08 + 0.12 * Double((i * 3) % 8), pace: 0.8 + 0.1 * Double((i * 3) % 5), seed: Double(i) * 1.3)) }
        for i in 0 ..< 9 { bubbles.append(Drift(node: Sprite.curtainBubble[i % 2].node(z: 1), reach: 20, size: 0.7 + 0.16 * CGFloat(i % 5), x: 0.07 + 0.11 * Double(i), y: Double((i * 5) % 9) / 9, pace: 0.55 + 0.12 * Double(i % 4), seed: Double(i) * 2.1)) }
        for d in flows + bubbles { marks.addChild(d.node) }
        for i in 0 ..< 6 { let n = Sprite.curtainBead[i % 2].node(z: 4); beads.append(n); addChild(n) }
        layout(window); show()
        run(.repeatForever(.customAction(withDuration: 600) { n, t in MainActor.assumeIsolated { (n as? Curtain)?.tick(t) } }))
    }
    required init?(coder aDecoder: NSCoder) { nil }
    func layout(_ w: Window) { window = w; unit = w.height / 1000; front.setScale(unit); tail.setScale(unit); show() }

    /// The wave comes. `then` runs as soon as nothing of the old picture is seen any more.
    func close(then: @escaping () -> Void) {
        if phase == .closed { then(); return }
        covered = then; isWanted = false; phase = .comes; time = 0; stream = 2600; detail = 1; show()
    }
    /// The wave rolls on, `then` runs when it is gone. May be called while it is still coming.
    func open(then: @escaping () -> Void) { done = then; isWanted = true }

    private func tick(_ t: CGFloat) {
        let dt = min(1 / 30, max(0, Double(t - last))); last = t; time += dt
        guard phase != .gone else { return }
        stream += ((phase == .comes ? 2600 : phase == .leaves ? 1900 : 260) - stream) * min(1, dt * 5); if detail < 1, time > 0.12 { detail = min(1, detail + dt * 3) }
        for i in flows.indices { flows[i].x -= dt * stream * flows[i].pace * Double(unit) / Double(window.width); if flows[i].x < -0.4 { flows[i].x += 1.8 } }
        for i in bubbles.indices { bubbles[i].y += dt * 0.42 * bubbles[i].pace; bubbles[i].x -= dt * stream * 0.35 * Double(unit) / Double(window.width); if bubbles[i].y > 1.08 { bubbles[i].y = -0.08 }; if bubbles[i].x < -0.05 { bubbles[i].x += 1.1 } }
        switch phase {
        case .comes: if time >= comes { phase = .closed; time = 0; show(); let c = covered; covered = nil; c?(); return }
        case .closed: if isWanted, time > 0.05 { isWanted = false; phase = .leaves; time = 0 }
        case .leaves: if time >= leaves { phase = .gone; show(); let d = done; done = nil; d?(); return }
        case .gone: break
        }
        show()
    }
    /// Everything follows from phase and time, so that the window may change in the middle of it.
    private func show() {
        isHidden = phase == .gone; let w = window.width, h = window.height
        let c = Ease.clamp(time / comes), l = Ease.clamp(time / leaves), isMoving = !isCalm && (phase == .comes || phase == .leaves)
        front.isHidden = !(isMoving && phase == .comes); tail.isHidden = !(isMoving && phase == .leaves)
        alpha = !isCalm ? 1 : phase == .comes ? Ease.inOut(c) : phase == .leaves ? 1 - Ease.inOut(l) : 1
        // a breaker that rears up while it runs; its tail starts slowly and shoots away
        var left: CGFloat = 0, right = w
        if !front.isHidden {
            left = (w + 800 * unit) * (1 - pow(c, 1.12)); front.position = CGPoint(x: left, y: 14 * unit * sin(c * 7)); front.xScale = unit * (1.1 - 0.12 * c); front.yScale = unit * (0.97 + 0.05 * c)
        }
        if !tail.isHidden { right = w - (w + 990 * unit) * (0.22 * l + 0.78 * pow(l, 1.9)); tail.position = CGPoint(x: right, y: 0); tail.xScale = unit * (1 + 0.25 * l) }
        sheet.position.x = left - 1; sheet.size = CGSize(width: max(0, right - left + 2), height: h); sheet.isHidden = sheet.size.width <= 2; marks.alpha = detail
        // under the pictures of the wave a mark would be cut off by a straight line: there it is gone before it touches them
        let ahead = left - (front.isHidden ? 220 : 220 * max(0, 5 * c - 4)) * unit, behind = right + (tail.isHidden ? 60 : 60 * max(0, 1 - 8 * l)) * unit
        for d in flows { put(d, CGPoint(x: d.x * w, y: (d.y + 0.01 * sin(time * 3 + d.seed)) * h), ahead, behind) }
        for d in bubbles { put(d, CGPoint(x: (d.x + 0.012 * sin(time * 5 + d.seed)) * w, y: d.y * h), ahead, behind) }
        // drops that the lip throws ahead
        for (i, n) in beads.enumerated() {
            let t = c * 0.42 - 0.03 * Double(i), s = Double(i); n.isHidden = front.isHidden || t < 0
            n.position = CGPoint(x: left - (560 + 26 * s + (380 + 90 * s) * t) * unit, y: h - (300 - (560 - 70 * s) * t + 2300 * t * t) * unit); n.setScale(unit * (1.5 - 0.12 * CGFloat(i)))
        }
    }
    /// A mark fades before it would stick out of the water.
    private func put(_ d: Drift, _ p: CGPoint, _ left: CGFloat, _ right: CGFloat) {
        let half = d.reach * unit * d.size, room = min(p.x - half - left, right - p.x - half) / (120 * unit)
        d.node.position = p; d.node.setScale(unit * d.size); d.node.alpha = max(0, min(1, room)); d.node.isHidden = room <= 0
    }
}

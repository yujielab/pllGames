import CuvenCore
import SpriteKit

/// My two prank floats. A good burger throws its drops into them; whatever `Table.floats` says, the water rises only when the drops have arrived.
final class FloatRack {
    let node = SKNode()
    private let table: Table, floats = [PrankFloat(0), PrankFloat(1)]
    /// How full they look, and the seconds until the drops on their way have arrived.
    private var seen = [0.0, 0.0], kinds: [Prank?] = [nil, nil], drops = [0.0, 0.0], soon: [(left: Double, run: (FloatRack) -> Void)] = []
    /// How far my counter still lies below its place, see `TicketLine`.
    var lift: CGFloat = 0
    private var plan: HudPlan, thuds = 0, isGone = false
    /// Was it full, was it a good moment to throw this one, and seconds since the glass has last told so.
    private var wasFull = [false, false], wasRipe = [false, false], quiet = 9.0

    init(_ t: Table) { table = t; plan = HudPlan(t.layout, t.window); floats.forEach { node.addChild($0.node) } }
    func layout(_ p: HudPlan) { plan = p; for (i, f) in floats.enumerated() { f.layout(p.floats[i], hook: p.hooks[i], isLong: p.isLong, side: p.side) } }

    /// The middle of the glass.
    func middle(_ i: Int) -> CGPoint? { floats.indices.contains(i) && !isGone ? floats[i].middle : nil }

    func update(_ dt: Double, isCalm: Bool) {
        guard !isGone else { return }
        quiet += dt; for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; due.forEach { $0.run(self) }
        for (i, f) in floats.enumerated() {
            let t = HudPlan.dropped(i, clock: table.clock), hook = plan.hooks[i], up = (plan.window.height - plan.floats[i].at.y + 80 * plan.floats[i].unit + lift) * CGFloat(1 - (isCalm ? 1 : Ease.bounce(t)))
            if thuds == i, t > HudPlan.touch { thuds = i + 1; if table.clock < 0.3, !isCalm { f.land(); play("pick_1", 0.4, rate: 0.9 + 0.1 * Double(i)) } }
            f.node.isHidden = t <= 0; f.node.alpha = isCalm ? CGFloat(t) : 1; fill(i, f, CGPoint(x: hook.x, y: hook.y + up), dt, isCalm)
        }
    }
    private func fill(_ i: Int, _ f: PrankFloat, _ hook: CGPoint, _ dt: Double, _ isCalm: Bool) {
        // behind the lid nothing happens any more: no drops, no glow, no bell
        let s = table.floats[i], isOver = table.arePranksOver, to = isOver ? seen[i] : s.isFull ? 1 : s.fill; if isOver { drops[i] = 0 }; if s.kind != kinds[i] { kinds[i] = s.kind; seen[i] = to; drops[i] = 0 }
        if to < seen[i] || table.clock < 1 || isCalm { seen[i] = to }
        if to > seen[i] + 0.005, drops[i] == 0 { drops[i] = 0.62; pour(i, count: s.isFull ? 5 : 3) }
        if drops[i] > 0 { drops[i] -= dt; if drops[i] <= 0 { drops[i] = 0; seen[i] = to; f.splash(); play("drop_wet", 0.25, rate: 1.5) } }
        let isFull = isOver ? wasFull[i] : s.isFull && seen[i] >= to - 0.005; wasFull[i] = isFull; let isRipe = isFull && table.isRipe(s.kind); if isRipe, !wasRipe[i], quiet > 3 { quiet = 0; play("float_full", 0.35, rate: 1.4) }; wasRipe[i] = isRipe
        f.update(dt, Float2(s.kind, fill: s.fill, isFull: isFull), fill: seen[i], at: hook, isShield: table.isShieldTime, isRipe: isRipe, isOver: isOver, isCalm: isCalm)
    }
    private func pour(_ i: Int, count: Int) {
        let from = table.point(.burgerTop), to = floats[i].middle, u = plan.bar.unit
        for k in 0 ..< count { after(0.07 * Double(k)) { $0.table.fx.fly(Sprite.drop[k % 3].node(scale: u * 2.2), from: CGPoint(x: from.x + 14 * CGFloat(k - 1), y: from.y + 20), to: to, height: (110 + 24 * CGFloat(k)) * u, duration: 0.42, shrink: 0.7) } }
    }

    // MARK: What happens to them

    func isFull(_ i: Int) -> Bool { table.floats.indices.contains(i) && table.floats[i].isFull }
    func press(_ i: Int, _ on: Bool) { guard isFull(i), floats.indices.contains(i) else { return }; floats[i].press(on); if on { play("ui_tap", 0.4) } }
    func rattle(_ i: Int) { if floats.indices.contains(i) { floats[i].rattle() } }
    /// It has become full: when the last drop is in, it rings. Not any more when the pranks have been closed in the meantime.
    func ring(_ i: Int) { let t = table.isCalm ? 0.19 : 0.62; after(t - 0.19) { if !$0.table.arePranksOver { $0.table.services.feel(.floatFull) } }; after(t) { rack in guard rack.floats.indices.contains(i), !rack.table.arePranksOver else { return }; rack.floats[i].cheer(); rack.play("float_full") } }
    /// It has been sent across the bay.
    func empty(_ i: Int) { guard floats.indices.contains(i) else { return }; floats[i].press(false); floats[i].turnRound(); table.fx.burst(.splash, at: floats[i].middle, power: 0.8, inFront: true) }
    /// The last ten seconds: nothing can be thrown any more. The lids fall, and once it stands above them why; whoever knocks on one hears wood and reads it again.
    func close() { play("drop_soft", 0.9, rate: 0.7); floats.forEach { $0.rattle() }; after(0.2) { $0.tellClosed(over: ($0.floats[0].middle.x + $0.floats[1].middle.x) / 2, for: 1.7) } }
    func knock(_ i: Int) { guard floats.indices.contains(i) else { return }; floats[i].rattle(); play("drop_soft", 0.5, rate: 1.15); tellClosed(over: (floats[0].middle.x + floats[1].middle.x) / 2, for: 1.2) }
    private static let closed = Phrase("恶作剧收摊！", "Pranks closed!")
    private func tellClosed(over x: CGFloat, for seconds: Double) { let f = plan.floats[0]; table.fx.note(table.say(Self.closed), at: CGPoint(x: x, y: f.at.y + 100 * f.unit + 8), hold: seconds, isNews: true) }
    /// The counter has been shaken.
    func shake(_ v: Double) { floats.forEach { $0.push(v) } }
    /// The first wave after the final bell tears them off.
    func leave(_ loose: LooseThings) {
        isGone = true; let u: CGFloat = plan.isRegular ? 1 : 0.7
        for (i, f) in floats.enumerated() { loose.add(f.node, speed: CGVector(dx: -plan.side * (760 + 190 * CGFloat(i)) * u, dy: (430 + 150 * CGFloat(i)) * u), spin: plan.side * (5 + 2 * CGFloat(i)), fall: 1400 * u) }
    }
    private func after(_ s: Double, _ run: @escaping (FloatRack) -> Void) { soon.append((s, run)) }
    private func play(_ s: String, _ volume: Double = 1, rate: Double = 1) { table.services.play(s, volume: volume, rate: rate, pan: 0) }
}

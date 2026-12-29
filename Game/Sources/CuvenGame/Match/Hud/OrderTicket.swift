import CuvenCore
import SpriteKit

extension Food {
    /// Flat and easy to tell apart, for the order ticket.
    var mini: Sprite {
        switch self {
        case .lettuce: .miniLettuce
        case .tomato: .miniTomato
        case .onion: .miniOnion
        case .pickles: .miniPickles
        case .cheddar: .miniCheddar
        case .egg: .miniEgg
        case .ketchup: .miniKetchup
        case .house: .miniHouse
        case .mustard: .miniMustard
        case .patty: .miniPatty
        }
    }
}

/// One order on paper, held by its pegs. The rows are read from the bottom up, exactly like the burger on the board. The same ticket is small while it waits and grows when its turn comes.
/// Origin = middle of the upper edge, in points.
final class OrderTicket {
    let node = SKNode(), order: Order
    private(set) var isGold: Bool, size = CGSize.zero
    private enum Mark { case none, right, wrong }
    private let swing = SKNode(), paper = SKNode(), sheet = SKSpriteNode(texture: nil, size: .zero), rows: [SKSpriteNode], marks: [SKSpriteNode], arrow = Sprite.arrow.node(z: 6), pegs = [Sprite.peg.node(z: 8), Sprite.peg.node(z: 8)]
    private var open: CGFloat = -1, heights: [CGFloat] = [], row: CGFloat = 1, tall: CGFloat = 1, markX: CGFloat = 0, markSize: CGFloat = 1
    private var states: [Mark], pops: [Spring], pointer = Spring(0, frequency: 3.4, damping: 0.55), isPointing = false, point = Spring(0, frequency: 3.4, damping: 0.45)
    private var time = Double.random(in: 0 ... 9), sway = Spring(0, frequency: 1.15, damping: 0.13), hop = Spring(0, frequency: 3, damping: 0.22), bite = [Spring(1, frequency: 4, damping: 0.3), Spring(0, frequency: 4, damping: 0.3)]
    private var missing: (row: Int, left: Double)?, cheer: Double?, turning: Double?

    init(_ o: Order, gold: Bool) {
        order = o; isGold = gold
        rows = ([.miniBunBottom] + o.layers.map(\.mini) + [.miniBunTop]).enumerated().map { $1.node(z: 1 + CGFloat($0) * 0.1) }
        marks = rows.map { _ in Sprite.tick.node(z: 5) }; states = rows.map { _ in .none }; pops = rows.map { _ in Spring(0, frequency: 4, damping: 0.32) }
        sheet.anchorPoint = .zero; node.addChild(swing); swing.addChild(paper); paper.addChild(sheet); show()
        rows.forEach { swing.addChild($0) }; marks.forEach { $0.isHidden = true; swing.addChild($0) }; arrow.isHidden = true; swing.addChild(arrow); pegs.forEach { swing.addChild($0) }
    }
    private var sprite: Sprite { isGold ? .ticketGold : .ticket }
    private func show() { sheet.setScale(1); sheet.texture = sprite.texture; sheet.size = sprite.size }

    // MARK: Paper

    /// Height of the paper that this order needs at a width, `most` at the most.
    func length(width w: CGFloat, most: CGFloat, open o: CGFloat) -> CGFloat { let e = edges(w, o); return min(most, e.head + e.foot + CGFloat(rows.count) * 44 * pictures(w, o)) }
    /// Room above the top bun, for the pegs or the golden star, and below the lower one.
    private func edges(_ w: CGFloat, _ o: CGFloat) -> (head: CGFloat, foot: CGFloat) { ((isGold ? 90 : 38 + 4 * o) * w / 236, (22 + 6 * o) * w / 236) }
    /// Points per unit of the small pictures: they get narrower when ticks and arrow need the place beside them.
    private func pictures(_ w: CGFloat, _ o: CGFloat) -> CGFloat { w * (0.72 - 0.1 * o) / 110 }

    /// `open` = 1 for the ticket I work on, 0 for one that waits.
    func place(_ s: CGSize, open o: CGFloat) {
        guard s != size || o != open else { return }
        size = s; open = o; let k = s.width / 236, e = edges(s.width, o), step = (s.height - e.head - e.foot) / CGFloat(rows.count); row = pictures(s.width, o)
        paper.setScale(k); stretch(236, s.height / k); tall = row * max(0.66, min(1.14, step / (row * 37))); markX = s.width * 0.375; markSize = min(s.width * 0.19, step * 1.04) / 38
        heights = rows.indices.map { -s.height + e.foot + step * (CGFloat($0) + 0.5) }
        for (i, r) in rows.enumerated() { r.xScale = row; r.yScale = tall; r.position = CGPoint(x: s.width * (0.025 - 0.095 * o), y: heights[i]) }
        for (i, m) in marks.enumerated() { m.position = CGPoint(x: markX, y: heights[i]); if !m.isHidden { m.setScale(markSize) } }
        for (i, p) in pegs.enumerated() { p.position = CGPoint(x: (i == 0 ? -0.25 : 0.25) * s.width * o, y: 0) }
        if !isPointing { pointer.jump(to: Double(heights[min(1, heights.count - 1)])) }
    }
    /// The edges of the sheet keep their size; the golden one keeps the whole strip with star and waves.
    private func stretch(_ w: CGFloat, _ h: CGFloat) {
        let s = sprite, side: CGFloat = isGold ? 48 : 40, top: CGFloat = isGold ? 104 : 40, base = CGSize(width: 236, height: 392), left = s.anchor.x * s.width - base.width / 2, low = s.anchor.y * s.height - base.height
        sheet.centerRect = CGRect(x: (left + side) / s.width, y: (low + side) / s.height, width: (base.width - 2 * side) / s.width, height: (base.height - side - top) / s.height)
        sheet.xScale = (s.width + w - base.width) / s.width; sheet.yScale = (s.height + h - base.height) / s.height; sheet.position = CGPoint(x: -w / 2 - left, y: -h - low)
    }

    // MARK: What happens to it

    func flutter(_ v: Double) { sway.velocity += v }
    func jump(_ v: Double = 1) { hop.velocity += 14 * v }
    /// Pulled at its lower edge.
    func stretch(_ a: Double) { swing.yScale = CGFloat(1 + a); swing.xScale = CGFloat(1 - 0.5 * a) }
    /// The pegs bite, one after the other.
    func snap() { for i in bite.indices { bite[i].value = i == 0 ? 0.6 : 0; bite[i].velocity = 10 } }
    /// The pegs fly open. The ticket is free now.
    func unclip() { pegs.forEach { $0.isHidden = true } }
    func miss(_ i: Int) { missing = (i, 1.7); hop.velocity += 6 }
    /// Somebody else has got the gold: the ticket turns round and is plain paper.
    func lose() { if isGold { turning = 0 } }

    var tilt: CGFloat { swing.zRotation }
    /// The middle of a row in the coordinates of the ticket.
    func spot(_ i: Int) -> CGPoint { heights.indices.contains(i) ? CGPoint(x: 0, y: heights[i]) : .zero }

    /// `kitchen` = the board with the burger, for the ticket I work on.
    func update(_ dt: Double, kitchen k: Kitchen?, wind: Double, isCalm: Bool) {
        time += dt; sway.goal = wind; sway.step(dt); hop.step(dt)
        swing.zRotation = isCalm ? 0 : CGFloat(0.05 * sway.value + 0.008 * sin(time * 1.3)); swing.xScale = isCalm ? 1 : CGFloat(1 + 0.05 * hop.value); swing.yScale = isCalm ? 1 : CGFloat(1 - 0.05 * hop.value)
        if let t = turning { turn(t, dt, isCalm) }
        for (i, p) in pegs.enumerated() { let to: Double = i == 0 || open > 0.98 ? 1 : 0; bite[i].goal = to; let s = CGFloat(isCalm ? to : max(0, bite[i].step(dt))) * size.width / 236 * 1.2; p.setScale(s) }
        blink(dt); if let k { compare(k, dt, isCalm) } else { arrow.isHidden = true }
        for i in marks.indices where !(pops[i].settled && pops[i].goal == (states[i] == .none ? 0 : 1)) {
            pops[i].goal = states[i] == .none ? 0 : 1; let s = CGFloat(max(0, isCalm ? pops[i].goal : pops[i].step(dt))); if isCalm { pops[i].jump(to: pops[i].goal) }
            marks[i].isHidden = s < 0.03; marks[i].setScale(markSize * s)
        }
    }
    private func turn(_ t: Double, _ dt: Double, _ isCalm: Bool) {
        let now = t + dt; turning = now >= 0.44 ? nil : now
        if t < 0.22, now >= 0.22 { isGold = false; show(); let s = size, o = open; size = .zero; place(s, open: o) }
        if !isCalm { swing.xScale *= CGFloat(max(0.04, abs(cos(.pi * min(1, now / 0.44))))) }
    }
    /// A row that is still missing jumps out of the paper three times.
    private func blink(_ dt: Double) {
        guard var m = missing, rows.indices.contains(m.row) else { return }
        m.left -= dt; missing = m.left > 0 ? m : nil; let s = CGFloat(m.left > 0 ? abs(sin((1.7 - m.left) / 1.7 * 3 * .pi)) : 0), r = rows[m.row]
        r.xScale = row * (1 + 0.24 * s); r.yScale = tall * (1 + 0.45 * s); r.zRotation = 0.1 * s * (Int(m.left * 1.76) % 2 == 0 ? 1 : -1); r.zPosition = 1 + CGFloat(m.row) * 0.1 + (s > 0.02 ? 3 : 0)
    }
    /// Ticks for what lies right, a cross for what does not, the arrow at what comes next.
    private func compare(_ k: Kitchen, _ dt: Double, _ isCalm: Bool) {
        let done = k.done, isWrong = k.layers.last?.isRight == false, isComplete = done >= order.size && !isWrong
        for i in marks.indices {
            let new: Mark = i == 0 || i <= done && i <= order.size || isComplete ? .right : isWrong && i == min(done + 1, order.size + 1) ? .wrong : .none
            guard new != states[i] else { continue }
            let old = states[i]; states[i] = new; if new == .none { continue }
            marks[i].show(new == .right ? .tick : .cross); pops[i].value = old == .none ? 0.15 : 0.6; pops[i].velocity = i == 0 ? 6 : 16
            if i > 0 { hop.velocity += new == .right ? 5 : 3; if new == .wrong { sway.velocity += 26 } }
        }
        if isComplete, cheer == nil { cheer = 0 } else if !isComplete { cheer = nil }
        if let c = cheer { let now = c + dt; for i in marks.indices where c < Double(i) * 0.05 + 0.1 && now >= Double(i) * 0.05 + 0.1 { pops[i].velocity += 13 }; cheer = now }
        isPointing = !isWrong && !isComplete; point.goal = isPointing ? 1 : 0; let s = isCalm ? point.goal : max(0, point.step(dt)), nudge = isCalm ? 0 : max(0, sin(time * 5.2)) * 0.03 + (missing == nil ? 0 : 0.03 * abs(sin(time * 12)))
        pointer.goal = Double(heights[min(rows.count - 1, done + 1)]); if isCalm { pointer.jump(to: pointer.goal) } else { pointer.step(dt) }
        arrow.isHidden = s < 0.03; arrow.setScale(markSize * CGFloat(s)); arrow.position = CGPoint(x: markX - size.width * CGFloat(nudge), y: CGFloat(pointer.value))
    }
}

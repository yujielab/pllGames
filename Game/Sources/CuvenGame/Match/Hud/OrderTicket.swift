import CuvenCore
import SpriteKit

/// One order on paper, held by its pegs. The rows are read from the bottom up, exactly like the burger on the board. The same ticket is small while it waits and grows when its turn comes.
/// Origin = middle of the upper edge, in points.
final class OrderTicket {
    let node = SKNode(), order: Order
    private(set) var isGold: Bool, size = CGSize.zero
    private let swing = SKNode(), paper = SKNode(), sheet = SKSpriteNode(texture: nil, size: .zero), shadow = SKSpriteNode(texture: nil, size: .zero), rows: [OrderRow], band = Sprite.ticketBand.node(z: 0.6), arrow = Sprite.arrow.node(z: 6), pegs = [Sprite.peg.node(z: 8), Sprite.peg.node(z: 8)]
    private var open: CGFloat = -1, seen: CGFloat = 0, heights: [CGFloat] = [], step: CGFloat = 1, markX: CGFloat = 0, markSize: CGFloat = 1, bandAt: CGFloat = 0
    private var pointer = Spring(0, frequency: 3.6, damping: 0.5), point = Spring(0, frequency: 3.4, damping: 0.45), isPointing = false, isMoved = false
    private var time = Double.random(in: 0 ... 9), sway = Spring(0, frequency: 1.15, damping: 0.13), hop = Spring(0, frequency: 3, damping: 0.22), pull = 0.0
    private var bite = [Spring(1, frequency: 4, damping: 0.3), Spring(0, frequency: 4, damping: 0.3)], isFree = false, cheer: Double?, turning: Double?

    init(_ o: Order, gold: Bool) {
        let low = OrderRow(.miniBunBottom, .doneBunBottom, 0), top = OrderRow(.miniBunTop, .doneBunTop, o.size + 1)
        order = o; isGold = gold; rows = [low] + o.layers.enumerated().map { OrderRow($1.mini, $1.done, $0 + 1, label: $1.label) } + [top]
        sheet.anchorPoint = .zero; shadow.anchorPoint = .zero; shadow.color = Shade.day; shadow.colorBlendFactor = 1; shadow.alpha = Shade.alpha; shadow.zPosition = -0.5; node.addChild(swing); swing.addChild(paper); paper.addChild(shadow); paper.addChild(sheet); show()
        band.isHidden = true; arrow.isHidden = true; for n in [band, arrow] + pegs + rows.flatMap(\.nodes) { swing.addChild(n) }
    }
    private var sprite: Sprite { isGold ? .ticketGold : .ticket }
    private func show() { for (n, t) in [(sheet, sprite), (shadow, sprite.cast ?? sprite)] { n.setScale(1); n.texture = t.texture; n.size = sprite.size } }

    // MARK: Paper

    /// Height of the paper that this order needs at a width, `most` at the most.
    func length(width w: CGFloat, most: CGFloat, open o: CGFloat) -> CGFloat { let e = edges(w, o); return min(most, e.head + e.foot + CGFloat(rows.count) * 46 * pictures(w, o)) }
    /// Room above the top bun, for the pegs or the golden star, and below the lower one.
    private func edges(_ w: CGFloat, _ o: CGFloat) -> (head: CGFloat, foot: CGFloat) { ((isGold ? 90 : 34 + 6 * o) * w / 236, (22 + 6 * o) * w / 236) }
    /// Points per unit of the small pictures: they get narrower when ticks and arrow need the place beside them.
    private func pictures(_ w: CGFloat, _ o: CGFloat) -> CGFloat { w * (0.72 - 0.11 * o) / 110 }

    /// `open` = 1 for the ticket I work on, 0 for one that waits. `hidden` = points on the inner side that lie behind the big ticket, `side` = where that is.
    func place(_ s: CGSize, open o: CGFloat, hidden: CGFloat = 0, side: CGFloat = 1) {
        guard s != size || o != open || hidden != seen else { return }
        size = s; open = o; seen = hidden; let k = s.width / 236, e = edges(s.width, o), clear = max(0, hidden - s.width * 0.1), narrow = min(1, (s.width - clear - 6) / (s.width * 0.72)), pic = pictures(s.width, o) * (1 + (narrow - 1) * (1 - o)), aside = -side * clear / 2 * (1 - o)
        step = (s.height - e.head - e.foot) / CGFloat(rows.count); paper.setScale(k); stretch(236, s.height / k)
        let tall = pic * max(0.62, min(1.14, step / (pic * 37))); markX = s.width * 0.37; markSize = min(s.width * 0.21, step * 1.1) / 60; bandAt = s.width * 0.03
        heights = rows.indices.map { -s.height + e.foot + step * (CGFloat($0) + 0.5) }; band.xScale = s.width * 0.93 / 240; band.yScale = min(step * 1.5, s.width * 0.3) / 62
        for (i, r) in rows.enumerated() {
            // a sauce makes room for the label of its bottle
            let y = heights[i], x = aside + s.width * (0.025 - 0.105 * o), hasLabel = r.label != nil
            r.place(CGPoint(x: hasLabel ? x + s.width * 0.06 : x, y: y), wide: hasLabel ? pic * 0.82 : pic, tall: tall, markAt: CGPoint(x: markX, y: y), labelAt: CGPoint(x: aside * 1.2 - s.width * 0.355, y: y), markSize: markSize)
        }
        for (i, p) in pegs.enumerated() { p.position = CGPoint(x: i == 0 ? aside * 0.8 - 0.25 * s.width * o : 0.25 * s.width * o, y: 4 * k * 2.4) }
        if !isPointing { pointer.jump(to: Double(heights[min(1, heights.count - 1)])) }
    }
    /// The rows are somewhere else in a new window: the arrow is there at once, also while the match stands still.
    func jumps() { isMoved = true }
    /// The edges of the sheet keep their size; the golden one keeps the whole strip with star and waves.
    private func stretch(_ w: CGFloat, _ h: CGFloat) {
        let s = sprite, side: CGFloat = isGold ? 48 : 40, top: CGFloat = isGold ? 104 : 40, base = CGSize(width: 236, height: 392), left = s.anchor.x * s.width - base.width / 2, low = s.anchor.y * s.height - base.height
        sheet.centerRect = CGRect(x: (left + side) / s.width, y: (low + side) / s.height, width: (base.width - 2 * side) / s.width, height: (base.height - side - top) / s.height)
        sheet.xScale = Slices.stretch((s.width + w - base.width) / s.width); sheet.yScale = Slices.stretch((s.height + h - base.height) / s.height); sheet.position = CGPoint(x: -w / 2 - left, y: -h - low)
        shadow.centerRect = sheet.centerRect; shadow.xScale = sheet.xScale; shadow.yScale = sheet.yScale; let k = max(0.1, paper.xScale); shadow.position = CGPoint(x: sheet.position.x + 0.7 * Shade.shift.x / k, y: sheet.position.y + 0.7 * Shade.shift.y / k)
    }

    // MARK: What happens to it

    func flutter(_ v: Double) { sway.velocity += v }
    func jump(_ v: Double = 1) { hop.velocity += 14 * v }
    /// Pulled at its lower edge, 0...1.
    func pull(_ a: Double) { pull = a }
    /// The paper hangs rolled up at its peg (0) and runs down (1).
    func unroll(_ a: Double) { node.yScale = CGFloat(max(0.03, a)) }
    /// The pegs bite, one after the other.
    func snap() { for i in bite.indices { bite[i].value = i == 0 ? 0.6 : 0; bite[i].velocity = 10 } }
    /// The pegs fly open. The ticket is free now.
    func unclip() { isFree = true; pegs.forEach { $0.isHidden = true } }
    /// The line that comes next hops: here it goes on.
    func hint() { rows.first { $0.isNext }?.hop() }
    func miss(_ i: Int) { guard rows.indices.contains(i) else { return }; rows[i].miss(); hop.velocity += 6 }
    /// Somebody else has got the gold: the ticket turns round and is plain paper.
    func lose() { if isGold { turning = 0 } }

    /// `kitchen` = the board with the burger, for the ticket I work on.
    func update(_ dt: Double, kitchen k: Kitchen?, wind: Double, isCalm: Bool) {
        time += dt; sway.goal = wind; sway.step(dt); hop.step(dt)
        swing.zRotation = isCalm ? 0 : CGFloat(0.05 * sway.value + 0.008 * sin(time * 1.3)); swing.xScale = isCalm ? 1 : CGFloat(1 + 0.05 * hop.value - 0.04 * pull); swing.yScale = isCalm ? 1 : CGFloat(1 - 0.05 * hop.value + 0.08 * pull)
        if let t = turning { turn(t, dt, isCalm) }
        for (i, p) in pegs.enumerated() where !isFree { let to: Double = i == 0 || open > 0.98 ? 1 : 0; bite[i].goal = to; let s = CGFloat(isCalm ? to : max(0, bite[i].step(dt))) * size.width / 236 * (1.42 - 0.3 * open); p.setScale(s) }
        if let k { compare(k, dt, isCalm) } else { point.jump(to: 0); band.isHidden = true; arrow.isHidden = true; rows.forEach { $0.isNext = false } }
        rows.forEach { $0.update(dt, time: time, isCalm: isCalm) }
    }
    private func turn(_ t: Double, _ dt: Double, _ isCalm: Bool) {
        let now = t + dt; turning = now >= 0.44 ? nil : now
        if t < 0.22, now >= 0.22 { isGold = false; show(); let s = size, o = open, h = seen; size = .zero; place(s, open: o, hidden: h) }
        if !isCalm { swing.xScale *= CGFloat(max(0.04, abs(cos(.pi * min(1, now / 0.44))))) }
    }
    /// How well every layer lies, a cross where the right one is missing, band and arrow at what comes next.
    private func compare(_ k: Kitchen, _ dt: Double, _ isCalm: Bool) {
        let marks = k.marks, done = k.done, isWrong = marks.last == .wrong, isComplete = done >= order.size && !isWrong
        isPointing = !isWrong && !isComplete; let next = min(rows.count - 1, done + 1)
        for (i, r) in rows.enumerated() {
            let m = i > 0 && i <= marks.count ? marks[i - 1] : nil; r.isNext = isPointing && i == next
            if r.set(m, done: i == 0 || i <= done || isComplete), let m { hop.velocity += m == .gold ? 7 : m == .good ? 5 : 3; if m == .wrong { sway.velocity += 26 } else if m == .flaw { sway.velocity -= 9 } }
        }
        if isComplete, cheer == nil { cheer = 0 } else if !isComplete { cheer = nil }
        if let c = cheer { let now = c + dt; for i in rows.indices where c < Double(i) * 0.05 + 0.1 && now >= Double(i) * 0.05 + 0.1 { rows[i].cheer() }; cheer = now }
        point.goal = isPointing ? 1 : 0; pointer.goal = Double(heights[next]); if isMoved { isMoved = false; pointer.jump(to: pointer.goal) }; if isCalm { point.jump(to: point.goal); pointer.jump(to: pointer.goal) } else { point.step(dt); pointer.step(dt) }
        let s = CGFloat(max(0, point.value)), y = CGFloat(pointer.value), nudge = isCalm ? 0 : CGFloat(max(0, sin(time * 5.2))) * 0.03
        band.isHidden = s < 0.03; band.xScale = size.width * 0.93 / 240 * min(1.04, s); band.position = CGPoint(x: bandAt - size.width * 0.465 * (1 - min(1, s)), y: y)
        arrow.isHidden = s < 0.03; arrow.setScale(markSize * 1.5 * s); arrow.position = CGPoint(x: markX - size.width * nudge, y: y)
    }
}

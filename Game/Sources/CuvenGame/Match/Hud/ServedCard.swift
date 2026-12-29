import CuvenCore
import SpriteKit

extension Kitchen.Mark {
    /// The crayon mark: a gold star with a tick, a green tick, a shaky orange one, a red cross. Four shapes, so that nobody needs the colours.
    var picture: Sprite { switch self { case .gold: .markGold; case .good: .markGood; case .flaw: .markFlaw; case .wrong: .markWrong } }
}

/// What a burger was worth, in the frame of the ding and above the bell, where eye and finger are anyway: a slip with the points from 0 to 100 and with what has cost them, and below it the word of praise.
/// Slip, word and bell stand one above the other and none covers another. Nothing is played there, so all can be read in peace.
final class ServedCard {
    /// Lies above the bursts of the effects.
    let node = SKNode()
    private var word: Praise?, card: SKNode?, stars: [SKNode] = [], age = 0.0, unit: CGFloat = 1
    /// How long the slip stays; the word makes room for the burp of the wave a moment earlier.
    static let slip = 1.1
    private static let starAt = [0.1, 0.18, 0.26]
    private static let passable = Phrase("还行！", "Not bad!")
    /// What a superb burger is called: the first three without a worse one in between have a word each, then they are counted, and exactly the sixth gets the highest praise of all.
    private static func praise(_ n: Int) -> Phrase {
        switch n { case ...1: Say.Match.superb; case 2: Phrase("绝了！", "Amazing!"); case 3: Phrase("香哭了！", "Mouth-watering!"); case 6: Phrase("鲜掉眉毛！", "Eye-popping!"); default: Phrase("连着 \(n) 个！", "\(n) in a row!") }
    }

    func show(_ s: Kitchen.Served, plan p: HudPlan, name reach: CGFloat, in t: Table) {
        clear()
        let (praise, look): (Phrase, Effects.Shout) = switch s.grade { case .superb: (Self.praise(t.streak.me), .great); case .good: (s.quality < 85 ? Self.passable : Say.Match.good, .good); case .fair: (Say.Match.fair, .good); case .oops: (Say.Match.oops, .bad) }
        let (n, wide) = paper(s, t.kitchen.rules.quality), text = t.say(praise), high: CGFloat = 92, beside = Self.after(reach, p.praise[0], p), over = t.isLesson ? Self.trim(p.praise[1], p) : p.praise[1]
        // beside his shop or beside the bar, and the slip may also hang beside the bar when the word stands beside the shop: the largest word wins
        var best: (word: Praise, room: CGRect, shelf: CGRect, unit: CGFloat)?
        for (room, shelf) in [(beside, beside), (beside, over), (over, over)] {
            let u = min(p.isRegular ? 0.64 : 0.4, shelf.width / (wide + 8)), w = Praise(text, look, in: CGSize(width: room.width, height: min(room.maxY, shelf.maxY - high * u - 2) - room.minY), unit: t.fx.unit); if w.scale > (best?.word.scale ?? 0) * 1.02 { best = (w, room, shelf, u) }
        }
        guard let (w, room, shelf, u) = best else { return }
        unit = u; age = 0; card = n; let at = CGPoint(x: min(max(p.bell.x, room.minX + w.width / 2), room.maxX - w.width / 2), y: room.minY + w.below), half = wide * u / 2 + 3
        n.position = CGPoint(x: min(max(at.x, shelf.minX + half), shelf.maxX - half), y: at.y + w.above + 2 + high * u / 2); n.zPosition = 5; n.isHidden = true; node.addChild(n)
        guard !t.fx.shouts.isOrdering else { return }                                                    // somebody has to do something at once: that word goes first
        word = w; w.node.position = at; node.addChild(w.node); if look == .great, !t.isCalm { t.fx.burst(.stars, at: at, power: 1.2, inFront: true) }
    }

    // MARK: The slip

    /// A long name reaches further than his shop: the word begins behind it.
    private static func after(_ reach: CGFloat, _ r: CGRect, _ p: HudPlan) -> CGRect {
        let end = p.portholes[1].at.x + p.side * (reach + 5); guard p.side > 0 ? end > r.minX : end < r.maxX, r.width > 130 else { return r }
        return p.side > 0 ? CGRect(x: end, y: r.minY, width: max(110, r.maxX - end), height: r.height) : CGRect(x: r.minX, y: r.minY, width: max(110, end - r.minX), height: r.height)
    }
    /// In the lesson the sign "Skip" hangs in the upper corner: word and slip end in front of it.
    private static func trim(_ r: CGRect, _ p: HudPlan) -> CGRect {
        let w = p.window, wide: CGFloat = p.isRegular ? 116 : 96
        if p.side < 0 { let x = max(r.minX, w.free.minX + wide); return CGRect(x: x, y: r.minY, width: max(40, r.maxX - x), height: r.height) }
        return CGRect(x: r.minX, y: r.minY, width: max(40, min(r.maxX, w.free.maxX - wide) - r.minX), height: r.height)
    }
    /// What was not right with one layer. `share` = how much of its own points it has lost, 0...1: from half of them on it was bad.
    private struct Fault { let picture: Sprite, label: Sprite?, share: Double, cost: Double }
    private static func faults(_ s: Kitchen.Served, _ q: Rules.Quality) -> [Fault] {
        let beefs = Double(max(1, s.layers.count { $0.food == .patty })), rest = Double(max(1, s.layers.count { $0.food != .patty })), wrong = s.layers.count { !$0.isRight }
        var all = s.layers.map { l -> Fault in
            guard l.isRight else { return Fault(picture: l.food.mini, label: l.food.label, share: 1, cost: Double(q.mistake)) }
            if let b = l.beef { let share = Double(b.loss) / Double(max(1, q.donenessLoss)); return Fault(picture: b.look == .pale ? .costPale : b.look == .dark ? .costDark : .miniPatty, label: nil, share: share, cost: Double(b.loss) / beefs) }
            let share = l.food.isSauce ? 1 - l.amount : min(1, max(0, (abs(l.offset) - Double(q.neatFree)) / Double(max(1, q.neatZero - q.neatFree)))); return Fault(picture: l.food.mini, label: l.food.label, share: share, cost: share * Double(q.neatLoss) / rest)
        }
        if s.mistakes > wrong, let r = s.reason { all.append(Fault(picture: r.food.mini, label: r.food.label, share: 1, cost: Double(q.mistake * (s.mistakes - wrong)))) }
        return Array(all.filter { $0.cost >= 0.5 }.sorted { $0.cost > $1.cost }.prefix(s.quality < 50 ? 3 : s.quality < 90 ? 1 : 0))
    }
    /// The number, and behind it the layers that have cost the most: a red cross for a bad one, a shaky orange line for a little. From 90 points on only the number; a hundred is a feast, golden paper and three stars.
    private func paper(_ s: Kitchen.Served, _ q: Rules.Quality) -> (SKNode, CGFloat) {
        let isFull = s.quality >= 100, n = SKNode(), color = switch s.grade { case .superb: isFull ? Palette.navy : Palette.hex(0x9C5400); case .good: Palette.hex(0x24752E); case .fair: Palette.navy; case .oops: Palette.hex(0xB3261E) }
        let number = Lettering("\(s.quality)", size: 54, color: color, face: .digit), faults = Self.faults(s, q), step: CGFloat = faults.count > 1 ? 74 : 92, art: CGFloat = isFull ? 96 : step * CGFloat(faults.count)
        let wide = 22 + number.width + (art > 0 ? 16 + art : 0) + 22, k: CGFloat = 0.62, board = Slices.card(width: wide / k, height: 84 / k); board.setScale(k); n.addChild(board); if isFull, let paper = board.children.first as? SKSpriteNode { paper.color = Palette.yellow; paper.colorBlendFactor = 0.6 }
        number.node.zPosition = 1; number.node.position.x = -wide / 2 + 22 + number.width / 2; n.addChild(number.node); let x = wide / 2 - 22 - art
        if isFull { stars = [-1, 0, 1].map { i in let o = Sprite.iconStar.node(at: CGPoint(x: x + 48 + 30 * i, y: 3 - 5 * abs(i)), scale: 0.5, z: 2 + (i == 0 ? 0.5 : 0)); o.zRotation = -0.26 * i; o.isHidden = true; n.addChild(o); return o } }
        for (i, f) in faults.enumerated() {
            let size = (step - 10) / f.picture.width, m = CGPoint(x: x + step * (CGFloat(i) + 0.5), y: -6), z = 2 + CGFloat(i) * 3; n.addChild(f.picture.node(at: m, scale: size, z: z)); if let l = f.label { n.addChild(l.node(at: CGPoint(x: m.x - step * 0.36, y: 14), scale: 0.5, z: z + 1)) }
            n.addChild((f.share >= 0.5 ? Sprite.markWrong : .markFlaw).node(at: CGPoint(x: m.x + step * 0.3, y: 14), scale: 0.72, z: z + 2))
        }
        return (n, wide)
    }
    func clear() { word?.node.removeFromParent(); word = nil; card?.removeFromParent(); card = nil; stars = [] }

    /// `star` = one of the three stars of a hundred points lands, 0...2.
    func update(_ dt: Double, isCalm: Bool, star: (Int) -> Void) {
        if let w = word, !w.step(dt, isCalm: isCalm) { w.node.removeFromParent(); word = nil }
        guard let c = card else { return }
        let before = age; age += dt; let out = Ease.ramp(age, Self.slip - 0.12, Self.slip); c.isHidden = false; if out >= 1 { clear(); return }
        c.setScale(unit * CGFloat(isCalm ? 1 : max(0.02, Ease.back(Ease.ramp(age, 0, 0.2), 1.2) * (1 - Ease.into(out))))); c.alpha = isCalm ? CGFloat(min(age * 10, 1 - out)) : 1; c.zRotation = isCalm ? 0 : CGFloat(0.012 + 0.03 * sin(age * 7) * exp(-age * 5))
        for (i, s) in stars.enumerated() { let a = Self.starAt[i]; s.isHidden = age < a; s.setScale(0.5 * CGFloat(isCalm ? 1 : max(0.02, Ease.back(Ease.ramp(age, a, a + 0.14), 3.4)))); if before < a, age >= a { star(i) } }
    }
}

import CuvenCore
import SpriteKit

extension Kitchen.Mark {
    /// The crayon mark: a gold star with a tick, a green tick, a shaky orange one, a red cross. Four shapes, so that nobody needs the colours.
    var picture: Sprite { switch self { case .gold: .markGold; case .good: .markGood; case .flaw: .markFlaw; case .wrong: .markWrong } }
}

/// What a burger was worth, in the frame of the ding and right above the bell, where eye and finger are anyway: the word of praise in its burst and, in front of its lower corner, a slip with the points from 0 to 100 and with what has cost the most of them.
/// Nothing is played there, so both can be read in peace.
final class ServedCard {
    /// Lies above the bursts of the effects.
    let node = SKNode()
    private var card: SKNode?, stars: [SKNode] = [], age = 0.0, unit: CGFloat = 1
    /// The word makes room for the burp of the wave, the slip stays a moment longer.
    private static let word = 0.62, slip = 1.1, starAt = [0.1, 0.18, 0.26]
    /// What a superb burger is called: the first three without a worse one in between have a word each, then they are counted, and exactly the sixth gets the highest praise of all.
    private static func praise(_ n: Int) -> Phrase {
        switch n { case ...1: Say.Match.superb; case 2: Phrase("绝了！", "Amazing!"); case 3: Phrase("香哭了！", "Mouth-watering!"); case 6: Phrase("鲜掉眉毛！", "Eye-popping!"); default: Phrase("连着 \(n) 个！", "\(n) in a row!") }
    }

    func show(_ s: Kitchen.Served, plan p: HudPlan, in t: Table) {
        clear()
        let (word, look): (Phrase, Effects.Shout) = switch s.grade { case .superb: (Self.praise(t.streak.me), .great); case .good: (Say.Match.good, .good); case .fair: (Say.Match.fair, .good); case .oops: (Say.Match.oops, .bad) }
        let text = t.say(word), at = t.fx.shout(text, at: p.bell, look, hold: Self.word, rooms: p.praise), room = p.praise.first { $0.insetBy(dx: -1, dy: -1).contains(at) } ?? p.praise[0], (burst, foot) = Self.size(text, in: room, unit: t.fx.unit)
        unit = min(0.74, max(p.isRegular ? 0.58 : 0.4, burst.height * 0.36 / 84)); let (n, wide) = slip(s), half = CGSize(width: wide * unit / 2 + 3, height: 46 * unit)
        n.position = CGPoint(x: min(max(at.x + max(0.41 * burst.width, 0.24 * burst.width + half.width) * p.side, p.window.safe.left + half.width), p.window.width - p.window.safe.right - half.width), y: at.y - foot - half.height + 3); n.isHidden = true; node.addChild(n); card = n; age = 0
    }
    /// How large the burst of a drawn word comes out in a free room, as `ShoutedWord` fits it in, and how far below its middle the letters end: the slip may cover rays, never a letter.
    private static func size(_ s: String, in room: CGRect, unit u: CGFloat) -> (CGSize, foot: CGFloat) {
        guard let d = DrawnWord.of(s) else { return (CGSize(width: room.width * 0.8, height: room.height * 0.8), room.height * 0.26) }
        let p = d.plate.pictures[0], w = max(p.width, d.picture.width), h = max(p.height, d.picture.height), k = min(max(d.size * u, d.least), room.width / w, room.height / h); return (CGSize(width: w * k, height: h * k), (d.picture.height / 2 - d.plate.middle.y) * k)
    }
    /// A hundred points are a feast: golden paper and three stars.
    private func slip(_ s: Kitchen.Served) -> (SKNode, CGFloat) {
        let isTop = s.grade == .superb, isFull = s.quality >= 100, n = SKNode(), color = isFull ? Palette.navy : isTop ? Palette.hex(0x9C5400) : s.grade == .good ? Palette.hex(0x24752E) : s.grade == .fair ? Palette.navy : Palette.hex(0xB3261E)
        let number = Lettering("\(s.quality)", size: 54, color: color, face: .digit), why = isTop ? nil : s.reason, food = why?.food.mini, art: CGFloat = isFull ? 96 : isTop ? 58 : food.map { $0.width * 0.72 + 16 } ?? 0
        let wide = 22 + number.width + (art > 0 ? 18 + art : 0) + 22, k: CGFloat = 0.62, board = Slices.card(width: wide / k, height: 84 / k); board.setScale(k); n.addChild(board); if isFull, let paper = board.children.first as? SKSpriteNode { paper.color = Palette.yellow; paper.colorBlendFactor = 0.6 }
        number.node.zPosition = 1; number.node.position.x = -wide / 2 + 22 + number.width / 2; n.addChild(number.node); let x = wide / 2 - 22 - art
        if isFull { stars = [-1, 0, 1].map { i in let o = Sprite.iconStar.node(at: CGPoint(x: x + 48 + 30 * i, y: 3 - 5 * abs(i)), scale: 0.5, z: 2 + (i == 0 ? 0.5 : 0)); o.zRotation = -0.26 * i; o.isHidden = true; n.addChild(o); return o } }
        else if isTop { n.addChild(Sprite.markGold.node(at: CGPoint(x: x + 29, y: 2), scale: 1, z: 2)) }
        if let why, let food {
            n.addChild(food.node(at: CGPoint(x: x + food.width * 0.36, y: -8), scale: 0.72, z: 2)); n.addChild(why.mark.picture.node(at: CGPoint(x: x + art - 14, y: 16), scale: 0.76, z: 4))
            if let l = why.food.label { n.addChild(l.node(at: CGPoint(x: x + 8, y: 14), scale: 0.62, z: 3)) }
        }
        return (n, wide)
    }
    func clear() { card?.removeFromParent(); card = nil; stars = [] }

    /// `star` = one of the three stars of a hundred points lands, 0...2.
    func update(_ dt: Double, isCalm: Bool, star: (Int) -> Void) {
        guard let c = card else { return }
        let before = age; age += dt; let out = Ease.ramp(age, Self.slip - 0.12, Self.slip); c.isHidden = false; if out >= 1 { clear(); return }
        c.setScale(unit * CGFloat(isCalm ? 1 : max(0.02, Ease.back(Ease.ramp(age, 0, 0.2), 2.6) * (1 - Ease.into(out))))); c.alpha = isCalm ? CGFloat(min(age * 10, 1 - out)) : 1; c.zRotation = isCalm ? 0 : CGFloat(0.05 + 0.03 * sin(age * 7) * exp(-age * 2))
        for (i, s) in stars.enumerated() { let a = Self.starAt[i]; s.isHidden = age < a; s.setScale(0.5 * CGFloat(isCalm ? 1 : max(0.02, Ease.back(Ease.ramp(age, a, a + 0.14), 3.4)))); if before < a, age >= a { star(i) } }
    }
}

import CuvenCore
import SpriteKit

/// One strength of the computer as a card: who it is, how many stars he has, what he says about it, and the board with the strength.
/// The whole card is the button; under the finger the board goes flat and the head in the porthole laughs at you.
final class RivalCard: Button {
    let skill: PracticeNetwork.Skill, chef: Chef
    private let frame0 = Slices.card(width: 420, height: 300), porthole: Porthole, stars: [SKSpriteNode], sign: Plate, who: String, line: String
    private var words: [Lettering] = [], deal: Deal, flag: StartFlag?
    /// Height of the stars when the name has two lines, and whether it has.
    private var low = 0.0
    private(set) var isLong = false
    /// He knows that he is next: he laughs out of his porthole again and again, until somebody takes him at his word.
    private let isWaiting: Bool
    private var untilLaugh = 0.6, isLaughing = false

    /// `number` = 0, 1, 2 from the left, as many stars as that and one more. `flag` = words on a paper flag that is stuck into the card as soon as it lies there.
    init(_ number: Int, _ skill: PracticeNetwork.Skill, _ strength: String, _ look: Plate.Look, _ c: Chef, line: String, flag: String?, isWaiting: Bool = false, services: any Services, action: @escaping @MainActor () -> Void) {
        self.skill = skill; chef = c; self.line = line; self.isWaiting = isWaiting; who = services.say(c.name); porthole = Porthole(c); deal = Deal(after: 0.36 + 0.08 * Double(number), number: number)
        stars = (0 ..< 3).map { ($0 <= number ? Sprite.iconStar : .iconStarOff).node(z: 2) }
        sign = Plate(strength, look, width: 160, height: 48); sign.zPosition = 3; porthole.node.zPosition = 3
        let face = SKNode(); [frame0, porthole.node, sign].forEach { face.addChild($0) }; stars.forEach { face.addChild($0) }
        super.init(face, area: .zero, label: "\(strength). \(who), \(number + 1)/3. \(line)", action: action)
        give = 0.04; alpha = 0; if let flag { let f = StartFlag(flag); f.node.zPosition = 6; face.addChild(f.node); self.flag = f }
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// `isTall` = the porthole stands above the name, for narrow cards; otherwise beside it.
    func resize(_ w: CGFloat, _ h: CGFloat, _ g: CGFloat, isTall: Bool) {
        area = CGRect(x: -w / 2, y: -h / 2, width: w, height: h); frame0.setScale(0.4 * g); frame0.resize(width: w / (0.4 * g), height: h / (0.4 * g))
        words.forEach { $0.node.removeFromParent() }
        let ring = isTall ? 45 * g : min(46 * g, w * 0.235), x = isTall ? 0 : -w / 2 + 11 * g + ring, y = h / 2 - 12 * g - ring, left = isTall ? -w / 2 + 12 * g : x + ring + 5 * g, room = w / 2 - 8 * g - left, middle = isTall ? 0 : left + room / 2
        porthole.node.setScale(ring / 57); porthole.node.position = CGPoint(x: x, y: y)
        // Beside the porthole a long name goes into two lines, one word below the other; the stars follow.
        let hasTwoWords = who.contains(" ") && !isTall, title = Lettering(who, size: 20 * g, color: Palette.navy, maxWidth: hasTwoWords ? nil : room, wrap: hasTwoWords ? room : nil), tall = title.height; isLong = title.lineCount > 1; low = y - 21.8 * g
        let under = isTall ? y - ring - 8 * g : y + tall / 2 + 11 * g; title.node.position = CGPoint(x: middle, y: hasTwoWords ? under : under - tall / 2)
        for (i, s) in stars.enumerated() { s.setScale(0.27 * g); s.position = CGPoint(x: middle + (CGFloat(i) - 1) * 22 * g, y: under - tall - 15 * g) }
        sign.resize(width: w - 22 * g, height: 48 * g); sign.position.y = -h / 2 + 12 * g + 24 * g
        let says = Lettering(line, size: 15 * g, color: Palette.brown, face: .text, wrap: w - 18 * g), top = isTall ? under - tall - 25 * g : y - ring - 3 * g, bottom = -h / 2 + 62 * g
        says.node.position.y = (top + bottom + says.height) / 2; words = [title, says]
        for l in words { l.node.zPosition = 2; face.addChild(l.node) }
        flag?.node.position = CGPoint(x: -w / 2 + 16 * g, y: h / 2 - 5 * g); flag?.zoom = 0.44 * g
    }
    /// The stars of the three are there to be compared: they stand on one line as soon as one of the names needs two.
    func lower() { stars.forEach { $0.position.y = low } }
    override func pressed(_ on: Bool) { sign.isDown = on; porthole.show(on ? chef.looks.happy : chef.looks.calm) }
    /// True in the frame in which it is dealt onto the paper.
    func update(_ dt: Double, calm: Bool) -> Bool { let hit = deal.step(dt, calm: calm); deal.apply(to: self); porthole.update(dt, calm: calm); if deal.isDown { flag?.update(dt, calm: calm); laugh(dt) }; return hit }
    private func laugh(_ dt: Double) {
        guard isWaiting, !sign.isDown else { return }
        untilLaugh -= dt; guard untilLaugh <= 0 else { return }
        isLaughing.toggle(); untilLaugh = isLaughing ? 0.9 : 1.5; porthole.show(isLaughing ? chef.looks.happy : chef.looks.calm)
    }
}

/// The paper flag on a cocktail stick: it is stuck into something from above, trembles and flies in the wind. Units: art units, origin = where it sticks.
final class StartFlag {
    let node = SKNode()
    var zoom: CGFloat = 1
    private let cloth = SKNode()
    private var drop = Spring(1, frequency: 3.2, damping: 0.5), bend = Spring(0, frequency: 3.6, damping: 0.13), wait = 0.24, clock = 0.0

    init(_ text: String) {
        let word = Lettering(text, size: 34, color: Palette.navy, face: .hand, maxWidth: 150)
        word.node.position = CGPoint(x: 94, y: 83); word.node.zPosition = 1; word.node.zRotation = -0.012
        node.addChild(cloth); cloth.addChild(Sprite.startFlag.node()); cloth.addChild(word.node); node.isHidden = true
    }
    func update(_ dt: Double, calm: Bool) {
        wait -= dt; guard wait <= 0 else { return }
        if node.isHidden { node.isHidden = false; bend.velocity = 5; if calm { drop.jump(to: 0) } }
        clock += dt; drop.goal = 0; drop.step(dt); bend.goal = calm ? 0 : 0.03 * sin(clock * 2.3) + 0.018 * sin(clock * 3.9 + 1); bend.step(dt)
        cloth.position.y = drop.value * 150; cloth.zRotation = calm ? 0 : bend.value; node.setScale(zoom)
        // The wind pulls the paper long and lets it go again.
        cloth.xScale = calm ? 1 : 1 + 0.03 * sin(clock * 4.1); node.alpha = Ease.clamp((1 - drop.value) * 5)
    }
}

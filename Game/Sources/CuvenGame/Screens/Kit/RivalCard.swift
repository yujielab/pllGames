import CuvenCore
import SpriteKit

/// One strength of the computer as a card: who it is, how many stars he has, what he says about it, and the board with the strength.
/// The whole card is the button; under the finger the board goes flat and the head in the porthole laughs at you.
final class RivalCard: Button {
    let skill: PracticeNetwork.Skill, chef: Chef
    private let frame0 = Slices.card(width: 420, height: 300), porthole: Porthole, stars: [SKSpriteNode], sign: SignButton, who: String, line: String
    private var words: [Lettering] = [], deal: Deal

    /// `number` = 0, 1, 2 from the left, as many stars as that and one more.
    init(_ number: Int, _ skill: PracticeNetwork.Skill, _ strength: String, _ look: SignButton.Look, _ c: Chef, line: String, services: any Services, action: @escaping @MainActor () -> Void) {
        self.skill = skill; chef = c; self.line = line; who = services.say(c.name); porthole = Porthole(c); deal = Deal(after: 0.36 + 0.08 * Double(number), number: number)
        stars = (0 ..< 3).map { let s = Sprite.iconStar.node(z: 2); s.color = Palette.hex(0xD9C39A); s.colorBlendFactor = $0 <= number ? 0 : 1; s.alpha = $0 <= number ? 1 : 0.45; return s }
        sign = SignButton(strength, look) {}; sign.isListening = false; sign.isAccessibilityElement = false; sign.zPosition = 3; porthole.node.zPosition = 3
        let face = SKNode(); [frame0, porthole.node, sign].forEach { face.addChild($0) }; stars.forEach { face.addChild($0) }
        super.init(face, area: .zero, label: "\(strength). \(who), \(number + 1)/3. \(line)", action: action)
        give = 0.04; alpha = 0
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// `isTall` = the porthole stands above the name, for narrow cards; otherwise beside it.
    func resize(_ w: CGFloat, _ h: CGFloat, _ g: CGFloat, isTall: Bool) {
        area = CGRect(x: -w / 2, y: -h / 2, width: w, height: h); frame0.setScale(0.4 * g); frame0.resize(width: w / (0.4 * g), height: h / (0.4 * g))
        words.forEach { $0.node.removeFromParent() }
        let ring = isTall ? 45 * g : min(46 * g, w * 0.235), x = isTall ? 0 : -w / 2 + 11 * g + ring, y = h / 2 - 12 * g - ring, left = isTall ? -w / 2 + 12 * g : x + ring + 5 * g, room = w / 2 - 8 * g - left, middle = isTall ? 0 : left + room / 2
        porthole.node.setScale(ring / 57); porthole.node.position = CGPoint(x: x, y: y)
        // Beside the porthole a long name goes into two lines, one word below the other; the stars follow.
        let hasTwoWords = who.contains(" ") && !isTall, title = Lettering(who, size: 20 * g, color: Palette.navy, maxWidth: hasTwoWords ? nil : room, wrap: hasTwoWords ? room : nil), tall = title.height
        let under = isTall ? y - ring - 8 * g : y + tall / 2 + 11 * g; title.node.position = CGPoint(x: middle, y: hasTwoWords ? under : under - tall / 2)
        for (i, s) in stars.enumerated() { s.setScale(0.27 * g); s.position = CGPoint(x: middle + (CGFloat(i) - 1) * 22 * g, y: under - tall - 15 * g) }
        sign.resize(width: w - 22 * g, height: 48 * g); sign.position.y = -h / 2 + 12 * g + 24 * g
        let says = Lettering(line, size: 15 * g, color: Palette.brown, face: .text, wrap: w - 18 * g), top = isTall ? under - tall - 25 * g : y - ring - 3 * g, bottom = -h / 2 + 62 * g
        says.node.position.y = (top + bottom + says.height) / 2; words = [title, says]
        for l in words { l.node.zPosition = 2; face.addChild(l.node) }
    }
    override func pressed(_ on: Bool) { sign.press(on); porthole.show(on ? chef.looks.happy : chef.looks.calm) }
    /// True in the frame in which it is dealt onto the paper.
    func update(_ dt: Double, calm: Bool) -> Bool { let hit = deal.step(dt, calm: calm); deal.apply(to: self); porthole.update(dt, calm: calm); return hit }
}

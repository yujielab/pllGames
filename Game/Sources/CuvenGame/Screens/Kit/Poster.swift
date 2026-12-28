import CuvenCore
import SpriteKit

/// The poster of one cook on the roster. It hangs from its nails and swings when touched; the chosen one glows, is larger and never quite still.
/// Units: art units, origin = the middle between the two nails.
final class Poster: Button {
    let chef: Chef
    private let hang = SKNode(), glow = Sprite.posterGlow.node(), tilt: Double, calm: Bool
    private var swing: Spring, size = Spring(1, frequency: 2.8, damping: 0.42), light = Spring(0, frequency: 1.6, damping: 0.8), drop = Spring(1, frequency: 1.9, damping: 0.5), clock: Double, wait = 0.0
    private var stamps: [SKNode] = []
    var isChosen = false { didSet { size.goal = isChosen ? 1.07 : 0.985; light.goal = isChosen ? 1 : 0 } }

    init(_ c: Chef, tilt: Double, services: any Services, calm: Bool, action: @escaping @MainActor () -> Void) {
        chef = c; self.tilt = tilt; self.calm = calm; swing = Spring(tilt, frequency: 0.85, damping: 0.13); clock = Double(c.rawValue) * 1.7
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: CGRect(x: -168, y: -704, width: 332, height: 726), label: services.say(c.name) + ". " + services.say(c.role), action: action)
        sound = "ui_page"
        let name = services.say(c.name), isLatin = name.utf8.allSatisfy { $0 < 128 }
        let band = Lettering(name, size: isLatin ? 58 : 66, color: Palette.foam, face: isLatin ? .digit : .sign, outline: (Palette.ink, 5), shadow: (Palette.hex(0x1B1530, 0.7), CGVector(dx: 3, dy: -5)), maxWidth: 270)
        let ink = [Chef.cuven: 0x17355E, .keel: 0x1B4F9C, .granny: 0x0E5F63, .cook: 0xA32A3C][c] ?? 0x17355E
        let role = Lettering(services.say(c.role), size: 36, color: Palette.hex(UInt32(ink)), maxWidth: 280), story = Lettering(services.say(c.story), size: 27, color: Palette.brown, face: .text, maxWidth: 292, wrap: 400)
        band.node.position = CGPoint(x: 0, y: -489); role.node.position = CGPoint(x: 0, y: -574); story.node.position = CGPoint(x: 0, y: -602)
        hang.addChild(glow); hang.addChild(c.looks.poster.node(z: 1)); for n in [band.node, role.node, story.node] { n.zPosition = 2; hang.addChild(n) }
        glow.alpha = 0
    }
    required init?(coder aDecoder: NSCoder) { nil }

    func enter(after s: Double) { wait = s }
    override func pressed(_ on: Bool) { let side = finger.x < 0 ? -1.0 : 1.0; if !calm { swing.velocity += (on ? -0.5 : 1.3) * side } }
    /// Chosen: it swings, and if the finger hit the middle it swings anyway.
    func cheer() { if !calm { swing.velocity += finger.x < 0 ? -1.4 : 1.4 }; size.velocity = 2.2 }

    /// A rubber stamp comes down on the picture: my choice (red), my friend's choice (green).
    func stamp(_ text: String?, mine: Bool) {
        let name = mine ? "mine" : "friend"
        guard let text else { hang.childNode(withName: name)?.run(.sequence([.group([.fadeOut(withDuration: 0.16), .scale(to: 1.25, duration: 0.16)]), .removeFromParent()])); return }
        guard hang.childNode(withName: name) == nil else { return }
        let n = SKNode(); n.name = name; n.zPosition = 5; n.position = CGPoint(x: mine ? -40 : 52, y: mine ? -86 : -176); n.zRotation = mine ? 0.14 : -0.1
        let word = Lettering(text, size: 40, color: Palette.hex(mine ? 0xC9232E : 0x1F8A43), maxWidth: 176), back = SKSpriteNode(color: Palette.hex(0xFFF9EA, 0.86), size: CGSize(width: 200, height: 60)); word.node.zPosition = 2
        n.addChild(back); n.addChild((mine ? Sprite.stampRed : .stampReady).node(z: 1)); n.addChild(word.node); hang.addChild(n)
        n.setScale(2.1); n.alpha = 0; n.run(.group([.fadeIn(withDuration: 0.08), .sequence([SKAction.scale(to: 0.94, duration: 0.13).eased(Ease.into), SKAction.scale(to: 1, duration: 0.2).eased { Ease.back($0, 3) }])]))
    }
    func update(_ dt: Double) {
        if wait > 0 { wait -= dt; isHidden = true; return }
        isHidden = false; clock += dt; drop.goal = 0; if calm { drop.jump(to: 0) }
        drop.step(dt); size.step(dt); light.step(dt)
        swing.goal = tilt + (calm ? 0 : (isChosen ? 0.016 : 0.006) * sin(clock * (isChosen ? 2.1 : 1.2))); swing.step(dt)
        hang.zRotation = swing.value; hang.position.y = drop.value * 1300; hang.setScale(size.value + (isChosen && !calm ? 0.007 * sin(clock * 4.2) : 0))
        glow.alpha = max(0, light.value) * (calm ? 1 : 0.86 + 0.14 * sin(clock * 3.1))
    }
}

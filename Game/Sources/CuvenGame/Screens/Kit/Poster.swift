import CuvenCore
import SpriteKit

/// The poster of one cook on the roster. It hangs from its nails and swings when touched; the chosen one glows, is larger and never quite still.
/// Units: art units, origin = the middle between the two nails.
final class Poster: Button {
    let chef: Chef
    /// Beside the mouth, where words come out, and the side to which the balloon goes: names and faces of the speaker stay free.
    private var mouth: CGPoint { switch chef { case .cuven: CGPoint(x: 124, y: -330); case .cook: CGPoint(x: 116, y: -300); case .keel: CGPoint(x: 126, y: -344); case .granny: CGPoint(x: -116, y: -318) } }
    var side: CGFloat { chef == .granny ? -1 : 1 }
    /// Tells when it hangs on its nails.
    final var landed: (@MainActor () -> Void)?
    private let hang = SKNode(), glow = Sprite.posterGlow.node(), tilt: Double, services: any Services
    private var calm: Bool { services.reduceMotion }
    private var swing: Spring, size = Spring(1, frequency: 2.6, damping: 0.4), light = Spring(0, frequency: 1.6, damping: 0.8), stretch = Spring(0, frequency: 3.4, damping: 0.3)
    private var clock: Double, wait = 0.0, fall = 1.0, talk = 0.0
    var isChosen = false { didSet { size.goal = isChosen ? 1.05 : 0.985; light.goal = isChosen ? 1 : 0 } }

    init(_ c: Chef, tilt: Double, services: any Services, action: @escaping @MainActor () -> Void) {
        chef = c; self.tilt = tilt; self.services = services; swing = Spring(tilt, frequency: 0.82, damping: 0.12); clock = Double(c.rawValue) * 1.7
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: CGRect(x: -166, y: -704, width: 330, height: 726), label: services.say(c.name) + ". " + services.say(c.role), action: action)
        sound = nil; give = 0.03
        let (ink, rim): (UInt32, UInt32) = switch c { case .cuven: (0x17355E, 0x111E4A); case .keel: (0x1B4F9C, 0x0F3468); case .granny: (0x0E5F63, 0x06494C); case .cook: (0xA32A3C, 0x7E1B2B) }
        let band = Lettering(services.say(c.name), size: 66, color: Palette.foam, outline: (Palette.hex(rim), 4), shadow: (Palette.hex(rim), CGVector(dx: 4, dy: -6)), maxWidth: 268)
        let role = Lettering(services.say(c.role), size: 40, color: Palette.hex(ink), face: .hand, maxWidth: 280), story = Lettering(services.say(c.story), size: 34, color: Palette.brown, face: .text, maxWidth: 296)
        band.node.position = CGPoint(x: 0, y: -489); role.node.position = CGPoint(x: 0, y: -574); story.node.position = CGPoint(x: 0, y: -641)
        hang.addChild(glow); hang.addChild(c.looks.poster.node(z: 1)); for n in [band.node, role.node, story.node] { n.zPosition = 2; hang.addChild(n) }
        glow.alpha = 0; isHidden = true
    }
    required init?(coder aDecoder: NSCoder) { nil }

    func enter(after s: Double) { wait = s }
    /// The mouth in the coordinates of another node; the balloon follows it while the poster swings.
    func mouth(in n: SKNode) -> CGPoint { n.convert(mouth, from: hang) }
    /// The side under the finger gives way at once.
    override func pressed(_ on: Bool) { let side = finger.x < 0 ? -1.0 : 1.0; if !calm { swing.value -= on ? 0.012 * side : 0; swing.velocity += (on ? -0.25 : 0.5) * side } }
    /// A push from the side that was touched and a hop towards the player.
    func cheer() { size.velocity = calm ? 0 : 1.2; if !calm { swing.velocity += finger.x < 0 ? -0.3 : 0.3 } }
    /// Trembles while the cook speaks.
    func speak() { talk = calm ? 0 : 0.7 }

    /// A rubber stamp comes down on the picture: my choice red, my friend's blue. nil = taken off again.
    func stamp(_ text: String?, mine: Bool) {
        let name = mine ? "mine" : "friend"
        guard let text else { hang.childNode(withName: name)?.run(.sequence([.group([.fadeOut(withDuration: 0.16), .scale(to: 1.25, duration: 0.16)]), .removeFromParent()])); hang.childNode(withName: name)?.name = nil; return }
        guard hang.childNode(withName: name) == nil else { return }
        // Both may stand on one poster: mine in the upper left corner, the other one below it on the right.
        let n = SKNode(); n.name = name; n.zPosition = mine ? 6 : 4; n.position = mine ? CGPoint(x: -40, y: -56) : CGPoint(x: 52, y: -394); n.zRotation = mine ? 0.12 : -0.08
        let word = Lettering(text, size: 44, color: Palette.hex(mine ? 0xC21F2B : 0x1F5FA8), face: .hand, maxWidth: 178), back = SKSpriteNode(color: Palette.hex(0xFFF9EA, 0.92), size: CGSize(width: 204, height: 62)); word.node.zPosition = 2
        n.addChild(back); n.addChild((mine ? Sprite.stampRed : .stampBlue).node(z: 1)); n.addChild(word.node); hang.addChild(n)
        if calm { n.alpha = 0; n.run(.fadeIn(withDuration: 0.25)); return }
        n.setScale(2.1); n.alpha = 0; n.run(.group([.fadeIn(withDuration: 0.07), .sequence([SKAction.scale(to: 0.9, duration: 0.12).eased(Ease.into), .on { [weak self] _ in self?.swing.velocity += mine ? 0.2 : -0.2; self?.stretch.velocity += 0.5 }, SKAction.scale(to: 1, duration: 0.22) { Ease.back($0, 3) }])]))
    }
    func update(_ dt: Double) {
        if wait > 0 { wait -= dt; return }
        isHidden = false; clock += dt; talk = max(0, talk - dt)
        if fall > 0 {
            // Falls faster and faster onto its nails; there the paper stretches and swings out.
            fall = max(0, fall - dt / (calm ? 0.3 : 0.26)); if calm { alpha = 1 - fall }
            if fall == 0 { alpha = 1; if !calm { swing.velocity += tilt > 0 ? 0.3 : -0.3; stretch.velocity = 1.5 }; landed?() }
        }
        size.step(dt); light.step(dt); stretch.step(dt)
        swing.goal = tilt + (calm ? 0 : (isChosen ? 0.013 : 0.006) * sin(clock * (isChosen ? 2.1 : 1.2))); swing.step(dt)
        hang.zRotation = swing.value; hang.position.y = calm ? 0 : (1 - (1 - fall) * (1 - fall)) * 1250
        let chatter = talk > 0 ? 0.012 * sin(clock * 44) * min(1, talk * 4) : 0, breath = isChosen && !calm ? 0.006 * sin(clock * 3.4) : 0
        hang.xScale = size.value + breath - chatter - stretch.value * 0.3; hang.yScale = size.value + breath + chatter + stretch.value
        glow.alpha = max(0, light.value) * (1 - fall) * (calm ? 1 : 0.85 + 0.15 * sin(clock * 3.1))
    }
}

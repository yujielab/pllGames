import CuvenCore
import SpriteKit

/// The ticket of the last room, on a nail in the wall of the shop. Two friends who both tap theirs meet without any code.
final class LastRoom: Button {
    private let hang = SKNode(), hint: Lettering
    private var swing = Spring(0.06, frequency: 0.9, damping: 0.1), pop = Spring(0, frequency: 2.6, damping: 0.45), clock = 0.0, base: CGFloat = 1

    init(_ code: String, services: any Services, action: @escaping @MainActor () -> Void) {
        let digits = code.prefix(3) + " " + code.suffix(3)
        hint = Lettering(services.say(Say.Title.meet), size: 25, color: Palette.foam, outline: (Palette.ink, 4), wrap: 430)
        let paper = Sprite.ferryTicket.node(at: CGPoint(x: 0, y: -104)), head = Lettering(services.say(Say.Title.last), size: 38, color: Palette.navy, face: .hand, maxWidth: 200), number = Lettering(String(digits), size: 70, color: Palette.ink, face: .digit, maxWidth: 290)
        head.node.position = CGPoint(x: -44, y: -48); number.node.position = CGPoint(x: -44, y: -122); hint.node.position = CGPoint(x: 0, y: -222)
        for n in [paper, head.node, number.node, hint.node] { hang.addChild(n) }; [head.node, number.node, hint.node].forEach { $0.zPosition = 1 }
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: .zero, label: services.say(Say.Title.last) + " " + code, action: action)
        setScale(0.001)
    }
    required init?(coder aDecoder: NSCoder) { nil }

    func place(_ u: CGFloat, x: CGFloat, y: CGFloat, middle: CGPoint) {
        base = max(0.56 * u, 0.30); position = CGPoint(x: middle.x + x * u, y: middle.y + y * u); area = CGRect(x: -215, y: -270, width: 430, height: 280)
    }
    override func pressed(_ on: Bool) { swing.velocity += (on ? -1.6 : 1) * (finger.x < 0 ? -1 : 1) }
    func update(_ dt: Double) {
        clock += dt; if clock > 1.4 { pop.goal = 1 }
        pop.step(dt); swing.goal = 0.05 + 0.012 * sin(clock * 1.2); swing.step(dt); hang.zRotation = swing.value; setScale(max(0.001, pop.value) * base)
    }
}

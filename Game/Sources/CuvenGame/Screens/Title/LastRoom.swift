import CuvenCore
import SpriteKit

/// The ticket of the last room, hung up on a cord at the upper edge of the picture. Two friends who both tap theirs meet without any code.
final class LastRoom: Button {
    /// Units of the drawing, whose origin is the hole in the ticket: width of the paper, from the hole to the upper and to the lower edge.
    private static let width = 300.0, above = 36.0, below = 262.0
    private let hang = SKNode(), paper = SKNode(), cord = Sprite.cord.node(), services: any Services
    /// 1 = above the window, 0 = in its place; the cord swings, the ticket on it swings after it. Radians.
    private var drop = Spring(1, frequency: 1.6, damping: 0.55), swing = Spring(0.03, frequency: 0.8, damping: 0.1), turn = Spring(-0.05, frequency: 1.15, damping: 0.1)
    private var wait = 1.35, clock = 0.0, length = 0.0, hasLanded = false

    init(_ code: String, services s: any Services, action: @escaping @MainActor () -> Void) {
        services = s
        let head = Lettering(s.say(Say.Title.last), size: 44, color: Palette.foam, face: .hand, outline: (Palette.ink, 4), maxWidth: 240)
        let number = Lettering(code.prefix(3) + " " + code.suffix(3), size: 78, color: Palette.ink, face: .digit, maxWidth: 252)
        let hint = Lettering(s.say(Say.Title.meet), size: 31, color: Palette.navy, face: .text, wrap: 256)
        head.node.position.y = -42; number.node.position.y = -114; hint.node.position.y = -194 + hint.height / 2
        paper.addChild(Sprite.titleTicket.node()); for l in [head, number, hint] { l.node.zPosition = 1; paper.addChild(l.node) }
        cord.zPosition = -1; hang.addChild(cord); hang.addChild(paper)
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: .zero, label: s.say(Say.Title.last) + " " + code + ". " + s.say(Say.Title.meet), action: action)
        sound = "ticket"; give = 0.04; hang.isHidden = true
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// `x` = middle of the ticket and `width` = its width in points; the cord comes out of the upper edge of the window.
    func place(x: CGFloat, width w: CGFloat, in window: Window) {
        let k = w / Self.width; setScale(k); position = CGPoint(x: x, y: window.height)
        length = max(12 * window.grow, window.safe.top + 6) / k + Self.above
        cord.yScale = (length + 60) / 200; area = CGRect(x: -Self.width / 2, y: -length - Self.below, width: Self.width, height: Self.above + Self.below)
    }
    override func pressed(_ on: Bool) {
        guard !services.reduceMotion else { return }
        let side: Double = finger.x < 0 ? -1 : 1
        // The side under the finger goes back at once, the rest is swinging.
        if on { turn.value += 0.035 * side; turn.velocity += 0.9 * side; swing.velocity -= 0.5 * side } else { turn.velocity -= 0.7 * side }
    }
    func update(_ dt: Double) {
        clock += dt; guard clock > wait else { return }
        let calm = services.reduceMotion
        if hang.isHidden { hang.isHidden = false; if calm { hang.alpha = 0; hang.run(.fadeIn(withDuration: 0.3)) } }
        if calm { drop.jump(to: 0); hasLanded = true; swing.jump(to: 0); turn.jump(to: 0) }
        drop.goal = 0; drop.step(dt)
        if !hasLanded, drop.value <= 0 { hasLanded = true; swing.velocity = 0.35; turn.velocity = -0.9; services.play("ui_page", volume: 0.4, rate: 1.2, pan: -0.5) }
        if !calm { swing.goal = 0.014 * sin(clock * 0.9); turn.goal = -swing.value + 0.018 * sin(clock * 1.3 + 1); swing.step(dt); turn.step(dt) }
        hang.position.y = drop.value * (length + Self.below + 40); hang.zRotation = swing.value
        cord.position.y = 50; paper.position.y = -length; paper.zRotation = turn.value
    }
}

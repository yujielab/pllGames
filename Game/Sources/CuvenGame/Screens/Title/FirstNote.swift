import CuvenCore
import SpriteKit

/// The yellow note for newcomers, nailed to the post below the practice board. Its arrow points at the board, and it does the same.
/// Units: art units of the post, origin = the nail.
final class FirstNote: Button {
    private static let text = Phrase("第一次来？", "New here?")
    private let paper = SKNode(), services: any Services
    private var swing = Spring(-0.05, frequency: 1.7, damping: 0.11), pop = Spring(0, frequency: 3.2, damping: 0.42), clock = 0.0, untilHop = 3.0
    /// The note has jumped: the board above it moves too.
    final var hopped: (@MainActor () -> Void)?

    init(services s: any Services, action: @escaping @MainActor () -> Void) {
        services = s
        let words = Lettering(s.say(Self.text), size: 31, color: Palette.navy, face: .text, maxWidth: 146)
        words.node.position = CGPoint(x: -25, y: -43); words.node.zPosition = 1; words.node.zRotation = 0.02
        paper.addChild(Sprite.note.node()); paper.addChild(words.node)
        let face = SKNode(); face.addChild(paper)
        super.init(face, area: CGRect(x: -108, y: -84, width: 216, height: 106), label: s.say(Say.Title.new), action: action)
        setScale(0.001)
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// Is simply there, still swinging.
    func stand() { pop.jump(to: 1); setScale(1); if !services.reduceMotion { swing.value = 0.12 } }
    func appear() { pop.goal = 1; clock = 0; if services.reduceMotion { pop.jump(to: 1); setScale(1) } else { swing.velocity = 4 } }
    override func pressed(_ on: Bool) {
        let side = Double(max(-1, min(1, finger.x / 108)))
        if !services.reduceMotion { if on { swing.value -= 0.04 * side; swing.velocity -= 1.2 * side } else { swing.velocity += side } }
    }
    func update(_ dt: Double) {
        clock += dt; if !pop.settled { pop.step(dt); setScale(max(0.001, pop.value)) }
        guard pop.goal == 1, !services.reduceMotion else { swing.jump(to: -0.05); paper.zRotation = -0.05; return }
        untilHop -= dt
        if untilHop <= 0 { untilHop = .random(in: 4.5 ... 6.5); swing.velocity += 2.6; paper.run(.squash(1, amount: 0.1)); hopped?() }
        swing.goal = -0.05 + 0.022 * sin(clock * 1.7) + 0.012 * sin(clock * 2.9 + 1); swing.step(dt); paper.zRotation = swing.value
    }
}

import CuvenCore
import SpriteKit

/// The ticket of the last room, hung up on a cord at the upper edge of the picture. Two friends who both tap theirs meet without any code.
/// Below it hangs a label with the score of their evening.
final class LastRoom: Button {
    /// Units of the drawing, whose origin is the hole in the ticket: width of the paper, from the hole to the upper and to the lower edge.
    private static let width = 300.0, above = 36.0, below = 262.0
    private let hang = SKNode(), paper = SKNode(), cord = Sprite.cord.node(), services: any Services
    /// 1 = above the window, 0 = in its place; the cord swings, the ticket on it swings after it. Radians.
    private var drop = Spring(1, frequency: 1.6, damping: 0.55), swing = Spring(0.03, frequency: 0.8, damping: 0.1), turn = Spring(-0.05, frequency: 1.15, damping: 0.1)
    private var wait = 1.35, clock = 0.0, length = 0.0, hasLanded = false
    /// The label with the score: on which side of the ticket it hangs, seconds until it slides out from behind it, how far it is still hidden, how it swings.
    private let score = SKNode()
    private var side = 1.0
    private var untilScore = 0.4, slide = Spring(1, frequency: 1.9, damping: 0.36), tail = Spring(0, frequency: 1.5, damping: 0.09)

    /// `wins` = the score of the evening, mine first.
    init(_ code: String, wins: [Int]?, services s: any Services, action: @escaping @MainActor () -> Void) {
        services = s
        let head = Lettering(s.say(Say.Title.last), size: 40, color: Palette.foam, face: .hand, outline: (Palette.coralDeep, 2.5), maxWidth: 240)
        let number = Lettering(code.prefix(3) + " " + code.suffix(3), size: 78, color: Palette.ink, face: .digit, maxWidth: 252)
        let hint = Lettering(s.say(Say.Title.meet), size: 31, color: Palette.navy, face: .text, wrap: 256)
        head.node.position.y = -37; number.node.position.y = -114; hint.node.position.y = -194 + hint.height / 2
        paper.addChild(Sprite.titleTicket.node()); for l in [head, number, hint] { l.node.zPosition = 1; paper.addChild(l.node) }
        cord.zPosition = -1; hang.addChild(cord); hang.addChild(paper)
        // The numbers are shown while they are close, a clear defeat is nobody's reason to come back: then the label only counts the matches.
        let w = wins ?? [], n = w.reduce(0, +), isOn = w.count == 2 && n > 1, isClose = isOn && min(w[0], w[1]) > 0 && abs(w[0] - w[1]) <= 3
        let spoken = !isOn ? "" : s.say(isClose ? Phrase("你赢了\(w[0])局，朋友赢了\(w[1])局。", "You won \(w[0]), your friend won \(w[1]).") : Phrase("上次打了\(n)局。", "\(n) matches last time.")) + (s.language == .zh ? "" : " ")
        if isOn, !isClose {
            let count = Lettering(s.say(Phrase("共\(n)局", "\(n) matches")), size: 42, color: Palette.navy, face: .hand, maxWidth: 124); count.node.position = CGPoint(x: 0, y: -67); count.node.zPosition = 0.1
            score.addChild(Sprite.titleScore.node()); score.addChild(count.node); score.zPosition = -0.5; paper.addChild(score)
        }
        if isClose {
            // Mine in red on the left, my friend's in blue on the right, as everywhere in the game.
            let mine = Lettering("\(w[0])", size: 54, color: Palette.hex(0xB01824), face: .digit, maxWidth: 50), his = Lettering("\(w[1])", size: 54, color: Palette.hex(0x1B559A), face: .digit, maxWidth: 50), dots = Lettering(":", size: 46, color: Palette.ink, face: .digit)
            mine.node.position = CGPoint(x: -13 - mine.width / 2, y: -67); his.node.position = CGPoint(x: 13 + his.width / 2, y: -67); dots.node.position = CGPoint(x: 0, y: -66)
            score.addChild(Sprite.titleScore.node()); for l in [mine, his, dots] { l.node.zPosition = 0.1; score.addChild(l.node) }
            score.zPosition = -0.5; paper.addChild(score)
        }
        score.isHidden = true
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: .zero, label: s.say(Say.Title.last) + " " + code + ". " + spoken + s.say(Say.Title.meet), action: action)
        sound = "ticket"; give = 0.04; hang.isHidden = true
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// Hangs there already; the breaker has just gone over it.
    func stand() { wait = 0; drop.jump(to: 0); hasLanded = true; untilScore = 0; slide.jump(to: 0); swing.velocity = 0.5; turn.velocity = -1.2 }
    /// `x` = middle of the ticket and `width` = its width in points, `side` = where the label hangs, -1 left, 1 right; the cord comes out of the upper edge of the window.
    func place(x: CGFloat, width w: CGFloat, side s: Double, in window: Window) {
        let k = w / Self.width; setScale(k); position = CGPoint(x: x, y: window.height); side = s
        length = max(12 * window.grow, window.safe.top + 6) / k + Self.above
        cord.yScale = (length + 60) / 200; area = CGRect(x: -Self.width / 2, y: -length - Self.below, width: Self.width, height: Self.above + Self.below)
    }
    override func pressed(_ on: Bool) {
        guard !services.reduceMotion else { return }
        let side: Double = finger.x < 0 ? -1 : 1
        // The side under the finger goes back at once, the rest is swinging.
        if on { turn.value += 0.035 * side; turn.velocity += 0.9 * side; swing.velocity -= 0.5 * side } else { turn.velocity -= 0.7 * side }
        tail.velocity += on ? -1.4 * side : 1.1 * side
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
        if hasLanded, score.isHidden {
            untilScore -= dt; if untilScore <= 0 { score.isHidden = false; tail.velocity = 1.6; services.play("ui_page", volume: 0.25, rate: 1.6, pan: -0.5) }
        }
        guard !score.isHidden else { return }
        slide.goal = 0; tail.goal = calm ? 0 : 0.03 * sin(clock * 1.7 + 2); if calm { slide.jump(to: 0); tail.jump(to: 0) } else { slide.step(dt); tail.step(dt) }
        score.position = CGPoint(x: 58 * side, y: 8 - Self.below + 108 * slide.value); score.zRotation = tail.value - 0.8 * (turn.value + swing.value)
    }
}

import SpriteKit

/// While I wait alone, the gull tries to steal the ticket: he bites into the stub, pulls three times and loses his grip. Every third time the string is stronger:
/// it snaps back, and he sticks to the paper himself, flat as a stamp, until he slides off. A finger chases him away.
/// Units of the ticket; the button is a child of the ticket's one and lies behind the paper.
final class TicketGull {
    private enum Act { case away, comes, pulls, slips, flat, flees }
    private(set) var button: Button!
    private let bird = Sprite.gullHover[0].node(scale: TicketGull.size)
    private var act = Act.away, clock = 0.0, pause = 6.0, visits = 0, tug = -1, from = CGPoint.zero, string = Spring(0, frequency: 2.6, damping: 0.2)
    /// How far the ticket hangs to the right.
    var pull: CGFloat { CGFloat(string.value) }
    var sound: @MainActor (String, Double, Double) -> Void = { _, _, _ in }
    /// He leaves feathers here, in his own coordinates.
    var ruffled: @MainActor (CGPoint) -> Void = { _ in }
    private static let size: CGFloat = 0.52, out = CGPoint(x: 700, y: 420), hold = CGPoint(x: 292, y: 6), stub: CGFloat = 170

    init() {
        let face = SKNode(); face.addChild(bird)
        button = Button(face, area: CGRect(x: -110, y: -90, width: 220, height: 190), label: "") { [weak self] in self?.flee() }; button.sound = nil
        button.isListening = false; button.isHidden = true
    }
    private func go(_ a: Act) { act = a; clock = 0; from = button.position; button.isHidden = a == .away; button.isListening = a == .comes || a == .pulls || a == .flat; bird.zRotation = 0; bird.setScale(Self.size); button.zPosition = a == .flat ? 6 : -1 }
    private func flee() { sound("gull_call_1", 0.8, 1.15); ruffled(button.position); string.goal = 0; pause = .random(in: 15 ... 25); go(.flees) }

    /// `isWanted` = the ticket hangs in the middle and nobody is here.
    func step(_ dt: Double, isWanted: Bool) {
        clock += dt; string.step(dt)
        if !isWanted, act != .away, act != .flees { flee() }
        switch act {
        case .away:
            if isWanted { pause -= dt } else { pause = max(pause, 6) }
            if pause <= 0 { button.position = Self.out; sound("gull_call_0", 0.35, 1.1); go(.comes) }
        case .comes:
            let k = Ease.clamp(clock / 0.75), e = Ease.inOut(k); fly(12)
            button.position = CGPoint(x: from.x + (Self.hold.x - from.x) * CGFloat(e), y: from.y + (Self.hold.y - from.y) * CGFloat(e) - CGFloat(sin(k * .pi)) * 46); bird.zRotation = CGFloat(0.22 * (1 - k))
            if k >= 1 { tug = -1; sound("crunch", 0.4, 1.4); go(.pulls) }
        case .pulls:
            // three tugs, each one harder than the last; between them the string pulls back
            let n = Int(clock / 0.72); hover(clock.truncatingRemainder(dividingBy: 0.72) < 0.4 ? 20 : 9)
            if n != tug, n < 3 { tug = n; sound("gull_flap", 0.5, 0.9 + Double(n) * 0.12) }
            string.goal = clock.truncatingRemainder(dividingBy: 0.72) < 0.4 ? [16, 26, 40][min(2, n)] : 3
            button.position = CGPoint(x: Self.hold.x + pull, y: Self.hold.y - pull * 0.5); bird.zRotation = -pull * 0.008
            if n >= 3 { string.goal = 0; visits += 1; pause = .random(in: 15 ... 25); sound("pop", 0.8, 0.8); if visits % 3 == 0 { stick() } else { ruffled(button.position); go(.slips) } }
        case .slips:
            // he tumbles away backwards
            let k = clock / 0.8; bird.show(Sprite.gullDizzy[Int(clock * 9) % 2]); bird.zRotation = CGFloat(-9 * k)
            button.position = CGPoint(x: from.x + CGFloat(k) * 560, y: from.y + CGFloat(150 * k - 620 * k * k)); if k >= 1 { go(.away) }
        case .flat:
            // hit, stuck, and then slowly down over the edge
            let hit = min(1, clock / 0.09), slide = max(0, clock - 1.15), y = CGFloat(-34 * min(slide, 0.9) / 0.9) * 3
            bird.xScale = Self.size * CGFloat(0.4 + 0.5 * hit); bird.yScale = Self.size * CGFloat(0.9 + 0.35 * max(0, 1 - clock * 4))
            button.position = CGPoint(x: Self.stub + pull, y: 6 + y - CGFloat(pow(max(0, slide - 0.9), 2) * 1500)); bird.zRotation = CGFloat(-1.35 + slide * 0.2)
            if slide > 0, slide <= dt { sound("slip", 0.5, 0.8) }; if slide > 1.7 { go(.away) }
        case .flees:
            let k = clock / 0.5; fly(18); bird.xScale = -Self.size; button.position = CGPoint(x: from.x + CGFloat(k * k) * 560, y: from.y + CGFloat(k) * 380); if k >= 1 { go(.away) }
        }
    }
    private func stick() { string.velocity = -420; go(.flat); bird.show(.gullFlat); button.position = CGPoint(x: Self.stub, y: 6); sound("splat_cloth", 0.9, 1.1) }
    private func fly(_ fps: Double) { bird.show(Sprite.gullFly[[0, 1, 2, 3][Int(clock * fps) % 4]]) }
    private func hover(_ fps: Double) { bird.show(Sprite.gullHover[Int(clock * fps) % 2]) }
}

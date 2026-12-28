import CuvenCore
import SpriteKit

/// Words that only the room needs.
enum RoomWords {
    static let opening = Phrase("正在开门", "Opening the room"), lost = Phrase("网断了，正在连回来", "No signal, reconnecting"), start = Phrase("开打！", "Here we go!")
    static let empty = Phrase("还没来", "Not here yet"), choosing = Phrase("还在挑人物", "Still choosing"), away = Phrase("离开了一下", "Stepped out")
}

/// The big coral board at the top. It turns over when its words change, and lets three dots jump while something is awaited.
final class RoomHeadline {
    let node = SKNode()
    private let board = Sprite.headlineCoral.node(), turn = SKNode()
    private var word: Lettering?, dots: [Lettering] = [], text = "", clock = 0.0
    init() { turn.addChild(board); node.addChild(turn) }

    func say(_ s: String, dots isWaiting: Bool, atOnce: Bool) {
        guard s != text else { return }
        text = s
        if atOnce { write(isWaiting) } else {
            turn.run(.sequence([SKAction.scaleY(to: 0.02, duration: 0.11).eased(Ease.into), .call { [weak self] in self?.write(isWaiting) }, SKAction.scaleY(to: 1, duration: 0.34).eased { Ease.back($0, 3.2) }]), withKey: "turn")
        }
    }
    private func write(_ isWaiting: Bool) {
        word?.node.removeFromParent(); dots.forEach { $0.node.removeFromParent() }; dots = []
        let shade = Palette.hex(0x8E2B3B), l = Lettering(text, size: 84, color: Palette.foam, shadow: (shade, CGVector(dx: 5, dy: -5)), maxWidth: isWaiting ? 330 : 400), y: CGFloat = 0
        l.node.zPosition = 1; turn.addChild(l.node); word = l
        guard isWaiting else { l.node.position = CGPoint(x: -4, y: y); return }
        l.node.position = CGPoint(x: -32, y: y)
        for i in 0 ..< 3 {
            let d = Lettering(".", size: 84, color: Palette.foam, face: .digit, shadow: (shade, CGVector(dx: 5, dy: -5))); d.node.position = CGPoint(x: -32 + l.width / 2 + 20 + CGFloat(i) * 24, y: y); d.node.zPosition = 1
            dots.append(d); turn.addChild(d.node)
        }
    }
    func step(_ dt: Double) {
        clock += dt
        for (i, d) in dots.enumerated() { let t = (clock * 1.1 - Double(i) * 0.16).truncatingRemainder(dividingBy: 1); d.node.position.y = t > 0 && t < 0.4 ? CGFloat(sin(t / 0.4 * .pi)) * 16 : 0 }
    }
}

/// One line on a strip of paper under the ticket: how the friend gets in; for a few seconds also what has just happened.
final class RoomHint {
    let node = SKNode()
    private let usual: String
    private var text = "", left = 0.0, width: CGFloat = 300, size: CGFloat = 14
    init(_ s: any Services) { usual = s.say(Say.Room.how); text = usual }
    func fit(width: CGFloat, size: CGFloat) { self.width = width; self.size = size; write() }
    func flash(_ s: String, seconds: Double) { left = seconds; text = s; write(); node.children.first?.run(.squash(amount: 0.3)) }
    func step(_ dt: Double) { if left > 0 { left -= dt; if left <= 0 { text = usual; write() } } }
    private func write() {
        node.removeAllChildren(); let body = SKNode(); node.addChild(body)
        let l = Lettering(text, size: size, color: Palette.navy, face: .text, maxWidth: width - size * 1.6), k = size * 1.6 / 52
        let b = Slices.card(width: (l.width + size * 1.8) / (k * 0.42), height: size * 1.75 / (k * 0.42)); b.setScale(k * 0.42); l.node.zPosition = 1
        body.addChild(b); body.addChild(l.node)
    }
}

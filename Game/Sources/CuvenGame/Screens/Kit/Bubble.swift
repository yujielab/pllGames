import CuvenCore
import SpriteKit

/// A speech balloon, inked in one stroke with its tail. `node` sits where the words come from, near the mouth of whoever speaks; the balloon grows out of it and shrinks back into it.
/// A joke comes in two pieces: the balloon opens at its final size with the first one, and after a breath the punch line is there.
public final class Bubble {
    public let node = SKNode()
    private let body = SKNode(), words: Lettering
    public private(set) var size = CGSize.zero
    public private(set) var isOpen = false
    /// False while the punch line is still to come.
    public private(set) var isComplete = true
    /// Lines of the first piece, the breath after it in seconds (English takes longer to read), and what happens with the punch line.
    private let first: Int, breath: Double
    private var punch: (@MainActor () -> Void)?

    /// `width` = longest line in points. `up` = the balloon lies above the mouth, else below it. `shift` = how far its middle lies to the right of the mouth.
    /// `reach` = how far its far edge has to be from the mouth; the tail makes up for what is missing, as far as it can. Without it the tail has its own length.
    public convenience init(_ text: String, size: CGFloat = 16, width: CGFloat = 220, up: Bool = true, shift: CGFloat = 0, reach: CGFloat? = nil) {
        self.init(beats: [text], size: size, width: width, up: up, shift: shift, reach: reach)
    }
    /// `beats` = the pieces of what is said, see `Services.beats`. Every piece begins a new line.
    public init(beats: [String], size s: CGFloat = 16, width: CGFloat = 220, up: Bool = true, shift: CGFloat = 0, reach: CGFloat? = nil) {
        let text = beats.joined(separator: "\n"), isWide = text.unicodeScalars.contains { $0.value > 0x2E80 }
        words = Lettering(text, size: s, color: Palette.navy, face: .text, wrap: width); breath = isWide ? 0.65 : 0.8
        first = beats.count > 1 ? Lettering(beats[0], size: s, face: .text, wrap: width).lineCount : words.lineCount
        let w = max(words.width + s * 2.2, s * 5.4), h = max(words.height + s * 1.6, s * 2.8), k = min(s / 28, h / 146, w / 236), side: CGFloat = shift < 0 ? -1 : 1, rise: CGFloat = up ? 1 : -1
        let card = Slices.balloon(width: w / k, height: h / k); card.setScale(k)
        // The root of the tail stays on the straight part of the edge; if the balloon lies far to the side or far away, the whole tail grows a little.
        let room = max(0, w / 2 - 108 * k), far = max((abs(shift) - room) / (56 * k), reach.map { ($0 - h) / (54 * k) } ?? 0), long = max(reach == nil ? 1 : 0.8, min(1.35, far))
        let root = CGPoint(x: 56 * k * long * side, y: (reach.map { $0 - h } ?? 54 * k * long) * rise), x = max(root.x - room, min(root.x + room, shift))
        // Drawn with the edge from which it grows: the upper line of a balloon is thinner than the lower one.
        let tail = (up ? Sprite.balloonTail : .balloonTailUp).node(at: root, z: 1); tail.xScale = k * long * side; tail.yScale = k * long
        card.position = CGPoint(x: x, y: root.y + rise * h / 2); words.node.position = CGPoint(x: x, y: card.position.y + words.height / 2); words.node.zPosition = 2
        for n in [card, tail, words.node] { body.addChild(n) }; node.addChild(body); body.setScale(0.001); body.isHidden = true; size = CGSize(width: w, height: abs(root.y) + h)
    }
    /// `punch` runs with the last piece: the voice belongs there. Without a second piece it runs at once.
    public func pop(calm: Bool = false, punch p: (@MainActor () -> Void)? = nil) {
        guard !isOpen else { return }; isOpen = true; body.isHidden = false
        if first < words.lineCount {
            isComplete = false; punch = p; words.show(lines: first)
            node.run(.sequence([.wait(forDuration: breath), .call { [weak self] in self?.finish() }]), withKey: "breath")
        } else { p?() }
        if calm { body.setScale(1); body.alpha = 0; body.run(.fadeIn(withDuration: 0.2), withKey: "pop"); return }
        body.zRotation = -0.16; body.run(.group([.pop(duration: 0.34), SKAction.rotate(toAngle: 0, duration: 0.5, curve: Ease.elastic)]), withKey: "pop")
    }
    /// The punch line, now: after the breath, or because the reader cannot wait.
    public func finish() {
        guard isOpen, !isComplete else { return }
        isComplete = true; node.removeAction(forKey: "breath"); words.show(lines: words.lineCount, jolt: 1.08); let p = punch; punch = nil; p?()
    }
    /// The same words in another window: they stand there at once, and a punch line that was still to come still comes.
    func follow(_ old: Bubble) {
        let p = old.isComplete ? nil : old.punch; old.node.removeAllActions(); old.node.removeFromParent()
        pop(calm: true, punch: p); body.removeAction(forKey: "pop"); body.alpha = 1
        if old.isComplete, !isComplete { isComplete = true; node.removeAction(forKey: "breath"); words.show(lines: words.lineCount) }
    }
    public func hide(calm: Bool = false) {
        guard isOpen else { return }; isOpen = false; node.removeAction(forKey: "breath"); punch = nil
        body.run(.sequence([calm ? .fadeOut(withDuration: 0.2) : SKAction.scale(to: 0.001, duration: 0.17) { Ease.windUp($0, 2) }, .hide()]), withKey: "pop")
    }
}

extension Services {
    /// A text in the pieces in which it is said: a bar in the source is the breath before the punch line.
    func beats(_ p: Phrase) -> [String] { language == .zh ? p.zhBeats : p.enBeats }
}

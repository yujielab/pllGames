import SpriteKit

/// Six boxes for the digits of a room, three and three. The next empty one has a golden frame, and a small sun turns behind it.
final class CodeFields {
    let node = SKNode()
    private var boxes: [(body: SKNode, paper: SKSpriteNode, digit: Lettering)] = []
    private var text: [Character] = [], clock = 0.0, shake = Spring(0, frequency: 7, damping: 0.16), hop = -1.0
    private let mark = Sprite.cross.node(scale: 1.5, z: 4), sun = Sprite.glowSun.node(scale: 0.92, z: -1)
    private var lit: Int?
    /// The digits run up and down one after the other while the server looks for the room.
    var isBusy = false
    static let ink = Palette.navy, red = Palette.hex(0xA8261E), green = Palette.hex(0x1E7F45)
    /// Width of all boxes in art units.
    static let width: CGFloat = 6 * 100 + 28

    init() {
        for i in 0 ..< 6 {
            let body = SKNode(), paper = Sprite.field.node(), digit = Lettering("", size: 78, color: Self.ink, face: .digit)
            digit.node.position.y = 6; digit.node.zPosition = 1; body.addChild(paper); body.addChild(digit.node)
            body.position.x = CGFloat(i) * 100 + (i > 2 ? 28 : 0) - (Self.width - 100) / 2; node.addChild(body); boxes.append((body, paper, digit))
        }
        mark.isHidden = true; sun.isHidden = true; node.addChild(mark); node.addChild(sun); show([], color: Self.ink)
    }
    /// `isOpen` = the next empty box glows and waits for a digit.
    func show(_ new: [Character], color: SKColor, isOpen: Bool = true, calm: Bool = false) {
        for (i, b) in boxes.enumerated() {
            let c = i < new.count ? String(new[i]) : ""; b.digit.color = color
            if c != b.digit.text {
                b.digit.set(c); b.body.removeAllActions()
                if !c.isEmpty, !calm { b.digit.node.setScale(1.7); b.digit.node.run(.pop(duration: 0.22)); b.body.run(.squash(amount: 0.16)) }
            }
            let isNext = isOpen && i == new.count; b.paper.show(isNext ? .fieldOn : .field); b.body.zPosition = isNext ? 0.5 : 0
        }
        text = new; let next = isOpen && new.count < boxes.count ? new.count : nil
        if next != lit { lit = next; sun.isHidden = next == nil; if next != nil, !calm { sun.setScale(0.5); sun.run(.pop(to: 0.92, duration: 0.26)) } }
    }
    /// Not this one: the boxes shake their heads and a red cross stands at the end.
    func refuse(calm: Bool) {
        if !calm { shake.velocity = 26 }
        mark.position = CGPoint(x: Self.width / 2 + 4, y: 56); mark.isHidden = false; mark.setScale(0.01); mark.run(.pop(to: 1.5))
    }
    func forget() { mark.isHidden = true }
    /// One jump along the row: found.
    func cheer() { hop = 0 }

    func step(_ dt: Double) {
        clock += dt; shake.step(dt)
        if hop >= 0 { hop += dt; if hop > 1.2 { hop = -1 } }
        for (i, b) in boxes.enumerated() {
            let x = CGFloat(i) * 100 + (i > 2 ? 28 : 0) - (Self.width - 100) / 2 + CGFloat(shake.value) * 34
            let wave = isBusy ? max(0, sin(clock * 7 - Double(i) * 0.75)) * 15 : 0, jump = hop >= 0 ? max(0, sin(Ease.ramp(hop, Double(i) * 0.05, Double(i) * 0.05 + 0.3) * .pi)) * 34 : 0
            b.body.position = CGPoint(x: x, y: CGFloat(wave + jump)); b.body.zRotation = CGFloat(shake.value) * 0.05
        }
        if let lit { sun.position = boxes[lit].body.position; sun.zRotation -= CGFloat(dt) * 0.14 }
    }
}

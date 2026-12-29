import CuvenCore
import SpriteKit

/// The ferry ticket with the six digits of the room. The whole ticket is a button that copies the message for the friend.
/// Until the server has answered there are six question marks on it, so that nobody takes anything else for his number. Then the digits run for a moment like in a slot machine
/// and stop one after the other (calm: they fade in).
final class RoomTicket {
    let button: Button
    private let paper = Sprite.ferryTicket.node(), badge = SKNode(), label: Lettering, tick = Sprite.tick.node(scale: 1.5, z: 3)
    private let copyWord: String
    private var digits: [Lettering] = [], code: [Character] = [], stopped = 0, clock = 0.0, beat = -1, nextStop = 0.0
    /// Told for every digit that stops.
    var clicked: @MainActor (Int) -> Void = { _ in }
    /// Middles of the six digits.
    static let places: [CGFloat] = [-161, -114, -67, -5, 42, 89]

    init(_ services: any Services, copy: @escaping @MainActor () -> Void) {
        let face = SKNode(); face.addChild(paper); copyWord = services.say(Say.Room.copy)
        label = Lettering(services.say(Say.Room.code), size: 38, color: Palette.navy, face: .hand, maxWidth: 190); label.node.position = CGPoint(x: -44, y: 59); label.node.zPosition = 1; face.addChild(label.node)
        for x in Self.places {
            let d = Lettering("?", size: 85, color: Palette.navy, face: .digit); d.node.position = CGPoint(x: x, y: -14); d.node.zPosition = 1; d.node.alpha = 0.35; digits.append(d); face.addChild(d.node)
        }
        let key = Sprite.key.node(scale: 0.62), icon = Sprite.iconCopy.node(at: CGPoint(x: 0, y: 3), scale: 0.5, z: 1); badge.addChild(key); badge.addChild(icon); badge.position = CGPoint(x: 172, y: -78); badge.zPosition = 2; face.addChild(badge)
        tick.position = CGPoint(x: 172, y: -76); tick.isHidden = true; face.addChild(tick)
        button = Button(face, area: CGRect(x: -210, y: -112, width: 430, height: 224), label: services.say(Say.Room.code), action: copy)
        button.isListening = false
    }
    /// Turned a little, like in the approved picture.
    var tilt: CGFloat { 0.035 }

    func show(_ text: String?) {
        let new = Array(text ?? ""); guard new != code else { return }
        code = new; stopped = 0; nextStop = clock + 0.25; button.isListening = false
        digits.forEach { $0.node.alpha = 0.35 }; button.label = "\(label.text) \(new.map(String.init).joined(separator: " ")). \(copyWord)"
    }
    /// All digits at once, for a screen that opens with a known room.
    func settle() { guard code.count == digits.count else { return }; for (i, c) in code.enumerated() { digits[i].set(String(c)); digits[i].node.alpha = 1 }; stopped = 6; button.isListening = true }
    /// The message is on the clipboard: a green tick is stamped on the stub.
    func copied() { tick.removeAllActions(); tick.isHidden = false; tick.setScale(3.4); tick.alpha = 1; tick.run(.sequence([.pop(to: 1.7, duration: 0.26), .wait(forDuration: 2.4), .fadeOut(withDuration: 0.25), .hide()])) }

    /// Somebody pulls at the stub: the paper follows and turns round its string.
    func hang(_ pull: CGFloat) { button.face.position.x = pull; button.face.zRotation = -pull * 0.0028 }

    func step(_ dt: Double, calm: Bool) {
        clock += dt; badge.zRotation = calm ? 0 : CGFloat(sin(clock * 2.2)) * 0.06
        guard stopped < digits.count else { return }
        for (i, d) in digits.enumerated() { d.node.position.y = -14 + (code.isEmpty && !calm ? CGFloat(max(0, sin(clock * 5 - Double(i) * 0.7))) * 8 : 0) }
        guard !code.isEmpty else { return digits.forEach { $0.set("?") } }
        let b = Int(clock * 18)
        if calm { digits[stopped...].forEach { $0.set("?") }; beat = b }
        if b != beat { beat = b; for i in stopped ..< digits.count { digits[i].set(String((b * (i * 2 + 3) + i * 7) % 10)) } }
        if code.count == digits.count, clock >= nextStop {
            let d = digits[stopped]; d.set(String(code[stopped])); if calm { d.node.run(.fadeIn(withDuration: 0.25)) } else { d.node.alpha = 1; d.node.setScale(1.7); d.node.run(.pop(duration: 0.24)) }; clicked(stopped)
            stopped += 1; nextStop = clock + 0.09; button.isListening = stopped == digits.count
        }
    }
}

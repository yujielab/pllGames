import CuvenCore
import SpriteKit

/// The ticket on the friend's phone, small, at the lower edge of the keypad sheet: it shows where the six digits are to be found, and fills up with what is typed.
/// Art units; it hangs from the middle of its upper edge and sways.
final class TicketPicture {
    let node = SKNode()
    private let hang = SKNode(), digits: [Lettering], tick = Sprite.tick.node(at: CGPoint(x: 172, y: -112), scale: 1.7, z: 3)
    private var swing = Spring(0, frequency: 1.1, damping: 0.14), clock = 0.0, isShown = true

    init(_ services: any Services) {
        let label = Lettering(services.say(Say.Room.code), size: 38, color: Palette.navy, face: .hand, maxWidth: 190)
        digits = RoomTicket.places.map { x in let d = Lettering("?", size: 85, color: Palette.navy, face: .digit); d.node.position = CGPoint(x: x, y: -126); d.node.alpha = 0.3; return d }
        node.addChild(hang); hang.addChild(Sprite.ferryTicket.node(at: CGPoint(x: 0, y: -112))); label.node.position = CGPoint(x: -44, y: -53); hang.addChild(label.node); digits.forEach { hang.addChild($0.node) }
        hang.children.dropFirst().forEach { $0.zPosition = 1 }; tick.isHidden = true; hang.addChild(tick)
    }
    /// `isFound` = the room is there: the ticket gets its stamp.
    func show(_ typed: [Character], isFound: Bool = false, calm: Bool) {
        for (i, d) in digits.enumerated() {
            let c = i < typed.count ? String(typed[i]) : "?"; guard c != d.text else { continue }
            d.set(c); d.node.alpha = c == "?" ? 0.3 : 1; swing.velocity += 0.5; if !calm, c != "?" { d.node.setScale(1.5); d.node.run(.pop(duration: 0.24)) }
        }
        if isFound, tick.isHidden { tick.isHidden = false; tick.setScale(3.4); tick.run(.pop(to: 1.7, duration: 0.26)); swing.velocity += 2 }
    }
    /// Makes room for a board, or comes back.
    func appear(_ on: Bool, calm: Bool) {
        guard on != isShown else { return }
        isShown = on; let size = on ? 1.0 : 0.01
        hang.run(.sequence([.unhide(), calm ? .fadeAlpha(to: size, duration: 0.2) : on ? .pop(to: 1, duration: 0.34) : SKAction.scale(to: 0.01, duration: 0.16).eased(Ease.into)] + (on ? [] : [.hide()])), withKey: "appear")
    }
    func step(_ dt: Double, calm: Bool) { clock += dt; swing.step(dt); hang.zRotation = calm ? -0.03 : -0.03 + CGFloat(swing.value) * 0.05 + CGFloat(sin(clock * 1.3)) * 0.02 }
}

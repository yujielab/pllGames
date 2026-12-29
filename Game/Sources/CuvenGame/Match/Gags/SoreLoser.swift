import CuvenCore
import SpriteKit

/// The last joke of a match that was won on time. Only the loser speaks then: here it is he, and on his own telephone he says the same words in the same moment (`Victor.swim`).
extension World {
    /// Seconds after the big wave has dropped on him: he has just come up again behind his sill. The curtain leaves him a good second.
    static let complains = 1.08

    /// From his crooked window he tells the winner that it was not his fault. His words lie in the water under him, as mine do when I have lost; there nobody swims.
    /// Without camera moves my kitchen is still in the way: then they hang in the sky beside him, except in an upright window, which has enough water for them.
    /// In a new window he says it again, without a sound.
    func complain() {
        guard let page = rig?.node.parent, let line = Say.Curtain.excuse["\(table.rival)"] else { return }
        let front = shop.shutter.front, w = table.window, calm = table.isCalm, isBeside = calm && w.width > w.height, out: CGFloat = frame.isMirrored ? -1 : 1, tip = isBeside ? CGPoint(x: 88 * out, y: 128) : CGPoint(x: 0, y: 14)
        // where the camera shows him now, and how many points a unit of the bay has there: the letters keep their size
        let at = front.convert(tip, to: page), unit = front.convert(CGPoint(x: tip.x + 1, y: tip.y), to: page).x - at.x, size = max(16, min(22, w.height * 0.034)), text = table.say(line), most = w.free.width * 0.4
        let half = Bubble(text, size: size, width: most).size.width / 2, x = max(w.free.minX + half + 6, min(w.free.maxX - half - 6, at.x + (isBeside ? half - 10 : 44) * out))
        let b = Bubble(text, size: size, width: most, up: isBeside, shift: x - at.x); b.node.position = tip; b.node.setScale(1 / max(0.01, unit)); b.node.zPosition = 5; front.addChild(b.node)
        let old = complaint; complaint = b; if let old { return b.follow(old) }
        b.pop(calm: calm); play("pop", 0.6); speak(3); shop.cook.protest()
    }
}

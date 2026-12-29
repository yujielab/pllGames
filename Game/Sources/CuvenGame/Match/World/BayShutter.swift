import CuvenCore
import SpriteKit

/// The roller shutter of the rival's window. It closes while a line is down; its sign says who is missing, and the life ring how many seconds we wait.
final class BayShutter {
    /// The sign has a node of its own, because it hangs in front of the big wave. The rig moves and shows `front`; whether the sign is there, and how it rocks with the shop, is decided one node deeper.
    let node = SKNode(), front = SKNode(), hung = SKNode()
    /// How far the sign has to hang aside to be whole in this window, in units.
    var aside: CGFloat = 0 { didSet { for (n, x) in zip(ropes, [max(-112, -Self.roof - aside), min(112, Self.roof - aside)]) { n.position.x = x } } }
    /// Half of the sign with its life ring, on the side of the ring, and on the other side.
    static let reach: CGFloat = 226, back: CGFloat = 180
    /// Its two ropes hang from the roof over the awning, and no farther out than this.
    private static let roof: CGFloat = 184
    private let ropes = [0, 1].map { _ in Sprite.signRope.node() }
    /// 0 = up, 1 = closed.
    var closed: Double { max(0, fall) }
    private let slats: [SKSpriteNode], hem = SKSpriteNode(texture: nil, size: .zero), sign = SKNode(), board = Slices.sign(.signCream, width: 340)
    private let text = SKNode(), words = [0, 1].map { _ in Lettering("", size: 54, color: Palette.navy, maxWidth: 250) }, ring = Sprite.lifebuoyRed.node(at: CGPoint(x: 178, y: -4), scale: 0.86, z: 2), digits = Lettering("", size: 46, color: Palette.ink, face: .digit, maxWidth: 62)
    private(set) var isDown = false
    /// Its painted parts: they take their colour from the light on the pier.
    var walls: [SKSpriteNode] { slats + [hem] }
    private var fall = 0.0, swing = Spring(0, frequency: 1.1, damping: 0.16), hang = Spring(0, frequency: 2.6, damping: 0.45), time = 0.0

    /// Lower edge of the awning, under which the shutter comes out. Units above the sill.
    private static let edge: CGFloat = 160, slat: CGFloat = 25, rail: CGFloat = 14

    init() {
        // the picture is cut into its slats: the rail first, then from the bottom up
        let s = Sprite.shutter, foot = s.anchor.y * s.height
        slats = (0 ... 7).map { i in
            let y = i == 0 ? 0 : foot + Self.rail + CGFloat(i - 1) * Self.slat, h = i == 0 ? foot + Self.rail : min(Self.slat, s.height - y)
            let n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0, y: y / s.height, width: 1, height: h / s.height), in: s.texture), size: CGSize(width: s.width, height: h))
            n.anchorPoint = CGPoint(x: s.anchor.x, y: i == 0 ? foot / h : 0); return n
        }
        for n in slats { node.addChild(n) }
        hem.anchorPoint = .zero; hem.zPosition = 1; node.addChild(hem); front.addChild(hung); hung.addChild(sign)
        for (n, x) in zip(ropes, [-112.0, 112]) { n.position = CGPoint(x: x, y: -34); sign.addChild(n) }
        board.position.y = -92; board.zPosition = 1; ring.position.y = -94; sign.addChild(board); sign.addChild(ring); ring.addChild(digits.node); digits.node.zPosition = 1; digits.node.position.y = 1
        text.zPosition = 1.5; sign.addChild(text); for w in words { text.addChild(w.node) }
        node.isHidden = true; hung.isHidden = true
    }
    /// The awning lies over the upper edge of the shutter: the same piece of the same picture once more.
    func dress(_ house: Sprite) {
        let r = CGRect(x: -190, y: Self.edge, width: 380, height: 58), w = house.width, h = house.height
        hem.texture = SKTexture(rect: CGRect(x: house.anchor.x + r.minX / w, y: house.anchor.y + r.minY / h, width: r.width / w, height: r.height / h), in: house.texture)
        hem.size = r.size; hem.position = r.origin
    }
    /// It falls a moment late, so that the cook can pull his head in.
    func close(_ on: Bool) { guard on != isDown else { return }; isDown = on; if on { fall = min(fall, 0) - 0.22; swing.velocity = 1.6; hang.jump(to: 0) } }

    /// One or two lines, and the seconds that are left (nil = no ring).
    func write(_ lines: [String], seconds: Int?) {
        // two lines are a size smaller, and both stand on the paper of the board, above its brown edge
        let isPair = lines.count > 1; text.position = CGPoint(x: seconds == nil ? 0 : -11, y: isPair ? -85 : -90); text.setScale(isPair ? 0.8 : 1)
        for (i, w) in words.enumerated() { let t = i < lines.count ? lines[i] : ""; w.maxWidth = isPair ? 300 : 250; w.set(t); w.node.isHidden = t.isEmpty; w.node.position.y = !isPair ? 0 : i == 0 ? 26 : -26 }
        ring.isHidden = seconds == nil; if let s = seconds, digits.text != "\(s)" { digits.set("\(s)"); ring.removeAllActions(); ring.run(.squash(0.86, amount: 0.12)) }
    }
    /// Swings as if somebody had knocked at it.
    func knock() { swing.velocity += 2.4 }

    func update(_ dt: Double, isCalm: Bool) {
        time += dt; fall = isDown ? min(1, fall + dt / 0.62) : max(0, fall - dt / 0.4); node.isHidden = fall <= 0; hung.isHidden = fall <= 0; guard fall > 0 else { return }
        let d = isDown ? Ease.bounce(fall) : Ease.inOut(fall), low = Self.edge + (2 - Self.edge) * d
        node.alpha = isCalm ? min(1, fall * 2) : 1
        for (i, n) in slats.enumerated() { let y = (isCalm ? 2 : low) + (i == 0 ? 0 : Self.rail + CGFloat(i - 1) * Self.slat); n.position.y = y; n.isHidden = y > Self.edge }
        sign.position = CGPoint(x: aside, y: Self.edge + 24); hang.goal = isDown && fall > 0.7 ? 1 : 0; let h = hang.step(dt); sign.isHidden = h < 0.02
        sign.xScale = isCalm ? 1 : 0.7 + 0.3 * h; sign.yScale = isCalm ? 1 : max(0.02, h); sign.alpha = min(1, h * 3); sign.zRotation = isCalm ? 0 : 0.055 * swing.step(dt) + 0.012 * sin(time * 1.4)
    }
}

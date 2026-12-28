import CuvenCore
import SpriteKit

/// Paper on two ropes: the frame of every smaller screen (settings, questions, help). It falls in from above, dips, swings out and is pulled up again.
/// The screen puts `node` into itself, passes on `layout`, `update` and `touch`, and hangs its own things into `content`.
/// When another sheet comes on top, this one goes up by itself and returns afterwards: there is never paper on paper.
public final class Sheet {
    private static let close = Phrase("关闭", "Close")
    public let node = SKNode()
    /// Points, y up, origin = middle of the paper.
    public let content = SKNode()
    /// Size of the paper in points.
    public private(set) var size = CGSize.zero
    /// True while it is being pulled up for good.
    public private(set) var isLeaving = false

    private unowned let screen: Screen
    private let veil = SKSpriteNode(color: Palette.ink, size: .zero), hang = SKNode(), board = SKNode()
    private let paper: Slices, ropes = [Sprite.rope.node(z: 1), Sprite.rope.node(z: 1)]
    private var title: SignButton?, cross: IconButton?
    private let isClosable: Bool
    private var middle = CGPoint.zero, way: CGFloat = 0
    /// 1 = above the window, 0 = in its place; the turn of the whole thing in radians; the darkness behind it.
    private var drop = Spring(1, frequency: 1.75, damping: 0.6), swing = Spring(0, frequency: 0.8, damping: 0.13), shade = Spring(0, frequency: 2, damping: 1)
    private var clock = 0.0, after: (@MainActor () -> Void)?, isAside = false, isDown = false

    /// `isClosable` = there is a cross, and a tap beside the paper closes it too.
    public init(_ screen: Screen, title: String? = nil, isCard: Bool = false, isClosable: Bool = true) {
        self.screen = screen; self.isClosable = isClosable
        paper = isCard ? Slices.card(width: 420, height: 300) : Slices.paper(width: 700, height: 500)
        veil.anchorPoint = .zero; veil.alpha = 0; node.addChild(veil); node.addChild(hang); hang.zPosition = 1
        ropes.forEach { hang.addChild($0) }; hang.addChild(board); board.zPosition = 2; board.addChild(paper); board.addChild(content); content.zPosition = 10
        if let title { let t = SignButton(title, .sea, width: 200, height: 50, share: 0.52) {}; t.isListening = false; t.zPosition = 6; board.addChild(t); self.title = t }
        if isClosable { let c = IconButton(.iconClose, size: 46, label: screen.services.say(Self.close)) { [weak self] in self?.close() }; c.sound = "ui_back"; c.zPosition = 20; screen.add(c, to: board); cross = c }
        swing.velocity = 0.42; screen.services.play("ui_whoosh", volume: 0.3, rate: 1.15, pan: 0)
    }

    /// Size of the paper in points; it is made smaller if the window is too small.
    public func layout(width: CGFloat, height: CGFloat) {
        let w = screen.window, f = w.free, k = max(0.42, min(0.72, w.height / 1080)), head: CGFloat = title == nil ? 0 : 50 * w.grow * 0.42
        size = CGSize(width: min(width, f.width - 24), height: min(height, w.height - w.safe.bottom - 20 - head))
        paper.setScale(k); paper.resize(width: size.width / k, height: size.height / k)
        veil.size = w.size
        middle = CGPoint(x: f.midX, y: (w.height + w.safe.bottom - head) / 2); way = w.height - middle.y + size.height / 2 + 60
        title?.resize(width: min(size.width * 0.62, 260 * w.grow), height: 50 * w.grow); title?.position.y = size.height / 2 + 2
        cross?.resize(46 * min(1.2, w.grow)); cross?.position = CGPoint(x: size.width / 2 - 8, y: size.height / 2 - 6)
        hang.position = CGPoint(x: middle.x, y: w.height)
        for (i, r) in ropes.enumerated() { r.position = CGPoint(x: (i == 0 ? -1 : 1) * size.width * 0.36, y: w.height); r.xScale = k * 1.2; r.yScale = (2 * w.height - middle.y - size.height / 2 + 20) / 200 }
        place()
    }
    public func update(_ dt: Double) {
        clock += dt
        let isCovered = screen.stage?.sheets.last.map { $0 !== screen } ?? false
        if isCovered != isAside, !isLeaving { isAside = isCovered; if !isAside { swing.velocity = 0.3; isDown = false } }
        if isLeaving {
            // A short dip before it goes up.
            let t = clock / 0.42; if !isAside { drop.jump(to: screen.services.reduceMotion ? 0 : Ease.windUp(Ease.clamp(t), 1.4)) }; shade.goal = 0
            if t >= 1 { let a = after; after = nil; screen.stage?.dismiss(screen); a?() }
        } else { drop.goal = isAside ? 1.1 : 0; shade.goal = isAside ? 0 : 0.62; drop.step(dt) }
        if !isDown, !isAside, drop.value <= 0 { isDown = true; if !screen.services.reduceMotion { screen.services.play("ui_page", volume: 0.5, rate: 0.85, pan: 0) } }
        swing.step(dt); shade.step(dt); place()
    }
    private func place() {
        let calm = screen.services.reduceMotion, up = screen.window.height + (calm ? 0 : drop.value * way)
        veil.alpha = max(0, shade.value); board.position = CGPoint(x: 0, y: middle.y - screen.window.height + (calm ? 0 : drop.value * way))
        ropes.forEach { $0.position.y = up }
        // Paper gives a little: long while it falls, short where it stops.
        board.yScale = calm ? 1 : 1 + max(-0.025, min(0.05, abs(drop.velocity) * 0.008)) * (drop.velocity < 0 ? 1 : -0.6)
        hang.zRotation = calm ? 0 : swing.value * 0.12; hang.alpha = !calm ? 1 : isAside ? Ease.clamp(1.1 - drop.value) : Ease.clamp(isLeaving ? 1 - clock / 0.3 : clock / 0.25)
        hang.isHidden = isAside && drop.value > 1.04
    }
    /// A finger that is not on a button: beside the paper it closes the sheet, if that does no harm. (Not in the first moment: that is still the finger that opened it.)
    public func touch(_ f: Finger) {
        guard isClosable, !isLeaving, clock > 0.35, f.phase == .up, f.travel < 14, abs(f.point.x - middle.x) > size.width / 2 + 10 || abs(f.point.y - middle.y) > size.height / 2 + 10 else { return }
        screen.services.play("ui_back", volume: 1, rate: 1, pan: 0); close()
    }
    /// Pulls the paper up, takes the screen away and then goes on.
    public func close(then: (@MainActor () -> Void)? = nil) {
        guard !isLeaving else { return }
        isLeaving = true; clock = 0; after = then; screen.buttons.forEach { $0.isListening = false }
        if !isAside { screen.services.play("ui_whoosh", volume: 0.35, rate: 1.35, pan: 0) }
    }
}

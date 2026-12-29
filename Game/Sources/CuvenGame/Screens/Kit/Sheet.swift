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
    /// Behind the paper it becomes night over the harbour, never just dark.
    private let veil = SKSpriteNode(color: Palette.hex(0x123A63), size: .zero), hang = SKNode(), board = SKNode()
    private let paper: Slices, ropes = [Sprite.cord.node(z: 1), Sprite.cord.node(z: 1)]
    private var title: Plate?, cross: IconButton?
    private let isClosable: Bool
    private var middle = CGPoint.zero, way: CGFloat = 0
    /// 1 = above the window, 0 = in its place; the turn of the whole thing in radians; the darkness behind it.
    private var drop = Spring(1, frequency: 1.75, damping: 0.6), swing = Spring(0, frequency: 0.8, damping: 0.13), shade = Spring(0, frequency: 2, damping: 1)
    private var clock = 0.0, after: (@MainActor () -> Void)?, isAside = false, isDown = false
    /// Seconds until the paper may come down: the other one has to be out of the way first, and its pictures have to be in memory.
    private var wait = 0.0, isLoaded = false, hasAsked = false
    /// Screens whose paper is on its way up for good.
    private static var leaving: Set<ObjectIdentifier> = []
    /// Another sheet comes instead of this one: it takes over the darkness, so that the harbour does not light up for a moment between the two.
    private var isFollowed = false
    private static var darkness = 0.0

    /// `isClosable` = there is a cross, and a tap beside the paper closes it too.
    public init(_ screen: Screen, title: String? = nil, isCard: Bool = false, isClosable: Bool = true) {
        self.screen = screen; self.isClosable = isClosable
        paper = isCard ? Slices.card(width: 420, height: 300) : Slices.paper(width: 700, height: 500)
        veil.anchorPoint = .zero; veil.alpha = 0; node.addChild(veil); node.addChild(hang); hang.zPosition = 1
        ropes.forEach { hang.addChild($0) }; hang.addChild(board); board.zPosition = 2; board.addChild(paper); board.addChild(content); content.zPosition = 10
        if let title { let t = Plate(title, .sea, width: 200, height: 50, share: 0.52); t.zPosition = 6; board.addChild(t); self.title = t }
        if isClosable { let c = IconButton(.iconClose, size: 46, label: screen.services.say(Self.close)) { [weak self] in self?.close() }; c.sound = "ui_back"; c.zPosition = 20; screen.add(c, to: board); cross = c }
        Self.leaving.remove(ObjectIdentifier(screen)); swing.velocity = 0.42; wait = isAbove ? 0.2 : 0
        if Self.darkness > 0 { shade.jump(to: Self.darkness); Self.darkness = 0 }
        screen.services.play("ui_whoosh", volume: 0.3, rate: 1.15, pan: 0)
    }
    /// In the first frame, when everything on the paper has been built: only what is not there yet is loaded in the background.
    private func load() {
        hasAsked = true
        Textures.shared.prepare(screen.pictures) { [weak self] in self?.isLoaded = true }
    }
    /// Is there a sheet on top of this one, or one below it, that is going to stay?
    private var isCovered: Bool { others(after: true) }
    private var isAbove: Bool { others(after: false) }
    private func others(after: Bool) -> Bool {
        guard let all = screen.stage?.sheets, let i = all.firstIndex(where: { $0 === screen }) else { return false }
        return (after ? all[(i + 1)...] : all[..<i]).contains { !Self.leaving.contains(ObjectIdentifier($0)) }
    }

    /// Size of the paper in points; it is made smaller if the window is too small.
    public func layout(width: CGFloat, height: CGFloat) {
        let w = screen.window, f = w.free, k = max(0.42, min(0.72, w.height / 1080)), head: CGFloat = title == nil ? 0 : 50 * w.grow * 0.42
        size = CGSize(width: min(width, f.width - (isClosable ? 46 : 24)), height: min(height, w.height - w.safe.bottom - 20 - head))
        paper.setScale(k); paper.resize(width: size.width / k, height: size.height / k)
        veil.size = w.size
        middle = CGPoint(x: f.midX, y: (w.height + w.safe.bottom - head) / 2); way = w.height - middle.y + size.height / 2 + 60
        // As wide as its word and the two nails.
        if let title { let h = 50 * w.grow; title.resize(width: min(size.width * 0.62, max(3, title.need + 0.1) * h), height: h); title.position.y = size.height / 2 + 2 }
        cross?.resize(46 * min(1.2, w.grow)); cross?.position = CGPoint(x: size.width / 2 - 8, y: size.height / 2 - 6)
        hang.position = CGPoint(x: middle.x, y: w.height)
        for (i, r) in ropes.enumerated() { r.position = CGPoint(x: (i == 0 ? -1 : 1) * size.width * 0.36, y: w.height); r.xScale = k * 1.2; r.yScale = (2 * w.height - middle.y - size.height / 2 + 20) / 200 }
        place()
    }
    public func update(_ dt: Double) {
        if !hasAsked { load() }
        clock += dt
        if isCovered != isAside, !isLeaving { isAside.toggle(); isDown = false; if !isAside { swing.velocity = 0.3; wait = 0.32 } }
        // The darkness belongs to the lowest sheet, so it does not flicker when one paper takes the place of another.
        shade.goal = isLeaving && !isFollowed || isAbove ? 0 : 0.58; shade.step(dt)
        if isLeaving {
            // A short dip before it goes up.
            let t = clock / 0.42; if !isAside { drop.jump(to: screen.services.reduceMotion ? 0 : Ease.windUp(Ease.clamp(t), 1.4)) }
            guard t < 1 else {
                let a = after; after = nil
                guard isFollowed else { screen.stage?.dismiss(screen); a?(); return }
                // it stays, without its paper, until the next one is there
                if let a { Self.darkness = shade.value; a() }
                if screen.stage?.sheets.last !== screen || t > 6 { Self.darkness = 0; screen.stage?.dismiss(screen) }
                return
            }
        } else if isAside {
            drop.frequency = 2.6; drop.goal = 1.1; drop.step(dt)
        } else {
            wait -= dt; if wait <= 0, isLoaded || clock > 0.6 { drop.frequency = 1.75; drop.goal = 0; drop.step(dt) }
            if !isDown, drop.value <= 0 { isDown = true; if !screen.services.reduceMotion { screen.services.play("ui_page", volume: 0.5, rate: 0.85, pan: 0) } }
        }
        swing.step(dt); place()
    }
    private func place() {
        let calm = screen.services.reduceMotion, up = screen.window.height + (calm ? 0 : drop.value * way)
        veil.alpha = max(0, shade.value); board.position = CGPoint(x: 0, y: middle.y - screen.window.height + (calm ? 0 : drop.value * way))
        ropes.forEach { $0.position.y = up }
        // Paper gives a little: long while it falls, short where it stops.
        board.yScale = calm ? 1 : 1 + max(-0.025, min(0.05, abs(drop.velocity) * 0.008)) * (drop.velocity < 0 ? 1 : -0.6)
        hang.zRotation = calm ? 0 : swing.value * 0.12
        // The calm paper does not fly, it fades.
        hang.alpha = !calm ? 1 : Ease.clamp(1.02 - drop.value) * (isLeaving ? Ease.clamp(1 - clock / 0.3) : 1)
        hang.isHidden = drop.value > 1.04 || hang.alpha < 0.01
    }
    /// A finger that is not on a button: beside the paper it closes the sheet, if that does no harm. (Not in the first moment: that is still the finger that opened it.)
    public func touch(_ f: Finger) {
        guard isClosable, !isLeaving, clock > 0.35, f.phase == .up, f.travel < 14, abs(f.point.x - middle.x) > size.width / 2 + 10 || abs(f.point.y - middle.y) > size.height / 2 + 10 else { return }
        screen.services.play("ui_back", volume: 1, rate: 1, pan: 0); close()
    }
    /// Pulls the paper up, takes the screen away and then goes on. `isFollowed` = with another sheet.
    public func close(isFollowed: Bool = false, then: (@MainActor () -> Void)? = nil) {
        guard !isLeaving else { return }
        self.isFollowed = isFollowed
        isLeaving = true; Self.leaving.insert(ObjectIdentifier(screen)); clock = 0; after = then; screen.buttons.forEach { $0.isListening = false }
        if !isAside { screen.services.play("ui_whoosh", volume: 0.35, rate: 1.35, pan: 0) }
    }
}

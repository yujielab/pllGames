import SpriteKit

/// One line of the settings: picture, words, switch. The whole line can be touched; the ball rolls to the other side and the water follows it.
public final class Toggle: Button {
    private let icon: SKSpriteNode?, slider = SKNode(), water = Sprite.trackOn.node(z: 1), ball = SKNode(), gold = Sprite.ballOn.node(z: 1), text: String
    private var word: Lettering?
    public private(set) var isSet: Bool
    /// Way of the ball from the middle to each end, in art units.
    private static let way = 27.0

    public init(_ text: String, icon: Sprite? = nil, isSet: Bool, width: CGFloat, height: CGFloat = 48, _ change: @escaping @MainActor (Bool) -> Void) {
        self.isSet = isSet; self.icon = icon?.node(); self.text = text
        slider.addChild(Sprite.trackOff.node()); slider.addChild(water); slider.addChild(ball); ball.zPosition = 2; ball.addChild(Sprite.ballOff.node()); ball.addChild(gold)
        let face = SKNode(); if let i = self.icon { face.addChild(i) }; face.addChild(slider)
        super.init(face, area: .zero, label: text) {}
        sound = "ui_toggle"; give = 0.035; place(isSet ? Self.way : -Self.way)
        action = { [weak self] in guard let self else { return }; set(!self.isSet); change(self.isSet) }
        resize(width: width, height: height)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func set(_ on: Bool) {
        guard on != isSet else { return }
        isSet = on; let from = Double(ball.position.x), to = on ? Self.way : -Self.way, time = 0.32
        slider.run(.customAction(withDuration: time) { [weak self] _, t in MainActor.assumeIsolated { self?.place(Ease.mix(from, to, Ease.back(min(1, Double(t) / time), 2.6))) } }, withKey: "roll")
        icon?.run(.wiggle(0.16, times: 2, duration: 0.34))
    }
    /// The ball cannot leave its track: where it wants to go further it is pressed against the wall.
    private func place(_ x: Double) {
        let c = max(-Self.way, min(Self.way, x)), over = min(0.2, abs(x - c) / 30), share = (c / Self.way + 1) / 2
        ball.position.x = c + (x > c ? 1 : -1) * over * 14; ball.xScale = 1 - over; ball.yScale = 1 + over * 0.5; water.alpha = share; gold.alpha = share
    }
    public override func pressed(_ on: Bool) { ball.removeAction(forKey: "press"); if on { ball.setScale(0.88) } else { ball.run(.pop(duration: 0.2), withKey: "press") } }

    public func resize(width: CGFloat, height: CGFloat) {
        area = CGRect(x: -width / 2, y: -height / 2, width: width, height: height)
        let k = height * 0.74 / 58, side = icon == nil ? 0 : height * 1.02, room = width - side - 118 * k - height * 0.2
        icon?.setScale(height * 0.8 / 84); icon?.position.x = -width / 2 + side / 2
        slider.setScale(k); slider.position.x = width / 2 - 55 * k
        // One line, or two that are a little smaller.
        word?.node.removeFromParent()
        var w = Lettering(text, size: height * 0.42, color: Palette.navy, align: .left)
        if w.width > room { w = Lettering(text, size: height * 0.36, color: Palette.navy, align: .left, maxWidth: room, wrap: room); w.node.position.y = w.height / 2 }
        w.node.position.x = -width / 2 + side + height * 0.06; face.addChild(w.node); word = w
    }
}

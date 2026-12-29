import SpriteKit

/// Something to press. The face is any node; the button squashes it in the same frame, plays the sound and gives the haptic answer.
open class Button: SKNode {
    /// The picture. Its owner may place and scale it freely, the squash happens one level above.
    public let face: SKNode
    private let body = SKNode()
    /// Touch area around the button's position, in the button's own coordinates. At least 44 x 44 points on the glass.
    public var area: CGRect
    public var sound: String? = "ui_tap"
    public var haptic = Haptic.tap
    public final var action: @MainActor () -> Void
    /// What VoiceOver says.
    public var label: String { didSet { accessibilityLabel = label } }
    public internal(set) weak var screen: Screen?
    public private(set) var isDown = false
    /// Where the finger was last, in the button's own coordinates: a board swings to the side that was hit.
    public private(set) var finger = CGPoint.zero
    /// How much the button is squashed under the finger; big things yield less.
    public var give: CGFloat = 0.09
    /// False = does not answer. How that looks is up to the button, see `enabled`.
    public var isEnabled = true { didSet { if isEnabled != oldValue { enabled(isEnabled) } } }
    /// False = looks as always but does not answer, for example while its sheet is being pulled up.
    public var isListening = true

    public init(_ face: SKNode, area: CGRect, label: String, action: @escaping @MainActor () -> Void) {
        self.face = face; self.area = area; self.action = action; self.label = label
        super.init()
        addChild(body); body.addChild(face); isAccessibilityElement = true; accessibilityLabel = label
    }
    public convenience init(_ s: Sprite, scale: CGFloat, label: String, action: @escaping @MainActor () -> Void) {
        let n = s.node(scale: scale)
        let w = max(44, s.width * scale), h = max(44, s.height * scale)
        let mx = (0.5 - s.anchor.x) * s.width * scale, my = (0.5 - s.anchor.y) * s.height * scale
        self.init(n, area: CGRect(x: mx - w / 2, y: my - h / 2, width: w, height: h), label: label, action: action)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    /// Subclasses change their picture here. Called when the finger comes down, leaves the button or lets go.
    open func pressed(_ on: Bool) {}
    /// Subclasses show here that they cannot be pressed just now, with a picture of their own.
    open func enabled(_ on: Bool) { body.alpha = on ? 1 : 0.45 }

    var isOn: Bool {
        var n: SKNode? = self
        while let m = n { if m.isHidden || m.alpha < 0.1 { return false }; if m === screen { break }; n = m.parent }
        return isEnabled && isListening
    }
    func hits(_ p: CGPoint) -> Bool { guard let screen else { return false }; let q = convert(p, from: screen); guard area.contains(q) else { return false }; finger = q; return true }

    func press(_ on: Bool) {
        guard on != isDown else { return }
        isDown = on; body.removeAction(forKey: "press"); pressed(on)
        if on { body.xScale = 1 + give * 0.55; body.yScale = 1 - give } else { body.run(SKAction.scale(to: 1, duration: 0.26) { Ease.back($0, 4) }, withKey: "press") }
    }
    /// Also used by VoiceOver's double tap.
    public func trigger() {
        guard isEnabled, isListening else { return }
        if let sound { screen?.services.play(sound, volume: 1, rate: .random(in: 0.96 ... 1.04), pan: 0) }
        screen?.services.feel(haptic); action()
    }
}

import SpriteKit

/// Something to press. The face is any node; the button squashes it, plays the sound and gives the haptic answer.
open class Button: SKNode {
    public let face: SKNode
    /// Touch area around the button's position, in the button's own coordinates. At least 44 x 44 points on the glass.
    public var area: CGRect
    public var sound: String? = "ui_tap"
    public var haptic = Haptic.tap
    public var action: @MainActor () -> Void
    /// What VoiceOver says.
    public var label: String { didSet { accessibilityLabel = label } }
    public internal(set) weak var screen: Screen?
    public private(set) var isDown = false
    public var isEnabled = true { didSet { face.alpha = isEnabled ? 1 : 0.45 } }

    public init(_ face: SKNode, area: CGRect, label: String, action: @escaping @MainActor () -> Void) {
        self.face = face; self.area = area; self.action = action; self.label = label
        super.init()
        addChild(face); isAccessibilityElement = true; accessibilityLabel = label
    }
    public convenience init(_ s: Sprite, scale: CGFloat, label: String, action: @escaping @MainActor () -> Void) {
        let n = s.node(scale: scale)
        let w = max(44, s.width * scale), h = max(44, s.height * scale)
        let mx = (0.5 - s.anchor.x) * s.width * scale, my = (0.5 - s.anchor.y) * s.height * scale
        self.init(n, area: CGRect(x: mx - w / 2, y: my - h / 2, width: w, height: h), label: label, action: action)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    var isOn: Bool { var n: SKNode? = self; while let m = n { if m.isHidden || m.alpha < 0.1 { return false }; if m === screen { break }; n = m.parent }; return isEnabled }
    func hits(_ p: CGPoint) -> Bool { guard let screen else { return false }; return area.contains(convert(p, from: screen)) }

    func press(_ on: Bool) {
        guard on != isDown else { return }
        isDown = on; face.removeAction(forKey: "press")
        let base = face.userScale
        face.run(on ? .scaleX(to: base * 1.05, y: base * 0.9, duration: 0.05) : SKAction.scale(to: base, duration: 0.22).eased { Ease.back($0, 3) }, withKey: "press")
    }
    /// Also used by VoiceOver's double tap.
    public func trigger() {
        guard isEnabled else { return }
        if let sound { screen?.services.play(sound, volume: 1, rate: 1, pan: 0) }
        screen?.services.feel(haptic); action()
    }
}

extension SKNode {
    /// Scale the node had before a button began to squash it.
    fileprivate var userScale: CGFloat {
        if let s = base { return s.scale }
        let k = BaseScale(xScale); addChild(k); return k.scale
    }
    private var base: BaseScale? { children.first { $0 is BaseScale } as? BaseScale }
}
private final class BaseScale: SKNode {
    let scale: CGFloat
    init(_ s: CGFloat) { scale = s; super.init(); isHidden = true }
    required init?(coder aDecoder: NSCoder) { nil }
}

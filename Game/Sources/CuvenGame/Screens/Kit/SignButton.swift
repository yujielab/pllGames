import SpriteKit

/// A wooden board with a word on it: the button of the game. Width and height are points and at the same time the touch area.
public final class SignButton: Button {
    public typealias Look = Plate.Look
    private let plate: Plate
    public var size: CGSize { plate.size }
    /// Width that this word needs without being made smaller, as a multiple of the height.
    public var need: CGFloat { plate.need }

    public init(_ text: String, _ look: Look = .coral, width: CGFloat = 200, height: CGFloat = 60, icon: Sprite? = nil, portrait: Porthole? = nil, share: CGFloat = 0.42, action: @escaping @MainActor () -> Void) {
        plate = Plate(text, look, width: width, height: height, icon: icon, portrait: portrait, share: share)
        super.init(plate, area: CGRect(x: -width / 2, y: -height / 2, width: width, height: height), label: text, action: action)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func resize(width: CGFloat, height: CGFloat) { area = CGRect(x: -width / 2, y: -height / 2, width: width, height: height); plate.resize(width: width, height: height) }
    /// Another word on the same board; it gives a small hop so that the change is seen.
    public func set(_ text: String, _ look: Look? = nil) { label = text; plate.set(text, look) }
    public override func pressed(_ on: Bool) { plate.isDown = on }
}

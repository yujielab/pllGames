import SpriteKit

/// A wooden board with a word on it: the button of the game. Width and height are points and at the same time the touch area.
/// Under the finger the board goes flat against the wall and the word goes with it.
public final class SignButton: Button {
    public enum Look: Sendable {
        /// The one thing to do, something else that is good, something quiet.
        case coral, sea, cream
        var up: Sprite { self == .coral ? .signCoral : self == .sea ? .signSea : .signCream }
        var down: Sprite { self == .coral ? .signCoralDown : self == .sea ? .signSeaDown : .signCreamDown }
    }
    private let board: Slices, words = SKNode(), icon: Sprite?, picture: SKSpriteNode?
    private var word: Lettering?, look: Look, text: String
    public private(set) var size: CGSize
    /// Size of the letters as a part of the height.
    private let share: CGFloat

    public init(_ text: String, _ look: Look = .coral, width: CGFloat = 200, height: CGFloat = 60, icon: Sprite? = nil, share: CGFloat = 0.42, action: @escaping @MainActor () -> Void) {
        self.share = share; self.look = look; self.text = text; size = CGSize(width: width, height: height)
        board = Slices.sign(look.up, width: 420); self.icon = icon; picture = icon?.node()
        let face = SKNode(); face.addChild(board); face.addChild(words); words.zPosition = 1
        super.init(face, area: .zero, label: text, action: action)
        if let picture { words.addChild(picture) }
        resize(width: width, height: height)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func resize(width: CGFloat, height: CGFloat) {
        size = CGSize(width: width, height: height); area = CGRect(x: -width / 2, y: -height / 2, width: width, height: height)
        board.setScale(height / 130); board.resize(width: width / (height / 130))
        write()
    }
    /// Another word on the same board; it gives a small hop so that the change is seen.
    public func set(_ text: String, _ look: Look? = nil) {
        guard text != self.text || look ?? self.look != self.look else { return }
        self.text = text; label = text; if let look { self.look = look }
        board.show(isDown ? self.look.down : self.look.up); write(); face.run(.squash())
    }
    /// Width that this word needs without being made smaller, as a multiple of the height.
    public var need: CGFloat { Lettering(text, size: share).width + 0.8 + (icon == nil ? 0 : 0.72) }
    public override func pressed(_ on: Bool) { board.show(on ? look.down : look.up); place() }

    private func write() {
        word?.node.removeFromParent()
        let h = size.height, room = size.width - h * 0.8 - (picture == nil ? 0 : h * 0.62)
        let l = Lettering(text, size: h * share, color: look == .cream ? Palette.navy : Palette.foam, outline: look == .cream ? nil : (Palette.ink, h * 0.05), maxWidth: room)
        words.addChild(l.node); word = l
        if let picture, let icon {
            let side = h * 0.6, gap = h * 0.12, all = side + gap + l.width
            picture.setScale(side / max(icon.width, icon.height)); picture.position.x = -all / 2 + side / 2; l.node.position.x = all / 2 - l.width / 2
        }
        place()
    }
    /// The front of the board sits a little above the middle; pressed, it moves down and to the right.
    private func place() { let k = size.height / 130; words.position = isDown ? CGPoint(x: 5 * k, y: -5 * k) : CGPoint(x: 0, y: 7 * k) }
}

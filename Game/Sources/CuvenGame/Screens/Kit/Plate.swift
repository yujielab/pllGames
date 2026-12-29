import SpriteKit

/// A wooden board with a word on it. As the face of a `SignButton` it is the button of the game; alone it is a title or a label.
/// Units: points, origin = middle of the board.
public final class Plate: SKNode {
    public enum Look: Sendable {
        /// The one thing to do, something else that is good, something quiet.
        case coral, sea, cream
        var up: Sprite { self == .coral ? .signCoral : self == .sea ? .signSea : .signCream }
        var down: Sprite { self == .coral ? .signCoralDown : self == .sea ? .signSeaDown : .signCreamDown }
        /// White letters have a rim in the dark shade of their board; dark letters on the cream board need none.
        var rim: SKColor? { self == .coral ? Palette.coralDeep : self == .sea ? Palette.seaDeep : nil }
    }
    private let board: Slices, words = SKNode()
    /// The picture before the word: how large it is in its own units, which part of the height it takes, and -1 if it is mirrored.
    private let picture: SKSpriteNode?, extent: CGFloat, part: CGFloat, turn: CGFloat
    private var word: Lettering?, look: Look
    public private(set) var text: String, size: CGSize
    /// Size of the letters as a part of the height.
    private let share: CGFloat
    /// Flat against the wall under a finger; the word goes with it.
    public var isDown = false { didSet { if isDown != oldValue { board.show(isDown ? look.down : look.up); place() } } }

    /// `cook` = his small head instead of an icon, a little larger than one, and it looks at the word.
    public init(_ text: String, _ look: Look, width: CGFloat, height: CGFloat, icon: Sprite? = nil, cook: Chef? = nil, share: CGFloat = 0.42) {
        let s = cook?.badge.happy ?? icon
        self.text = text; self.look = look; self.share = share; size = CGSize(width: width, height: height)
        board = Slices.sign(look.up, width: 420); picture = s?.node(); extent = s.map { max($0.width, $0.height) } ?? 1; part = cook == nil ? 0.6 : 0.76; turn = cook?.looks.looksRight == false ? -1 : 1
        if cook != nil { picture?.anchorPoint = CGPoint(x: 0.5, y: 0.5) }
        super.init()
        addChild(board); addChild(words); words.zPosition = 1; if let picture { words.addChild(picture) }
        resize(width: width, height: height)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func resize(width: CGFloat, height: CGFloat) {
        size = CGSize(width: width, height: height); board.setScale(height / 130); board.resize(width: width / (height / 130)); write()
    }
    /// Another word on the same board; it gives a small hop so that the change is seen.
    public func set(_ text: String, _ look: Look? = nil) {
        guard text != self.text || look ?? self.look != self.look else { return }
        self.text = text; if let look { self.look = look }
        board.show(isDown ? self.look.down : self.look.up); write(); run(.squash(), withKey: "hop")
    }
    /// Width that this word needs without being made smaller, as a multiple of the height.
    public var need: CGFloat { Lettering(text, size: share).width + 0.8 + (picture == nil ? 0 : part + 0.12) }

    private func write() {
        word?.node.removeFromParent()
        let h = size.height, room = size.width - h * 0.8 - (picture == nil ? 0 : h * (part + 0.02))
        let l = Lettering(text, size: h * share, color: look == .cream ? Palette.navy : Palette.foam, outline: look.rim.map { ($0, h * 0.05) }, maxWidth: room)
        words.addChild(l.node); word = l
        if let picture {
            let side = h * part, gap = h * 0.12, all = side + gap + l.width
            picture.setScale(side / extent); picture.xScale *= turn; picture.position.x = -all / 2 + side / 2; l.node.position.x = all / 2 - l.width / 2
        }
        place()
    }
    /// The front of the board sits a little above the middle; pressed, it moves down and to the right.
    private func place() { let k = size.height / 130; words.position = isDown ? CGPoint(x: 5 * k, y: -5 * k) : CGPoint(x: 0, y: 7 * k) }
}

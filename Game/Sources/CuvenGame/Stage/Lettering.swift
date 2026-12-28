import SpriteKit

/// The two lettering styles of the game. Both fonts are in the app (SIL Open Font License).
public enum Face: String, Sendable {
    /// Signs, names, buttons and short calls, Chinese and Latin.
    case sign = "ZCOOLQingKeHuangYou-Regular"
    /// Digits, codes and Latin titles.
    case digit = "LilitaOne"
    /// Longer sentences.
    case text = "ZCOOLKuaiLe-Regular"
}

/// One line (or paragraph) of text with an optional ink outline and drop shadow, centred on capital height instead of on the font's box,
/// so that Chinese, Latin and digits sit in the middle of a board on every system.
public final class Lettering {
    public let node = SKNode()
    private let front = SKLabelNode(), back: SKLabelNode?, shade: SKLabelNode?
    private let face: Face, outline: (SKColor, CGFloat)?
    public private(set) var size: CGFloat
    public private(set) var text: String
    /// Widest line the text may take. Longer text is scaled down to fit.
    public var maxWidth: CGFloat? { didSet { fit() } }

    public init(_ text: String, size: CGFloat, color: SKColor = Palette.foam, face: Face = .sign, outline: (SKColor, CGFloat)? = nil, shadow: (SKColor, CGVector)? = nil, align: SKLabelHorizontalAlignmentMode = .center, maxWidth: CGFloat? = nil, wrap: CGFloat? = nil) {
        self.text = text; self.size = size; self.face = face; self.outline = outline; self.maxWidth = maxWidth
        back = outline == nil ? nil : SKLabelNode(); shade = shadow == nil ? nil : SKLabelNode()
        for l in [shade, back, front].compactMap({ $0 }) {
            l.fontName = face.rawValue; l.fontSize = size; l.horizontalAlignmentMode = align; l.verticalAlignmentMode = .baseline
            if let wrap { l.numberOfLines = 0; l.preferredMaxLayoutWidth = wrap; l.verticalAlignmentMode = .top }
            l.position.y = wrap == nil ? -size * Self.middle(face) : 0
            node.addChild(l)
        }
        front.fontColor = color; front.zPosition = 0.02
        shade?.fontColor = shadow?.0; if let v = shadow?.1 { shade?.position.x += v.dx; shade?.position.y += v.dy }
        back?.zPosition = 0.01
        set(text)
    }

    /// Height of the visual middle of a line above its baseline, as a part of the font size.
    private static func middle(_ f: Face) -> CGFloat { f == .digit ? 0.345 : 0.36 }

    public func set(_ s: String) {
        text = s; front.text = s; shade?.text = s
        if let back, let outline { back.outlined(s, font: face.rawValue, size: size, color: outline.0, width: outline.1) }
        fit()
    }
    public var color: SKColor { get { front.fontColor ?? .white } set { front.fontColor = newValue } }
    public var width: CGFloat { front.frame.width * node.xScale }
    public var height: CGFloat { front.frame.height * node.yScale }
    private func fit() {
        guard let m = maxWidth else { return }
        let w = front.frame.width; node.setScale(w > m ? m / w : 1)
    }
}

extension SKLabelNode {
    /// Text drawn as a thick rounded outline, to lie behind the same text.
    fileprivate func outlined(_ s: String, font: String, size: CGFloat, color: SKColor, width: CGFloat) {
        #if canImport(UIKit)
        let style = NSMutableParagraphStyle(); style.alignment = horizontalAlignmentMode == .left ? .left : horizontalAlignmentMode == .right ? .right : .center
        attributedText = NSAttributedString(string: s, attributes: [
            .font: UIFont(name: font, size: size) ?? .boldSystemFont(ofSize: size), .foregroundColor: color, .strokeColor: color,
            .strokeWidth: -200 * width / size, .paragraphStyle: style,
        ])
        #else
        text = s; fontColor = color; outline = color; outlineWidth = width
        #endif
    }
}

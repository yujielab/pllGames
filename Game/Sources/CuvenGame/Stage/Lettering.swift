import SpriteKit

/// What a text is for. The font follows from that and from the script of the text, because the Latin letters
/// inside the two Chinese fonts do not belong into a cartoon. All fonts lie in the app (SIL Open Font License).
public enum Face: Sendable {
    /// Buttons, names, short calls.
    case sign
    /// Painted by hand on a board: headlines, arrow boards, stamps.
    case hand
    /// Digits and codes.
    case digit
    /// Sentences.
    case text

    func font(for s: String) -> Font {
        let isLatin = !s.unicodeScalars.contains { $0.value > 0x2E80 }
        switch self {
        case .digit: return .lilita
        case .sign: return isLatin ? .lilita : .huangYou
        case .hand: return isLatin ? .lilita : .kuaiLe
        case .text: return isLatin ? .grandstander : .kuaiLe
        }
    }
}

/// A font with the measures that place its letters: top and bottom of a full letter above the baseline and the distance of two lines, as parts of the size.
/// They are written down here because the boxes that the system reports differ from version to version.
struct Font: Equatable {
    let name: String, top: CGFloat, bottom: CGFloat, line: CGFloat
    static let huangYou = Font(name: "ZCOOLQingKeHuangYou-Regular", top: 0.81, bottom: -0.10, line: 1.20)
    static let kuaiLe = Font(name: "ZCOOLKuaiLe-Regular", top: 0.77, bottom: -0.05, line: 1.24)
    static let lilita = Font(name: "LilitaOne", top: 0.70, bottom: 0, line: 1.08)
    static let grandstander = Font(name: "Grandstander-Bold", top: 0.65, bottom: 0, line: 1.16)
}

/// One line or a small paragraph with an optional ink outline and drop shadow. Letters are centred on their visible height,
/// so that Chinese, Latin and digits sit in the middle of a board on every system.
public final class Lettering {
    /// Origin = middle of the text; of a text with `wrap` the middle of its upper edge.
    public let node = SKNode()
    private struct Row { let front = SKLabelNode(), back: SKLabelNode?, shade: SKLabelNode? }
    private var rows: [Row] = [], font = Font.huangYou
    private let face: Face, outline: (SKColor, CGFloat)?, shadow: (SKColor, CGVector)?, align: SKLabelHorizontalAlignmentMode, wrap: CGFloat?
    public let size: CGFloat
    public private(set) var text = ""
    private var inner = CGSize.zero
    /// Widest line the text may take. Longer text is scaled down to fit.
    public var maxWidth: CGFloat? { didSet { fit() } }
    public var color: SKColor { didSet { rows.forEach { $0.front.fontColor = color } } }

    /// `wrap` = longest line of a paragraph: it is broken into lines of about the same length, never before a punctuation mark.
    public init(_ text: String, size: CGFloat, color: SKColor = Palette.foam, face: Face = .sign, outline: (SKColor, CGFloat)? = nil, shadow: (SKColor, CGVector)? = nil, align: SKLabelHorizontalAlignmentMode = .center, maxWidth: CGFloat? = nil, wrap: CGFloat? = nil) {
        self.size = size; self.color = color; self.face = face; self.outline = outline; self.shadow = shadow; self.align = align; self.maxWidth = maxWidth; self.wrap = wrap
        rows.append(row()); write(text)
    }
    /// Another text. Costs nothing if it is the same.
    public func set(_ s: String) { if s != text { write(s) } }
    /// Size of the letters in the coordinates of the parent.
    public var width: CGFloat { inner.width * node.xScale }
    public var height: CGFloat { inner.height * node.yScale }

    private func row() -> Row {
        let r = Row(back: outline == nil ? nil : SKLabelNode(), shade: shadow == nil ? nil : SKLabelNode())
        for (i, l) in [r.shade, r.back, r.front].enumerated() { if let l { l.fontSize = size; l.horizontalAlignmentMode = align; l.verticalAlignmentMode = .baseline; l.zPosition = 0.01 * CGFloat(i); node.addChild(l) } }
        r.front.fontColor = color; r.shade?.fontColor = shadow?.0
        return r
    }
    private func write(_ s: String) {
        text = s; font = face.font(for: s)
        let lines = wrap.map { LineBreaks.lines(s, font: font.name, width: $0 / size) } ?? s.split(separator: "\n", omittingEmptySubsequences: false).map(String.init)
        while rows.count < lines.count { rows.append(row()) }
        let step = font.line * size, full = CGFloat(max(1, lines.count) - 1) * step + (font.top - font.bottom) * size
        var y = (wrap == nil ? full / 2 : 0) - font.top * size, widest: CGFloat = 0
        for (i, r) in rows.enumerated() {
            let t = i < lines.count ? lines[i] : ""
            for l in [r.front, r.shade] { l?.fontName = font.name; l?.text = t; l?.position = CGPoint(x: 0, y: y) }
            if let v = shadow?.1 { r.shade?.position = CGPoint(x: v.dx, y: y + v.dy) }
            if let b = r.back, let outline { b.position = CGPoint(x: 0, y: y); b.outlined(t, font: font.name, size: size, color: outline.0, width: outline.1) }
            if !t.isEmpty { widest = max(widest, r.front.frame.width) }
            y -= step
        }
        inner = CGSize(width: widest, height: full); fit()
    }
    private func fit() { if let m = maxWidth { node.setScale(inner.width > m ? m / inner.width : 1) } }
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
        fontName = font; text = s; fontColor = color; outline = color; outlineWidth = width
        #endif
    }
}

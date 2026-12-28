import SpriteKit
#if canImport(UIKit)
import CoreText
import UIKit
#endif

/// One line of a `Lettering`: letters, a round outline behind them, a shadow behind both. The node lies on the baseline.
///
/// On the phone the line is drawn into one picture, because labels of SpriteKit have no round outlines and place a text with attributes at another height than one without.
/// The browser preview paints three labels. Both measure the line by the advance of its letters, so it breaks and fits the same.
final class LetterRow {
    let node = SKNode()
    var color: SKColor { didSet { if color != oldValue { paint() } } }
    private(set) var width: CGFloat = 0
    private let size: CGFloat, outline: (SKColor, CGFloat)?, shadow: (SKColor, CGVector)?, align: SKLabelHorizontalAlignmentMode
    private var text = "", font = ""

    init(size: CGFloat, color: SKColor, outline: (SKColor, CGFloat)?, shadow: (SKColor, CGVector)?, align: SKLabelHorizontalAlignmentMode) {
        self.size = size; self.color = color; self.outline = outline; self.shadow = shadow; self.align = align
        prepare()
    }
    func write(_ s: String, font f: String) { if s != text || f != font { text = s; font = f; width = Self.width(s, font: f, size: size); paint() } }

    #if canImport(UIKit)
    private let picture = SKSpriteNode()
    private func prepare() { node.addChild(picture) }

    static func width(_ s: String, font: String, size: CGFloat) -> CGFloat { s.isEmpty ? 0 : CGFloat(CTLineGetTypographicBounds(line(s, font, size), nil, nil, nil)) }
    private static var fonts: [String: CTFont] = [:]
    private static func ctFont(_ name: String, _ size: CGFloat) -> CTFont { let key = "\(name) \(size)", f = fonts[key] ?? CTFontCreateWithName(name as CFString, size, nil); fonts[key] = f; return f }
    /// Latin letters and digits inside a Chinese line come from the Latin font of the same face. (The browser does the same with `LATIN` in host.js.)
    private static let latin = ["ZCOOLQingKeHuangYou-Regular": "LilitaOne", "ZCOOLKuaiLe-Regular": "Grandstander-Bold"]
    private static func line(_ s: String, _ font: String, _ size: CGFloat) -> CTLine {
        let all = NSMutableAttributedString(string: s), key = NSAttributedString.Key(kCTFontAttributeName as String)
        all.addAttribute(key, value: ctFont(font, size), range: NSRange(location: 0, length: all.length))
        if let other = latin[font] { for (i, u) in s.utf16.enumerated() where (0x20 ... 0x7E).contains(u) || (0xA0 ... 0x24F).contains(u) { all.addAttribute(key, value: ctFont(other, size), range: NSRange(location: i, length: 1)) } }
        return CTLineCreateWithAttributedString(all)
    }
    /// The outlines of all letters, baseline at y = 0, y upwards.
    private static func path(_ line: CTLine) -> CGPath {
        let all = CGMutablePath()
        for run in CTLineGetGlyphRuns(line) as! [CTRun] {
            let n = CTRunGetGlyphCount(run); guard n > 0 else { continue }
            var glyphs = [CGGlyph](repeating: 0, count: n), places = [CGPoint](repeating: .zero, count: n)
            CTRunGetGlyphs(run, CFRange(location: 0, length: 0), &glyphs); CTRunGetPositions(run, CFRange(location: 0, length: 0), &places)
            guard let f = (CTRunGetAttributes(run) as NSDictionary)[kCTFontAttributeName] else { continue }
            let font = f as! CTFont                                                         // a Core Foundation type: the cast cannot fail
            for i in 0 ..< n { if let g = CTFontCreatePathForGlyph(font, glyphs[i], nil) { all.addPath(g, transform: CGAffineTransform(translationX: places[i].x, y: places[i].y)) } }
        }
        return all
    }
    private func paint() {
        let letters = Self.path(Self.line(text, font, size))
        guard !text.isEmpty, !letters.isEmpty else { picture.isHidden = true; return }
        let edge = (outline?.1 ?? 0) + 1, ink = letters.boundingBoxOfPath.insetBy(dx: -edge, dy: -edge), v = shadow?.1 ?? .zero
        let box = (shadow == nil ? ink : ink.union(ink.offsetBy(dx: v.dx, dy: v.dy))).integral
        let format = UIGraphicsImageRendererFormat(); format.scale = size < 60 ? 3 : 2; format.opaque = false; format.preferredRange = .standard
        let image = UIGraphicsImageRenderer(size: box.size, format: format).image { c in
            let g = c.cgContext; g.translateBy(x: -box.minX, y: box.maxY); g.scaleBy(x: 1, y: -1); g.setLineJoin(.round); g.setLineCap(.round)
            if let s = shadow { g.saveGState(); g.translateBy(x: v.dx, y: v.dy); g.addPath(letters); g.setFillColor(s.0.cgColor); g.fillPath(); g.restoreGState() }
            if let o = outline { g.addPath(letters); g.setStrokeColor(o.0.cgColor); g.setLineWidth(o.1 * 2); g.strokePath(); g.addPath(letters); g.setFillColor(o.0.cgColor); g.fillPath() }
            g.addPath(letters); g.setFillColor(color.cgColor); g.fillPath()
        }
        let t = SKTexture(image: image); t.usesMipmaps = true
        picture.isHidden = false; picture.texture = t; picture.size = box.size
        // the baseline and the left end, the middle or the right end of the line lie on the node
        let start = align == .center ? -width / 2 : align == .right ? -width : 0
        picture.anchorPoint = CGPoint(x: -(box.minX + start) / box.width, y: -box.minY / box.height)
    }
    #else
    private let front = SKLabelNode(), back = SKLabelNode(), shade = SKLabelNode()
    private func prepare() {
        for (i, l) in [shade, back, front].enumerated() { l.fontSize = size; l.horizontalAlignmentMode = align; l.verticalAlignmentMode = .baseline; l.zPosition = 0.01 * CGFloat(i); if i == 2 || (i == 1 ? outline != nil : shadow != nil) { node.addChild(l) } }
        if let s = shadow { shade.fontColor = s.0; shade.position = CGPoint(x: s.1.dx, y: s.1.dy) }
        if let o = outline { back.fontColor = o.0; back.outline = o.0; back.outlineWidth = o.1 }
    }
    private static let ruler = SKLabelNode()
    static func width(_ s: String, font: String, size: CGFloat) -> CGFloat { ruler.fontName = font; ruler.fontSize = size; ruler.text = s; return s.isEmpty ? 0 : ruler.frame.width }
    private func paint() { for l in [front, back, shade] { l.fontName = font; l.text = text }; front.fontColor = color }
    #endif
}

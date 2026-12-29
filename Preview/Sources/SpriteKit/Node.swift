// Stand-in for SKNode and its simple subclasses: same names, same rules (y up, parents first, zPosition adds up along the tree).
@MainActor open class SKNode: UIResponder {
    open var position = CGPoint.zero
    open var zPosition: CGFloat = 0
    open var zRotation: CGFloat = 0
    open var xScale: CGFloat = 1
    open var yScale: CGFloat = 1
    open var alpha: CGFloat = 1
    open var speed: CGFloat = 1
    open var isPaused = false
    open var isHidden = false
    open var isUserInteractionEnabled = false
    open var name: String?
    public private(set) weak var parent: SKNode?
    public private(set) var children: [SKNode] = []
    var running: [(key: String?, run: ActionRun, begin: Double?)] = []
    private var time = 0.0                                                             // the node's own time, for its actions
    // names that exist on the phone, see Names.swift
    open var userData: AnyObject?, entity: AnyObject?, physicsBody: AnyObject?, constraints: [AnyObject]?, reachConstraints: AnyObject?, focusBehavior = 0, attributeValues: [String: AnyObject] = [:]

    public override init() { super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }

    open var scene: SKScene? { var n: SKNode? = self; while let p = n { if let s = p as? SKScene { return s }; n = p.parent }; return nil }
    open func addChild(_ node: SKNode) { insertChild(node, at: children.count) }
    open func insertChild(_ node: SKNode, at index: Int) {
        precondition(node.parent == nil, "Attemped to add a SKNode which already has a parent: \(node.name ?? "\(type(of: node))")")
        precondition(node !== self, "a node cannot be its own child")
        node.parent = self; children.insert(node, at: index)
    }
    open func removeFromParent() { guard let p = parent else { return }; p.children.removeAll { $0 === self }; parent = nil }
    open func removeAllChildren() { for c in children { c.parent = nil }; children = [] }
    open func removeChildren(in nodes: [SKNode]) { for n in nodes where n.parent === self { n.removeFromParent() } }
    open func move(toParent p: SKNode) { let m = p.world().inverse().concat(world()); removeFromParent(); p.addChild(self); position = CGPoint(x: m.tx, y: m.ty); zRotation = atan2(m.b, m.a) }
    open func inParentHierarchy(_ p: SKNode) -> Bool { var n = parent; while let q = n { if q === p { return true }; n = q.parent }; return false }
    open func childNode(withName name: String) -> SKNode? {
        if name.hasPrefix("//") { let k = String(name.dropFirst(2)); for c in children { if c.name == k { return c }; if let d = c.childNode(withName: name) { return d } }; return nil }
        return children.first { $0.name == name }
    }
    open func enumerateChildNodes(withName name: String, using block: (SKNode, UnsafeMutablePointer<Bool>) -> Void) { var stop = false; for c in children where c.name == name { block(c, &stop); if stop { return } } }
    open func setScale(_ s: CGFloat) { xScale = s; yScale = s }

    // actions
    open func run(_ action: SKAction) { running.append((nil, ActionRun(action), nil)) }
    open func run(_ action: SKAction, withKey key: String) { removeAction(forKey: key); running.append((key, ActionRun(action), nil)) }
    open func run(_ action: SKAction, completion block: @escaping @MainActor () -> Void) { running.append((nil, ActionRun(.sequence([action, SKAction(.call(block))])), nil)) }
    open func hasActions() -> Bool { !running.isEmpty }
    open func action(forKey key: String) -> SKAction? { running.first { $0.key == key }?.run.action }
    open func removeAction(forKey key: String) { running.removeAll { $0.key == key } }
    open func removeAllActions() { running = [] }

    // geometry
    func local() -> SKMatrix {
        let c = cos(zRotation), s = sin(zRotation)
        return SKMatrix(a: c * xScale, b: s * xScale, c: -s * yScale, d: c * yScale, tx: position.x, ty: position.y)
    }
    func world() -> SKMatrix { var m = local(), n = parent; while let p = n { if p is SKScene { break }; m = p.local().concat(m); n = p.parent }; return m }
    var ownRect: CGRect { .null }
    open var frame: CGRect { ownRect.isNull ? CGRect(origin: position, size: .zero) : local().bounds(ownRect) }
    open func calculateAccumulatedFrame() -> CGRect {
        func walk(_ n: SKNode, _ m: SKMatrix) -> CGRect {
            var r = n.ownRect.isNull ? CGRect.null : m.bounds(n.ownRect)
            for c in n.children { r = r.union(walk(c, m.concat(c.local()))) }                   // hidden ones count, too
            return r
        }
        let r = walk(self, local()); return r.isNull ? CGRect(origin: position, size: .zero) : r
    }
    open func contains(_ p: CGPoint) -> Bool { calculateAccumulatedFrame().contains(p) }
    open func convert(_ p: CGPoint, from node: SKNode) -> CGPoint { world().inverse().apply(node.world().apply(p)) }
    open func convert(_ p: CGPoint, to node: SKNode) -> CGPoint { node.world().inverse().apply(world().apply(p)) }

    open func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {}
    open func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {}
    open func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {}
    open func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {}

    func paint(_ canvas: any SKCanvas, _ m: SKMatrix, _ alpha: Double) {}

    func advance(_ dt: Double) {
        if isPaused { return }
        let d = dt * speed; time += d; var i = 0
        while i < running.count {                                                       // an action that is started by another one takes part in the same frame
            let r = running[i].run, begin = running[i].begin ?? time; running[i].begin = begin
            let over = r.update(self, time - begin)
            if let j = running.firstIndex(where: { $0.run === r }) { if over != nil { running.remove(at: j); i = j } else { i = j + 1 } }
        }
        for c in children { c.advance(d) }
    }
}

@MainActor open class SKSpriteNode: SKNode {
    open var lightingBitMask: UInt32 = 0, shadowCastBitMask: UInt32 = 0, shadowedBitMask: UInt32 = 0, normalTexture: SKTexture?, shader: AnyObject?, warpGeometry: AnyObject?, subdivisionLevels = 0
    open var texture: SKTexture?
    open var color: UIColor
    open var colorBlendFactor: CGFloat = 0
    open var blendMode: SKBlendMode = .alpha
    /// Like on the phone, the size is seen from the parent: it changes with the scale, and setting it at another scale than 1 sets the picture behind it.
    open var size: CGSize {
        get { CGSize(width: base.width * abs(xScale), height: base.height * abs(yScale)) }
        set { base = CGSize(width: xScale == 0 ? base.width : newValue.width / abs(xScale), height: yScale == 0 ? base.height : newValue.height / abs(yScale)) }
    }
    private var base = CGSize.zero
    open var anchorPoint = CGPoint(x: 0.5, y: 0.5)
    open var centerRect = CGRect(x: 0, y: 0, width: 1, height: 1)
    public init(texture: SKTexture?, color: UIColor, size: CGSize) { self.texture = texture; self.color = color; base = size; super.init() }
    public convenience init(texture: SKTexture?) { self.init(texture: texture, color: .white, size: texture?.size() ?? .zero) }
    public convenience init(texture: SKTexture?, size: CGSize) { self.init(texture: texture, color: .white, size: size) }
    public convenience init(color: UIColor, size: CGSize) { self.init(texture: nil, color: color, size: size) }
    public convenience init(imageNamed name: String) { self.init(texture: SKTexture(imageNamed: name)) }
    public required init?(coder aDecoder: NSCoder) { nil }
    override var ownRect: CGRect { CGRect(x: -anchorPoint.x * base.width, y: -anchorPoint.y * base.height, width: base.width, height: base.height) }
    override func paint(_ canvas: any SKCanvas, _ m: SKMatrix, _ alpha: Double) {
        guard let t = texture else { canvas.box(m, rect: ownRect, radius: 0, fill: color, stroke: nil, line: 0, alpha: alpha, blend: blendMode); return }
        let c = centerRect, full = c.minX == 0 && c.minY == 0 && c.width == 1 && c.height == 1
        // like SpriteKit, a sprite with a centerRect is stretched by its scale, so its borders keep the size they have at scale 1
        let slice = full ? nil : UIEdgeInsets(top: 1 - c.maxY, left: c.minX, bottom: c.minY, right: 1 - c.maxX)
        // and like SpriteKit, at a scale of exactly 1 its borders fill the whole picture (seen on the phone, 29 December)
        let own = CGSize(width: abs(xScale) == 1 && c.width < 1 ? 1 - c.width : abs(xScale), height: abs(yScale) == 1 && c.height < 1 ? 1 - c.height : abs(yScale))
        canvas.image(t.name, m, rect: ownRect, part: t.part, slice: slice, own: own, alpha: alpha, tint: colorBlendFactor > 0 ? UIColor.white.mixed(with: color.withAlphaComponent(1), colorBlendFactor) : nil, blend: blendMode)
    }
}

public enum SKLabelHorizontalAlignmentMode: Int { case center, left, right }
public enum SKLabelVerticalAlignmentMode: Int { case baseline, center, top, bottom }
@MainActor open class SKLabelNode: SKNode {
    open var text: String?
    open var fontName: String?
    open var fontSize: CGFloat = 32
    open var fontColor: UIColor? = .white
    open var horizontalAlignmentMode: SKLabelHorizontalAlignmentMode = .center
    open var verticalAlignmentMode: SKLabelVerticalAlignmentMode = .baseline
    open var numberOfLines = 1
    open var preferredMaxLayoutWidth: CGFloat = 0
    /// Only in the stand-in; on iOS the game uses an attributed string for this.
    open var outline: UIColor?
    open var outlineWidth: CGFloat = 0
    public override init() { super.init() }
    public init(fontNamed name: String?) { fontName = name; super.init() }
    public init(text: String?) { self.text = text; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    private func width(_ s: String) -> Double { SKHost.canvas?.textWidth(s, font: fontName ?? "", size: fontSize) ?? Double(s.count) * fontSize * 0.6 }
    private func lines() -> [String] {
        guard let text else { return [] }
        var out: [String] = []
        for para in text.split(separator: "\n", omittingEmptySubsequences: false) {
            guard numberOfLines != 1, preferredMaxLayoutWidth > 0 else { out.append(String(para)); continue }
            var line = "", word = ""
            func flush() { if !line.isEmpty, width(line + word) > preferredMaxLayoutWidth { out.append(line); line = word.first == " " ? String(word.dropFirst()) : word } else { line += word }; word = "" }
            for ch in para { let wide = ch.unicodeScalars.first!.value > 0x2E80; if ch == " " || wide { flush() }; word.append(ch); if wide { flush() } }
            flush(); out.append(line)
        }
        return numberOfLines > 0 ? Array(out.prefix(numberOfLines)) : out
    }
    private var lineHeight: Double { fontSize * 1.2 }
    private func top(_ n: Int) -> Double {                                     // baseline of the first line
        let block = Double(n - 1) * lineHeight
        switch verticalAlignmentMode { case .baseline: return block; case .center: return block / 2 - fontSize * 0.36; case .top: return -fontSize * 0.8; case .bottom: return block + fontSize * 0.2 }
    }
    override var ownRect: CGRect {
        let l = lines(); guard !l.isEmpty else { return .null }
        let w = l.map(width).max()!, y = top(l.count), x = horizontalAlignmentMode == .left ? 0 : horizontalAlignmentMode == .right ? -w : -w / 2
        return CGRect(x: x, y: y - Double(l.count - 1) * lineHeight - fontSize * 0.2, width: w, height: Double(l.count - 1) * lineHeight + fontSize)
    }
    override func paint(_ canvas: any SKCanvas, _ m: SKMatrix, _ alpha: Double) {
        let l = lines(); var y = top(l.count)
        for s in l {
            let w = width(s), x = horizontalAlignmentMode == .left ? 0 : horizontalAlignmentMode == .right ? -w : -w / 2
            canvas.text(s, m, x: x, y: y, font: fontName ?? "", size: fontSize, color: fontColor ?? .white, outline: outline, width: outlineWidth, alpha: alpha); y -= lineHeight
        }
    }
}

/// Rectangles and circles only.
@MainActor open class SKShapeNode: SKNode {
    let rect: CGRect, radius: CGFloat
    open var fillColor = UIColor.clear, strokeColor = UIColor.white, lineWidth: CGFloat = 1, blendMode: SKBlendMode = .alpha
    public init(rect: CGRect, cornerRadius: CGFloat = 0) { self.rect = rect; radius = cornerRadius; super.init() }
    public convenience init(rectOf s: CGSize, cornerRadius: CGFloat = 0) { self.init(rect: CGRect(x: -s.width / 2, y: -s.height / 2, width: s.width, height: s.height), cornerRadius: cornerRadius) }
    public convenience init(circleOfRadius r: CGFloat) { self.init(rect: CGRect(x: -r, y: -r, width: 2 * r, height: 2 * r), cornerRadius: r) }
    public required init?(coder aDecoder: NSCoder) { nil }
    override var ownRect: CGRect { rect }
    override func paint(_ canvas: any SKCanvas, _ m: SKMatrix, _ alpha: Double) { canvas.box(m, rect: rect, radius: radius, fill: fillColor, stroke: strokeColor.a > 0 && lineWidth > 0 ? strokeColor : nil, line: lineWidth, alpha: alpha, blend: blendMode) }
}

@MainActor open class SKCropNode: SKNode {
    open var maskNode: SKNode?
}

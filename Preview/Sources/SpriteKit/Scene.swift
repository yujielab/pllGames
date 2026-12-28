public enum UITouchPhase: Int { case began, moved, stationary, ended, cancelled }
@MainActor public class UITouch: Hashable {
    nonisolated let id: Int
    public internal(set) var phase = UITouchPhase.began, timestamp: TimeInterval = 0
    var at = CGPoint.zero, before = CGPoint.zero                                     // scene coordinates
    public init(id: Int) { self.id = id }
    public func location(in node: SKNode) -> CGPoint { node is SKScene ? at : node.world().inverse().apply(at) }
    public func previousLocation(in node: SKNode) -> CGPoint { node is SKScene ? before : node.world().inverse().apply(before) }
    nonisolated public static func == (a: UITouch, b: UITouch) -> Bool { a === b }
    nonisolated public func hash(into h: inout Hasher) { h.combine(id) }
}
public final class UIEvent {}

public enum SKSceneScaleMode: Int { case fill, aspectFill, aspectFit, resizeFill }
@MainActor open class SKScene: SKNode {
    open var size: CGSize { didSet { if size != oldValue { didChangeSize(oldValue) } } }
    open var backgroundColor = UIColor(white: 0.15, alpha: 1)
    open var scaleMode = SKSceneScaleMode.fill
    open var anchorPoint = CGPoint.zero
    public internal(set) weak var view: SKView?
    open var camera: SKNode?, listener: SKNode?, audioEngine: AnyObject?, delegate: AnyObject?, physicsWorld: AnyObject?, filter: AnyObject?, shader: AnyObject?, shouldCenterFilter = false, shouldEnableEffects = false, shouldRasterize = false, blendMode = SKBlendMode.alpha
    public init(size: CGSize) { self.size = size; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    open func sceneDidLoad() {}
    open func didMove(to view: SKView) {}
    open func willMove(from view: SKView) {}
    open func didChangeSize(_ oldSize: CGSize) {}
    open func update(_ currentTime: TimeInterval) {}
    open func didEvaluateActions() {}
    open func didFinishUpdate() {}
}

@MainActor open class SKView {
    public var bounds: CGRect
    public var safeAreaInsets = UIEdgeInsets.zero
    public var ignoresSiblingOrder = false, isMultipleTouchEnabled = true, preferredFramesPerSecond = 60, isPaused = false
    public private(set) var scene: SKScene?
    private var touches: [Int: UITouch] = [:], last: TimeInterval?
    public init(frame: CGRect) { bounds = frame }
    open func presentScene(_ s: SKScene?) {
        scene?.willMove(from: self); scene?.view = nil; scene = s
        if let s { s.view = self; if s.scaleMode == .resizeFill { s.size = bounds.size }; s.didMove(to: self) }
    }

    // called by the host
    public func resize(_ size: CGSize, safe: UIEdgeInsets) { bounds = CGRect(origin: .zero, size: size); safeAreaInsets = safe; if let s = scene, s.scaleMode == .resizeFill { s.size = size } }
    /// x, y in points from the top left corner of the view.
    public func touch(_ phase: UITouchPhase, id: Int, x: Double, y: Double, time: TimeInterval) {
        guard let s = scene else { return }
        let p = CGPoint(x: x, y: bounds.height - y), t = phase == .began ? UITouch(id: id) : touches[id]
        guard let t else { return }
        t.before = phase == .began ? p : t.at; t.at = p; t.phase = phase; t.timestamp = time
        switch phase {
        case .began: touches[id] = t; s.touchesBegan([t], with: nil)
        case .moved, .stationary: s.touchesMoved([t], with: nil)
        case .ended: touches[id] = nil; s.touchesEnded([t], with: nil)
        case .cancelled: touches[id] = nil; s.touchesCancelled([t], with: nil)
        }
    }
    public func frame(at time: TimeInterval) {
        guard let s = scene, !isPaused else { return }
        let dt = max(0, min(1, time - (last ?? time))); last = time
        s.update(time); if !s.isPaused { s.advance(dt) }; s.didEvaluateActions(); s.didFinishUpdate()
    }
    public func draw(_ canvas: any SKCanvas) {
        guard let s = scene else { return }
        canvas.begin(size: bounds.size, background: s.backgroundColor)
        let base = SKMatrix(a: 1, b: 0, c: 0, d: -1, tx: s.anchorPoint.x * s.size.width, ty: bounds.height - s.anchorPoint.y * s.size.height)
        paint(s.children, base, 1, canvas); canvas.end()
    }
    private func paint(_ nodes: [SKNode], _ m: SKMatrix, _ alpha: Double, _ canvas: any SKCanvas) {
        var list: [(z: Double, n: Int, node: SKNode, m: SKMatrix, alpha: Double)] = []
        func walk(_ n: SKNode, _ m: SKMatrix, _ a: Double, _ z: Double) {
            guard !n.isHidden else { return }
            let al = a * max(0, min(1, n.alpha)); guard al > 0.001 else { return }
            let w = m.concat(n.local()), zz = z + n.zPosition
            list.append((zz, list.count, n, w, al))
            if !(n is SKCropNode) { for c in n.children { walk(c, w, al, zz) } }
        }
        for n in nodes { walk(n, m, alpha, 0) }
        list.sort { $0.z != $1.z ? $0.z < $1.z : $0.n < $1.n }
        for e in list {
            if let crop = e.node as? SKCropNode {
                if let mask = crop.maskNode { canvas.beginCrop(); paint(crop.children, e.m, e.alpha, canvas); canvas.beginMask(); paint([mask], e.m, 1, canvas); canvas.endMask(); canvas.endCrop() } else { paint(crop.children, e.m, e.alpha, canvas) }
            } else { e.node.paint(canvas, e.m, e.alpha) }
        }
    }
}

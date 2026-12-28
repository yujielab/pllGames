// Stand-in for SKAction: the kinds the game uses, with the same timing rules.
public enum SKActionTimingMode: Int { case linear, easeIn, easeOut, easeInEaseOut }
public typealias SKActionTimingFunction = (Float) -> Float

public class SKAction {
    indirect enum Kind {
        /// Reads the start state of the node, returns the function that applies progress 0...1.
        case tween(@MainActor (SKNode) -> @MainActor (SKNode, Double) -> Void)
        case custom(@MainActor (SKNode, CGFloat) -> Void)
        case call(@MainActor () -> Void), touch(@MainActor (SKNode) -> Void)
        case wait, sequence([SKAction]), group([SKAction]), times(SKAction, Int), forever(SKAction)
    }
    var kind: Kind
    public var duration: TimeInterval
    public var speed: CGFloat = 1
    public var timingMode = SKActionTimingMode.linear
    public var timingFunction: SKActionTimingFunction?
    /// Set by the host: what works here but not on a phone.
    nonisolated(unsafe) public static var complain: (String) -> Void = { _ in }
    nonisolated(unsafe) private static var hasComplained = false
    init(_ kind: Kind, _ duration: TimeInterval = 0) { self.kind = kind; self.duration = duration }

    func ease(_ t: Double) -> Double {
        if let f = timingFunction {
            let v = Double(f(Float(t))); if v < -0.002 || v > 1.002, !Self.hasComplained { Self.hasComplained = true; Self.complain("a timing function leaves 0 ... 1, the phone cuts it off: use the actions with curve:") }
            return max(0, min(1, v))
        }
        switch timingMode { case .linear: return t; case .easeIn: return t * t; case .easeOut: return t * (2 - t); case .easeInEaseOut: return t * t * (3 - 2 * t) }
    }

    public class func move(to p: CGPoint, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = n.position; return { n, t in n.position = CGPoint(x: s.x + (p.x - s.x) * t, y: s.y + (p.y - s.y) * t) } }, duration) }
    public class func moveTo(x: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = n.position.x; return { n, t in n.position.x = s + (x - s) * t } }, duration) }
    public class func moveTo(y: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = n.position.y; return { n, t in n.position.y = s + (y - s) * t } }, duration) }
    public class func moveBy(x: CGFloat, y: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { _ in var done = 0.0; return { n, t in n.position.x += x * (t - done); n.position.y += y * (t - done); done = t } }, duration) }
    public class func move(by v: CGVector, duration: TimeInterval) -> SKAction { moveBy(x: v.dx, y: v.dy, duration: duration) }
    public class func rotate(toAngle a: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = n.zRotation; return { n, t in n.zRotation = s + (a - s) * t } }, duration) }
    public class func rotate(toAngle a: CGFloat, duration: TimeInterval, shortestUnitArc: Bool) -> SKAction {
        SKAction(.tween { n in let s = n.zRotation; var d = a - s; if shortestUnitArc { d = remainder(d, 2 * .pi) }; return { n, t in n.zRotation = s + d * t } }, duration)
    }
    public class func rotate(byAngle a: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { _ in var done = 0.0; return { n, t in n.zRotation += a * (t - done); done = t } }, duration) }
    public class func scale(to s: CGFloat, duration: TimeInterval) -> SKAction { scaleX(to: s, y: s, duration: duration) }
    public class func scaleX(to x: CGFloat, y: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let a = n.xScale, b = n.yScale; return { n, t in n.xScale = a + (x - a) * t; n.yScale = b + (y - b) * t } }, duration) }
    public class func scaleX(to x: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let a = n.xScale; return { n, t in n.xScale = a + (x - a) * t } }, duration) }
    public class func scaleY(to y: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let a = n.yScale; return { n, t in n.yScale = a + (y - a) * t } }, duration) }
    public class func scale(by k: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let a = n.xScale, b = n.yScale; return { n, t in let f = 1 + (k - 1) * t; n.xScale = a * f; n.yScale = b * f } }, duration) }
    public class func fadeAlpha(to a: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = n.alpha; return { n, t in n.alpha = s + (a - s) * t } }, duration) }
    public class func fadeIn(withDuration d: TimeInterval) -> SKAction { fadeAlpha(to: 1, duration: d) }
    public class func fadeOut(withDuration d: TimeInterval) -> SKAction { fadeAlpha(to: 0, duration: d) }
    public class func resize(toWidth w: CGFloat, height h: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = (n as? SKSpriteNode)?.size ?? .zero, w = w * abs(n.xScale), h = h * abs(n.yScale); return { n, t in (n as? SKSpriteNode)?.size = CGSize(width: s.width + (w - s.width) * t, height: s.height + (h - s.height) * t) } }, duration) }
    public class func colorize(withColorBlendFactor f: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = (n as? SKSpriteNode)?.colorBlendFactor ?? 0; return { n, t in (n as? SKSpriteNode)?.colorBlendFactor = s + (f - s) * t } }, duration) }
    public class func colorize(with c: UIColor, colorBlendFactor f: CGFloat, duration: TimeInterval) -> SKAction {
        SKAction(.tween { n in let s = (n as? SKSpriteNode)?.colorBlendFactor ?? 0, k = (n as? SKSpriteNode)?.color ?? c; return { n, t in (n as? SKSpriteNode)?.color = k.mixed(with: c, t); (n as? SKSpriteNode)?.colorBlendFactor = s + (f - s) * t } }, duration)
    }
    public class func setTexture(_ x: SKTexture) -> SKAction { SKAction(.touch { ($0 as? SKSpriteNode)?.texture = x }) }
    public class func animate(with list: [SKTexture], timePerFrame dt: TimeInterval) -> SKAction { animate(with: list, timePerFrame: dt, resize: false, restore: false) }
    public class func animate(with list: [SKTexture], timePerFrame dt: TimeInterval, resize: Bool, restore: Bool) -> SKAction {
        SKAction(.tween { n in let old = (n as? SKSpriteNode)?.texture; return { n, t in
            guard let s = n as? SKSpriteNode, !list.isEmpty else { return }
            let x = t >= 1 && restore ? old : list[min(list.count - 1, Int(t * Double(list.count)))]
            if s.texture !== x { s.texture = x; if resize, let x { s.size = x.size() } } } }, dt * Double(list.count))
    }
    public class func hide() -> SKAction { SKAction(.touch { $0.isHidden = true }) }
    public class func unhide() -> SKAction { SKAction(.touch { $0.isHidden = false }) }
    public class func removeFromParent() -> SKAction { SKAction(.touch { $0.removeFromParent() }) }
    public class func wait(forDuration d: TimeInterval) -> SKAction { SKAction(.wait, d) }
    public class func wait(forDuration d: TimeInterval, withRange r: TimeInterval) -> SKAction { SKAction(.wait, max(0, d + Double.random(in: -r / 2 ... r / 2))) }
    public class func run(_ block: @escaping @Sendable () -> Void) -> SKAction { SKAction(.call { block() }) }
    public class func customAction(withDuration d: TimeInterval, actionBlock: @escaping @MainActor (SKNode, CGFloat) -> Void) -> SKAction { SKAction(.custom(actionBlock), d) }
    public class func sequence(_ a: [SKAction]) -> SKAction { SKAction(.sequence(a), a.reduce(0) { $0 + $1.duration }) }
    public class func group(_ a: [SKAction]) -> SKAction { SKAction(.group(a), a.map(\.duration).max() ?? 0) }
    public class func `repeat`(_ a: SKAction, count: Int) -> SKAction { SKAction(.times(a, count), a.duration * Double(count)) }
    public class func repeatForever(_ a: SKAction) -> SKAction { SKAction(.forever(a), .infinity) }
}

/// One action at work on one node. All the rules here were measured on a phone (`.github/lab.sh facts`, Preview/facts.mjs compares):
/// an action starts with the frame in which it is seen for the first time, at time 0; a list goes on to its next action only with time left over;
/// time left over is passed on; a timing function is cut off at 0 and 1 and bends the time of a whole list.
@MainActor final class ActionRun {
    let action: SKAction
    private var index = 0, used = 0.0, apply: ((SKNode, Double) -> Void)?, subs: [ActionRun?] = []
    init(_ a: SKAction) { action = a }
    /// Brings the action to the moment `time` after its start. Returns the time that is left over when it has ended, else nil.
    func update(_ node: SKNode, _ time: Double) -> Double? {
        let d = action.duration, v = action.speed
        guard v > 0 else { return nil }
        let t = time * v
        func rest(_ over: Double) -> Double { max(0, over) / v }
        /// The time inside of a list, bent by its curve.
        func bent() -> Double { d > 0 && d.isFinite && (action.timingFunction != nil || action.timingMode != .linear) && t < d ? action.ease(t / d) * d : t }
        /// One after the other: `next(i)` is the i-th action, nil at the end.
        func row(_ next: (Int) -> SKAction?) -> Double? {
            let u = bent(); var rounds = 0
            while let a = next(index) {
                if subs.isEmpty { subs = [ActionRun(a)] }
                guard let over = subs[0]!.update(node, u - used) else { return nil }
                used = u - over; index += 1; subs = []; rounds += 1
                if next(index) != nil, over <= 0 || rounds > 1000 { return nil }
            }
            return rest(t - used)
        }
        switch action.kind {
        case .call(let f): f(); return time
        case .touch(let f): f(node); return time
        case .wait: return t >= d ? rest(t - d) : nil
        case .tween(let make):
            if apply == nil { apply = make(node) }
            apply!(node, action.ease(d > 0 ? min(1, max(0, t / d)) : 1)); return t >= d ? rest(t - d) : nil
        case .custom(let f): f(node, min(max(0, t), d)); return t >= d ? rest(t - d) : nil
        case .sequence(let list): return row { $0 < list.count ? list[$0] : nil }
        case .times(let a, let n): return row { $0 < n ? a : nil }
        case .forever(let a): return row { _ in a }
        case .group(let list):
            if index == 0 { subs = list.map { ActionRun($0) }; index = 1; used = .infinity }
            let u = bent()
            for i in subs.indices { if let r = subs[i], let over = r.update(node, u) { subs[i] = nil; used = min(used, over) } }
            return subs.allSatisfy { $0 == nil } ? rest(used == .infinity ? t : min(used, t)) : nil
        }
    }
}

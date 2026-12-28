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
    init(_ kind: Kind, _ duration: TimeInterval = 0) { self.kind = kind; self.duration = duration }

    func ease(_ t: Double) -> Double {
        if let f = timingFunction { return Double(f(Float(t))) }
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
    public class func resize(toWidth w: CGFloat, height h: CGFloat, duration: TimeInterval) -> SKAction { SKAction(.tween { n in let s = (n as? SKSpriteNode)?.size ?? .zero; return { n, t in (n as? SKSpriteNode)?.size = CGSize(width: s.width + (w - s.width) * t, height: s.height + (h - s.height) * t) } }, duration) }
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

/// One action at work on one node.
@MainActor final class ActionRun {
    let action: SKAction
    private var clock = 0.0, index = 0, apply: ((SKNode, Double) -> Void)?, subs: [ActionRun?] = []
    init(_ a: SKAction) { action = a }
    /// Moves on by dt. Returns the time that is left over when the action has ended, else nil.
    func step(_ node: SKNode, _ dt: Double) -> Double? {
        let d = dt * action.speed
        func rest(_ over: Double) -> Double { action.speed > 0 ? over / action.speed : 0 }
        switch action.kind {
        case .call(let f): f(); return dt
        case .touch(let f): f(node); return dt
        case .wait: clock += d; return clock >= action.duration ? rest(clock - action.duration) : nil
        case .tween(let make):
            if apply == nil { apply = make(node) }
            clock += d; let done = clock >= action.duration
            apply!(node, done ? action.ease(1) : action.ease(clock / action.duration)); return done ? rest(clock - action.duration) : nil
        case .custom(let f): clock += d; f(node, min(clock, action.duration)); return clock >= action.duration ? rest(clock - action.duration) : nil
        case .sequence(let list):
            var left = d
            while index < list.count {
                if subs.isEmpty { subs = [ActionRun(list[index])] }
                guard let over = subs[0]!.step(node, left) else { return nil }
                left = over; index += 1; subs = []
            }
            return rest(left)
        case .group(let list):
            if clock == 0, subs.isEmpty { subs = list.map { ActionRun($0) } }
            clock += d; var least = d
            for i in subs.indices { if let r = subs[i] { if let over = r.step(node, d) { subs[i] = nil; least = min(least, over) } } }
            return subs.allSatisfy { $0 == nil } ? rest(least) : nil
        case .times(let a, let n):
            var left = d
            while index < n {
                if subs.isEmpty { subs = [ActionRun(a)] }
                guard let over = subs[0]!.step(node, left) else { return nil }
                left = over; index += 1; subs = []
            }
            return rest(left)
        case .forever(let a):
            var left = d, rounds = 0
            while rounds < 1000 {
                if subs.isEmpty { subs = [ActionRun(a)] }
                guard let over = subs[0]!.step(node, left) else { return nil }
                subs = []; rounds += 1; if over >= left && a.duration <= 0 { return nil }; left = over
            }
            return nil
        }
    }
}

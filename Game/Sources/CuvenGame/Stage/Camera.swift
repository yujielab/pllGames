import SpriteKit

/// Looks at a stage made of layers at different depths. The camera moves, zooms, tilts and shakes; far layers move less than near ones.
/// Units: art units of the world, y up, measured from the resting position. The heads-up display is not part of the rig.
public final class CameraRig {
    public struct Shot: Equatable, Sendable {
        public var x: Double, y: Double, zoom: Double, roll: Double
        public init(x: Double = 0, y: Double = 0, zoom: Double = 1, roll: Double = 0) { self.x = x; self.y = y; self.zoom = zoom; self.roll = roll }
        public static let rest = Shot()
    }
    /// Put this node into the screen; its position is the middle of the picture.
    public let node = SKNode()
    private var layers: [(node: SKNode, depth: Double, home: CGPoint)] = []
    public private(set) var shot = Shot.rest
    private var from = Shot.rest, to = Shot.rest, clock = 0.0, time = 0.0, curve: @Sendable (Double) -> Double = Ease.inOut, done: (@MainActor () -> Void)?
    private var trauma = 0.0, seed = 0.0
    /// 0 = no camera moves or shakes at all (Reduce Motion).
    public var strength = 1.0

    public init() {}
    /// depth 1 = the plane the camera focuses on, 0 = infinitely far away, above 1 = nearer than that.
    public func add(_ layer: SKNode, depth: Double) { layers.append((layer, depth, layer.position)); node.addChild(layer) }

    public func cut(to s: Shot) { shot = s; from = s; to = s; time = 0; apply() }
    public func move(to s: Shot, duration: Double, curve: @escaping @Sendable (Double) -> Double = Ease.inOut, then: (@MainActor () -> Void)? = nil) {
        from = shot; to = s; clock = 0; time = max(0.001, duration); self.curve = curve; done = then
        if strength == 0 { shot = s; time = 0; apply(); let d = done; done = nil; d?() }
    }
    /// 0.2 = a pan lands, 0.5 = a wave hits, 1 = a shop goes under.
    public func shake(_ amount: Double) { trauma = min(1, trauma + amount * strength) }
    public var isMoving: Bool { time > 0 }

    public func update(_ dt: Double) {
        if time > 0 {
            clock += dt; let t = min(1, clock / time), k = curve(t)
            shot = Shot(x: Ease.mix(from.x, to.x, k), y: Ease.mix(from.y, to.y, k), zoom: Ease.mix(from.zoom, to.zoom, k), roll: Ease.mix(from.roll, to.roll, k))
            if t >= 1 { time = 0; let d = done; done = nil; d?() }
        }
        trauma = max(0, trauma - dt * 1.6); seed += dt
        apply()
    }
    private func apply() {
        let a = trauma * trauma, n = { (k: Double) in sin(self.seed * 41 + k * 17) * 0.6 + sin(self.seed * 67 + k * 5) * 0.4 }
        let sx = n(1) * a * 26, sy = n(2) * a * 22, sr = n(3) * a * 0.035
        for (layer, depth, home) in layers {
            let z = 1 + (shot.zoom - 1) * depth, c = cos(shot.roll + sr), s = sin(shot.roll + sr)
            let px = (home.x - (shot.x + sx) * depth) * z, py = (home.y - (shot.y + sy) * depth) * z
            layer.position = CGPoint(x: px * c - py * s, y: px * s + py * c); layer.setScale(z); layer.zRotation = shot.roll + sr
        }
    }
}

import SpriteKit

/// Looks at a stage made of layers at different distances and moves like a real camera: what is near slides and grows faster than what is far.
/// Units: art units of the world, y up, measured from the middle of the picture at rest. Boards and buttons are not part of the rig.
public final class CameraRig {
    /// Where the camera stands and where it looks. At rest every layer lies exactly where its owner has put it.
    public struct Shot: Equatable, Sendable {
        /// Travel sideways and up: the point of the plane in focus that comes to the middle of the picture.
        public var x: Double, y: Double
        /// Travel forward, given as the size at which the plane in focus appears.
        public var zoom: Double
        /// Lean of the camera, radians.
        public var roll: Double
        /// Turn of the head: the whole picture slides, near and far alike.
        public var pan: Double, tilt: Double
        public init(x: Double = 0, y: Double = 0, zoom: Double = 1, roll: Double = 0, pan: Double = 0, tilt: Double = 0) { self.x = x; self.y = y; self.zoom = zoom; self.roll = roll; self.pan = pan; self.tilt = tilt }
        public static let rest = Shot()

        public static func mix(_ a: Shot, _ b: Shot, _ t: Double) -> Shot {
            Shot(x: Ease.mix(a.x, b.x, t), y: Ease.mix(a.y, b.y, t), zoom: Ease.mix(a.zoom, b.zoom, t), roll: Ease.mix(a.roll, b.roll, t), pan: Ease.mix(a.pan, b.pan, t), tilt: Ease.mix(a.tilt, b.tilt, t))
        }
        /// One movement on top of another.
        public static func + (a: Shot, b: Shot) -> Shot { Shot(x: a.x + b.x, y: a.y + b.y, zoom: a.zoom * b.zoom, roll: a.roll + b.roll, pan: a.pan + b.pan, tilt: a.tilt + b.tilt) }
    }
    /// One sheet of the stage.
    public final class Layer {
        let node: SKNode
        /// 0 = at the horizon, 1 = the plane in focus, above 1 = nearer than that.
        public var depth: Double
        /// Position at rest.
        public var home: CGPoint
        init(_ n: SKNode, _ d: Double) { node = n; depth = d; home = n.position }
    }

    /// Put this node into the screen; its position is the middle of the picture, its scale the points per art unit.
    public let node = SKNode()
    public var shot = Shot.rest
    /// 0 = no camera moves or shakes at all (Reduce Motion).
    public var strength = 1.0
    private var layers: [Layer] = [], trauma = 0.0, seed = 0.0

    public init() {}
    @discardableResult public func add(_ n: SKNode, depth: Double) -> Layer { let l = Layer(n, depth); layers.append(l); node.addChild(n); return l }

    /// 0.2 = a pan lands, 0.5 = a wave hits, 1 = a shop goes under.
    public func shake(_ amount: Double) { trauma = min(1, trauma + amount * strength) }

    public func update(_ dt: Double) {
        trauma = max(0, trauma - dt * 1.6); seed += dt
        let s = strength == 0 ? .rest : shot, a = trauma * trauma, jitter = { (k: Double) in sin(self.seed * 41 + k * 17) * 0.6 + sin(self.seed * 67 + k * 5) * 0.4 }
        let jx = jitter(1) * a * 26, jy = jitter(2) * a * 22, roll = s.roll + jitter(3) * a * 0.03, c = cos(roll), q = sin(roll), forward = 1 - 1 / s.zoom
        for l in layers {
            let gap = 1 - forward * l.depth                                        // distance to the camera, 1 = as at rest
            l.node.isHidden = gap < 0.08; if l.node.isHidden { continue }           // the camera has flown past it
            let z = 1 / gap, near = 0.35 + 0.65 * l.depth
            let x = (l.home.x - s.x * l.depth) * z + s.pan + jx * near, y = (l.home.y - s.y * l.depth) * z + s.tilt + jy * near
            l.node.position = CGPoint(x: x * c - y * q, y: x * q + y * c); l.node.setScale(z); l.node.zRotation = roll
        }
    }
}

import SpriteKit

/// Looks at a stage made of sheets at different distances and moves like a real camera: what is near slides and grows faster than what is far.
/// Units: art units of the world, y up, measured from the middle of the picture at rest. Boards and buttons are not part of the rig.
public final class CameraRig {
    /// Where the camera stands and where it looks. At rest every sheet lies exactly where its owner has put it.
    public struct Shot: Equatable, Sendable {
        /// Travel sideways and up: the point of the plane in focus that comes to the middle of the picture.
        public var x: Double, y: Double
        /// Travel forward, given as the size at which the plane in focus appears.
        public var zoom: Double
        /// Lean of the camera, radians.
        public var roll: Double
        public init(x: Double = 0, y: Double = 0, zoom: Double = 1, roll: Double = 0) { self.x = x; self.y = y; self.zoom = zoom; self.roll = roll }
        public static let rest = Shot()

        public static func mix(_ a: Shot, _ b: Shot, _ t: Double) -> Shot { Shot(x: Ease.mix(a.x, b.x, t), y: Ease.mix(a.y, b.y, t), zoom: Ease.mix(a.zoom, b.zoom, t), roll: Ease.mix(a.roll, b.roll, t)) }
        /// Where one sees a point of a sheet at this depth.
        public func seen(_ p: CGPoint, depth: Double) -> CGPoint {
            let z = 1 / max(0.08, 1 - (1 - 1 / zoom) * depth), a = (Double(p.x) - x * depth) * z, b = (Double(p.y) - y * depth) * z
            return CGPoint(x: a * cos(roll) - b * sin(roll), y: a * sin(roll) + b * cos(roll))
        }
        /// One movement on top of another.
        public static func + (a: Shot, b: Shot) -> Shot { Shot(x: a.x + b.x, y: a.y + b.y, zoom: a.zoom * b.zoom, roll: a.roll + b.roll) }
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
    /// Where the counter right in front of the lens has been moved to. It does not follow `shot`, because thumbs work on it.
    public var stance = Shot.rest
    /// 0 = no camera moves or shakes at all (Reduce Motion). Then it stands at `still`, and gets there by a cut.
    public var strength = 1.0
    public var still = Shot.rest
    /// Seconds until the big wave drops on the loser, below zero after it. The bay counts them, the camera moves by them. nil = no verdict yet.
    public var fall: Double?
    /// Units by which the bay asks the camera to look aside, because something there would be cut by the edge of the window.
    public var aside = 0.0
    /// Called when all sheets have been placed, for those that have to close up with their neighbours.
    public var placed: () -> Void = {}
    private var layers: [Layer] = [], near: [(node: SKNode, middle: CGPoint, unit: CGFloat)] = [], trauma = 0.0, seed = 0.0
    private var kick = Spring(0, frequency: 1.7, damping: 0.42), target = CGPoint.zero

    public init() {}
    @discardableResult public func add(_ n: SKNode, depth: Double) -> Layer { let l = Layer(n, depth); layers.append(l); node.addChild(n); return l }
    public func remove(_ l: Layer) { layers.removeAll { $0 === l }; l.node.removeFromParent() }
    /// Something that belongs to the counter. `middle` = middle of the picture in the coordinates of its parent, `unit` = size of an art unit there. Call again after every layout.
    public func hold(_ n: SKNode, middle: CGPoint, unit: CGFloat) { near.removeAll { $0.node === n }; near.append((n, middle, unit)) }

    /// 0.2 = a pan lands, 0.5 = a wave hits, 1 = a shop goes under.
    public func shake(_ amount: Double) { trauma = min(1, trauma + amount * strength) }
    /// A quick push towards a point of the plane in focus and back again. Negative = the camera is thrown back.
    public func punch(_ amount: Double, at p: CGPoint = .zero) { target = p; kick.velocity += amount * 13 * strength }

    public func update(_ dt: Double) {
        trauma = max(0, trauma - dt * 1.6); seed += dt; let k = kick.step(dt)
        let a = trauma * trauma, jitter = { (k: Double) in sin(self.seed * 41 + k * 17) * 0.6 + sin(self.seed * 67 + k * 5) * 0.4 }
        let s = strength == 0 ? still : shot + Shot(x: Double(target.x) * k * 0.9, y: Double(target.y) * k * 0.9, zoom: 1 + max(-0.3, k), roll: jitter(3) * a * 0.03), jx = jitter(1) * a * 26, jy = jitter(2) * a * 22
        let c = cos(s.roll), q = sin(s.roll), forward = 1 - 1 / s.zoom
        for l in layers {
            let gap = 1 - forward * l.depth                                        // distance to the camera, 1 = as at rest
            l.node.isHidden = gap < 0.08; if l.node.isHidden { continue }           // the camera has flown past it
            let z = 1 / gap, share = 0.35 + 0.65 * l.depth, x = (l.home.x - s.x * l.depth) * z + jx * share, y = (l.home.y - s.y * l.depth) * z + jy * share
            l.node.position = CGPoint(x: x * c - y * q, y: x * q + y * c); l.node.setScale(z); l.node.zRotation = s.roll
        }
        placed()
        // the counter trembles by a few points at most
        let t = strength == 0 ? .rest : stance, r = t.roll + jitter(4) * a * 0.006, d = cos(r), e = sin(r)
        for n in near {
            let m = n.middle, x = m.x + (t.x + jx * 0.3) * n.unit, y = m.y + (t.y + jy * 0.3) * n.unit
            n.node.position = CGPoint(x: x - t.zoom * (m.x * d - m.y * e), y: y - t.zoom * (m.x * e + m.y * d)); n.node.setScale(t.zoom); n.node.zRotation = r
        }
    }
}

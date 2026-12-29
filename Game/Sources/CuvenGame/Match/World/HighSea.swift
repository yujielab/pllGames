import SpriteKit

/// The open water between the horizon and the rival's shop, as soon as the camera leaves its place.
/// A plane seen from five times the height reaches five times as far down in the picture. So the picture of the sea is cut into bands that lie at their own depths,
/// and each band is stretched until it meets the next one: the water stays one piece wherever the camera goes, and still slides past at different speeds.
final class HighSea {
    /// Bands for the rig with their depths, far to near.
    let layers: [(node: SKNode, depth: Double)]
    var pictures: [SKSpriteNode] { bands.flatMap { [$0.picture, $0.twin] } }
    /// Upper edges of the bands as depths: 0 = horizon, 1 = the line of the shop. The first one lies over the foot of the shore and stays with it: the painted shore ends 9 below the horizon.
    private static let cuts = [0.09, 0.2, 0.38, 0.6, 0.86], shore = 0.02, foot: CGFloat = 7.5
    /// Height of the picture between horizon and shop, and between the two in the bay at rest, in units.
    private static let line: CGFloat = 790, rest: CGFloat = 150
    private var bands: [Band] = []
    private struct Band { let node: SKNode, picture: SKSpriteNode, twin: SKSpriteNode, height: CGFloat; var top: CGFloat }

    init() {
        let s = Sprite.seaHigh
        for (i, c) in Self.cuts.enumerated() {
            let from = CGFloat(c) * Self.line, to = i + 1 < Self.cuts.count ? CGFloat(Self.cuts[i + 1]) * Self.line : s.height, h = to - from
            let t = SKTexture(rect: CGRect(x: 0, y: 1 - to / s.height, width: 1, height: h / s.height), in: s.texture), n = SKNode()
            let two = [0, 1].map { _ in let p = SKSpriteNode(texture: t, size: CGSize(width: s.width, height: h)); p.anchorPoint = CGPoint(x: 0, y: 1); n.addChild(p); return p }
            bands.append(Band(node: n, picture: two[0], twin: two[1], height: h, top: BayFrame.horizon - CGFloat(c) * Self.rest)); n.isHidden = true
        }
        layers = zip(bands, [Self.shore] + Self.cuts.dropFirst()).map { ($0.0.node, $0.1) }
    }
    /// `left` = left edge of the painted plate, `k` = its scale. The picture goes on as its own mirror image to the left, for the flight at the start.
    func layout(left x: CGFloat, scale k: CGFloat) {
        bands[0].top = BayFrame.horizon - Self.foot * k; for b in bands { b.picture.xScale = k; b.twin.xScale = -k; b.picture.position = CGPoint(x: x, y: b.top); b.twin.position = CGPoint(x: x + 0.5, y: b.top) }
    }
    /// Call when the rig has placed its layers. `floor` = lower edge of the window in units of the rig.
    func join(floor: CGFloat) {
        /// Where the upper edge of a band is in the picture, before the camera leans.
        func edge(_ b: Band) -> CGFloat { let n = b.node, r = n.zRotation; return n.position.y * cos(r) - n.position.x * sin(r) + b.top * n.yScale }
        // how much deeper the water looks than at rest: 1 = the camera is at home
        let first = bands[1], second = bands[2], depth = (edge(first) - edge(second)) / (first.top - second.top)
        let seen = Ease.ramp(Double(depth), 1.12, 1.5); for b in bands { b.node.alpha = seen; b.node.isHidden = seen == 0 }; guard seen > 0 else { return }
        for (i, b) in bands.enumerated() {
            let to = i + 1 < bands.count ? edge(bands[i + 1]) : min(floor * 1.25, edge(b) - 60), k = max(0.02, (edge(b) - to) / b.node.yScale + 1.5) / b.height
            b.picture.yScale = k; b.twin.yScale = k
        }
    }
}

import CuvenCore
import SpriteKit

/// The artist is proud of his work: he comes up once more in beret and bow, swims along and signs the picture on the glass behind him.
final class OctoSigns: Gag {
    let node = SKNode(), behind = SKNode(), length: Double, end = 5.4
    private(set) var words: Bubble?
    private let s: Scenery, side: Side, artist = Sprite.octoBeret.node(z: 3), line = Sprite.signature.node(z: 2), home: CGPoint, size: CGFloat
    /// 1 = he swims to the right: on my window; on that of the friend he comes towards me. The brush is on his other side, so that his body never covers the line.
    private let way: CGFloat, dives: Double
    private static let writes = 0.42, done = 1.06
    /// The line in relation to the artist, and how high above the water it stands.
    private static let small: CGFloat = 0.92, high: CGFloat = 104

    init(_ sc: Scenery, _ sd: Side) {
        s = sc; side = sd; let p = Perch(sc), isMine = sd == .me; way = isMine ? p.side : -p.side; dives = Self.done + sc.hold(Say.Joke.masterpiece); length = dives + 0.4
        size = isMine ? p.size * 1.05 : sc.unit * CGFloat(Scenery.far) * 1.2
        home = isMine ? CGPoint(x: p.at.x + (197 * 1.05 - 128) * p.size * way, y: sc.edge + 6 * p.size) : sc.shift(sc.shop, 60 * way, -66)
        behind.addChild(artist); node.addChild(line); line.isHidden = true
        words = sc.balloon(Say.Joke.masterpiece, from: CGPoint(x: home.x + (299 * Self.small + 130) * size * way, y: home.y + 170 * size), side: way, face: sc.face(-75 ... 130, 20 ... 240, at: home, size, looks: -way),
                           also: [sc.face(-138 ... 138, -90 ... 90, at: middle, size, looks: 1)])
    }
    /// The middle of the signature. The brush starts at its outer end.
    private var middle: CGPoint { CGPoint(x: home.x + (149 * Self.small - 197) * size * way, y: home.y + Self.high * size) }
    func still() { pose(1, 1); write(1) }

    func play(_ t: Beat) {
        let now = t.now, loud = side == .me ? 1.0 : 0.6, p = Ease.ramp(now, Self.writes, Self.done), stroke = Ease.inOut(p) * 0.5 + p * 0.5
        if t.hits(0) { s.play("drop_wet", x: home.x, volume: 0.6 * loud, rate: 1.1); s.fx.burst(.surf, at: home, power: CGFloat(0.5 * loud)) }
        if t.hits(Self.writes) || t.hits(Self.writes + 0.2) || t.hits(Self.writes + 0.42) { s.play("ink_wipe_\(Int.random(in: 0 ... 2))", x: middle.x, volume: 0.5 * loud, rate: 1.3) }
        if t.hits(Self.done) { words?.pop(); s.play("octopus", x: middle.x, volume: 0.7 * loud, rate: 1.1); s.fx.burst(.gleam, at: middle, power: CGFloat(0.7 * loud), inFront: true) }
        if t.hits(dives + Scenery.linger) { words?.hide() }; if t.hits(dives + 0.24) { s.play("drop_wet", x: middle.x, volume: 0.6 * loud, rate: 0.9); s.fx.burst(.splash, at: artist.position, power: CGFloat(0.7 * loud)) }
        artist.isHidden = now > dives + 0.3
        if !artist.isHidden { pose(now < dives ? Ease.back(Ease.clamp(now / 0.26), 2) : 1 - Ease.windUp(Ease.ramp(now, dives, dives + 0.3), 1.6), stroke); artist.zRotation = CGFloat(p > 0 && p < 1 ? 0.05 * sin(now * 34) : 0) }
        write(stroke); line.alpha = CGFloat(1 - Ease.ramp(now, end - 0.5, end))
    }
    /// `up` = how far he is out of the water, `p` = how much is written: he swims along with his brush.
    private func pose(_ up: Double, _ p: Double) {
        artist.position = CGPoint(x: home.x + 299 * Self.small * size * CGFloat(p) * way, y: home.y); artist.dip(.octoBeret, 1 - min(1, max(0.02, up))); artist.squash(size, -0.6 * max(0, up - 1) + (p >= 1 ? 0.03 * sin(up * 40) : 0), flipped: way < 0)
    }
    /// The signature as far as the brush has come.
    private func write(_ p: Double) {
        let q = Sprite.signature, part = CGFloat(max(0.01, min(1, p))), isBack = way < 0; line.isHidden = p <= 0; guard p > 0 else { return }
        line.setScale(1); line.show(q); line.texture = SKTexture(rect: CGRect(x: isBack ? 1 - part : 0, y: 0, width: part, height: 1), in: q.texture); line.size = CGSize(width: q.width * part, height: q.height)
        line.anchorPoint = CGPoint(x: isBack ? 1 : 0, y: 0.5); line.setScale(size * Self.small); line.position = CGPoint(x: middle.x - 149.5 * size * Self.small * way, y: middle.y)
    }
}

import CuvenCore
import SpriteKit

/// The light on my own pier, in three keys that change together with the sky: a clear morning with the sun under the awning, the golden hour, and the storm with its lamps.
/// The pictures are white and take their colour from the key, so one set of them serves all three. Origin of the nodes = middle of the window, unit = units of the bay.
final class PierLight {
    /// Painted things that stand in the same light. Cooks, food, tickets and bar keep their full colours: they are what the match is about.
    enum Part { case planks, shop, awning, shore, wave, post }

    /// Right on the planks, below the water that runs over them.
    let node = SKNode()
    /// Above that water: lamplight shines on it as well.
    let glow = SKNode()

    private let sun = Sprite.deckSun.node(), rim = Sprite.deckRim.node(), shade = Sprite.deckShade.node()
    private let left = PierLight.side(), right = PierLight.side(), stove = PierLight.lamp(0xFF9A4A), table = PierLight.lamp(0xFFBC70), post = PierPost(shine: PierLight.lamp(0xFFB45E)), his = ShopLamp()
    private var washed: [Part: [SKSpriteNode]] = [:], colors: [Part: Glaze] = [:], shown: (gold: Double, storm: Double)?, time = 0.0, near: CGFloat = 1

    init() {
        for (i, n) in [left, right, sun, rim, shade].enumerated() { n.zPosition = 0.02 * CGFloat(i); n.colorBlendFactor = 1; node.addChild(n) }
        for n in [stove, table] { glow.addChild(n) }
        glow.addChild(post.node); post.node.zPosition = 0.05; wash(.post, post.painted)
    }
    /// From full at its anchor to nothing.
    private static func side() -> SKSpriteNode {
        let n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture), size: CGSize(width: 1, height: 1))
        n.anchorPoint = CGPoint(x: 0.5, y: 1); return n
    }
    static func lamp(_ c: UInt32) -> SKSpriteNode { let n = Sprite.deckPool.node(); n.blendMode = .screen; n.color = Palette.hex(c); n.colorBlendFactor = 1; return n }

    /// These pictures take the light of the bay from now on. Nobody else may change their colour. The first picture of the shop is the house: its lamp hangs itself up there.
    func wash(_ p: Part, _ list: [SKSpriteNode]) { washed[p, default: []] += list; shown = nil; if p == .shop, let h = list.first { his.hang(in: h) } }

    /// For whoever lays the colour on by himself.
    func color(_ p: Part) -> SKColor { (colors[p] ?? .none).color }

    func layout(_ f: BayFrame, _ w: Window, _ l: MatchLayout) {
        let u = f.unit, k = f.near, half = f.half.width, deep = f.half.height + f.counter + 60; near = k; shown = nil
        func at(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: CGFloat(x) / u - half, y: f.half.height - CGFloat(y) / u) }
        // the sun falls on my burger; in a wide window through a wider gap
        let burger = at(l.burger.midX, l.burger.maxY), wide = max(1, min(1.35, half / k / 768))
        for n in [sun, rim] { n.xScale = k * wide * (l.isMirrored ? -1 : 1); n.yScale = k; n.position = CGPoint(x: burger.x, y: f.counter) }
        shade.setScale(k); shade.position = CGPoint(x: 0, y: f.counter)
        // turned by a quarter: the picture hangs from the side of the window, its height reaches inwards
        for (n, s, reach) in [(left, -1, l.isMirrored ? 0.96 : 0.72), (right, 1, l.isMirrored ? 0.72 : 0.96)] as [(SKSpriteNode, CGFloat, CGFloat)] {
            n.zRotation = 0; n.setScale(1); n.size = CGSize(width: deep, height: half * reach); n.zRotation = -s * .pi / 2; n.position = CGPoint(x: s * (half + 10), y: f.counter - deep / 2)
        }
        post.layout(f, w, l)
        let x = l.spots.map(\.midX), y = l.spots.map(\.midY)
        stove.position = at((x.min()! + x.max()!) / 2, (y.min()! + y.max()!) / 2 + 24); stove.xScale = 2.38 * k; stove.yScale = 1.83 * k
        table.position = CGPoint(x: burger.x + 14 * k, y: burger.y + 30 * k); table.xScale = 2.38 * k; table.yScale = 1.86 * k
    }
    /// `gold` and `storm` = how much of it is evening and how much is high tide, 0...1, as in the sky.
    func update(_ dt: Double, gold g: Double, storm s: Double, isCalm: Bool) {
        time += dt; if shown.map({ abs($0.gold - g) > 0.004 || abs($0.storm - s) > 0.004 }) ?? true { shown = (g, s); show(gold: g * (1 - s), storm: s) }
        shade.position.x = isCalm ? 0 : 4 * near * sin(time * 0.7)                              // sways with the awning
        let f = isCalm ? 0 : 0.03 * sin(time * 7.3) + 0.02 * sin(time * 12.7 + 1)                // oil lamps never burn quite still
        stove.alpha = s * 0.62 * (1 + f); table.alpha = s * 0.8 * (1 - f); for n in [stove, table] { n.isHidden = s < 0.01 }
        post.update(dt, storm: s, isCalm: isCalm); his.update(dt, storm: s, isCalm: isCalm)
    }
    private func show(gold g: Double, storm s: Double) {
        func mixed(_ part: (LightKey) -> Glaze) -> Glaze { part(.day).to(part(.gold), g).to(part(.storm), s) }
        for (n, c) in [(left, mixed(\.left)), (right, mixed(\.right)), (sun, mixed(\.sun)), (rim, mixed(\.rim)), (shade, mixed(\.shade))] { n.color = c.color; n.alpha = c.a; n.isHidden = c.a < 0.01 }
        for p in [Part.planks, .shop, .awning, .shore, .wave, .post] {
            let c = mixed { $0.wash[p] ?? .none }; colors[p] = c
            for n in washed[p] ?? [] { n.color = c.color; n.colorBlendFactor = 1 }
        }
    }
}

/// A colour and how thick it is laid on.
private struct Glaze {
    var r, g, b, a: Double
    static let none = Glaze(0xFFFFFF)
    init(_ hex: UInt32, _ alpha: Double = 1) { r = Double(hex >> 16 & 255) / 255; g = Double(hex >> 8 & 255) / 255; b = Double(hex & 255) / 255; a = alpha }
    /// On the way to another one. A colour that is laid on thinly has less to say.
    func to(_ o: Glaze, _ t: Double) -> Glaze {
        let x = o.a * t, y = a * (1 - t), w = x + y > 0 ? x / (x + y) : 0; var m = self
        m.r += (o.r - r) * w; m.g += (o.g - g) * w; m.b += (o.b - b) * w; m.a = x + y; return m
    }
    var color: SKColor {
        #if canImport(UIKit)
        SKColor(red: r, green: g, blue: b, alpha: 1)
        #else
        SKColor(red: (r * 24).rounded() / 24, green: (g * 24).rounded() / 24, blue: (b * 24).rounded() / 24, alpha: 1)      // the preview keeps a copy of a picture in every colour it has had
        #endif
    }
}

/// One of the three lights: the darker sides, the sun and the warm rim where it ends, the shadow of the awning, and what the colours of the painted things are multiplied with.
private struct LightKey {
    let left, right, sun, rim, shade: Glaze, wash: [PierLight.Part: Glaze]

    static let day = LightKey(left: Glaze(0x4E6FA0, 0.26), right: Glaze(0x3E6297, 0.40), sun: Glaze(0xFFF0CF, 0.66), rim: Glaze(0xF4A85C, 0.30), shade: Glaze(0x44689A, 0.44),
                         wash: [.planks: Glaze(0xFBF7F2), .shop: Glaze(0xFFF7ED), .post: Glaze(0xD8E2F0)])
    static let gold = LightKey(left: Glaze(0x7A4A70, 0.26), right: Glaze(0x74466E, 0.38), sun: Glaze(0xFFDE9C, 0.60), rim: Glaze(0xF08A3C, 0.40), shade: Glaze(0x7A4A70, 0.42),
                          wash: [.planks: Glaze(0xFFD9B4), .shop: Glaze(0xFFDFAE), .awning: Glaze(0xFFD7BF), .shore: Glaze(0xFFDBB3), .wave: Glaze(0xFFF3DC), .post: Glaze(0xE4BDAE)])
    static let storm = LightKey(left: Glaze(0x16305A, 0.20), right: Glaze(0x16305A, 0.26), sun: Glaze(0xFFFFFF, 0), rim: Glaze(0xFFFFFF, 0), shade: Glaze(0x16305A, 0.30),
                           wash: [.planks: Glaze(0x869DC2), .shop: Glaze(0x848FB8), .awning: Glaze(0x7988B6), .shore: Glaze(0x7E88B0), .wave: Glaze(0xD2DEF2), .post: Glaze(0x7C8FB8)])
}

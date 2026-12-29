import SpriteKit

/// The living face of the rolling wave: two eyes that look, blink and mean something, brows of foam, a tongue in the barrel. While it thinks with a full mouth the same eyes sit above the round cheeks.
final class WaveFace {
    enum Mood { case calm, eager, sad, cross, sly, startled, joyful, squints, asleep, dozes, peeks }

    let node = SKNode()
    var mood = Mood.calm { didSet { if mood != oldValue { pose() } } }
    /// Where it looks, -1 ... 1 to the right and up, seen from the front of the picture.
    var gaze = CGPoint(x: 0.4, y: -0.1)
    /// Size of the pupils, 1 = as drawn: large when it sees something good.
    var delight = 1.0
    /// How far the tongue hangs out: 0 = not at all, 1 = the tip, 2 = the whole tongue, 3 = even further.
    var tongue = 0
    private let near = WaveEye(0), far = WaveEye(1), taste = Sprite.gulperTongue[0].node(z: 1)
    private var side = 1.0, frame = 0, nextBlink = 1.4, blink = 9.0, isHard = false, lick = 9.0, off = 99.0

    /// Where each eye sits in the six rolling drawings, the near one first: x, y, turn in degrees. The same numbers as `eyesAt` in Art/toon/bay/gulper_acts.mjs.
    private static let seats: [(near: (CGFloat, CGFloat, CGFloat), far: (CGFloat, CGFloat, CGFloat))] = [
        ((-52.6, 219.9, -2.2), (30.4, 222.1, -9.2)), ((-59.8, 223.7, -0.6), (23.2, 228.3, -7.6)), ((-66.5, 227.6, 0.8), (16.3, 234.2, -6.2)),
        ((-64.7, 225.9, 0.4), (18.2, 232, -6.6)), ((-54.4, 220.6, -1.8), (28.6, 223.4, -8.8)), ((-49.5, 217.3, -2.8), (33.6, 218.7, -9.8)),
    ]

    /// The same in the two drawings in which it thinks with full cheeks.
    private static let thinks: [(near: (CGFloat, CGFloat, CGFloat), far: (CGFloat, CGFloat, CGFloat))] = [((-66, 250, 3), (20, 255, -5)), ((-66, 256, -1), (20, 261, -9))]

    /// How far its brows have gone up, in units of the picture.
    var lift: Double { max(0, near.up.value, far.up.value) }

    init() { node.addChild(taste); for e in [far, near] { node.addChild(e.node); node.addChild(e.brow) } }

    func sit(_ i: Int) { frame = i; taste.isHidden = false; near.sit(Self.seats[i].near); far.sit(Self.seats[i].far) }
    func sit(thinking i: Int) { let s = Self.thinks[i % 2]; taste.isHidden = true; near.sit(s.near); far.sit(s.far) }
    /// Both eyes shut for a moment. `hard` = pressed shut, it has hurt.
    func shut(hard: Bool = false) { if blink > 0.3 || hard { blink = 0; isHard = hard } }
    /// Licks its lip once.
    func licks() { if lick > 0.6 { lick = 0 } }

    /// Its brows fall off, lie on the lip like a moustache for a moment, fly up again after `thrown` seconds and sit crooked.
    func losesBrows() { off = 0 }
    static let thrown = 1.05

    private func pose() { near.take(mood); far.take(mood) }

    func update(_ dt: Double, side s: Double) {
        side = s; blink += dt; nextBlink -= dt; lick += dt; off += dt
        if nextBlink <= 0 { shut(); nextBlink = Double.random(in: 0 ... 1) < 0.2 ? 0.22 : .random(in: 1.7 ... 5.2) }
        let lids: Int? = mood == .asleep ? nil : isHard ? (blink < 0.34 ? 7 : blink < 0.4 ? 2 : nil) : blink < 0.04 ? 1 : blink < 0.12 ? 3 : blink < 0.17 ? 2 : nil
        // the look stays inside the eye, whatever it is told
        let r = max(1, hypot(gaze.x, gaze.y)), look = off < Self.thrown ? CGPoint(x: 0.2, y: -0.95) : CGPoint(x: gaze.x / r, y: gaze.y / r)
        for (i, e) in [near, far].enumerated() {
            e.update(dt, look: look, lids: lids, size: mood == .startled ? 0.62 : delight, side: side)
            if let s = slip(i) { e.brow.position.x += s.x; e.brow.position.y += s.y; e.brow.zRotation += s.turn; e.brow.xScale *= 1.25; e.brow.yScale *= 1.25 }
        }
        let row = [[0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 1, 0], [1, 2, 1, 1, 2, 1], [2, 2, 1, 2, 2, 2]][min(3, tongue)]
        taste.show(Sprite.gulperTongue[lick < 0.08 ? 1 : lick < 0.36 ? 3 : lick < 0.44 ? 0 : row[frame]])
        if lick < 0.36 { taste.yScale = 1 + 0.08 * CGFloat(sin(lick * 40)) } else if taste.yScale != 1 { taste.yScale = 1 }
    }
    /// How far a brow is from its place after they have fallen off, and how it is turned; near and far one. nil = they sit where they belong.
    private func slip(_ i: Int) -> (x: Double, y: Double, turn: Double)? {
        let lies = [(34.0, -128.0, -0.42), (18, -124, 0.46)][i], sits = [(-8.0, -26.0, 0.52), (12, 14, -0.7)][i], up = Self.thrown, end = up + 3.4
        func way(_ a: (Double, Double, Double), _ b: (Double, Double, Double), _ u: Double) -> (Double, Double, Double) { (Ease.mix(a.0, b.0, u), Ease.mix(a.1, b.1, u), Ease.mix(a.2, b.2, u)) }
        switch off {
        case ..<0.18: return (0, 44 * sin(.pi / 2 * off / 0.18), 0)
        case ..<0.5: let u = (off - 0.18) / 0.32; return way((0, 44, 0), lies, u * u)
        case ..<up: let u = off - 0.5; return (lies.0, lies.1 + 14 * abs(sin(u * 14)) * max(0, 1 - u / 0.4), lies.2)
        case ..<(up + 0.36): let u = (off - up) / 0.36, w = way(lies, sits, u); return (w.0, w.1 + 4 * 90 * u * (1 - u), w.2 + (i == 0 ? 2 : -2) * .pi * u)
        case ..<end: return sits
        case ..<(end + 0.22): return way(sits, (0, 0, 0), Ease.back(Ease.clamp((off - end) / 0.22)))
        default: return nil
        }
    }
}

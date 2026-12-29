import SpriteKit

/// The body of the big wave. While it rolls it is put together from layers with a living face between them; when it acts, one whole drawing at a time is seen instead. Only when it thinks with full cheeks (`munch`) its eyes live in the drawing as well.
/// 0, 0 = foot of the crest on the water line, drawn rolling to the right. Lengths are units of the picture.
final class Gulper {
    enum Pose: Equatable { case rolls, gape, open, gulp, swallow, chew(Int), munch(Int), bliss, full, burp(Int), bleh(Int), hic, grin, pardon, pat(Int) }

    /// Where the face of a drawing is: eyes and brows from ... to beside the foot (+ = the way it looks), the top of the brows above it, the lowest line of the mouth, and how far mouth or tongue reach ahead.
    struct Head { let from: Double, to: Double, top: Double, low: Double, reach: Double }

    let node = SKNode(), face = WaveFace()
    /// Its stomach, over the picture and under the eyes. Whatever shines through its skin is hung in here, and is flattened and turned with it.
    let belly = SKNode()
    private let picture = Sprite.gulperRoll[0].node(), lip = Sprite.gulperLip[0].node(z: 8), lump = Sprite.gulperLump.node(z: -1)
    private(set) var pose = Pose.rolls
    /// A burger on its way wins over whatever it is doing: this is seen instead, and the pose goes on behind it.
    private(set) var snap: Pose?
    private var seen: Pose { snap ?? pose }
    private var pop = Spring(1, frequency: 3.4, damping: 0.3)
    private var frame = 0
    /// 1 = it looks the way it was drawn, -1 = the other way. A quick turn runs from one to the other.
    private(set) var side = 1.0
    /// The way it will look when the turn is over.
    private(set) var heading = 1.0
    private var turning: Double?
    /// Its height (1 = as drawn), leaning in radians (+ = back), units against the way it looks, units above the water. The volume stays: what is flat is broad.
    var stretch = Spring(1, frequency: 3.4, damping: 0.3), lean = Spring(0, frequency: 2.1, damping: 0.42), shift = Spring(0, frequency: 1.7, damping: 0.45), hop = Spring(0, frequency: 3, damping: 0.4)
    /// Trembling, 0 ... 1: it holds something back.
    var tremble = 0.0
    /// Seconds since it has smelled something: its upper lip goes up twice.
    private var sniff = 9.0
    /// How tall it may be here, 1 = as drawn: above it hang the bar and the clock.
    var room = 1.0
    private var lumpAge = 9.0, time = 0.0

    init() { for n in [picture, lip, lump, face.node, belly] { node.addChild(n) }; belly.position = CGPoint(x: -26, y: 118); belly.zPosition = 0.5; lump.isHidden = true; face.sit(0) }

    private static func drawing(_ p: Pose) -> Sprite? {
        switch p {
        case .rolls: nil
        case .gape: .gulperGape
        case .open: .gulperOpen
        case .gulp: .gulperGulp
        case .swallow: .gulperSwallow
        case .chew(let i): Sprite.gulperChew[i % 2]
        case .munch(let i): Sprite.gulperMunch[i % 2]
        case .bliss: .gulperBliss
        case .full: .gulperFull
        case .burp(let i): Sprite.gulperBurp[i % 2]
        case .bleh(let i): Sprite.gulperBleh[i % 2]
        case .hic: .gulperHic
        case .grin: .gulperGrin
        case .pardon: .gulperPardon
        case .pat(let i): Sprite.gulperPat[i % 2]
        }
    }
    /// An open mouth may stand in the water with its lower lip, a shut one has to be seen as a whole. Of the rolling wave it is the eyes.
    var head: Head {
        switch seen {
        case .rolls: Head(from: -112, to: 72, top: 322 + face.lift, low: 150, reach: 130)
        case .gape: Head(from: -140, to: 49, top: 369, low: 24, reach: 206)
        case .open: Head(from: -174, to: 15, top: 404, low: 32, reach: 290)
        case .gulp: Head(from: -132, to: 76, top: 246, low: 7, reach: 215)
        case .swallow: Head(from: -103, to: 77, top: 406, low: 42, reach: 175)
        case .chew: Head(from: -132, to: 73, top: 316, low: 24, reach: 218)
        case .munch: Head(from: -113, to: 60, top: 358 + face.lift, low: 57, reach: 262)
        case .bliss: Head(from: -129, to: 74, top: 317, low: 26, reach: 222)
        case .pardon: Head(from: -129, to: 74, top: 317, low: 10, reach: 182)
        case .full: Head(from: -99, to: 107, top: 439, low: 66, reach: 250)
        case .burp: Head(from: -232, to: -10, top: 370, low: 22, reach: 290)
        case .bleh: Head(from: -133, to: 64, top: 327, low: 0, reach: 228)
        case .hic: Head(from: -108, to: 84, top: 447, low: 60, reach: 160)
        case .grin: Head(from: -127, to: 68, top: 332, low: 24, reach: 240)
        case .pat: Head(from: -110, to: 92, top: 416, low: 40, reach: 310)
        }
    }
    /// Middle of the mouth, or of what is left of it when it is shut, beside and above the foot.
    var mouth: CGPoint {
        switch seen {
        case .burp: CGPoint(x: 168, y: 132)
        case .full: CGPoint(x: 142, y: 92)
        case .pat: CGPoint(x: 104, y: 200)
        case .gulp: CGPoint(x: 200, y: 4)
        case .swallow: CGPoint(x: 158, y: 90)
        case .munch: CGPoint(x: 50, y: 42)
        default: CGPoint(x: 72, y: 94)
        }
    }
    /// Colour of the hour on everything that is painted: white = as drawn.
    var light = SKColor.white { didSet { for n in [picture, lip, lump] { n.color = light; n.colorBlendFactor = 1 } } }
    func show(_ p: Pose) {
        guard p != pose else { return }
        pose = p; if snap == nil { draw() }
    }
    /// `p` is seen instead of its pose, nil = the pose again.
    func snaps(_ p: Pose?, isCalm: Bool) {
        guard p != snap else { return }
        snap = p; draw(); if p == .swallow { sendDown() }
        guard let p, !isCalm else { return pop.jump(to: 1) }
        let w = Self.way(p); pop.value = w.jump; pop.velocity = 0; pop.goal = w.tall
    }
    /// How it snaps: height at first, where that swings to, leaning, units pushed back.
    private static func way(_ p: Pose) -> (jump: Double, tall: Double, lean: Double, shift: Double) {
        switch p { case .gape: (0.9, 1.05, 0.03, 14); case .open: (1.12, 1.03, 0.045, 20); case .gulp: (0.62, 0.92, -0.03, -10); default: (1.24, 1.04, 0, 0) }
    }
    private func draw() {
        let p = seen, s = Self.drawing(p); lip.isHidden = s != nil; face.node.isHidden = s != nil
        if let s { picture.show(s) } else { roll(to: frame) }
        if case .munch(let i) = p { face.node.isHidden = false; face.sit(thinking: i) }
    }
    /// The next of the six rolling drawings.
    func roll(to i: Int) {
        frame = i; guard seen == .rolls else { return }
        picture.show(Sprite.gulperRoll[i]); lip.show(Sprite.gulperLip[i]); face.sit(i)
    }
    /// Turns round on the spot in two drawings: flat, narrow, tall.
    func turn(to s: Double) { guard s != heading else { return }; heading = s; turning = 0; stretch.value = 0.8; stretch.velocity = 0 }
    func face(_ s: Double) { side = s; heading = s; turning = nil }
    /// What it has swallowed runs down its back.
    func sendDown() { lumpAge = 0 }

    func sniffs() { sniff = 0 }

    static let turnTime = 0.16
    func update(_ dt: Double) {
        time += dt; sniff += dt; lip.position.y = sniff < 0.44 ? 12 * abs(sin(sniff / 0.22 * .pi)) : 0; stretch.step(dt); lean.step(dt); shift.step(dt); hop.step(dt); pop.step(dt)
        var broad = 1.0
        if let t = turning {
            let u = t / Self.turnTime; turning = t + dt; if u >= 0.5 { side = heading }
            broad = snap == nil ? max(0.2, abs(1 - 2 * Ease.clamp(u))) : 1; if u >= 1 { turning = nil; stretch.value = 1.16 }
        }
        let way = snap.map(Self.way), tall = max(0.4, way == nil ? stretch.value : pop.value), h = tall > room ? room + 0.1 * (tall - room) : tall, free = max(0, (room - h) * head.top), shake = way == nil ? tremble * sin(time * 71) : 0
        node.yScale = h; node.xScale = side * broad * (1 + 0.6 * (1 - h)) * (1 + 0.012 * shake)
        node.zRotation = side * (way?.lean ?? lean.value) + 0.008 * shake; node.position = CGPoint(x: -side * (way?.shift ?? shift.value) + 3 * shake, y: max(-20, min(hop.value, free + 0.1 * (hop.value - free))))
        face.update(dt, side: side)
        lumpAge += dt; let u = lumpAge / 0.55; lump.isHidden = u >= 1
        if u < 1 {
            let k = 0.7 + 0.45 * sin(.pi * min(1, u * 1.15)); lump.setScale(k); lump.zRotation = 0.62 - 0.3 * u
            lump.position = CGPoint(x: Ease.mix(-176, -410, u), y: Ease.mix(104, -14, pow(u, 0.75)))
        }
    }
}

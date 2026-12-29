import CuvenCore
import SpriteKit

/// Everything that puffs, splashes, sparkles and flies for a moment and is gone again. Positions are window points, y up.
/// Two layers: `back` lies over the counter and under the boards at the top, `front` over everything.
/// The recipes of the bursts are in `Bursts.swift`, the words in `Shouts.swift`, thrown things in `Flights.swift`.
public final class Effects {
    public enum Burst: Sendable {
        /// Perfect landing, stars round a hit, dust on both sides of a landing, one small puff, white puff of steam, dark smoke, grease from the griddle.
        case spark, stars, dust, puff, steam, smoke, grease
        /// Bits of the food itself, its juice, bits of the bun.
        case crumbs(Food), drops(Food), bun
        /// Something falls into the water, water slaps over an edge, drops.
        case splash, surf, water
        case feathers, ink, confetti
        /// Dry ink that comes off, glass and rope of a float, the gleam of something clean, soap bubbles.
        case flakes, glass, gleam, suds
        /// Strokes running outwards from a hit.
        case impact
    }
    public enum Shout: Sendable { case good, great, bad, prank, golden, tide }
    /// Where a word belongs: at the thing it is about, and in which free parts of the picture (none = anywhere). It is asked again when the window has changed; nil = that thing is gone, and the word goes with it.
    typealias Spot = () -> (at: CGPoint, rooms: [CGRect])?

    public let back = SKNode(), front = SKNode()
    let services: any Services
    /// Points per art unit; the match screen sets it with every layout.
    public var unit: CGFloat = 0.6
    /// Height of the strip at the top, in points, that no word may cover: the bar of the tide and the clock.
    public var ceiling: CGFloat = 0
    var window = Window(size: CGSize(width: 852, height: 393), safe: .zero)
    let air: Air, shouts: Shouts, flights: Flights
    private let tint = SKSpriteNode(color: Palette.foam, size: .zero)
    private var foams: [FoamWord] = []
    private var tintLeft = 0.0, tintTime = 1.0, tintAlpha: CGFloat = 0

    public init(services: any Services) {
        self.services = services
        air = Air(back: back, front: front); shouts = Shouts(front); flights = Flights(front)
        tint.anchorPoint = .zero; tint.zPosition = 90; tint.isHidden = true; front.addChild(tint)
        back.accessibilityElementsHidden = true; front.accessibilityElementsHidden = true      // whatever is worth hearing is announced by the screens
    }
    /// The player asked for calm: nothing trembles, flashes or flies far.
    var isCalm: Bool { services.reduceMotion }

    /// `power` 1 = the usual size.
    public func burst(_ b: Burst, at p: CGPoint, power: CGFloat = 1, inFront: Bool = false) { scatter(b, at: p, power: power, front: inFront) }

    /// A word in a comic burst: pops, trembles, goes. It moves aside when it would leave the window or cover another word.
    /// `room` = the free part of the picture, in window points, that it has to fit into.
    public func shout(_ text: String, at p: CGPoint, _ look: Shout = .good, hold: Double = 0.8, room: CGRect? = nil) { shout(text, at: p, look, hold: hold, rooms: room.map { [$0] } ?? []) }
    /// The same for a word that belongs to something. With several free parts to choose from it takes the one in which it comes out largest. Returns where it stands.
    @discardableResult func shout(_ text: String, _ look: Shout, hold: Double, by spot: @escaping Spot) -> CGPoint? { spot().map { shout(text, at: $0.at, look, hold: hold, rooms: $0.rooms, spot: spot) } }
    @discardableResult private func shout(_ text: String, at p: CGPoint, _ look: Shout, hold: Double, rooms: [CGRect], spot: Spot? = nil) -> CGPoint {
        if shouts.isOrdering, look == .good || look == .great || look == .bad { return p }                    // an order goes first
        let q = shouts.say(text, at: p, look, hold: hold, rooms: rooms, spot: spot, in: self)
        if !isCalm, look == .great || look == .golden { burst(.stars, at: q, power: 1.2, inFront: true) }
        return q
    }
    /// Letters of foam that ride from a to b, in front of a burp, and burst there. `size` in art units.
    public func foam(_ text: String, from a: CGPoint, to b: CGPoint, size: CGFloat = 96) {
        let w = FoamWord(text, from: a, to: b, size: max(24, size * unit), calm: isCalm); foams.append(w); front.addChild(w.node); w.update(0, in: self)
    }
    /// One drop that swells and falls: drool, sweat, water from a wet edge.
    func drip(_ f: [Sprite], at p: CGPoint, size: CGFloat = 0.8, inFront: Bool = false) {
        air.add(Bit(frames: [f[1]], at: p, gravity: 900 * unit, size: 0.2 * size * unit, end: 1.2 * size * unit, life: 0.55, fadeIn: 0.05), front: inFront)
    }
    /// The words of this look have done their work: they burst now instead of later.
    public func hush(_ look: Shout) { shouts.hush(look) }
    /// All small notes fade now, but not the news.
    public func hushNotes() { shouts.hushNotes() }
    /// A small remark at the thing it is about, "Not yet". A sentence is broken into two lines if it has to be. nil = it stays as long as it takes to read it.
    /// `isNews` = it is not about the burger I am cooking: it stays for its full time, whatever I serve.
    public func note(_ text: String, at p: CGPoint, color: SKColor = Palette.foam, hold: Double? = nil, isNews: Bool = false) { shouts.note(text, at: p, color: color, hold: hold ?? Self.reading(text), isNews: isNews, in: self) }
    /// Seconds to find a line and to read it, with the 0.2 in which it fades: 17 letters or 7 Chinese signs a second, as in subtitles for children.
    public static func reading(_ text: String) -> Double {
        let signs = text.unicodeScalars.filter { $0.value >= 0x2E80 }.count, letters = text.count - signs
        return max(0.9, 0.35 + Double(signs) / 7 + Double(letters) / 17) + 0.2
    }

    /// Moves a node along a high arc and hands it back for the landing. The node must have no parent; it is removed at the end.
    /// It stretches along its way, spins `turns` times and grows or shrinks to `shrink`; a shadow follows it on the ground.
    public func fly(_ n: SKNode, from a: CGPoint, to b: CGPoint, height: CGFloat, duration: Double, turns: CGFloat = 0, shrink: CGFloat = 1, then: (@MainActor () -> Void)? = nil) {
        flights.start(n, from: a, to: b, height: height, duration: duration, turns: turns, shrink: shrink, unit: unit, calm: isCalm, then: then)
    }

    /// Colour over the whole picture for a blink. Never more than three in a second.
    public func flash(_ c: SKColor = Palette.foam, alpha: CGFloat = 0.6, duration: Double = 0.25) {
        guard !isCalm, tintLeft <= 0 || tintTime - tintLeft > 0.34 else { return }
        tint.color = c; tintAlpha = alpha; tintTime = duration; tintLeft = duration; tint.alpha = alpha; tint.isHidden = false
    }

    public func layout(_ w: Window) {
        let old = window; window = w; tint.size = w.size; guard w != old else { return }
        // smoke and drops belonged to things that stand somewhere else now, and what has been thrown is there
        air.clear(); foams.forEach { $0.node.removeFromParent() }; foams = []; flights.land(); shouts.layout(from: old)
    }

    public func update(_ dt: Double) {
        air.update(dt); shouts.update(dt, in: self); flights.update(dt)
        for f in foams { f.update(dt, in: self); if f.isOver { f.node.removeFromParent() } }
        foams.removeAll(where: \.isOver)
        if tintLeft > 0 { tintLeft -= dt; tint.alpha = tintAlpha * CGFloat(Ease.clamp(tintLeft / tintTime)); tint.isHidden = tintLeft <= 0 }
    }
    /// Takes everything away at once.
    public func clear() { foams.forEach { $0.node.removeFromParent() }; foams = []; air.clear(); shouts.clear(); flights.clear(); tintLeft = 0; tint.isHidden = true }

    /// For film strips: burst dust 300 200 1 · shout good 300 300 Superb! · note 300 200 Not yet · fly 100 100 500 200 · foam 200 200 500 180 BURP! · flash. Points from the top left corner.
    func debug(_ w: [String]) {
        func number(_ i: Int, _ d: Double = 0) -> CGFloat { CGFloat(w.count > i ? Double(w[i]) ?? d : d) }
        func at(_ i: Int) -> CGPoint { window.point(number(i), number(i + 1)) }
        let bursts: [String: Burst] = [
            "spark": .spark, "stars": .stars, "dust": .dust, "puff": .puff, "steam": .steam, "smoke": .smoke, "grease": .grease, "bun": .bun, "splash": .splash, "surf": .surf, "water": .water,
            "feathers": .feathers, "ink": .ink, "confetti": .confetti, "flakes": .flakes, "glass": .glass, "gleam": .gleam, "suds": .suds, "impact": .impact,
        ]
        let looks: [String: Shout] = ["good": .good, "great": .great, "bad": .bad, "prank": .prank, "golden": .golden, "tide": .tide]
        switch w.first {
        case "burst":
            if let b = bursts[w[1]] { burst(b, at: at(2), power: number(4, 1), inFront: true) }
            if let f = Food.allCases.first(where: { "\($0)" == w[1] }) { burst(f.isSauce ? .drops(f) : .crumbs(f), at: at(2), power: number(4, 1), inFront: true) }
        case "shout": shout(w.dropFirst(4).joined(separator: " "), at: at(2), looks[w[1]] ?? .good)
        case "note": note(w.dropFirst(3).joined(separator: " "), at: at(1))
        case "fly": fly(Sprite.meatDone.node(scale: unit), from: at(1), to: at(3), height: number(5, 200) * unit, duration: 0.6, turns: 1) { [self] in burst(.dust, at: at(3)) }
        case "foam": foam(w.dropFirst(5).joined(separator: " "), from: at(1), to: at(3))
        case "flash": flash()
        default: break
        }
    }
}

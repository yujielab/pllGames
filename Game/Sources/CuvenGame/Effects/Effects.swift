import CuvenCore
import SpriteKit

/// Everything that puffs, splashes, sparkles and flies for a moment and is gone again. Positions are window points, y up.
/// Two layers: `back` lies over the counter and under the boards at the top, `front` over everything.
/// The recipes of the bursts are in `Bursts.swift`, the words in `Shouts.swift`, thrown things in `Flights.swift`.
public final class Effects {
    public enum Burst: Sendable {
        /// Perfect landing, stars round a hit, puff of dust, white puff of steam, dark smoke, grease from the griddle.
        case spark, stars, dust, steam, smoke, grease
        /// Bits of the food itself.
        case crumbs(Food), drops(Food)
        case splash, water, feathers, ink, confetti
        /// Lines running outwards from a hit.
        case impact
    }
    public enum Shout: Sendable { case good, great, bad, prank, golden, tide }

    public let back = SKNode(), front = SKNode()
    let services: any Services
    /// Points per art unit; the match screen sets it with every layout.
    public var unit: CGFloat = 0.6
    var window = Window(size: CGSize(width: 852, height: 393), safe: .zero)
    let air: Air, shouts: Shouts, flights: Flights
    private let tint = SKSpriteNode(color: Palette.foam, size: .zero)
    private var tintLeft = 0.0, tintTime = 1.0, tintAlpha: CGFloat = 0

    public init(services: any Services) {
        self.services = services
        air = Air(back: back, front: front); shouts = Shouts(front); flights = Flights(front)
        tint.anchorPoint = .zero; tint.zPosition = 90; tint.isHidden = true; front.addChild(tint)
    }
    /// The player asked for calm: nothing trembles, flashes or flies far.
    var isCalm: Bool { services.reduceMotion }

    /// `power` 1 = the usual size.
    public func burst(_ b: Burst, at p: CGPoint, power: CGFloat = 1, inFront: Bool = false) { scatter(b, at: p, power: power, front: inFront) }

    /// A word in a comic burst: pops, trembles, goes. It moves aside when it would leave the window or cover another word.
    public func shout(_ text: String, at p: CGPoint, _ look: Shout = .good, hold: Double = 0.8) {
        shouts.say(text, at: p, look, hold: hold, unit: unit, window: window, calm: isCalm)
        if !isCalm, look == .great || look == .golden { burst(.stars, at: p, power: 1.2, inFront: true) }
    }
    /// A small note that rises and fades, "Not yet".
    public func note(_ text: String, at p: CGPoint, color: SKColor = Palette.foam) { shouts.note(text, at: p, color: color, window: window, calm: isCalm) }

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

    public func layout(_ w: Window) { window = w; tint.size = w.size; shouts.layout(w) }

    public func update(_ dt: Double) {
        air.update(dt); shouts.update(dt); flights.update(dt)
        if tintLeft > 0 { tintLeft -= dt; tint.alpha = tintAlpha * CGFloat(Ease.clamp(tintLeft / tintTime)); tint.isHidden = tintLeft <= 0 }
    }
    /// Takes everything away at once.
    public func clear() { air.clear(); shouts.clear(); flights.clear(); tintLeft = 0; tint.isHidden = true }

    /// For film strips: burst dust 300 200 1 · shout good 300 300 Superb! · note 300 200 Not yet · fly 100 100 500 200 · flash. Points from the top left corner.
    func debug(_ w: [String]) {
        func number(_ i: Int, _ d: Double = 0) -> CGFloat { CGFloat(w.count > i ? Double(w[i]) ?? d : d) }
        func at(_ i: Int) -> CGPoint { window.point(number(i), number(i + 1)) }
        let bursts: [String: Burst] = ["spark": .spark, "stars": .stars, "dust": .dust, "steam": .steam, "smoke": .smoke, "grease": .grease, "splash": .splash, "water": .water, "feathers": .feathers, "ink": .ink, "confetti": .confetti, "impact": .impact]
        let looks: [String: Shout] = ["good": .good, "great": .great, "bad": .bad, "prank": .prank, "golden": .golden, "tide": .tide]
        switch w.first {
        case "burst":
            if let b = bursts[w[1]] { burst(b, at: at(2), power: number(4, 1), inFront: true) }
            if let f = Food.allCases.first(where: { "\($0)" == w[1] }) { burst(f.isSauce ? .drops(f) : .crumbs(f), at: at(2), power: number(4, 1), inFront: true) }
        case "shout": shout(w.dropFirst(4).joined(separator: " "), at: at(2), looks[w[1]] ?? .good)
        case "note": note(w.dropFirst(3).joined(separator: " "), at: at(1))
        case "fly": fly(Sprite.meatDone.node(scale: unit), from: at(1), to: at(3), height: number(5, 200) * unit, duration: 0.6, turns: 1) { [self] in burst(.dust, at: at(3)) }
        case "flash": flash()
        default: break
        }
    }
}

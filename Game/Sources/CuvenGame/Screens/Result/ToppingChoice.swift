import CuvenCore
import SpriteKit

/// The three toppings from which the winner takes one for the loser's head. They pop out of the burger in his hand and hang in the air above it;
/// one of them flies over with a squelch, the gull or the burger gets the others. Art units of the stage.
final class ToppingChoice {
    private final class Piece {
        let letter: Character, node: SKNode
        /// Its jump: from, to, how high, how long, how often it turns, how its size changes, and what comes at the end.
        var from = CGPoint.zero, to = CGPoint.zero, high: CGFloat = 0, span = 0.3, time = 0.0, turns: CGFloat = 0, small: CGFloat = 0.3, large: CGFloat = 1
        var then: (@MainActor () -> Void)?
        var swell = Spring(0, frequency: 3, damping: 0.3), isGone = false
        init(_ c: Character, _ n: SKNode) { letter = c; node = n }
        func jump(from a: CGPoint, to b: CGPoint, high h: CGFloat, span s: Double, after: Double = 0, turns r: CGFloat = 0, from z: CGFloat, to y: CGFloat, then t: (@MainActor () -> Void)? = nil) {
            from = a; to = b; high = h; span = s; time = -after; turns = r; small = z; large = y; then = t
        }
    }
    let node = SKNode()
    /// Three pieces hang there and one of them can still be chosen. Only the winner's finger counts; the loser sees how his friend cannot decide.
    private(set) var isOpen = false, isMine = false
    /// Seconds since they have come.
    private(set) var age = 0.0
    private var pieces: [Piece] = [], turn = -1, size: CGFloat = 0.62, ceiling: CGFloat = 540, second = 9
    private weak var screen: Screen?
    /// The next piece has reached its place.
    var popped: @MainActor (Int) -> Void = { _ in }
    /// Seconds between two of them, and how long the way out of the burger takes.
    static let beat = 0.12, way = 0.25
    /// The pictures are about 250 units wide.
    private static let wide: CGFloat = 250
    private static let names: [Character: Phrase] = ["L": Say.Crate.lettuce, "T": Say.Crate.tomato, "O": Say.Crate.onion, "P": Say.Crate.pickles, "C": Say.Crate.cheddar, "E": Say.Crate.egg]
    static let pictures: [Character: Sprite] = ["L": .pileLettuce, "T": .pileTomato, "O": .pileOnion, "P": .pilePickles, "C": .pileCheddar, "E": .pileEgg, "^": .pileLid]

    /// `of` = three letters. They come out of `a`, the burger in the winner's hand, and go to `places`, each of them `width` wide. No finger counts above `ceiling`. `chosen` is told which one a finger has taken; nil = somebody else chooses.
    func open(_ of: String, on s: Screen, from a: CGPoint, to places: [CGPoint], width: CGFloat, ceiling c: CGFloat, calm: Bool, chosen: (@MainActor (Int) -> Void)?) {
        clear(); screen = s; ceiling = c; second = 9; isOpen = true; isMine = chosen != nil; age = 0; turn = -1; size = width / Self.wide
        for (i, c) in of.enumerated() where i < places.count {
            guard let picture = Self.pictures[c] else { continue }
            let n: SKNode
            if let chosen { let b = Button(picture.node(at: CGPoint(x: 0, y: -28)), area: zone(i, places, width), label: s.services.say(Self.names[c] ?? Say.Result.again)) { chosen(i) }; b.sound = nil; s.add(b, to: node); n = b }
            else { n = SKNode(); n.addChild(picture.node(at: CGPoint(x: 0, y: -28))); node.addChild(n) }
            let p = Piece(c, n)
            p.jump(from: calm ? places[i] : a, to: places[i], high: calm ? 0 : 90, span: calm ? 0.2 : Self.way, after: Double(i) * Self.beat, turns: calm ? 0 : 1, from: calm ? 0.9 : 0.3, to: 1) { [weak self] in p.swell.velocity = 9; self?.popped(i) }
            n.zPosition = CGFloat(i); n.isHidden = true; pieces.append(p)
        }
    }
    /// The window has changed.
    func move(to places: [CGPoint], width: CGFloat, ceiling c: CGFloat) {
        guard isOpen else { return }
        ceiling = c;         size = width / Self.wide; for (i, p) in pieces.enumerated() where i < places.count { p.to = places[i]; (p.node as? Button)?.area = zone(i, places, width) }
    }
    /// Neighbours share the room between them: a finger always gets the one that is nearer.
    private func zone(_ i: Int, _ places: [CGPoint], _ width: CGFloat) -> CGRect {
        let gap = places.count > 1 ? abs(places[1].x - places[0].x) : width, far = max(gap, width) / 2, left = i == 0 ? far : gap / 2, right = i == places.count - 1 ? far : gap / 2, high = max(width * 0.95, 52 / (screen?.window.cover ?? 1)) / size
        return CGRect(x: -left / size, y: min(high / 2, (ceiling - places[i].y) / size) - high, width: (left + right) / size, height: high)
    }
    func letter(_ i: Int) -> Character? { pieces.indices.contains(i) ? pieces[i].letter : nil }
    /// This one it is: it flies to `head`, the others go to `rest`: into the beak of the gull, or back into the burger. False = it does not hang here.
    func take(_ c: Character, to head: CGPoint, size s: CGFloat, rest: CGPoint, calm: Bool, landed: @escaping @MainActor () -> Void, eaten: @escaping @MainActor () -> Void) -> Bool {
        guard isOpen, let k = pieces.firstIndex(where: { $0.letter == c }) else { return false }
        isOpen = false
        for (i, p) in pieces.enumerated() {
            let a = p.node.position; (p.node as? Button)?.isListening = false
            if i == k { p.node.zPosition = 9; p.jump(from: a, to: head, high: calm ? 0 : 190, span: 0.46, after: calm ? 0 : 0.08, turns: calm ? 0 : -1, from: 1, to: s / size) { p.isGone = true; landed() } }
            else { p.jump(from: a, to: rest, high: 60, span: 0.34, after: 0.4 + (i > k ? 0.16 : 0), from: 1, to: 0.35) { p.isGone = true; eaten() } }
        }
        return true
    }
    /// Nobody chooses any more.
    func clear() { pieces.forEach(drop); pieces = []; isOpen = false }
    private func drop(_ p: Piece) { if let b = p.node as? Button { screen?.remove(b) } else { p.node.removeFromParent() } }

    /// `left` = seconds until the room chooses by itself: in the last three of them the pieces jump and tremble, more and more.
    func step(_ dt: Double, calm: Bool, left: Double?) {
        guard !pieces.isEmpty else { return }
        age += dt
        let rest = isOpen ? max(0, left ?? 9) : 9, haste = rest < 3 ? 0.3 + 0.7 * (1 - rest / 3) : 0, now3 = min(3, Int(rest))
        if now3 < second { if now3 < 3 { for p in pieces { p.swell.velocity += 6 }; if isMine { screen?.services.feel(.tick) } }; second = now3 }
        // mine: they nod one after the other and say "take me"; his: his finger wanders to and fro
        let now = Int(age / (isMine ? 0.62 : 0.4)); if isOpen, now != turn, age > 1.2 { turn = now; let i = [0, 1, 2, 1][now % 4]; if i < pieces.count { pieces[i].swell.velocity += isMine ? 20 : 8 } }
        for (i, p) in pieces.enumerated() {
            p.time += dt; guard p.time >= 0 || !p.node.isHidden else { continue }
            let t = Ease.clamp(p.time / p.span), k = CGFloat(t), isHanging = isOpen && t >= 1; p.swell.step(dt)
            p.node.isHidden = false; p.node.position = CGPoint(x: p.from.x + (p.to.x - p.from.x) * k, y: p.from.y + (p.to.y - p.from.y) * k + 4 * p.high * k * (1 - k) + (isHanging && !calm ? CGFloat(sin(age * 2.6 + Double(i) * 1.1) * 6 + (isMine ? max(0, p.swell.value) * 16 : 0)) : 0))
            p.node.zRotation = p.turns * 2 * .pi * (1 - k) + (isHanging && !calm ? CGFloat(sin(age * 1.9 + Double(i)) * 0.05 + sin(age * 27 + Double(i) * 2) * 0.13 * haste) : 0)
            p.node.setScale(size * (p.small + (p.large - p.small) * k) * (1 + (calm ? 0 : CGFloat(p.swell.value) * 0.14)))
            if t >= 1, let f = p.then { p.then = nil; f() }
        }
        for p in pieces where p.isGone { drop(p) }; pieces.removeAll { $0.isGone }
    }
}

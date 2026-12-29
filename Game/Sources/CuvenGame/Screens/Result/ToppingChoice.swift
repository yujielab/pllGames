import CuvenCore
import SpriteKit

/// The three toppings from which the winner takes one for the loser's head. They jump off his trophy burger and hang in the air between the two cooks;
/// one of them flies over with a squelch, the gull gets the others. Art units of the stage.
final class ToppingChoice {
    private final class Piece {
        let letter: Character, node: SKNode
        /// Its jump: from, to, how high, how long, how often it turns, how its size changes, and what comes at the end.
        var from = CGPoint.zero, to = CGPoint.zero, high: CGFloat = 0, span = 0.45, time = 0.0, turns: CGFloat = 0, small: CGFloat = 0.3, large: CGFloat = 1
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
    private var pieces: [Piece] = [], turn = -1
    private weak var screen: Screen?
    /// Size of a piece while it hangs, and the distance between two of them.
    private static let size: CGFloat = 0.62, gap: CGFloat = 172
    private static let names: [Character: Phrase] = ["L": Say.Crate.lettuce, "T": Say.Crate.tomato, "O": Say.Crate.onion, "P": Say.Crate.pickles, "C": Say.Crate.cheddar, "E": Say.Crate.egg]
    static let pictures: [Character: Sprite] = ["L": .pileLettuce, "T": .pileTomato, "O": .pileOnion, "P": .pilePickles, "C": .pileCheddar, "E": .pileEgg, "^": .pileLid]

    /// `of` = three letters. They come from `a`, the burger in the winner's hand, and hang around `middle`. `chosen` is told which one a finger has taken; nil = somebody else chooses.
    func open(_ of: String, on s: Screen, from a: CGPoint, around middle: CGPoint, calm: Bool, chosen: (@MainActor (Int) -> Void)?) {
        clear(); screen = s; isOpen = true; isMine = chosen != nil; age = 0; turn = -1
        for (i, c) in of.enumerated() {
            guard let picture = Self.pictures[c] else { continue }
            let n: SKNode, room = CGSize(width: Self.gap / Self.size, height: 210 / Self.size)
            if let chosen { let b = Button(picture.node(at: CGPoint(x: 0, y: -28)), area: CGRect(x: -room.width / 2, y: -room.height / 2, width: room.width, height: room.height), label: s.services.say(Self.names[c] ?? Say.Result.again)) { chosen(i) }; b.sound = nil; s.add(b, to: node); n = b }
            else { n = picture.node(); node.addChild(n) }
            let p = Piece(c, n), home = CGPoint(x: middle.x + (CGFloat(i) - 1) * Self.gap, y: middle.y + (i == 1 ? 14 : 0))
            p.jump(from: calm ? home : a, to: home, high: calm ? 0 : 150, span: calm ? 0.2 : 0.5, after: Double(i) * 0.1, turns: calm ? 0 : 1, from: calm ? 0.9 : 0.35, to: 1)
            n.zPosition = CGFloat(i); n.isHidden = true; pieces.append(p)
        }
    }
    func letter(_ i: Int) -> Character? { pieces.indices.contains(i) ? pieces[i].letter : nil }
    /// This one it is: it flies to `head`, the others drop into the beak of the gull. False = it does not hang here.
    func take(_ c: Character, to head: CGPoint, size: CGFloat, beak: CGPoint, calm: Bool, landed: @escaping @MainActor () -> Void, eaten: @escaping @MainActor () -> Void) -> Bool {
        guard isOpen, let k = pieces.firstIndex(where: { $0.letter == c }) else { return false }
        isOpen = false
        for (i, p) in pieces.enumerated() {
            let a = p.node.position; (p.node as? Button)?.isListening = false
            if i == k { p.node.zPosition = 9; p.jump(from: a, to: head, high: calm ? 0 : 170, span: 0.46, turns: calm ? 0 : -1, from: 1, to: size / Self.size) { p.isGone = true; landed() } }
            else { p.jump(from: a, to: beak, high: 40, span: 0.34, after: 0.5 + (i > k ? 0.16 : 0), from: 1, to: 0.5) { p.isGone = true; eaten() } }
        }
        return true
    }
    /// Nobody chooses any more.
    func clear() { pieces.forEach(drop); pieces = []; isOpen = false }
    private func drop(_ p: Piece) { if let b = p.node as? Button { screen?.remove(b) } else { p.node.removeFromParent() } }

    func step(_ dt: Double, calm: Bool) {
        guard !pieces.isEmpty else { return }
        age += dt
        // mine: they nod one after the other and say "take me"; his: his finger wanders to and fro
        let now = Int(age / (isMine ? 0.62 : 0.4)); if isOpen, now != turn, age > 1 { turn = now; let i = [0, 1, 2, 1][now % 4]; if i < pieces.count { pieces[i].swell.velocity += isMine ? 5 : 8 } }
        for (i, p) in pieces.enumerated() {
            p.time += dt; guard p.time >= 0 else { continue }
            let t = Ease.clamp(p.time / p.span), k = CGFloat(t), isHanging = isOpen && t >= 1; p.swell.step(dt)
            p.node.isHidden = false; p.node.position = CGPoint(x: p.from.x + (p.to.x - p.from.x) * k, y: p.from.y + (p.to.y - p.from.y) * k + 4 * p.high * k * (1 - k) + (isHanging && !calm ? CGFloat(sin(age * 2.6 + Double(i) * 1.1)) * 7 : 0))
            p.node.zRotation = p.turns * 2 * .pi * (1 - k) + (isHanging && !calm ? CGFloat(sin(age * 1.9 + Double(i))) * 0.05 : 0)
            p.node.setScale(Self.size * (p.small + (p.large - p.small) * k) * (1 + (calm ? 0 : CGFloat(p.swell.value) * 0.14)))
            if t >= 1, let f = p.then { p.then = nil; f() }
        }
        for p in pieces where p.isGone { drop(p) }; pieces.removeAll { $0.isGone }
    }
}

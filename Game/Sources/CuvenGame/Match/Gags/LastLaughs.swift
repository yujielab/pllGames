import CuvenCore
import SpriteKit

/// The fourth beat of every prank: when everybody thinks it is over, the animal comes back for one last laugh.
/// It only plays on an empty stage (`Table.spot`), and it is gone within a tenth of a second when something important begins. Nothing of it changes the match or takes a touch.
public final class LastLaughs: MatchPart {
    /// On the glass, above my kitchen, and between the bay and my counter.
    public let node = SKNode(), behind = SKNode()
    private let table: Table, scene: Scenery
    /// The one that is on. `left` = seconds until it is gone, once it has been cut off.
    private var turn: (gag: any Gag, beat: Beat, left: Double?)?
    /// The one that waits for its moment. If the stage is not free then it is left out.
    private var next: (make: () -> (any Gag)?, wait: Double, gag: (any Gag)?)?
    /// How each prank has ended and which ending it was dealt, by the side it went to.
    private struct Key: Hashable { let isMine: Bool, kind: Prank }
    private var ends: [Key: Ending] = [:], cards: [Key: Int] = [:]
    /// What the goldfish has done in this match, and seconds until he tries again.
    private var lease = Lease(), knock = 0.0
    /// Everybody has to believe that it is over; and no joke comes late.
    private static let pause = 0.5, patience = 0.5, exit = 0.1
    /// The big wave has swallowed the other shop and burped; now the stage is free.
    private static let burp = 2.2

    public init(_ t: Table) {
        table = t; scene = Scenery(table: t); node.accessibilityElementsHidden = true; behind.accessibilityElementsHidden = true
    }
    public func layout() { forget(); clear() }
    public func point(_ p: Place) -> CGPoint? { nil }

    public func moment(_ m: Moment) {
        switch m {
        case .thrown(let p, by: let side, _, leg: let leg):
            if leg == 0 { cards[Key(isMine: side == .rival, kind: p)] = table.card(for: p) % (p == .wave ? 3 : 2) }; forget(); cut()
        case .strikes, .crashed: forget(); cut()
        case .suffered(let p, by: let side):
            ends[Key(isMine: side == .me, kind: p)] = .suffered; if p == .ink { wait(side, p) }
        case .countered(let p, by: let side): ends[Key(isMine: side == .me, kind: p)] = .countered
        case .gone(let side, let p): if p != .ink { wait(side, p) }
        case .knockOut(let w):
            forget(); cut(); if w == .me, table.matchNumber % 3 == 2 { next = ({ [weak self] in self.map { GullDrinks($0.scene) } }, -Self.burp, nil) }
        case .timeUp: forget(); cut()
        case .opening: forget(); clear(); ends = [:]; cards = [:]; lease = Lease()
        default: break
        }
    }
    private func wait(_ side: Side, _ p: Prank) {
        let key = Key(isMine: side == .me, kind: p); guard let e = ends.removeValue(forKey: key) else { return }
        let card = cards[key] ?? 0; next = ({ [weak self] in self?.gag(p, side, e, card) }, -Self.pause, nil)
    }
    /// Which last laugh belongs to this prank, nil = none. `card`: the next time it is another one.
    private func gag(_ p: Prank, _ side: Side, _ e: Ending, _ card: Int) -> (any Gag)? {
        switch (p, side, e, card) {
        case (.gull, .me, .suffered, 1): GullDines(scene)
        case (.gull, .me, .suffered, _): GullPays(scene)
        case (.ink, _, .suffered, 1): OctoSigns(scene, side)
        case (.ink, _, .suffered, _): table.stain(side).map { InkEyes(scene, side, $0) }
        case (.wave, _, .suffered, 1): GullBaths(scene, side)
        case (.wave, _, .suffered, 2): CrabPasses(scene, side)
        case (.wave, _, .suffered, _): RollerHug(scene, side)
        case (.fish, _, .suffered, 1): FishKisses(scene, side)
        case (.fish, _, .suffered, _): FishMore(scene, side)
        default: nil
        }
    }
    /// The gull is still in the picture: he goes on from where he is, without a jump.
    func takeOver(_ e: Exit) -> Bool {
        let key = Key(isMine: e.side == .me, kind: e.kind), card = cards[key] ?? 0
        let gag: (any Gag)? = switch (e.kind, e.side, e.ending) {
        case (.gull, .me, .countered): GullHot(scene, from: e)
        case (.gull, .rival, .countered): GullSalutes(scene, from: e)
        case (.gull, .rival, .suffered): card == 1 ? GullDines(scene, from: e) : GullShares(scene, from: e)
        default: nil
        }
        guard let gag, start(gag) else { return false }
        ends[key] = nil; return true
    }

    private func start(_ g: any Gag) -> Bool {
        let isEnd = g is GullDrinks                                                    // nobody else is there any more
        guard isEnd || (table.defence.map { $0.kind == .ink || $0.outcome != nil } ?? true) && table.spot.take(.topper, for: CGFloat(g.length), cut: { [weak self] in self?.cut() }) else { return false }
        clear(); node.addChild(g.node); behind.addChild(g.behind); if let w = g.words { g.node.addChild(w.node) }
        turn = (g, Beat(0), nil)
        if table.isCalm { g.still(); g.words?.pop(calm: true); show(0) } else { g.play(Beat(0)) }
        return true
    }
    private func forget() { next?.gag?.leave(); next = nil }
    private func cut() { if turn != nil, turn?.left == nil { turn?.left = Self.exit } }
    private func clear() { turn?.gag.leave(); node.removeAllChildren(); behind.removeAllChildren(); node.alpha = 1; behind.alpha = 1; turn = nil }
    private func show(_ alpha: Double) { node.alpha = CGFloat(alpha); behind.alpha = CGFloat(alpha) }

    public func update(_ dt: Double) {
        if var n = next {
            n.wait += dt; let isDue = n.wait >= 0 && turn == nil; if isDue { n.gag = n.gag ?? n.make() }; next = n
            if isDue, n.gag.map(start) ?? true { next = nil } else if n.wait > Self.patience { forget() }
        }
        guard var t = turn else { visit(dt); return }
        t.beat.step(dt); if let l = t.left { t.left = l - dt }; turn = t; let now = t.beat.now
        if !table.isCalm { t.gag.play(t.beat) } else if now > t.gag.length - 0.2 { t.gag.words?.hide(calm: true) }
        let isOver = t.left.map { $0 <= 0 } ?? (now >= (table.isCalm ? t.gag.length : t.gag.end)); if isOver { clear(); return }
        if let l = t.left { show(l / Self.exit) } else if table.isCalm { show(min(Ease.ramp(now, 0, 0.2), 1 - Ease.ramp(now, t.gag.length - 0.2, t.gag.length))) }
    }

    /// The goldfish comes when the water on my side stands high enough and nobody else is on.
    private func visit(_ dt: Double) {
        knock -= dt; guard knock <= 0, next == nil, table.spot.isFree, let step = lease.wish(table.tide) else { return }
        knock = 0.5; if start(TenantCalls(scene, step)) { lease.sign(step) }
    }

    /// Development only: gag gull suffered me · gag fish suffered rival second · gag gull countered me · gag straw · gag tenant moves
    func debug(_ w: [String]) {
        if w.first == "straw" { _ = start(GullDrinks(scene)); return }
        if w.first == "tenant" { table.spot.clear(); clear(); _ = start(TenantCalls(scene, w.contains("moves") ? .moves : w.contains("leaves") ? .leaves : .looks)); return }
        let kind = Prank.allCases.first { w.contains("\($0)") } ?? .gull, side: Side = w.contains("rival") ? .rival : .me, end: Ending = w.contains("countered") ? .countered : .suffered, card = w.contains("third") ? 2 : w.contains("second") ? 1 : 0
        table.spot.clear(); clear(); cards[Key(isMine: side == .me, kind: kind)] = card
        if let g = gag(kind, side, end, card) { _ = start(g); return }
        let at = side == .me ? scene.shift(table.point(.spot(0)), 0, 104) : scene.shift(scene.cook, -110, -30)
        _ = takeOver(Exit(side: side, kind: kind, ending: end, place: at, size: scene.unit * (side == .me ? 1 : CGFloat(Scenery.far)), looksRight: false))
    }
}

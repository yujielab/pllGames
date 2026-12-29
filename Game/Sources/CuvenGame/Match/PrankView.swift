import CuvenCore
import SpriteKit

/// Pranks in both directions: how they fly over, what they do to my kitchen, how they fail. Each one is a `Caper` in the folder `Pranks`.
public final class PrankView: MatchPart, InkKeeper {
    public let node = SKNode()
    /// Belongs between the bay and my counter: the octopus and the wave rise behind the counter.
    public let behind = SKNode()
    private let table: Table, scene: Scenery
    private var coming: [any Caper] = [], going: [any Caper] = []
    /// Those that have been told to be gone already.
    private var gone: Set<ObjectIdentifier> = []
    /// What comes of it: things that fly home to the one who sent them, and two pranks that have met over the water.
    private var backfires: [Backfire] = [], crash: MidAir?
    /// The glove that shows what a finger has to do right now, and where it is.
    private let hand = ShowingHand()
    private var touch = CGPoint.zero
    /// The stage is mine as long as the player has to do something.
    private var isOnStage = false
    /// He has been told once in this match that he was too early; the finger that was too early is still down.
    private var hasScorned = false, wasStartled = false
    /// Answered in the very last moment: he who is hit stands still for a tenth of a second, and only he.
    private var frozen: (who: any Caper, left: Double)?
    /// Seconds since the final bell: whatever is still flying about fades away, and nothing new comes.
    private var leaving: Double?, isClosed = false
    /// Seconds since a prank on my side has been called off without an answer, after a lost connection for example.
    private var stray = 0.0

    public init(_ t: Table) {
        table = t; scene = Scenery(table: t); hand.node.zPosition = 40; node.addChild(hand.node)
        scene.impact.node.zPosition = 60; behind.addChild(scene.impact.node)
    }
    public func layout() {
        let plate = HudPlan(table.layout, table.window).portholes[0]
        table.fx.ceiling = max(CGFloat(table.layout.clock.maxY), table.window.height - plate.at.y + 92 * plate.unit)              // no word covers the clock and the names
        for a in coming + going { a.layout() }; scene.impact.clear(); hand.layout()
    }

    public func update(_ dt: Double) {
        if let f = frozen { frozen = f.left > dt ? (f.who, f.left - dt) : nil }
        for a in coming + going where a !== frozen?.who { a.update(dt) }
        for b in backfires { b.update(dt) }
        for a in coming { if let p = a.rebound { send(a.kind, to: .rival, from: p) } }
        for a in going { if let p = a.rebound { send(a.kind, to: .me, from: p) } }
        crash?.update(dt); scene.impact.update(dt); point(dt); scorn(); enter()
        if let t = leaving { leaving = t + dt; let left = CGFloat(1 - Ease.ramp(t + dt, 0, 0.35)); for n in [node, behind] + coming.compactMap({ ($0 as? WaveRaid)?.shade }) { n.alpha = left }; if left <= 0 { clear() } }
        stray = table.defence == nil && coming.contains(where: { !$0.isDecided }) ? stray + dt : 0
        if stray > 1 { table.fx.hush(.prank); for a in coming where !a.isDecided { drop(a) } }
        for a in coming where a.hasLeft && gone.insert(ObjectIdentifier(a)).inserted { scene.gone(.me, a.kind) }
        for a in going where a.hasLeft && gone.insert(ObjectIdentifier(a)).inserted { scene.gone(.rival, a.kind) }
        for a in coming + going where a.isOver { drop(a) }
        for b in backfires where b.isOver { b.node.removeFromParent() }
        backfires.removeAll(where: \.isOver)
        if let c = crash, c.isOver { c.node.removeFromParent(); crash = nil }
    }
    /// The white glove goes to whatever has to be touched and does it, until a finger does it better.
    private func point(_ dt: Double) {
        if let c = coming.lazy.compactMap(\.cue).first, leaving == nil { touch = c.at; hand.show(c.gesture) } else { hand.hide() }
        hand.update(dt, at: touch, in: table.window, scale: scene.unit * 0.95, isCalm: table.isCalm)
    }
    /// While something is coming at him nobody else may be funny.
    private func enter() {
        let d = table.defence, isAsking = d.map { $0.outcome == nil && $0.age > -0.7 } ?? false; guard isAsking != isOnStage else { return }
        isOnStage = isAsking; if let d, isAsking { _ = table.spot.take(.order, for: d.window - min(0, d.age)) } else { table.spot.leave(.order) }
    }
    /// Too early: the first time in a match somebody says so.
    private func scorn() {
        let isStartled = table.defence?.isStartled ?? false; defer { wasStartled = isStartled }
        guard isStartled, !wasStartled, !hasScorned, let a = coming.last else { return }
        hasScorned = true; table.fx.note(table.say(Say.Joke.early), at: scene.shift(a.middle, 0, 130), color: Palette.yellow)
    }

    public func moment(_ m: Moment) {
        switch m {
        case .thrown(let p, by: .rival, _, let leg):
            let old = p == .fish && leg > 0 ? going.last { $0.kind == .fish } as? FishTrip : nil; drop(old)
            start(raid(p, leg, from: old?.foot, age: min(0, table.defence?.age ?? -scene.flight(leg))), coming: true)
        case .thrown(let p, by: .me, let slot, let leg): start(trip(p, slot, leg), coming: false)
        case .crashed(let his, let mine):
            guard let a = coming.last(where: { $0.kind == his }), let b = going.last(where: { $0.kind == mine }), !isClosed else { return }
            crash?.node.removeFromParent(); let c = MidAir(scene, his: a, mine: b); drop(a); drop(b); crash = c; behind.addChild(c.node); c.update(0)
        case .strikes(let p):
            if !coming.contains(where: { $0.kind == p }) { start(raid(p, table.defence?.flight.leg ?? 0, from: nil, age: 0), coming: true) }
            coming.last { $0.kind == p }?.strike()
        case .countered(let p, by: let side):
            guard let a = (side == .me ? coming : going).last(where: { $0.kind == p }) else { return }
            if side == .me { Scenery.answers[p, default: 0] += 1; if isClose(a) { cheer(a) } }
            a.end(.countered)
        case .suffered(let p, by: let side): (side == .me ? coming : going).last { $0.kind == p }?.end(.suffered)
        case .knockOut, .zero, .timeUp: table.fx.hush(.prank); if !isClosed { leaving = 0; isClosed = true }
        case .opening: clear(); hasScorned = false; isOnStage = false; isClosed = false
        default: break
        }
    }
    /// Whether hardly any time was left. Holding on begins with the finger that comes down, the water breaks later.
    private func isClose(_ a: any Caper) -> Bool {
        guard let d = table.defence, d.kind == a.kind else { return false }
        return d.window - ((a as? WaveRaid)?.began ?? d.age) < (a.kind == .ink ? 0.25 : 0.12)
    }
    private func cheer(_ a: any Caper) {
        frozen = (a, 0.1); table.fx.hush(.prank); table.services.play("clash", volume: 0.8, rate: 1.15, pan: 0)                    // the order has been carried out
        if let w = a as? WaveRaid { w.isClose = true } else { table.fx.shout(table.say(Say.Joke.closeOne), .great, hold: 0.8) { [scene] in (scene.shift(a.isOver || a.node.parent == nil ? scene.table.point(.board) : a.middle, 0, 250), []) } }
    }
    /// Something flies home. Only the fish does that itself.
    private func send(_ p: Prank, to side: Side, from q: CGPoint) {
        guard !isClosed else { return }
        let b = Backfire(scene, p, to: side, from: q); backfires.append(b); node.addChild(b.node); b.update(0)
    }
    private func start(_ a: any Caper, coming isComing: Bool) {
        guard !isClosed else { return }
        node.addChild(a.node); behind.addChild(a.behind); if let w = a as? WaveRaid { table.fx.back.addChild(w.shade) }
        if isComing { coming.append(a) } else { going.append(a) }
        a.update(0)
    }
    /// Takes a scene away. A fish that is thrown back is one and the same fish: the old scene ends where the new one begins.
    private func drop(_ a: (any Caper)?) {
        guard let a else { return }
        a.node.removeFromParent(); a.behind.removeFromParent(); (a as? WaveRaid)?.shade.removeFromParent(); coming.removeAll { $0 === a }; going.removeAll { $0 === a }; gone.remove(ObjectIdentifier(a))
    }
    private func clear() {
        for a in coming + going { drop(a) }
        backfires.forEach { $0.node.removeFromParent() }; backfires = []; crash?.node.removeFromParent(); crash = nil
        frozen = nil; leaving = nil; node.alpha = 1; behind.alpha = 1
    }

    private func raid(_ p: Prank, _ leg: Int, from: CGPoint?, age: Double) -> any Caper {
        switch p {
        case .gull: GullRaid(scene, age: age)
        case .ink: InkRaid(scene, age: age)
        case .wave: WaveRaid(scene, age: age)
        case .fish: FishRaid(scene, from: from, leg: leg, age: age)
        }
    }
    private func trip(_ p: Prank, _ slot: Int?, _ leg: Int) -> any Caper {
        // where a float hangs is said by the plan: the float itself is told of a new window later than I am
        let s = scene, from = Mooring(table.point(slot.map { .float($0) } ?? .board), s) { slot.map { HudPlan(s.table.layout, s.table.window).floats[$0].at } ?? s.table.point(.board) }
        switch p {
        case .gull: return GullTrip(scene, from: from)
        case .ink: return InkTrip(scene, from: from)
        case .wave: return WaveTrip(scene, from: from.now)
        case .fish:
            guard slot == nil, let old = coming.last(where: { $0.kind == .fish }) as? FishRaid else { return FishTrip(scene, from: from, isFloat: slot != nil, leg: leg) }
            drop(old); return FishTrip(scene, from: Mooring(old.foot, s) { s.table.point(.burgerTop) }, isFloat: false, leg: leg)
        }
    }

    func stain(_ side: Side) -> Stain? { (side == .me ? coming : going).lazy.compactMap(\.biggest).first }
    public func point(_ p: Place) -> CGPoint? { p == .intruder ? coming.lazy.compactMap(\.target).first : nil }
    /// How far a finger may be from the intruder and still hit it, in points: less while it is still small and far away, so that it takes no touch that was meant for something else.
    public var reach: CGFloat {
        let near = max(64, 170 * scene.unit), size = coming.lazy.filter { $0.target != nil }.first?.size ?? scene.unit
        return max(40, near * min(1, size / scene.unit))
    }
    /// A finger rubs over the glass: from, to in window points. Returns what `Defence.rub` wants to hear: blots count, not the way of the finger, and
    /// with the last of the five all the ink is gone.
    @discardableResult public func rub(from a: CGPoint, to b: CGPoint) -> Double {
        Double(coming.reduce(0) { $0 + $1.rub(from: a, to: b) }) * Double(table.kitchen.rules.pranks.ink.wipe) / 1000 * 1.0001
    }
}

import CuvenCore
import SpriteKit

/// Pranks in both directions: how they fly over, what they do to my kitchen, how they fail. Each one is a `Caper` in the folder `Pranks`.
public final class PrankView: MatchPart {
    public let node = SKNode()
    /// Belongs between the bay and my counter: the octopus and the wave rise behind the counter.
    public let behind = SKNode()
    private let table: Table, scene: Scenery
    private var coming: [any Caper] = [], going: [any Caper] = []
    /// Seconds since the final bell: whatever is still flying about fades away.
    private var leaving: Double?
    /// Seconds since a prank on my side has been called off without an answer, after a lost connection for example.
    private var stray = 0.0

    public init(_ t: Table) { table = t; scene = Scenery(table: t) }
    public func layout() {
        let plate = HudPlan(table.layout, table.window).portholes[0]
        table.fx.ceiling = max(CGFloat(table.layout.clock.maxY), table.window.height - plate.at.y + 92 * plate.unit)              // no word covers the clock and the names
        for a in coming + going { a.layout() }
    }

    public func update(_ dt: Double) {
        for a in coming + going { a.update(dt) }
        if let t = leaving { leaving = t + dt; let left = CGFloat(1 - Ease.ramp(t + dt, 0, 0.35)); node.alpha = left; behind.alpha = left; if left <= 0 { clear() } }
        stray = table.defence == nil && coming.contains(where: { !$0.isDecided }) ? stray + dt : 0
        if stray > 1 { table.fx.hush(.prank); for a in coming where !a.isDecided { drop(a) } }
        guard coming.contains(where: \.isOver) || going.contains(where: \.isOver) else { return }
        for a in coming + going where a.isOver { a.node.removeFromParent(); a.behind.removeFromParent() }
        coming.removeAll(where: \.isOver); going.removeAll(where: \.isOver)
    }

    public func moment(_ m: Moment) {
        switch m {
        case .thrown(let p, by: .rival, _, let leg):
            let old = p == .fish && leg > 0 ? going.last { $0.kind == .fish } as? FishTrip : nil; drop(old)
            start(raid(p, leg, from: old?.middle, age: min(0, table.defence?.age ?? -scene.flight(leg))), coming: true)
        case .thrown(let p, by: .me, let slot, let leg): start(trip(p, slot, leg), coming: false)
        case .strikes(let p):
            if !coming.contains(where: { $0.kind == p }) { start(raid(p, table.defence?.flight.leg ?? 0, from: nil, age: 0), coming: true) }
            coming.last { $0.kind == p }?.strike()
        case .countered(let p, by: let side): (side == .me ? coming : going).last { $0.kind == p }?.end(.countered)
        case .suffered(let p, by: let side): (side == .me ? coming : going).last { $0.kind == p }?.end(.suffered)
        case .knockOut, .timeUp: table.fx.hush(.prank); if !coming.isEmpty || !going.isEmpty { leaving = 0 }
        case .opening: clear()
        default: break
        }
    }
    private func start(_ a: any Caper, coming isComing: Bool) {
        guard leaving == nil else { return }
        node.addChild(a.node); behind.addChild(a.behind)
        if isComing { coming.append(a) } else { going.append(a) }
        a.update(0)
    }
    /// A fish that is thrown back is one and the same fish: the old scene ends where the new one begins.
    private func drop(_ a: (any Caper)?) {
        guard let a else { return }
        a.node.removeFromParent(); a.behind.removeFromParent(); coming.removeAll { $0 === a }; going.removeAll { $0 === a }
    }
    private func clear() {
        (coming + going).forEach { $0.node.removeFromParent(); $0.behind.removeFromParent() }
        coming = []; going = []; leaving = nil; node.alpha = 1; behind.alpha = 1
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
        let from = table.point(slot.map { .float($0) } ?? .board)
        switch p {
        case .gull: return GullTrip(scene, from: from)
        case .ink: return InkTrip(scene, from: from)
        case .wave: return WaveTrip(scene, from: from)
        case .fish:
            guard slot == nil, let old = coming.last(where: { $0.kind == .fish }) as? FishRaid else { return FishTrip(scene, from: from, isFloat: slot != nil, leg: leg) }
            drop(old); return FishTrip(scene, from: old.middle, isFloat: false, leg: leg)
        }
    }

    public func point(_ p: Place) -> CGPoint? { p == .intruder ? coming.lazy.compactMap(\.target).first : nil }
    /// How far a finger may be from the intruder and still hit it, in points.
    public var reach: CGFloat { max(64, 170 * scene.unit) }
    /// A finger rubs over the glass: from, to in window points. Returns the distance in window heights that has wiped off ink, for `Defence.rub`.
    @discardableResult public func rub(from a: CGPoint, to b: CGPoint) -> Double {
        Double(coming.reduce(0) { $0 + $1.rub(from: a, to: b) } / max(1, table.window.height))
    }
}

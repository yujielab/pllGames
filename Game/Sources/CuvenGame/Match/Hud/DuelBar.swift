import CuvenCore
import SpriteKit

/// The glass tube between the two portholes: a piece of the bay behind glass. My light water comes from the left, the dark one of the rival from the right, and where they meet a crest breaks over the rim. It stands where the tide stands.
/// Every burger runs through the tube as a small wave and shoves the crest, in step with the swell out in the bay.
final class DuelBar {
    let node = SKNode()
    /// A small wave has started at the porthole of this side, one has hit the crest: (side, amount).
    var starts: (Side, Double) -> Void = { _, _ in }
    var hits: (Side, Double) -> Void = { _, _ in }
    /// The tide as far as it has arrived here.
    private(set) var tide = 0.0

    /// A burger on its way. `share` = what it really adds to the tide: at the edge that is less than it weighs, and the crest must not run back first.
    private struct Shove { let side: Side, amount: Double, share: Double, delay: Double, long: Double, picture: Int; var age = 0.0 }
    private var shoves: [Shove] = []
    private let mine = Sprite.barLeft.node(), his = Sprite.barRight.node(), glass = Sprite.barGlass.node(z: 2), wave = Sprite.barWave[0].node(z: 4), notch = Sprite.barNotch.node(z: 8.5)
    private let rows = TideRows(), life = [TideLife(.me), TideLife(.rival)], collars = (0 ..< 2).map { _ in Sprite.barCollar.node(z: 5) }
    private let runners = [Sprite.barBulge, .barBulge, .barBulgeHis, .barBulgeHis].map { $0.node(z: 3) }
    private var border = Spring(0, frequency: 1.15, damping: 0.26), swell = Spring(1, frequency: 2.6, damping: 0.3), pull = Spring(0, frequency: 3.4, damping: 0.25), click = Spring(1, frequency: 5, damping: 0.2)
    private var time = 0.0, frame = 0.0, long: CGFloat = 390, isMine = true, wasRight = true

    init() {
        glass.centerRect = CGRect(x: 0.4, y: 0, width: 0.368, height: 1); runners.forEach { $0.isHidden = true }
        for n in [mine, his, rows.node, glass, wave, notch] + life.map(\.node) + collars + runners { node.addChild(n) }
    }
    func layout(_ p: HudPlan) {
        node.setScale(p.bar.unit); long = p.long; rows.layout(long); life.forEach { $0.long = long }
        glass.xScale = Slices.stretch((2 * long + 17) / Sprite.barGlass.width); collars[0].position.x = -long + 32; collars[1].position.x = long - 32
    }

    /// The room has counted a burger. Its small wave reaches the crest in the moment in which the swell hits the shop over there, `lands` seconds from now.
    func push(by s: Side, amount a: Double, share: Double, lands: Double) {
        let used = Set(shoves.map(\.picture)), own = s == .me ? [0, 1] : [2, 3], i = own.first { !used.contains($0) } ?? own[0], long = min(max(0.3, lands), 0.95), delay = max(0, lands - long)
        shoves.removeAll { $0.picture == i }; shoves.append(Shove(side: s, amount: a, share: share, delay: delay, long: long, picture: i))
    }
    /// The match is over: nothing that is still on its way counts any more.
    func settle() { shoves = []; runners.forEach { $0.isHidden = true } }

    /// Where the crest stands, in units from the middle.
    var foam: CGFloat { CGFloat(max(-1.03, min(1.03, border.value))) * (long - 78) }
    /// How far the clock, which hangs on the lower mark, has been pulled down, in units.
    var sag: CGFloat { CGFloat(max(0, pull.value)) }

    func update(_ dt: Double, tide goal: Double, isCalm: Bool) {
        time += dt; run(dt, isCalm)
        tide = max(-1, min(1, goal - shoves.reduce(0) { $0 + $1.share }))
        if isCalm { border.jump(to: border.value + (tide - border.value) * min(1, dt * 4)) } else { border.goal = tide + 0.008 * sin(time * 1.7); border.step(dt) }
        // the crest turns round only when the lead has really changed: it falls down and rises again to the other side
        let old = isMine; if border.value > 0.02 { isMine = true } else if border.value < -0.02 { isMine = false }; if isMine != old, !isCalm { swell.value = 0.45; swell.velocity = 4 }
        let b = foam, rush = abs(border.velocity); frame += dt * (isCalm ? 4 : 7 + min(9, rush * 7))
        mine.position.x = (b - long) / 2; mine.xScale = (b + long) / 200; his.position.x = (b + long) / 2; his.xScale = (long - b) / 200
        wave.position.x = b; wave.show((isMine ? Sprite.barWave : Sprite.barWaveHis)[Int(frame) % 4]); wave.yScale = isCalm ? 1 : CGFloat(max(0.4, min(1.2, swell.step(dt) + min(0.1, rush * 0.12)))); stand(wave)
        rows.update(dt, crest: b, leansRight: isMine, speed: isCalm ? 6 : 14 + 90 * min(1.6, rush)); for (i, l) in life.enumerated() { l.update(dt, crest: b, leansRight: isMine, runner: runners[(2 * i) ..< (2 * i + 2)].first { !$0.isHidden }?.position.x, isCalm: isCalm) }
        mark(dt, b, isCalm)
    }
    /// The crest and the small waves stand on the lower rim: when they grow, they grow upwards.
    private func stand(_ n: SKSpriteNode) { n.position.y = 31 * (n.yScale - 1) }
    /// The brass mark of the middle clicks when the crest runs over it, and the clock below it bobs.
    private func mark(_ dt: Double, _ b: CGFloat, _ isCalm: Bool) {
        let isRight = b > 0; pull.step(dt); click.step(dt); guard !isCalm else { pull.jump(to: 0); notch.setScale(1); return }
        if isRight != wasRight { wasRight = isRight; pull.velocity += 60; click.velocity += 9 }
        notch.setScale(CGFloat(max(0.8, min(1.3, click.value))))
    }
    /// The small waves between their porthole and the crest.
    private func run(_ dt: Double, _ isCalm: Bool) {
        for i in shoves.indices {
            let before = shoves[i].age; shoves[i].age += dt; let s = shoves[i], t = Ease.ramp(s.age, s.delay, s.delay + s.long), n = runners[s.picture], side: CGFloat = s.side == .me ? -1 : 1, from = side * (long - 10), isDud = s.amount < 0.005
            if before <= s.delay, s.age > s.delay { starts(s.side, s.amount) }
            n.isHidden = isCalm || t <= 0 || t >= 1; guard !n.isHidden else { continue }
            // it rises out of the water, runs faster and faster and goes down behind the crest
            let to = foam + side * 50, size = CGFloat(Ease.ramp(t, 0, 0.2) * (isDud ? 1 - t : 1 - 0.3 * Ease.ramp(t, 0.86, 1)))
            n.position.x = from + (to - from) * CGFloat(pow(t, 1.35)) * (isDud ? 0.5 : 1); n.yScale = size * (0.82 + CGFloat(min(0.42, s.amount * 1.7)) + CGFloat(0.05 * sin(s.age * 19))); n.xScale = 0.86 + CGFloat(min(0.4, s.amount * 1.6)); stand(n)
        }
        for s in shoves where s.age >= s.delay + s.long {
            runners[s.picture].isHidden = true; guard s.amount >= 0.005 else { continue }
            if !isCalm { border.velocity += (s.side == .me ? 1 : -1) * (0.7 + 3.4 * s.amount); swell.velocity += 3 + 9 * s.amount }
            hits(s.side, s.amount)
        }
        shoves.removeAll { $0.age >= $0.delay + $0.long }
    }
}

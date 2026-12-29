import CuvenCore
import SpriteKit

/// From the bell to the water at the other shop: every burger flies into the mouth of the big wave, the wave burps, and the burp rolls across as a swell.
/// A bad burger moves nothing: it comes back to whoever has made it.
extension World {
    /// My burger on its way from the board to the mouth.
    struct Bite { var left: Double, quality: Int, isGolden: Bool }
    /// His burger leaves his hand so many seconds after his bell, and is in the mouth.
    private static let thrown = 0.24, eaten = 0.66

    // MARK: Into the mouth

    /// I have rung. The kitchen shows the burger in the air.
    func bell(_ quality: Int, golden: Bool) {
        rang = time; bite = Bite(left: KitchenView.toWater, quality: quality, isGolden: golden); let d = 0.05                    // before it leaves the board: it flies to where the open mouth is
        after(d) { [unowned self] in if bite != nil { sea.wave.expect(in: KitchenView.toWater - d) } }
    }
    func eat(_ dt: Double) {
        guard var b = bite else { return }
        b.left -= dt; bite = b.left > 0 ? b : nil; if bite == nil { sea.wave.swallow(b.quality, golden: b.isGolden) }
    }
    /// What the wave looks at: a burger in the air, or a prank on my counter. Everything else it notices by itself.
    func watch() {
        let wave = sea.wave; if weighing != nil { wave.watch(sea.rolling); return }
        if let t = tosses.first(where: { $0.isOn && !$0.node.isHidden }) { wave.watch(t.node.position); return }
        if let b = bite { let from = bay(table.point(.board)), t = 1 - b.left / KitchenView.toWater; wave.watch(CGPoint(x: Ease.mix(from.x, wave.mouth.x, t), y: Ease.mix(from.y, wave.mouth.y, t) + 200 * sin(.pi * t))); return }
        if let d = table.defence, d.kind == .gull || d.kind == .fish { wave.watch(bay(table.point(.intruder))); return }
        wave.watch(nil)
    }

    // MARK: Out again

    /// The room has counted a burger. The water of the picture waits until its swell is there. With the water at somebody's edge nothing rolls any more: the burger disappears, and the last bit of water comes by itself.
    func push(by side: Side, quality: Int, amount: Double, golden: Bool) {
        guard !isOver else { return }
        let id = counted; counted += 1; rolling[id] = table.moved
        let land = { [weak self] in guard let self, rolling.removeValue(forKey: id) != nil, !sea.wave.isSilent else { return }; side == .me ? hits(amount) : arrives(amount) }
        side == .me ? feedMine(quality, amount, golden, land) : feedHis(quality, amount, golden, land)
        after(3, land)                                                             // whatever happens on the way, the water must not wait for ever
    }
    private func feedMine(_ quality: Int, _ amount: Double, _ golden: Bool, _ land: @escaping () -> Void) {
        if time - rang > 2 { bell(quality, golden: golden) }                       // an answer for a burger that nobody has seen
        let size = size(amount), k = Self.step(amount)
        after(max(0, bite?.left ?? 0) + 0.02) { [unowned self] in
            // he sees whom the burp is meant for: nothing flies in his ladle any more, and right before the wind he ducks
            acting.play(.braces); rears(at: .rival)
            sea.wave.burp(to: .rival, quality: quality, golden: golden, amount: amount) { [weak self] in
                guard let self else { return }; if sea.wave.isSilent { return land() }
                if amount < Self.none { land(); comesBack(); return }
                let isLoud = sea.wave.isLoud; play("tide_\(k)"); after(Self.wind - 0.12) { [unowned self] in shop.cook.duck(4) }; after(Self.wind) { [unowned self] in blow(isLoud, golden) }
                sea.send(Surge.Trip(from: sea.wave.mouth, to: CGPoint(x: 0, y: -76), start: 0.95 * size, end: 0.56 * size, duration: Self.rolls), arrive: land)
            }
        }
    }
    private func feedHis(_ quality: Int, _ amount: Double, _ golden: Bool, _ land: @escaping () -> Void) {
        // he rings, throws, and looks after it: he is glad when it has hit me. The sound of the tide has its hit in the moment in which the swell slaps against my counter
        let k = min(1, Self.step(amount)), wave = sea.wave, plate = shop.cook.plate, lands = Self.lands(by: .rival, quality: quality), hit = time + lands
        let isSaved = table.isSaved; shop.sill.take(); shop.ducks.cheer(); acting.play(.serves(throwsAfter: Self.thrown)); wave.expect(in: Self.eaten)
        if amount >= Self.none { after(lands - [1.04, 1.44][k]) { [unowned self] in play("tide_back_\(k)") } }
        toss(Toss.Way(from: { plate.at }, to: { wave.mouth }, start: plate.width / 262, end: 0.2, height: 70, duration: Self.eaten - Self.thrown, turns: 1), after: Self.thrown) { [weak self] in
            wave.swallow(quality, golden: golden, by: .rival); self?.rears(at: .me)
            wave.burp(to: .me, quality: quality, golden: golden, amount: amount) { [weak self] in
                guard let self else { return }; if sea.wave.isSilent { return land() }
                if amount < Self.none { land(); hitsHim(); return }
                let size = size(amount); sea.send(Surge.Trip(from: sea.wave.mouth, to: frame.strand, start: 0.6 * size, end: 1.5 * size, duration: max(0.36, hit - time)), arrive: { [unowned self] in land(); acting.play(.cheers(isGolden: golden || isSaved, leads: takesLead(.rival))) })
            }
        }
    }
    /// A burp makes the big wave rear up. In a narrow window it would lose an eye or half of its mouth: the camera looks that way as long as it lasts.
    private func rears(at side: Side) {
        rears += 1; let id = rears; rearing = side; pan(); after(1.5) { [unowned self] in if id == rears { rearing = nil; rig?.aside = 0 } }
    }
    func pan() {
        guard let side = rearing else { return }
        let p = WavePath(table.window, table.layout), edge = Double(frame.half.width) + p.toRival * Double(frame.sill.x), lacks = p.reach(water.value, side == .me ? .mouth : .eyes, isGrown: table.isHighTide) + 22 / Double(frame.unit) - edge
        rig?.aside = -p.toRival * min(170, max(0, lacks))
    }
    /// How large a swell is. At high tide every burger pushes harder.
    private func size(_ amount: Double) -> Double { min(1.35, 0.75 + 1.3 * amount) * (table.isHighTide ? 1.25 : 1) }
    private func toss(_ w: Toss.Way, load: SKNode? = nil, after d: Double = 0, landed: @escaping () -> Void) { (tosses.first { !$0.isOn } ?? tosses[0]).fly(w, load: load, after: d, landed: landed) }
    /// Less than this moves no water: the wave did not like it.
    private static let none = 0.005
    /// Small, middle, big: how a push sounds and looks.
    static func step(_ amount: Double) -> Int { amount < 0.28 ? 0 : amount < 0.4 ? 1 : 2 }
    /// Seconds from the burp until its ring blows into the shop, and until the swell behind it is there.
    private static let wind = 0.17, rolls = 0.55
    /// Seconds from `.pushed` until the swell hits the shop that gets it. For everybody who shows the same push somewhere else.
    static func lands(by s: Side, quality: Int) -> Double {
        let isSuperb = Referee.grade(quality) == .superb; return s == .me ? KitchenView.toWater + (isSuperb ? 0.54 : 0.37) + rolls : eaten + (isSuperb ? 0.7 : 0.4) + rolls
    }

    // MARK: Where it lands

    /// My own burger lands in my window, beside the bar, where nothing is covered by it.
    private func comesBack() {
        let wave = sea.wave
        toss(Toss.Way(from: { wave.mouth }, to: { [unowned self] in CGPoint(x: frame.pane.at.x - frame.sill.x, y: frame.pane.at.y - frame.sill.y) }, start: 0.2, end: 0.75 * frame.pane.width / 262, height: 150, duration: 0.6, turns: 2), load: served.isEmpty ? nil : SpatBurger.pile(served)) { [unowned self] in
            let wide = frame.pane.width; edge.splat.hit(at: frame.pane.at, scale: wide / 389, way: 0.7 * wide, of: served); play("splat_cloth"); table.services.feel(.thud); rig?.shake(0.3)
        }
    }
    /// His own burger lands in his face.
    private func hitsHim() {
        let wave = sea.wave, face = CGPoint(x: 0, y: 128)
        toss(Toss.Way(from: { wave.mouth }, to: { face }, start: 0.2, end: 0.42, height: 90, duration: 0.42, turns: 1.5)) { [unowned self] in
            shop.splat.hit(at: face, scale: 0.5, way: 120); acting.play(.sentBack); play("splat_cloth"); shop.hit(0.8)
        }
    }
    /// The ring of the burp is the blow: it goes right through his window.
    private func blow(_ isLoud: Bool, _ golden: Bool) { guard !isShut else { return }; shop.hit(0.8); shop.ducks.duck(); let hurts = takesLead(.me); acting.play(isLoud || golden || hurts ? .blown(isSore: golden || hurts) : .startled) }
    /// The lead is told by his face only when the water has hit.
    private func takesLead(_ s: Side) -> Bool { guard leader == s else { return false }; leader = nil; return true }
    /// My swell runs into the rival's shop.
    private func hits(_ amount: Double) {
        guard amount >= Self.none else { return }
        let side: CGFloat = frame.isMirrored ? -1 : 1; shop.hit(1 + 5 * amount); shop.splash(-0.25 * side, scale: 0.5 + 1.1 * amount); shop.splash(0.6 * side, scale: 0.34 + 0.8 * amount, after: 0.09)
        rig?.shake(0.12 + 0.6 * amount); rig?.punch(0.02 + 0.12 * amount, at: CGPoint(x: frame.sill.x, y: frame.sill.y + 60)); table.services.feel(.blow, strength: 0.4 * min(1, 0.4 + 2 * amount))
    }
    /// His swell slaps against our counter.
    private func arrives(_ amount: Double) {
        guard amount >= Self.none else { return }
        edge.slap(at: frame.sill.x + frame.strand.x, power: 0.62 + 1.2 * amount); rig?.shake(0.28 + 0.9 * amount); table.services.feel(.blow, strength: min(1, 0.4 + 2 * amount))
    }
}

extension WavePath {
    /// The far end of the big wave: its brows at rest, its eyes when it burps at him, its mouth when the burp is meant for me. In units of its picture from its foot.
    enum End: Double { case rest = 150, eyes = 269, mouth = 318 }
    /// From the sill to that end, in units. In the high tide the wave is larger.
    func reach(_ tide: Double, _ e: End, isGrown: Bool) -> Double { let a = at(max(-1, min(1, tide))); return -toRival * a.x + e.rawValue * a.scale * (isGrown ? 1 + grows : 1) }
}

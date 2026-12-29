import CuvenCore
import SpriteKit

/// The big wave between the shops. Its side, height and place say at a glance to whose shop the water runs: small and far away when it goes to the rival, tall and close when it comes to us.
/// It has a face and a stomach: it eats every burger and burps at the shop that gets the swell (`Gulper/`).
final class TideWave {
    let node = SKNode()
    /// How near it is, for the camera.
    private(set) var depth = 1.1
    /// Its window, its voice, its words and whether the player wants it calm.
    weak var table: Table? { didSet { acting.table = table; if let t = table { finale.wash.node.zPosition = 10; t.fx.back.addChild(finale.wash.node) } } }
    private var path: WavePath?
    /// Belongs between the sea and the shop at the end of a match: the great mouth behind the shop.
    var behind: SKNode { finale.maw.behind }
    private let place = SKNode(), body = Gulper(), breath = WaveBreath(), acting: WaveActing, mind: WaveMind, finale: WaveFinale
    /// Its height is 0 while it turns round in the calm version.
    private var height = Spring(1, frequency: 1.5, damping: 0.5), push = Spring(0, frequency: 0.9, damping: 0.3), lead = Spring(1, frequency: 3, damping: 0.7)
    private var frame = 0.0, time = 0.0, rush = Spring(0, frequency: 1.1, damping: 0.45)
    /// Every burger is one heave of the whole wave towards the shop that gets it: seconds since it began, and how strong it is.
    private var surge = (age: 9.0, size: 0.0), ration = WaveRation()
    /// A roller on its way to my counter has a face of its own: the big wave ducks behind it, 0 ... 1, or its brows would lie on that crest like a moustache.
    private var duck = Spring(0, frequency: 2.4, damping: 1), bite = WaveBite()
    /// Where it wants to be and how large, and what this window allows.
    private var spot = (at: CGPoint.zero, scale: 1.0), fit = WaveFit(), sides = -9999.0 ... 9999
    /// The tide for which `spot` has been reckoned, and for how many pictures after a change of the window it does not glide to its place but stands there: the camera needs one to look into the new window.
    private var water = 0.0, isNew = 0

    init() {
        acting = WaveActing(body, breath); mind = WaveMind(body, acting, breath); finale = WaveFinale(body, acting, breath)
        place.addChild(body.node); node.addChild(place); node.addChild(breath.node); breath.node.zPosition = 20; node.addChild(finale.maw.front); finale.maw.front.zPosition = 10; node.addChild(mind.count.node); mind.count.node.zPosition = 22
        acting.heaves = { [weak self] in self?.surge = (-0.2, $0) }
    }

    // MARK: What World tells it

    /// With every new window: the path is reckoned from it.
    func layout() {
        guard let t = table else { return }
        let old = path, p = WavePath(t.window, t.layout); path = p; acting.toRival = p.toRival
        guard let old, old.lens != p.lens else { return }
        isNew = 2; breath.clear(); guard finale.isOn else { return }
        // where it would live now if the whole match had been played in this window
        let s = finale.stage, a = old.at(water), b = p.at(water), k = b.scale * (1 + p.grows * rush.value) / (a.scale * (1 + old.grows * rush.value))
        finale.moves(to: stage(CGPoint(x: b.x + (Double(s.home.x) - a.x) * k, y: b.y + (Double(s.home.y) - a.y) * k), s.scale * k))
    }
    /// Where a burger disappears, in the units of the bay: the middle of the open mouth.
    var mouth: CGPoint { CGPoint(x: place.position.x + body.mouth.x * body.heading * place.xScale, y: place.position.y + ((bite.isBusy ? 150 * duck.value : 0) + body.mouth.y) * place.yScale) }
    /// The corner of its shut mouth, as long as it has the shop in it: there his stove pipe sticks out.
    var pipe: CGPoint? { finale.isPlugged ? mouth : nil }
    /// What it has swallowed shines through here.
    var belly: SKNode { body.belly }
    /// Colour of the hour, white = as painted.
    var light: SKColor { get { body.light } set { body.light = newValue } }
    private var eyes: CGPoint { CGPoint(x: place.position.x - 18 * body.heading * place.xScale, y: place.position.y + 225 * place.yScale) }
    /// What it looks at, in the units of the bay: a burger in the air, a gull. nil = it looks from one board to the other.
    func watch(_ p: CGPoint?) { mind.watched = p; finale.watched = p }
    /// A burger is on its way to the mouth.
    func expect(in seconds: Double) { bite.expect(in: seconds); if !finale.isOn { acting.expect(in: seconds) } }
    /// It is in, a burger of this side. The wave chews until the room has answered and `burp` comes.
    func swallow(_ quality: Int, golden: Bool, by side: Side = .me) {
        bite.lands(isShown: finale.isOn ? finale.isAtGulp : !acting.isBurping)
        finale.isOn ? finale.gulps() : acting.swallow(quality, golden: golden, by: side)
    }
    /// `side` = who gets it, `amount` = the push, 0 ... 1 of the way to a shop. `release` is called once, in the frame in which the ring of foam leaves the mouth: then the swell starts there, and `isLoud` tells whether it is a great burp.
    /// With the water at somebody's roof a burger is only swallowed: `isSilent` is true in `release`, and no ring and no swell leave the mouth. After the last bell the swell leaves without a burp.
    func burp(to side: Side, quality: Int, golden: Bool, amount: Double? = nil, release: @escaping () -> Void) {
        if finale.isOn { isSilent = false; return release() }
        let g = Referee.grade(quality), by = side.other, a = amount ?? [0.4, 0.3, 0.15, 0][g.rawValue], streak = by == .me ? table?.streak.me : table?.streak.rival
        isSilent = abs(table?.tide ?? 0) > 0.999
        let act = isSilent && g != .oops ? .none : ration.act(for: by, g, amount: a, isGolden: golden, lead: (table?.tide ?? 0) * (by == .me ? 1 : -1), streak: streak ?? 0, left: table?.left ?? 99, time: time)
        acting.burp(.init(side: (side == .rival ? 1 : -1) * (path?.toRival ?? 1), act: act, size: a, isGolden: golden, isLate: g == .superb, isTooGood: g == .superb && streak == WaveRation.tooGood, release: release))
    }
    var isLoud: Bool { acting.isLoud }
    private(set) var isSilent = false
    /// How it takes something that happens in the bay.
    enum Mood { case curious, hungry, pleased, startled, sulks }
    func feel(_ mood: Mood) { mind.feel([.curious: .eager, .hungry: .sad, .pleased: .joyful, .startled: .startled, .sulks: .cross][mood]!, for: 1.4) }
    /// A finger has touched it, at `p` in the units of the bay.
    func poked(at p: CGPoint) { if !finale.isOn { mind.poked(at: p, eyes: eyes, scale: place.yScale) } }
    /// The end by a knock-out. The rival has lost: his shop stands in the great mouth, `p` = middle of his sill, scale 1 = it fits round it. I have lost: it rises at `p` behind my rope and comes at the player, after 0.88 s its mouth fills the window.
    /// `closed` = the frame in which the mouth is shut, `bite` seconds after the call; `burp` = the frame in which cook and raft fly out, after `belch` seconds. Whoever wears a burger on his head is taken for one, and spat out.
    func devour(_ loser: Side, at p: CGPoint, scale: CGFloat, closed: @escaping () -> Void, burp: @escaping () -> Void) { finale.devour(loser, at: p, scale: scale, isRaw: table?.pile?.on == loser, set: stage(spot.at, spot.scale), closed: closed, burp: burp) }
    static let bite = WaveFinale.bite, belch = WaveFinale.belch
    /// The last bell: whom will it take? What lies on the two boards flies into its mouth, there in 0.45 seconds, and it looks from one to the other while it chews. It begins by itself when the clock stands at 0.
    func weighs() { if !finale.isOn { finale.weighs(stage(spot.at, spot.scale)); acting.play("drumroll", 0.8, rate: 1.12) } }
    /// The verdict, some time after the last bell: now the room knows who has won. `looks` = the loser, then the winner, any order when nobody has won. It looks at the one, then at the other, nothing moves for a moment, and it leaps at `drop`, where it is as large as `scale`; nil = a draw, it bursts over both.
    /// `falls` = the frame of contact, `after` seconds from this call: at least 1.65, later when a swell still has to arrive first. Returns how long it is in truth, because it swallows first.
    /// Whoever has lost sees no leap: there its open mouth comes at the glass.
    func judge(looks: [CGPoint], drop: CGPoint?, scale: CGFloat, after: Double = 1.65, falls: @escaping () -> Void) -> Double {
        finale.judge(looks.map { hypot($0.x - WaveFinale.him.x, $0.y - WaveFinale.him.y) < 60 ? .rival : .me }, after: after, drop: drop, scale: scale, set: stage(spot.at, spot.scale), falls: falls)
    }
    /// At whom it looks while it weighs the two burgers after the last bell: he may be frightened. nil = at nobody.
    var suspect: Side? { finale.suspect }
    private func stage(_ home: CGPoint, _ k: Double) -> WaveFinale.Set { .init(home: home, scale: k, toRival: path?.toRival ?? 1, lens: path?.lens ?? CGPoint(x: -100, y: -100), roof: path.map { $0.bay(CGPoint(x: 0, y: $0.signs[1].minY)).y } ?? 400, isCalm: table?.isCalm ?? false) }
    /// A push from the match: it swells for a moment.
    func kick(_ power: Double) { push.velocity += (acting.isFree ? 4.2 : 1.6) * power }

    /// The place for this water. Before the bell it may wait somewhere else, then it glides home.
    private func home(_ tide: Double, _ clock: Double) -> (Double, Double, Double) {
        let a = path?.at(tide) ?? (0, 0, 1); guard clock < 0.6, let w = path?.waits else { return a }
        let u = Ease.inOut(Ease.clamp(clock / 0.6)); return (Ease.mix(w.x, a.0, u), Ease.mix(w.y, a.1, u), Ease.mix(w.scale, a.2, u))
    }

    /// True in the moment in which the lip hits the water.
    func update(_ dt: Double, tide: Double, heave: Double) -> Bool {
        let isCalm = table?.isCalm ?? false; time += dt; push.step(dt); height.goal = 1; defer { if dt > 0 { isNew = max(0, isNew - 1) } }
        if let t = table, t.left <= 0, t.clock > 0 { weighs() }
        if finale.isOn { ends(dt, tide); return false }; water = tide
        if acting.isFree, !mind.isWaiting, !bite.isBusy, tide * body.heading * (path?.toRival ?? 1) < -0.07 {
            if !isCalm { body.turn(to: -body.heading); body.hop.velocity = 420 } else { height.goal = 0; if height.value < 0.12 { body.face(-body.heading) } }
        }
        // the high tide: it draws its breath, then it is larger, and stays so
        let left = table?.left ?? 99, clock = table?.clock ?? 9; rush.goal = clock < 0 || left > 30.4 ? 0 : left > 29.7 ? (isCalm ? 0 : -1) : 1; rush.step(dt); surge.age += dt; let up = isCalm ? 0 : surge.size * sin(.pi * Ease.clamp(surge.age / 0.6))
        let (x, y, size) = home(tide, clock), h = max(0, height.step(dt)), s = size * (1 + 0.02 * sin(time * 0.8) + (path?.grows ?? 0.1) * rush.value + 0.08 * up + (isCalm ? 0 : 0.1 * push.value)); lead.goal = body.heading; lead.step(dt)
        spot = (CGPoint(x: x + WavePath.nod * s * lead.value + 9 * sin(time * 0.47) + lead.value * 40 * (push.value + up), y: y - 5 * sin(time * 0.9) * heave - 70 * (1 - min(1, h))), s)
        let flat = 0.35 + 0.65 * h; fits(dt, tide, .all); place.yScale *= flat; place.alpha = min(1, h * 2.2); depth = max(1.06, BayFrame.depth(376 - y))
        breath.home = mouth; breath.scale = place.xScale; breath.side = body.heading
        acting.update(dt); mind.update(dt, view(tide, place.xScale)); snaps(dt, acting.isReady, isCalm)
        // the drawing may be another one now: it gets its place in the same frame
        fits(0, tide, .all); place.yScale *= flat; body.update(dt); breath.update(dt)
        ducks(dt, table?.defence.map { $0.kind == .wave && $0.outcome == nil && $0.age > -0.75 } ?? false && !bite.isBusy)
        // it goes on rolling with a shut mouth
        guard acting.isFree else { frame = 4; return false }
        let old = Int(frame); frame += dt * (mind.isWaiting ? 5 : 8 + 4 * min(1, heave) + 2 * max(0, rush.value)); if Int(frame) != old || body.pose != .rolls { body.roll(to: Int(frame) % 6) }
        return old != Int(frame) && Int(frame) % 6 == 4 && h > 0.6
    }
    /// What it can see from where it is.
    private func view(_ tide: Double, _ scale: CGFloat) -> WaveMind.View {
        var v = WaveMind.View(eyes: eyes, scale: scale, sides: sides, tide: tide); guard let t = table, let p = path else { return v }; mind.count.isMute = t.isLesson
        v.isHighTide = t.isHighTide; v.isCalm = t.isCalm; v.clock = t.clock; v.left = t.left; v.isAgain = t.matchNumber > 1; v.toRival = p.toRival; v.fate = t.tide; v.board = p.bay(t.point(.burgerTop))
        v.gold = t.golden.map { p.bay(t.point($0.isMine ? .ticket : .nextTicket)) }
        if let o = t.kitchen.order { v.mine = min(1, Double(t.kitchen.done) / Double(o.size)) }
        v.his = min(1, Double(t.pose.b) / Double(t.rivalOrder?.size ?? 4)); return v
    }
    /// Puts it where it wants to be, as far as `limit` allows it.
    private func fits(_ dt: Double, _ tide: Double, _ limit: WaveFinale.Limit) {
        let pace: Double? = table?.isCalm ?? false || isNew > 0 ? nil : finale.isOn ? 60 : 16
        if limit != .none, let t = table, let p = path {
            // the window as the camera shows it now, in units of the bay
            let o = node.convert(CGPoint.zero, from: t.fx.front), a = node.convert(CGPoint(x: 100, y: 0), from: t.fx.front), k = (a.x - o.x) / 100, high = max(0, -tide)
            var hangs = limit == .window ? Array(p.signs.prefix(1)) : p.signs.dropLast(finale.isOn ? 1 : 0)                      // after the last bell the clock is gone
            if limit == .all, !finale.isOn { hangs += [t.words].compactMap { $0 } }                    // what my cook says
            func here(_ r: CGRect) -> CGRect { CGRect(x: o.x + r.minX * k, y: o.y + r.minY * k, width: r.width * k, height: r.height * k) }
            let signs = hangs.map(here), plate = limit == .all && !finale.isOn ? t.fx.shouts.order.map(here) : nil                    // the red plate that wants something
            sides = signs[0].minX + 20 * k ... signs[0].maxX - 20 * k
            // the same water as in `BaySea`: it follows the tide and stands higher in the high tide
            let water = limit == .all ? shore(-58 + 90 * high * high.squareRoot() + 45 * max(0, rush.value)) : -999
            fit.update(dt, body.head, foot: spot.at, size: spot.scale, side: body.side, signs: signs, plate: plate, gap: 4 * k, water: water, pace: pace)
        } else { fit.release(dt, pace: pace) }
        place.position = CGPoint(x: spot.at.x + fit.x, y: spot.at.y + fit.y); place.setScale(spot.scale * fit.scale); body.room = fit.tall
    }
    /// Where a height on the sheet of the front water is seen on the sheet of the wave: that water is nearer to the camera and moves more than the wave (`CameraRig.update`, all sheets rest on the sill).
    private func shore(_ y: Double) -> Double {
        guard let sheet = node.parent, let p = path else { return y }
        let near = 1.5, z = Double(sheet.yScale), sill = -Double(p.lens.y), forward = (1 - 1 / z) / depth, travel = (sill - Double(sheet.position.y) / z) / depth, k = 1 / max(0.1, 1 - forward * near)
        return ((sill - travel * near) * k + y * k - Double(sheet.position.y)) / z
    }
    /// A burger on its way wins over whatever it is doing, as long as its mouth is not open for it anyway.
    private func snaps(_ dt: Double, _ isReady: Bool, _ isCalm: Bool) {
        let p = bite.update(dt, isReady: isReady), opens = p == .open || p == .gape, isOpen = body.pose == .open || body.pose == .gape
        body.snaps(finale.isOn && !finale.isTaking || opens && isOpen ? nil : p, isCalm: isCalm)
    }
    private func ducks(_ dt: Double, _ isOn: Bool) { duck.goal = isOn ? 1 : 0; place.position.y -= 150 * place.yScale * duck.step(dt) }
    private func ends(_ dt: Double, _ tide: Double) {
        rush.goal = (table?.left ?? 99) < 30 ? 1 : 0; rush.step(dt); finale.update(dt); snaps(dt, false, table?.isCalm ?? false); if let t = table { finale.wash.update(dt, window: t.window, isMirrored: t.layout.isMirrored) }
        spot = (finale.at, finale.scale); fits(dt, tide, finale.limit); finale.sits(at: place.position, scale: Double(place.yScale), isNew: isNew > 0); ducks(dt, false); place.alpha = finale.seen
        breath.home = mouth; breath.scale = place.xScale; breath.side = body.heading; body.update(dt); breath.update(dt)
    }
}

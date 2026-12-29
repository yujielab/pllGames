import CuvenCore
import SpriteKit

/// One end of the duel bar: a cook looks out of his porthole and shows in his face how it goes. Below him hangs his name on a brass plate;
/// beside the rival's name the pranks he could throw right now, and at both a sign when the line is bad.
final class BarCook {
    enum Mood { case calm, happy, panic, wet, tease, poked }
    let node = SKNode()
    /// A drop falls from the ring of a cook who is up to his neck in water: place in the coordinates of the parent.
    var drips: (CGPoint) -> Void = { _ in }
    private let side: Side, sun = Sprite.glowSun.node(), port = SKNode(), head = SKNode(), face = SKSpriteNode(texture: nil, size: .zero), pile = SKSpriteNode(texture: nil, size: .zero), ring = Sprite.porthole.node(z: 2)
    private let tag: Slices, name: Lettering, badge = Sprite.iconWifiOff.node(z: 9), slow = Lettering("", size: 28, color: Palette.foam, outline: (Palette.ink, 5)), armed = (0 ..< 2).map { _ in Sprite.armed.node(z: 8) }
    private var crown = Mark(0, 40, 0, 61), chef: Chef?, shown: Sprite?, base = Mood.calm, felt: (mood: Mood, left: Double)?, unit: CGFloat = 1
    private var time = Double.random(in: 0 ... 9), blink = 2.0, drip = 1.0, shake = Spring(0, frequency: 5.5, damping: 0.15), bob = Spring(0, frequency: 2.6, damping: 0.28), grow = Spring(1, frequency: 3, damping: 0.3), leap = Spring(0, frequency: 2.4, damping: 0.45), gaze = Spring(0, frequency: 1.6, damping: 0.6), light = Spring(0, frequency: 2, damping: 0.45), dive = Spring(0, frequency: 1.2, damping: 0.5)
    private var shine = 0.0, gale = 0.0, storm = Spring(0, frequency: 3.4, damping: 0.45), lift = 0.0, plate: (size: CGFloat, name: CGFloat, badges: CGFloat) = (1, 1, 0), charge = [Spring(0, frequency: 3.4, damping: 0.4), Spring(0, frequency: 3.4, damping: 0.4)], sick = Spring(0, frequency: 3, damping: 0.45)

    init(_ s: Side) {
        side = s; tag = Slices(s == .me ? .tagMine : .tagHis, base: CGSize(width: 104, height: 56), caps: 30); name = Lettering("", size: 30, color: Palette.foam, outline: (s == .me ? Palette.tealDeep : Palette.seaDeep, 1.8))
        head.zPosition = 3; head.addChild(face); pile.zPosition = 1; pile.isHidden = true; head.addChild(pile); tag.zPosition = 6; name.node.zPosition = 7; slow.node.zPosition = 9
        for n in [Sprite.portholeSea.node(z: 1), ring, head] { port.addChild(n) }
        for n in [sun, port, tag, name.node, badge, slow.node] + armed { node.addChild(n) }
        badge.isHidden = true; armed.forEach { $0.isHidden = true }; port.zPosition = 1
    }
    /// The name plate in the window: the praise beside it keeps clear of that.
    private(set) var sign = CGRect.zero
    func layout(_ p: HudPlan, name text: String, slow remark: String) {
        unit = p.portholes[0].unit; node.setScale(unit)
        name.set(text); let letters = (p.isRegular ? 16 : 12.5) / unit / 30, k: CGFloat = p.isRegular ? 0.84 : 0.92; name.node.setScale(letters); let wide = max(100, name.width / k + 62)
        tag.resize(width: wide); plate = (k, letters, (wide / 2 + 22) * k); hang()
        let m = p.portholes[side == .me ? 0 : 1].at, half = wide / 2 * k * unit; sign = CGRect(x: m.x - half, y: m.y - (72 + 28 * k) * unit, width: 2 * half, height: 56 * k * unit)
        for (i, n) in armed.enumerated() { n.position = CGPoint(x: (wide / 2 + 22) * k + 36 * CGFloat(i), y: -70) }
        badge.position = CGPoint(x: side == .me ? -34 : 34, y: -30); slow.set(remark); slow.node.setScale((p.isRegular ? 14 : 11.5) / unit / 28); slow.node.position = CGPoint(x: 0, y: -114)
    }
    /// Its place below the porthole, or behind it while he talks.
    private func hang() {
        let a = CGFloat(Ease.inOut(lift)); tag.position = CGPoint(x: 0, y: -72 + 68 * a); name.node.position = CGPoint(x: 0, y: -71 + 68 * a); tag.setScale(plate.size * (1 - 0.5 * a)); name.node.setScale(plate.name * (1 - 0.5 * a)); tag.zPosition = a > 0 ? 0.4 : 6; name.node.zPosition = a > 0 ? 0.5 : 7
    }
    /// The burger head of whoever has lost the last match: he wears its top piece, a letter as in an order or `^` = the lid.
    var burgerHead: Character? { didSet { if burgerHead != oldValue { pile.isHidden = Self.piece(burgerHead) == nil; if let s = Self.piece(burgerHead) { pile.show(s) }; shown = nil } } }
    private static func piece(_ c: Character?) -> Sprite? { switch c { case "L": .pileLettuce; case "T": .pileTomato; case "O": .pileOnion; case "P": .pilePickles; case "C": .pileCheddar; case "E": .pileEgg; case "^": .pileLid; default: nil } }
    /// A face for a moment, whatever the tide says.
    func feel(_ m: Mood, for s: Double) { felt = (m, s) }
    /// He makes a face at the other one, for as long as `Table.tease`.
    func tease() { feel(.tease, for: Table.tease); bob.velocity += 40 }
    /// A finger has poked his porthole.
    func poke() { feel(.poked, for: 0.55); shake.velocity += (side == .me ? 1 : -1) * 34; grow.velocity -= 7 }
    /// Something big goes on below, in the bay: he looks down at it.
    var isWatching = false
    var isBlinking: Bool { blink < 0 }
    func hop() { bob.velocity += 95 }
    /// Something splendid has happened to him: for a moment a paper sun turns behind his porthole.
    func glow(_ s: Double) { shine = s }
    /// A burp from over there hits him: it presses him against the ring for half a second.
    func blow() { feel(.poked, for: 0.5); gale = 0.5 }
    /// He talks out of his porthole: his name plate slips behind it and makes room for the words.
    var isSpeaking = false
    func hurt(_ power: Double) { leap.velocity += 260 + 300 * power; shake.velocity += (side == .me ? -1 : 1) * (18 + 60 * power); bob.velocity -= 40 }

    /// `tide` = seen from this cook. `isLost` = his line is down, `isSlow` = it is bad, `pranks` = how many he could throw. The two never blink in the same moment.
    func update(_ dt: Double, chef c: Chef, tide t: Double, isLost: Bool, isSlow: Bool, pranks: Int, otherBlinks: Bool, isCalm: Bool) {
        time += dt; if let f = felt { felt = f.left > dt ? (f.mood, f.left - dt) : nil }
        // each step has to be left clearly before the face changes back
        func below(_ x: Double, _ m: [Mood]) -> Bool { t < x + (m.contains(base) ? 0.05 : 0) }
        let old = felt?.mood ?? base; base = below(-0.56, [.wet]) ? .wet : below(-0.24, [.wet, .panic]) ? .panic : t > (base == .happy ? 0.19 : 0.24) ? .happy : .calm
        let m = felt?.mood ?? base; if m != old, !isCalm { bob.velocity += 60 }
        blink -= dt; if blink < -0.13 { blink = .random(in: 0 ... 1) < 0.2 ? 0.16 : .random(in: 1.8 ... 4.2) } else if blink < 0, blink > -dt, otherBlinks { blink = 0.3 }
        look(c, m, isShut: isBlinking)
        face.color = Palette.hex(0x9FB2C4); face.colorBlendFactor += ((isLost ? 0.75 : 0) - face.colorBlendFactor) * CGFloat(min(1, dt * 6))
        shine = max(0, shine - dt); light.goal = shine > 0 && !isCalm ? 1 : 0; let l = CGFloat(max(0, light.step(dt))); sun.isHidden = l < 0.02; sun.setScale(0.76 * l); sun.zRotation = isCalm ? 0 : CGFloat(time * 0.14)
        let up = Ease.clamp(lift + (isSpeaking ? dt : -dt) / 0.15); if up != lift { lift = up; hang() }
        signs(dt, isLost: isLost, isSlow: isSlow, pranks: pranks, isCalm: isCalm)
        guard !isCalm else { head.position = .zero; head.zRotation = 0; head.setScale(1); port.zRotation = 0; return }
        shake.step(dt); bob.step(dt); leap.step(dt); dive.goal = m == .wet ? 1 : 0; dive.step(dt); grow.goal = m == .tease ? 1.18 : 1; grow.step(dt); gaze.goal = isWatching ? 1 : 0; gaze.step(dt); gale = max(0, gale - dt); storm.goal = gale > 0 ? 1 : 0; storm.step(dt)
        let fast = m == .panic ? 3.2 : m == .happy ? 1.5 : 1, sink = CGFloat(dive.value), inward: CGFloat = side == .me ? 1 : -1, down = CGFloat(gaze.value), wag = m == .tease ? CGFloat(sin(time * 17)) : 0; head.setScale(CGFloat(max(0.7, grow.value)))
        head.position = CGPoint(x: CGFloat(shake.value * 5 + (m == .panic ? 0.7 * sin(time * 31) : 0)) + 4 * inward * down - (9 + 1.5 * CGFloat(sin(time * 60))) * inward * CGFloat(storm.value), y: CGFloat(1.7 * sin(time * 2.1 * fast) + max(-7, min(10, bob.value))) - 2 * sink - 5 * down)
        head.zRotation = CGFloat(0.035 * sin(time * 1.3 * fast) + shake.value * 0.1) + 0.12 * wag - 0.2 * inward * down + 0.24 * inward * CGFloat(storm.value); port.zRotation = (side == .me ? 1 : -1) * 0.07 * sink + CGFloat(shake.value * 0.035)
        drip -= dt; if m == .wet, drip < 0 { drip = .random(in: 0.5 ... 1.5); drips(CGPoint(x: node.position.x + .random(in: -22 ... 22) * unit, y: node.position.y - 50 * unit)) }
    }
    /// Cuven and Minnow look to the right, the other two to the left: at the wrong end of the bar the head is turned round, so that both look at the water.
    private func look(_ c: Chef, _ m: Mood, isShut: Bool) {
        let l = c.looks, s: Sprite = switch m { case .calm: isShut ? c.blink : l.calm; case .happy: isShut ? c.laugh : l.happy; case .panic: l.panic; case .wet: l.wet; case .tease: c.tease; case .poked: c.poked }
        if c != chef { chef = c; face.xScale = l.looksRight == (side == .me) ? 1 : -1; shown = nil }
        if s != shown { shown = s; face.show(s); if let m = s.mark("crown") { crown = m } }
        if !pile.isHidden { let f = face.xScale; pile.position = CGPoint(x: crown.x * f, y: crown.y - 4 + CGFloat(max(0, leap.value))); pile.zRotation = crown.angle * f + CGFloat(leap.value * 0.02); pile.setScale(crown.width * 1.5 / 250) }
    }
    private func signs(_ dt: Double, isLost: Bool, isSlow: Bool, pranks: Int, isCalm: Bool) {
        for i in armed.indices {
            charge[i].goal = i < pranks ? 1 : 0; let s = CGFloat(max(0, isCalm ? charge[i].goal : charge[i].step(dt))); armed[i].isHidden = s < 0.02
            armed[i].setScale(s * CGFloat(1 - lift) * CGFloat(1.15 + (isCalm ? 0 : 0.06 * sin(time * 5 + Double(i) * 2)))); armed[i].zRotation = isCalm ? 0 : CGFloat(0.12 * sin(time * 3.4 + Double(i)))
        }
        sick.goal = isLost || isSlow ? 1 : 0; let s = CGFloat(max(0, isCalm ? sick.goal : sick.step(dt))); badge.isHidden = s < 0.02
        badge.setScale(0.72 * s * CGFloat(isCalm ? 1 : 1 + 0.06 * sin(time * 6))); let p: Sprite = isLost ? .iconWifiOff : .iconWifi; if !badge.isHidden { badge.show(p) }
        slow.node.isHidden = !isSlow || isLost || lift > 0
    }
}

private extension Chef {
    /// The calm and the happy face with the eyes shut. Keel and Minnow laugh with shut eyes anyway.
    var blink: Sprite { switch self { case .cuven: .cuvenFaceCalmBlink; case .keel: .keelFaceCalmBlink; case .granny: .grannyFaceCalmBlink; case .cook: .cookFaceCalmBlink } }
    var laugh: Sprite { switch self { case .cuven: .cuvenFaceHappyBlink; case .keel: .keelFaceHappy; case .granny: .grannyFaceHappyBlink; case .cook: .cookFaceHappy } }
    /// Tongue out, and the face of somebody who has just been poked.
    var tease: Sprite { switch self { case .cuven: .cuvenFaceTease; case .keel: .keelFaceTease; case .granny: .grannyFaceTease; case .cook: .cookFaceTease } }
    var poked: Sprite { switch self { case .cuven: .cuvenFacePoked; case .keel: .keelFacePoked; case .granny: .grannyFacePoked; case .cook: .cookFacePoked } }
}

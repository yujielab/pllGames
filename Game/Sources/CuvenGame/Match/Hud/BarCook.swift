import CuvenCore
import SpriteKit

/// One end of the duel bar: a cook looks out of his porthole and shows in his face how it goes. Below him hangs his name;
/// beside the rival's name the pranks he could throw right now, and at both a sign when the line is bad.
final class BarCook {
    enum Mood { case calm, happy, panic, wet }
    let node = SKNode()
    /// A drop falls from the ring of a cook who is up to his neck in water: place in the coordinates of the parent.
    var drips: (CGPoint) -> Void = { _ in }
    private let side: Side, glow = Sprite.portholeGlow.node(), port = SKNode(), head = SKNode(), face = SKSpriteNode(texture: nil, size: .zero), ring = Sprite.porthole.node(z: 2)
    private let tag: Slices, name = Lettering("", size: 28, color: Palette.foam, outline: (Palette.navy, 4)), badge = Sprite.iconWifiOff.node(z: 9), slow = Lettering("", size: 28, color: Palette.foam, outline: (Palette.ink, 5)), armed = (0 ..< 2).map { _ in Sprite.armed.node(z: 8) }
    private var chef: Chef?, shown: Sprite?, base = Mood.calm, felt: (mood: Mood, left: Double)?, unit: CGFloat = 1
    private var time = Double.random(in: 0 ... 9), blink = 2.0, drip = 1.0, shake = Spring(0, frequency: 5.5, damping: 0.15), bob = Spring(0, frequency: 2.6, damping: 0.28), light = Spring(0, frequency: 2, damping: 0.8), dive = Spring(0, frequency: 1.2, damping: 0.5)
    private var charge = [Spring(0, frequency: 3.4, damping: 0.4), Spring(0, frequency: 3.4, damping: 0.4)], sick = Spring(0, frequency: 3, damping: 0.45)

    init(_ s: Side) {
        side = s; tag = Slices(s == .me ? .tagMine : .tagHis, base: CGSize(width: 100, height: 46), caps: 30)
        head.zPosition = 3; head.addChild(face); tag.zPosition = 6; name.node.zPosition = 7; slow.node.zPosition = 9
        for n in [Sprite.portholeSea.node(z: 1), ring, head] { port.addChild(n) }
        for n in [glow, port, tag, name.node, badge, slow.node] + armed { node.addChild(n) }
        badge.isHidden = true; armed.forEach { $0.isHidden = true }; port.zPosition = 1
    }
    func layout(_ p: HudPlan, name text: String, slow remark: String) {
        unit = p.portholes[0].unit; node.setScale(unit)
        name.set(text); name.node.setScale((p.isRegular ? 16 : 12) / unit / 28); let k: CGFloat = p.isRegular ? 0.92 : 1.02, wide = max(74, name.width / k + 34)
        tag.setScale(k); tag.resize(width: wide); tag.position = CGPoint(x: 0, y: -67); name.node.position = CGPoint(x: 0, y: -66)
        for (i, n) in armed.enumerated() { n.position = CGPoint(x: (wide / 2 + 22 + 36 * CGFloat(i)) * k, y: -64) }
        badge.position = CGPoint(x: side == .me ? -34 : 34, y: -30); slow.set(remark); slow.node.setScale((p.isRegular ? 14 : 11.5) / unit / 28); slow.node.position = CGPoint(x: 0, y: -108)
    }
    /// A face for a moment, whatever the tide says.
    func feel(_ m: Mood, for s: Double) { felt = (m, s) }
    func hop() { bob.velocity += 95 }
    func hurt(_ power: Double) { shake.velocity += (side == .me ? -1 : 1) * (18 + 60 * power); bob.velocity -= 40 }

    /// `tide` = seen from this cook. `isLost` = his line is down, `isSlow` = it is bad, `pranks` = how many he could throw.
    func update(_ dt: Double, chef c: Chef, tide t: Double, isLost: Bool, isSlow: Bool, pranks: Int, isCalm: Bool) {
        time += dt; if let f = felt { felt = f.left > dt ? (f.mood, f.left - dt) : nil }
        // each step has to be left clearly before the face changes back
        func below(_ x: Double, _ m: [Mood]) -> Bool { t < x + (m.contains(base) ? 0.05 : 0) }
        let old = felt?.mood ?? base; base = below(-0.56, [.wet]) ? .wet : below(-0.24, [.wet, .panic]) ? .panic : t > (base == .happy ? 0.19 : 0.24) ? .happy : .calm
        let m = felt?.mood ?? base; if m != old, !isCalm { bob.velocity += 60 }
        blink -= dt; if blink < -0.13 { blink = .random(in: 0 ... 1) < 0.2 ? 0.16 : .random(in: 1.6 ... 4.6) }
        look(c, m, isShut: blink < 0)
        face.color = Palette.hex(0x9FB2C4); face.colorBlendFactor += ((isLost ? 0.75 : 0) - face.colorBlendFactor) * CGFloat(min(1, dt * 6))
        light.goal = t > 0 ? 1 : 0; let l = CGFloat(max(0, light.step(dt))); glow.isHidden = l < 0.02; glow.alpha = min(1, l) * CGFloat(0.85 + 0.15 * sin(time * 3)); glow.setScale(0.92 + 0.14 * l)
        signs(dt, isLost: isLost, isSlow: isSlow, pranks: pranks, isCalm: isCalm)
        guard !isCalm else { head.position = .zero; head.zRotation = 0; port.zRotation = 0; return }
        shake.step(dt); bob.step(dt); dive.goal = m == .wet ? 1 : 0; dive.step(dt); let fast = m == .panic ? 3.2 : m == .happy ? 1.5 : 1, sink = CGFloat(dive.value)
        head.position = CGPoint(x: CGFloat(shake.value * 5 + (m == .panic ? 0.7 * sin(time * 31) : 0)), y: CGFloat(1.7 * sin(time * 2.1 * fast) + max(-7, min(10, bob.value))) - 2 * sink)
        head.zRotation = CGFloat(0.035 * sin(time * 1.3 * fast) + shake.value * 0.1); port.zRotation = (side == .me ? 1 : -1) * 0.07 * sink + CGFloat(shake.value * 0.035)
        drip -= dt; if m == .wet, drip < 0 { drip = .random(in: 0.5 ... 1.5); drips(CGPoint(x: node.position.x + .random(in: -22 ... 22) * unit, y: node.position.y - 50 * unit)) }
    }
    /// Cuven and Minnow look to the right, the other two to the left: at the wrong end of the bar the head is turned round, so that both look at the water.
    private func look(_ c: Chef, _ m: Mood, isShut: Bool) {
        let l = c.looks, s: Sprite = switch m { case .calm: isShut ? c.blink : l.calm; case .happy: isShut ? c.laugh : l.happy; case .panic: l.panic; case .wet: l.wet }
        if s != shown { shown = s; face.show(s) }
        if c != chef { chef = c; face.xScale = l.looksRight == (side == .me) ? 1 : -1 }
    }
    private func signs(_ dt: Double, isLost: Bool, isSlow: Bool, pranks: Int, isCalm: Bool) {
        for i in armed.indices {
            charge[i].goal = i < pranks ? 1 : 0; let s = CGFloat(max(0, isCalm ? charge[i].goal : charge[i].step(dt))); armed[i].isHidden = s < 0.02
            armed[i].setScale(s * CGFloat(1.15 + (isCalm ? 0 : 0.06 * sin(time * 5 + Double(i) * 2)))); armed[i].zRotation = isCalm ? 0 : CGFloat(0.12 * sin(time * 3.4 + Double(i)))
        }
        sick.goal = isLost || isSlow ? 1 : 0; let s = CGFloat(max(0, isCalm ? sick.goal : sick.step(dt))); badge.isHidden = s < 0.02
        badge.setScale(0.72 * s * CGFloat(isCalm ? 1 : 1 + 0.06 * sin(time * 6))); let p: Sprite = isLost ? .iconWifiOff : .iconWifi; if !badge.isHidden { badge.show(p) }
        slow.node.isHidden = !isSlow || isLost
    }
}

private extension Chef {
    /// The calm and the happy face with the eyes shut. Keel and Minnow laugh with shut eyes anyway.
    var blink: Sprite { switch self { case .cuven: .cuvenFaceCalmBlink; case .keel: .keelFaceCalmBlink; case .granny: .grannyFaceCalmBlink; case .cook: .cookFaceCalmBlink } }
    var laugh: Sprite { switch self { case .cuven: .cuvenFaceHappyBlink; case .keel: .keelFaceHappy; case .granny: .grannyFaceHappyBlink; case .cook: .cookFaceHappy } }
}

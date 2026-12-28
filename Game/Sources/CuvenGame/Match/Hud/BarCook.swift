import CuvenCore
import SpriteKit

/// One end of the duel bar: a cook in his porthole, who shows in his face how it goes, with his name below.
final class BarCook {
    enum Mood { case calm, happy, panic, wet }
    let node = SKNode()
    private let side: Side, sea = Sprite.portholeSea.node(z: 1), glow = Sprite.portholeGlow.node(), head = SKNode(), face = SKSpriteNode(texture: nil, size: .zero), ring = Sprite.porthole.node(z: 2)
    private let tag: Slices, name = Lettering("", size: 11, color: Palette.foam)
    private var chef: Chef?, mood = Mood.calm, felt: (mood: Mood, left: Double)?, time: Double, shake = Spring(0, frequency: 5.5, damping: 0.16), bob = Spring(0, frequency: 2.6, damping: 0.3), light = Spring(0, frequency: 2, damping: 0.8)

    init(_ s: Side) {
        side = s; time = s == .me ? 0 : 1.7
        tag = Slices(s == .me ? .tagMine : .tagHis, base: CGSize(width: 104, height: 50), caps: 30)
        head.zPosition = 3; head.addChild(face); tag.zPosition = 6; name.node.zPosition = 7
        for n in [glow, sea, ring, head, tag, name.node] { node.addChild(n) }
    }
    func layout(_ p: HudPlan, name text: String) {
        let s = p.portholes[side == .me ? 0 : 1]; node.position = s.at; node.setScale(s.unit)
        let size = (p.isRegular ? 15 : 11.5) / s.unit; name.set(text); name.node.setScale(size / 11)
        let k = (p.isRegular ? 0.9 : 1.05) as CGFloat, w = max(76, name.width / k + 34); tag.setScale(k); tag.resize(width: w)
        tag.position = CGPoint(x: 0, y: -66); name.node.position = CGPoint(x: 0, y: -65)
    }
    func feel(_ m: Mood, for s: Double) { felt = (m, s); hop() }
    func hop() { bob.velocity += 90 }
    func hurt() { shake.velocity += 26 }

    func update(_ dt: Double, chef c: Chef, tide t: Double, isCalm: Bool) {
        time += dt; if let f = felt { felt = f.left > dt ? (f.mood, f.left - dt) : nil }
        let m = felt?.mood ?? (t < -0.72 ? .wet : t < -0.3 ? .panic : t > 0.3 ? .happy : .calm)
        if m != mood || c != chef { mood = m; if c == chef, !isCalm { bob.velocity += 60 }; chef = c; face.show(picture(c, m)) }
        light.goal = t > 0 ? 1 : 0; let l = CGFloat(max(0, light.step(dt))); glow.isHidden = l < 0.02; glow.alpha = min(1, l) * (0.85 + 0.15 * sin(time * 3)); glow.setScale(0.9 + 0.2 * l)
        shake.step(dt); bob.step(dt); guard !isCalm else { return }
        head.position = CGPoint(x: CGFloat(shake.value) * 5, y: CGFloat(1.6 * sin(time * 2.1)) + CGFloat(max(-6, min(9, bob.value)))); head.zRotation = CGFloat(0.03 * sin(time * 1.3) + shake.value * 0.09)
        ring.zRotation = CGFloat(shake.value) * 0.03
    }
    private func picture(_ c: Chef, _ m: Mood) -> Sprite { let l = c.looks; return switch m { case .calm: l.calm; case .happy: l.happy; case .panic: l.panic; case .wet: l.wet } }
}

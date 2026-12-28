import CuvenCore
import SpriteKit

/// The glass tube between the two portholes. Two waters meet in it, my light one from the left and the dark one of the rival, and the foam between them stands where the tide stands.
final class DuelBar {
    let node = SKNode()
    private let mine = Sprite.barLeft.node(), his = Sprite.barRight.node(), glass: SKSpriteNode, wave = Sprite.barWave[0].node(z: 3), rope = Sprite.barRope.node(z: 5)
    private let collars = [Sprite.barCollar.node(z: 4), Sprite.barCollar.node(z: 4)]
    private var border = Spring(0, frequency: 1.15, damping: 0.3), time = 0.0, long: CGFloat = 304
    private(set) var tide = 0.0

    init() {
        let s = Sprite.barGlass; glass = SKSpriteNode(texture: s.texture, size: s.size); glass.anchorPoint = s.anchor; glass.zPosition = 2
        glass.centerRect = CGRect(x: 250 / 625, y: 0, width: 230 / 625, height: 1)
        for n in [mine, his, glass, wave, rope] + collars { node.addChild(n) }
    }
    func layout(_ p: HudPlan) {
        node.position = p.bar.at; node.setScale(p.bar.unit); long = p.long
        glass.xScale = (2 * long + 17) / 625; collars[0].position.x = -long + 18; collars[1].position.x = long - 18
    }
    /// A push hits the foam: it runs ahead of the tide.
    func kick(_ v: Double) { border.velocity += v }
    /// Place of the foam in units from the middle.
    var foam: CGFloat { CGFloat(max(-1.02, min(1.02, border.value))) * (long - 78) }

    func update(_ dt: Double, tide goal: Double, isCalm: Bool) {
        time += dt; tide = goal; border.goal = goal + (isCalm ? 0 : 0.012 * sin(time * 1.7)); if isCalm { border.jump(to: border.value + (goal - border.value) * min(1, dt * 5)) } else { border.step(dt) }
        let b = foam, f = Int(time * 8) % 4
        mine.position.x = (-long + b) / 2; mine.xScale = (b + long) / 200; his.position.x = (b + long) / 2; his.xScale = (long - b) / 200
        wave.position.x = b; wave.show(border.value >= 0 ? Sprite.barWave[f] : Sprite.barWaveHis[f]); wave.yScale = 1 + CGFloat(min(0.18, abs(border.velocity) * 0.16))
        rope.yScale = 1 + 0.35 * CGFloat(max(0, 1 - abs(b) / 110))
    }
}

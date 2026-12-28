import SpriteKit

/// The wall of the harbour with the posters: the wall stands still, only the light on it lives. The water in front throws a net of light on the planks, a gull passes with its shadow.
final class RosterPanorama: Panorama {
    let sheets: [(node: SKNode, depth: Double)], harbour = 0.3
    private let webs: [SKSpriteNode], shadow = Sprite.airGull[0].node()
    private let beams = Sunbeams([(CGPoint(x: -760, y: 640), 0.38, 2.2, 0.26), (CGPoint(x: -330, y: 680), 0.5, 1.5, 0.2)], length: 1500, color: 0xFFF2C8, motes: 16, in: CGRect(x: -800, y: -420, width: 1500, height: 900))
    private var time = 0.0

    init() {
        let light = SKNode(), dark = SKNode()
        webs = [Sprite.airWeb.node(scale: 1.9), Sprite.airWeb.node(scale: 1.6)]
        for (i, w) in webs.enumerated() { w.color = Palette.hex(0xD9F6FF); w.colorBlendFactor = 1; w.blendMode = .add; w.zRotation = i == 0 ? 0 : .pi; light.addChild(w) }
        shadow.color = Palette.hex(0x12305C); shadow.colorBlendFactor = 1; shadow.isHidden = true; dark.addChild(shadow)
        sheets = [(Sprite.rosterBg.node(), 1), (light, 1), (dark, 1), (beams.node, 1)]; ripple()
    }
    /// Two nets that slide over each other look like light from moving water.
    private func ripple() {
        for (i, w) in webs.enumerated() {
            let q = Double(i) * 2.4; w.position = CGPoint(x: -120 + 150 * sin(time * 0.09 + q), y: -120 + 60 * sin(time * 0.13 + q)); w.alpha = 0.12 + 0.05 * sin(time * 0.8 + q)
            w.xScale = [1.9, 1.6][i] * (1 + 0.05 * sin(time * 0.7 + q)); w.yScale = [1.9, 1.6][i] * (1 + 0.07 * sin(time * 0.9 + q * 2))
        }
    }
    func update(_ dt: Double, flash: Double, isCalm: Bool) {
        guard !isCalm else { return }
        time += dt; ripple(); beams.update(dt, isCalm: false)
        // every eleven seconds a gull flies by between the sun and the wall
        let t = (time + 6).truncatingRemainder(dividingBy: 11) / 1.5; shadow.isHidden = t > 1
        if t <= 1 { shadow.show(Sprite.airGull[Int(time * 6) % 2]); shadow.xScale = -7; shadow.yScale = 6; shadow.alpha = 0.2 * sin(.pi * t); shadow.position = CGPoint(x: -1300 + 2600 * t, y: 380 - 420 * t + 130 * sin(.pi * t)); shadow.zRotation = -0.2 + 0.25 * t }
    }
}

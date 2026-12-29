import SpriteKit

/// The ship's wheel in the corner that opens the menu. Pressed, it goes in and turns by one spoke; let go, by another one.
final class MenuWheel {
    let node = SKNode()
    private let wheel = Sprite.cog.node(), shadow = Sprite.cog.node(at: CGPoint(x: 5, y: -5), z: -1)
    private var angle = Spring(0, frequency: 3, damping: 0.34), size = Spring(0, frequency: 4, damping: 0.4), unit: CGFloat = 0.5

    init() { shadow.color = Palette.navy; shadow.colorBlendFactor = 1; shadow.alpha = 0.34; node.addChild(shadow); node.addChild(wheel); node.isHidden = true }
    func layout(_ p: HudPlan) { unit = p.menu.unit; node.position = p.menu.at }
    /// The match itself is opened by `play`, this is only the button.
    func press(_ on: Bool) { wheel.show(on ? .cogDown : .cog); angle.goal -= .pi / 4; shadow.isHidden = on }

    /// `isHere` = the match has opened and no final bell has rung. `isRunning` = no time for an entrance, for example after a return.
    func update(_ dt: Double, isHere: Bool, isRunning: Bool, isCalm: Bool) {
        size.goal = isHere ? 1 : 0; if isCalm || isRunning && isHere && size.value == 0 { size.jump(to: size.goal) } else { size.step(dt) }
        if isCalm { angle.jump(to: angle.goal) } else { angle.step(dt) }
        let s = CGFloat(max(0, size.value)); node.isHidden = s < 0.02; node.setScale(unit * s); wheel.zRotation = CGFloat(angle.value + (isCalm ? 0 : 3 * (1 - min(1, size.value)))); shadow.zRotation = wheel.zRotation
    }
}

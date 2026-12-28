import SpriteKit

/// The wave that rolls across the picture when the screen changes. (First version: a plain sheet of water; the motion designer refines it.)
final class Curtain: SKNode {
    private let sheet = SKSpriteNode(color: Palette.sea, size: .zero)
    private var window: Window
    private let calm: Bool
    init(window: Window, calm: Bool) { self.window = window; self.calm = calm; super.init(); sheet.anchorPoint = .zero; addChild(sheet); layout(window) }
    required init?(coder aDecoder: NSCoder) { nil }
    func layout(_ w: Window) { window = w; sheet.size = CGSize(width: w.width * 1.4, height: w.height) }
    func run(covered: @escaping @MainActor () -> Void, done: @escaping @MainActor () -> Void) {
        if calm {
            sheet.position.x = -window.width * 0.2; sheet.alpha = 0
            sheet.run(.sequence([.fadeIn(withDuration: 0.18), .call(covered), .fadeOut(withDuration: 0.22), .call(done)]))
        } else {
            sheet.position.x = window.width
            sheet.run(.sequence([
                SKAction.moveTo(x: -window.width * 0.2, duration: 0.34).eased(Ease.out), .call(covered), .wait(forDuration: 0.06),
                SKAction.moveTo(x: -window.width * 1.5, duration: 0.4).eased(Ease.into), .call(done),
            ]))
        }
    }
}

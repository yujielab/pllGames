import CuvenCore
import SpriteKit

/// The comic in six pictures, all on one page.
public final class HelpSheet: Screen {
    static let captions = [
        Phrase("一点就放肉。旗子到星星，翻面。", "Tap for a patty. Flag at the star? Flip it."),
        Phrase("按住食材，晃到正中间就松手。", "Hold a crate, let go over the middle."),
        Phrase("摇铃出餐，潮水往对面推。", "Ring the bell: the tide rolls over there."),
        Phrase("好汉堡攒恶作剧。点它，送过去！", "Good burgers earn pranks. Tap to send one."),
        Phrase("轮到你倒霉？赶走、擦掉、抓稳！", "Your turn? Shoo it, wipe it, hold on!"),
        Phrase("先淹掉对面的店，就赢了！", "Flood the other shop first and you win!"),
    ]
    private var sheet: Sheet!, panels: [(frame: Slices, picture: SKSpriteNode, text: Lettering, node: SKNode)] = []
    public override func build() { sheet = Sheet(self, title: services.say(SettingsSheet.help)); addChild(sheet.node) }
    public override func layout() {
        let g = window.grow; sheet.layout(width: 640 * g, height: 352 * g)
        panels.forEach { $0.node.removeFromParent() }; panels = []
        let w = sheet.size.width - 44 * g, h = sheet.size.height - 48 * g, cell = CGSize(width: w / 3, height: h / 2), k = min((cell.width - 14 * g) / 480, (cell.height - 34 * g) / 384)
        for i in 0 ..< 6 {
            let n = SKNode(), p = Sprite.help[i].node(scale: k), t = Lettering(services.say(Self.captions[i]), size: 11.5 * g, color: Palette.navy, face: .text, maxWidth: cell.width - 10 * g)
            let f = Slices.card(width: 480 + 26, height: 384 + 26); f.setScale(k); n.addChild(f); p.zPosition = 1; n.addChild(p); t.node.position.y = -192 * k - 15 * g; t.node.zPosition = 1; n.addChild(t.node)
            n.position = CGPoint(x: (Double(i % 3) - 1) * cell.width, y: (i < 3 ? 1 : -1) * cell.height / 2 + 4 * g - 6 * g); sheet.content.addChild(n); panels.append((f, p, t, n))
        }
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
}

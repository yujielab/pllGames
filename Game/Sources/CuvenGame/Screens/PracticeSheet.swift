import CuvenCore
import SpriteKit

/// Three strengths of the computer, and the lesson once more.
public final class PracticeSheet: Screen {
    private var sheet: Sheet!, signs: [SignButton] = [], faces: [SKSpriteNode] = [], lesson: SignButton!

    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Practice.title)); addChild(sheet.node)
        let list: [(Phrase, SignButton.Look, PracticeNetwork.Skill, Sprite)] = [(Say.Practice.easy, .cream, .easy, .cookFaceHappy), (Say.Practice.normal, .sea, .normal, .cuvenFaceCalm), (Say.Practice.hard, .coral, .hard, .keelFaceCalm)]
        for (text, look, skill, face) in list {
            let b = SignButton(services.say(text), look) { [weak self] in self?.flow.practise(skill) }; signs.append(b); add(b, to: sheet.content)
            let f = face.node(z: 2); faces.append(f); sheet.content.addChild(f)
        }
        lesson = SignButton(services.say(Say.Practice.lesson), .cream, icon: .iconAgain) { [weak self] in self?.flow.lesson() }; add(lesson, to: sheet.content)
    }
    public override func layout() {
        let g = window.grow; sheet.layout(width: 560 * g, height: 268 * g)
        let w = sheet.size.width, h = sheet.size.height, gap = 14 * g, one = (w - 60 * g - 2 * gap) / 3
        for (i, s) in signs.enumerated() {
            let x = (Double(i) - 1) * (one + gap); s.resize(width: one, height: 60 * g); s.position = CGPoint(x: x, y: -14 * g)
            faces[i].setScale(0.72 * g); faces[i].position = CGPoint(x: x, y: 56 * g)
        }
        lesson.resize(width: 210 * g, height: 52 * g); lesson.position = CGPoint(x: 0, y: -h / 2 + 46 * g)
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
}

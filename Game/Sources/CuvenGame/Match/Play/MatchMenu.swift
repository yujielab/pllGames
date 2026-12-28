import CuvenCore
import SpriteKit

/// The menu of a match. A match with a friend goes on behind it, practice stands still.
/// Giving up is asked twice: first the sign, then a question on the same paper.
final class MatchMenu: Screen {
    private static let paused = Phrase("歇一会儿", "Take a breather"), stop = Phrase("不练了", "Stop practising")

    private let isPractice: Bool, closed: () -> Void
    private var sheet: Sheet!, signs: [SignButton] = [], switches: [Toggle] = [], question: Lettering?, sure: [SignButton] = []
    private var isAsking = false

    /// `closed` runs when the player goes on playing.
    init(isPractice: Bool, closed: @escaping () -> Void) { self.isPractice = isPractice; self.closed = closed; super.init() }
    required init?(coder aDecoder: NSCoder) { nil }

    override func build() {
        sheet = Sheet(self, title: services.say(isPractice ? Self.paused : Say.Menu.on)); addChild(sheet.node)
        func sign(_ p: Phrase, _ look: SignButton.Look, _ action: @escaping @MainActor () -> Void) -> SignButton { let s = SignButton(services.say(p), look, action: action); add(s, to: sheet.content); return s }
        signs = [sign(Say.Menu.play, .coral) { [weak self] in self?.sheet.close() }, sign(isPractice ? Self.stop : Say.Menu.quit, .cream) { [weak self] in self?.quit() }]
        sure = [sign(Say.Menu.back, .coral) { [weak self] in self?.sheet.close() }, sign(Say.Menu.quit, .cream) { [weak self] in self?.flow.leave() }]
        func toggle(_ p: Phrase, _ icon: Sprite, _ key: WritableKeyPath<Profile, Bool>) -> Toggle {
            let t = Toggle(services.say(p), icon: icon, isSet: flow.profile[keyPath: key], width: 200) { [weak self] on in self?.flow.profile[keyPath: key] = on }; add(t, to: sheet.content); return t
        }
        switches = [toggle(Say.Settings.music, .iconMusic, \.isMusicOn), toggle(Say.Settings.sound, .iconSound, \.isSoundOn)]
        if services.canVibrate { switches.append(toggle(Say.Settings.haptic, .iconVibrate, \.isVibrationOn)) }
        show()
    }
    private func show() { signs.forEach { $0.isHidden = isAsking }; switches.forEach { $0.isHidden = isAsking }; sure.forEach { $0.isHidden = !isAsking }; question?.node.isHidden = !isAsking }
    private func quit() {
        if isPractice { return flow.leave() }
        isAsking = true; show(); services.announce(services.say(Say.Menu.sure))
    }

    override func layout() {
        let g = window.grow, gap = 14 * g
        sheet.layout(width: 500 * g, height: 236 * g)
        let w = sheet.size.width, column = (w - 3 * 30 * g) / 2, tall = min(62 * g, (sheet.size.height - 90 * g) / 2)
        for (i, s) in signs.enumerated() { s.resize(width: column, height: tall); s.position = CGPoint(x: -w / 2 + 30 * g + column / 2, y: (i == 0 ? 0.5 : -0.5) * (tall + gap) - 6 * g) }
        for (i, t) in switches.enumerated() { t.resize(width: column, height: 46 * g); t.position = CGPoint(x: w / 2 - 30 * g - column / 2, y: (CGFloat(switches.count - 1) / 2 - CGFloat(i)) * 52 * g - 6 * g) }
        for (i, s) in sure.enumerated() { s.resize(width: column, height: tall); s.position = CGPoint(x: (i == 0 ? -0.5 : 0.5) * (column + gap), y: -sheet.size.height / 2 + 34 * g + tall / 2) }
        question?.node.removeFromParent()
        let q = Lettering(services.say(Say.Menu.sure), size: 30 * g, color: Palette.navy, maxWidth: w - 60 * g); q.node.position.y = sheet.size.height * 0.16; sheet.content.addChild(q.node); question = q
        show()
    }
    override func update(_ dt: Double) { sheet.update(dt) }
    override func touch(_ f: Finger) { sheet.touch(f) }
    override func disappeared() { closed() }
    override func back() -> Bool { sheet.close(); return true }
    override func retire() { sheet.close() }
    /// For pictures: `quit` = the second question.
    override func command(_ words: [String]) { if words.first == "quit" { quit() } }
}

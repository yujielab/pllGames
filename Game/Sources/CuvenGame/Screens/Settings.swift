import CuvenCore
import SpriteKit

/// Switches of `flow.profile`; every one of them works at once. Below them the way to the help on a board of its own, and one line of small print.
public final class SettingsSheet: Screen {
    static let help = Phrase("怎么玩", "How to play")
    static let licences = Phrase("这些字体按 SIL 开放字体许可证 1.1 使用：\n站酷快乐体（含我们加粗的一款）、\nLilita One、Grandstander", "These fonts are used under the SIL Open Font License 1.1:\nZCOOL KuaiLe (also in a bolder cut of our own),\nLilita One, Grandstander")
    private var sheet: Sheet!, rows: [Toggle] = [], help: SignButton!, links: [LinkWord] = []
    public override var pictures: [String] { ["hud"] }

    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Settings.title)); addChild(sheet.node)
        rows = [
            row(Say.Settings.music, .iconMusic, \.isMusicOn),
            row(Say.Settings.sound, .iconSound, \.isSoundOn) { $0.services.play("bell", volume: 0.5, rate: 1, pan: 0) },
        ]
        if services.canVibrate { rows.append(row(Say.Settings.haptic, .iconVibrate, \.isVibrationOn) { $0.services.feel(.gold) }) }
        rows += [
            row(Say.Settings.left, .iconHand, \.isLeftHanded),
            row(Say.Settings.tap, .iconTap2, \.tapsTwice),
            row(Say.Settings.calm, .iconCalm, \.isCalm),
        ]
        help = SignButton(services.say(Self.help), .coral) { [weak self] in guard let self else { return }; sheet.close(isFollowed: true, then: flow.help) }; add(help, to: sheet.content)
        links = [
            LinkWord(services.say(Say.Settings.privacy)) { [weak self] in self?.services.openLink(Flow.home + "/privacy") },
            LinkWord(services.say(Say.Settings.contact)) { [weak self] in self?.services.openLink(Flow.home + "/support") },
            LinkWord(services.say(Say.Settings.fonts)) { [weak self] in self?.stage.present(QuestionSheet(Say.Settings.fonts, detail: Self.licences, [])) },
        ]
        links.forEach { add($0, to: sheet.content) }
    }
    /// `shown` lets the player hear or feel what he has just switched on.
    private func row(_ t: Phrase, _ icon: Sprite, _ key: WritableKeyPath<Profile, Bool>, _ shown: (@MainActor (SettingsSheet) -> Void)? = nil) -> Toggle {
        let r = Toggle(services.say(t), icon: icon, isSet: flow.profile[keyPath: key], width: 240) { [weak self] on in
            guard let self else { return }
            flow.profile[keyPath: key] = on; stage.screen?.layout(); if on { shown?(self) }
        }
        add(r, to: sheet.content); return r
    }

    public override func layout() {
        // A telephone has no height to spare, everywhere else the small print keeps its distance from the golden line of the paper.
        let g = window.grow, air = window.height > 440 ? 12 * g : 0
        sheet.layout(width: 640 * g, height: 326 * g + air)
        let w = sheet.size.width, h = sheet.size.height, edge = 24 * g, foot = 50 * g, print = max(44, 40 * g)
        // From below: the small print, the board, and what is left is shared out evenly between the lines of switches. The last one stands in the middle if it is alone.
        let small = -h / 2 + 9 * g + air + print / 2, board = small + print / 2 + 1 * g + foot / 2
        let top = h / 2 - 26 * g, bottom = board + foot / 2 + 6 * g, lines = (rows.count + 1) / 2, step = (top - bottom) / Double(lines), column = (w - 2 * edge - 26 * g) / 2
        for (i, r) in rows.enumerated() {
            let isAlone = i % 2 == 0 && i == rows.count - 1
            r.resize(width: column, height: min(50 * g, step - 4 * g)); r.position = CGPoint(x: isAlone ? 0 : (i % 2 == 0 ? -1 : 1) * (column + 26 * g) / 2, y: top - (Double(i / 2) + 0.5) * step)
        }
        help.resize(width: max(190 * g, help.need * foot), height: foot); help.position = CGPoint(x: 0, y: board)
        let gap = 30 * g; links.forEach { $0.resize(size: 15 * g, gap: gap) }
        var x = -(links.map(\.width).reduce(0, +) + gap * Double(links.count - 1)) / 2
        for l in links { l.position = CGPoint(x: x + l.width / 2, y: small); x += l.width + gap }
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
    public override func retire() { sheet.close() }
}

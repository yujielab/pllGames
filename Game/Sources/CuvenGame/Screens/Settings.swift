import CuvenCore
import SpriteKit

/// Switches of `flow.profile`; every one of them works at once. Below them the way to the help and the small print.
public final class SettingsSheet: Screen {
    static let help = Phrase("怎么玩", "How to play")
    static let licences = Phrase("这些字体按 SIL 开放字体许可证 1.1 使用：\n站酷庆科黄油体、站酷快乐体、\nLilita One、Grandstander", "These fonts are used under the SIL Open Font License 1.1:\nZCOOL QingKe HuangYou, ZCOOL KuaiLe,\nLilita One, Grandstander")
    private var sheet: Sheet!, rows: [Toggle] = [], links: [SignButton] = []
    public override var pictures: [String] { ["hud"] }

    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Settings.title)); addChild(sheet.node)
        rows = [
            row(Say.Settings.music, .iconMusic, \.isMusicOn),
            row(Say.Settings.sound, .iconSound, \.isSoundOn) { $0.services.play("bell", volume: 0.5, rate: 1, pan: 0) },
            row(Say.Settings.haptic, .iconVibrate, \.isVibrationOn) { $0.services.feel(.heavy) },
            row(Say.Settings.left, .iconHand, \.isLeftHanded),
            row(Say.Settings.tap, .iconTap2, \.tapsTwice),
            row(Say.Settings.calm, .iconCalm, \.isCalm),
        ]
        links = [
            SignButton(services.say(Self.help), .coral) { [weak self] in guard let self else { return }; sheet.close(then: flow.help) },
            SignButton(services.say(Say.Settings.privacy), .cream) { [weak self] in self?.services.openLink(Flow.home + "/privacy") },
            SignButton(services.say(Say.Settings.contact), .cream) { [weak self] in self?.services.openLink(Flow.home + "/contact") },
            SignButton(services.say(Say.Settings.fonts), .cream) { [weak self] in self?.stage.present(QuestionSheet(Say.Settings.fonts, detail: Self.licences, [])) },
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
        let g = window.grow
        sheet.layout(width: 640 * g, height: 312 * g)
        let w = sheet.size.width, h = sheet.size.height, edge = 24 * g, foot = 48 * g
        // The space between title and signs is shared out evenly between the lines.
        let top = h / 2 - 26 * g, bottom = -h / 2 + edge * 0.85 + foot + 5 * g, lines = (rows.count + 1) / 2, step = (top - bottom) / Double(lines), column = (w - 2 * edge - 26 * g) / 2
        for (i, r) in rows.enumerated() { r.resize(width: column, height: min(50 * g, step - 6 * g)); r.position = CGPoint(x: (i % 2 == 0 ? -1 : 1) * (column + 26 * g) / 2, y: top - (Double(i / 2) + 0.5) * step) }
        let gap = 10 * g, one = (w - 2 * edge - 3 * gap) / 4
        for (i, l) in links.enumerated() { l.resize(width: one, height: foot); l.position = CGPoint(x: (Double(i) - 1.5) * (one + gap), y: -h / 2 + edge * 0.85 + foot / 2) }
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
    public override func retire() { sheet.close() }
}

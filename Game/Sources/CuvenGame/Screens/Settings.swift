import CuvenCore
import SpriteKit

/// Switches of `flow.profile`. Every one of them works at once.
public final class SettingsSheet: Screen {
    static let help = Phrase("怎么玩", "How to play")
    private var sheet: Sheet!, rows: [Toggle] = [], links: [SignButton] = []

    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Settings.title)); addChild(sheet.node)
        let p = flow.profile
        rows = [
            row(Say.Settings.music, .iconMusic, p.isMusicOn) { $0.flow.profile.isMusicOn = $1; $0.volumes() },
            row(Say.Settings.sound, .iconSound, p.isSoundOn) { $0.flow.profile.isSoundOn = $1; $0.volumes() },
            row(Say.Settings.haptic, .iconVibrate, p.isVibrationOn) { $0.flow.profile.isVibrationOn = $1; if $1 { $0.services.feel(.heavy) } },
            row(Say.Settings.left, .iconHand, p.isLeftHanded) { $0.flow.profile.isLeftHanded = $1; $0.stage.screen?.layout() },
            row(Say.Settings.tap, .iconBurger, p.tapsTwice) { $0.flow.profile.tapsTwice = $1 },
            row(Say.Settings.calm, .iconStar, p.isCalm) { $0.flow.profile.isCalm = $1 },
        ]
        rows.forEach { add($0, to: sheet.content) }
        links = [
            SignButton(services.say(Self.help), .coral) { [weak self] in self?.sheet.close { self?.flow.help() } },
            SignButton(services.say(Say.Settings.privacy), .cream) { [weak self] in self?.services.openLink(Flow.home + "/privacy") },
            SignButton(services.say(Say.Settings.contact), .cream) { [weak self] in self?.services.openLink(Flow.home + "/contact") },
            SignButton(services.say(Say.Settings.fonts), .cream) { [weak self] in guard let self else { return }; stage.present(QuestionSheet(Say.Settings.fonts, detail: Self.licences, [])) },
        ]
        links.forEach { add($0, to: sheet.content) }
    }
    static let licences = Phrase("站酷庆科黄油体、站酷快乐体、Lilita One\n按 SIL 开放字体许可证 1.1 使用。", "ZCOOL QingKe HuangYou, ZCOOL KuaiLe and Lilita One are used under the SIL Open Font License 1.1.")
    private func row(_ t: Phrase, _ icon: Sprite, _ on: Bool, _ change: @escaping @MainActor (SettingsSheet, Bool) -> Void) -> Toggle {
        Toggle(services.say(t), icon: icon, isSet: on, width: 240) { [weak self] v in if let self { change(self, v) } }
    }
    private func volumes() { services.setVolumes(sound: flow.profile.isSoundOn ? 1 : 0, music: flow.profile.isMusicOn ? 1 : 0) }

    public override func layout() {
        let g = window.grow, line = 48 * g
        sheet.layout(width: 590 * g, height: 306 * g)
        let w = sheet.size.width, h = sheet.size.height, column = (w - 74 * g) / 2
        for (i, r) in rows.enumerated() { r.resize(width: column, height: line); r.position = CGPoint(x: (i % 2 == 0 ? -1 : 1) * (column / 2 + 9 * g), y: h / 2 - 46 * g - line / 2 - Double(i / 2) * (line + 5 * g)) }
        let gap = 10 * g, one = (w - 54 * g - 3 * gap) / 4
        for (i, l) in links.enumerated() { l.resize(width: one, height: 50 * g); l.position = CGPoint(x: (Double(i) - 1.5) * (one + gap), y: -h / 2 + 20 * g + 25 * g) }
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
}

import CuvenCore
import SpriteKit

/// A sentence and one to three buttons: every message and question of the game. Whoever it is about looks out of the porthole beside it.
public final class QuestionSheet: Screen {
    public struct Answer { let text: Phrase, isMain: Bool, action: @MainActor () -> Void; public init(_ t: Phrase, isMain: Bool = false, _ a: @escaping @MainActor () -> Void) { text = t; self.isMain = isMain; action = a } }
    private let text: Phrase, detail: Phrase?, answers: [Answer]
    private var sheet: Sheet!, words: Lettering?, small: Lettering?, signs: [SignButton] = [], porthole: Porthole?

    /// An answer closes the sheet before its action runs. Without answers there is only the cross.
    public init(_ text: Phrase, detail: Phrase? = nil, _ answers: [Answer]) { self.text = text; self.detail = detail; self.answers = answers; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
    public override var pictures: [String] { ["hud"] + (stage.map { _ in head.map { [$0.0.name] } ?? [] } ?? []) }

    /// The gull has always something to do with it when the line is dead; everything else concerns one of the two cooks.
    private var head: (Sprite, isFlipped: Bool)? {
        let me = flow.profile.chef, room = flow.client?.room, friend = room.flatMap { $0.seats[1 - $0.you] }.map { Chef(wire: $0.ch) } ?? me
        func face(_ c: Chef, _ s: Sprite) -> (Sprite, Bool) { (s, !c.looks.looksRight) }
        return switch text {
        case Say.Net.friendGone: face(friend, friend.looks.wet)
        case Say.Net.meGone: face(me, me.looks.wet)
        case Say.Join.leaveMatch: face(me, me.looks.panic)
        case Say.Net.elsewhere, Say.Version.mine: face(me, me.looks.calm)
        default: answers.isEmpty ? nil : (.portholeGull, false)
        }
    }
    public override func build() {
        sheet = Sheet(self, isClosable: answers.isEmpty); addChild(sheet.node)
        signs = answers.map { a in SignButton(services.say(a.text), a.isMain ? .coral : .cream) { [weak self] in self?.sheet.close(then: a.action) } }
        signs.forEach { add($0, to: sheet.content) }
        if let head { let isGull = head.0 == .portholeGull, p = Porthole(head.0, lids: isGull ? .portholeGullBlink : nil, isFlipped: head.isFlipped, bursts: isGull); p.node.zPosition = 8; sheet.content.addChild(p.node); porthole = p; if !services.reduceMotion { p.pop(after: 0.34) } }
    }
    public override func appeared() { services.announce([services.say(text), detail.map(services.say) ?? ""].joined(separator: " ")) }
    public override func layout() {
        let g = window.grow, gap = 14 * g, sign = 54 * g, edge = 30 * g, ring = porthole == nil ? 0 : 46 * g, count = CGFloat(max(1, signs.count))
        // As wide as the signs need it, and never so wide that the sentence becomes one long line.
        let need = signs.map(\.need).max() ?? 0, wide = max(440 * g, need * sign * count + gap * (count - 1) + 2 * edge), width = min(wide + ring, window.free.width - 48 - ring)
        let inner = width - 2 * edge - ring
        words?.node.removeFromParent(); small?.node.removeFromParent()
        let w = Lettering(services.say(text), size: 24 * g, color: Palette.navy, wrap: inner), d = detail.map { Lettering(services.say($0), size: 16 * g, color: Palette.brown, face: .text, wrap: min(inner, 380 * g)) }          // clear of the beak
        let foot = signs.isEmpty ? 6 * g : gap * 1.3 + sign, height = 32 * g + w.height + (d.map { $0.height + gap } ?? 0) + foot + 26 * g
        sheet.layout(width: width, height: height)
        let x = ring / 2; var y = sheet.size.height / 2 - 30 * g
        w.node.position = CGPoint(x: x, y: y); sheet.content.addChild(w.node); words = w; y -= w.height + gap
        if let d { d.node.position = CGPoint(x: x, y: y); sheet.content.addChild(d.node) }; small = d
        // Equal boards if the longest word fits on all of them, otherwise each gets its share, so that all letters stay about the same size.
        let row = inner - gap * (count - 1), one = max(need * sign, 160 * g), needs = signs.map { $0.need * sign }, sum = max(1, needs.reduce(0, +))
        let widths = one * count <= row ? needs.map { _ in one } : needs.map { $0 * min(1.15, row / sum) }; var left = x - (widths.reduce(0, +) + gap * (count - 1)) / 2
        for (s, w) in zip(signs, widths) { s.resize(width: w, height: sign); s.position = CGPoint(x: left + w / 2, y: -sheet.size.height / 2 + 24 * g + sign / 2); left += w + gap }
        porthole?.node.setScale(0.92 * g); porthole?.node.position = CGPoint(x: -sheet.size.width / 2 + 12 * g, y: signs.isEmpty ? 0 : 8 * g)
    }
    public override func update(_ dt: Double) { sheet.update(dt); porthole?.update(dt, calm: services.reduceMotion) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { if answers.isEmpty { sheet.close() }; return true }
    /// What it asks about is over.
    public override func retire() { sheet.close() }
}

extension QuestionSheet {
    /// Development only: `question <n>` shows one of the messages of the game, for pictures and tests. The same calls as in `Flow`, without what comes after them.
    static func sample(_ n: Int) -> QuestionSheet {
        func home(_ isMain: Bool = true) -> Answer { Answer(Say.Result.home, isMain: isMain) {} }
        let all: [@MainActor () -> QuestionSheet] = [
            { QuestionSheet(Say.Net.none, detail: Say.Net.perm, [Answer(Say.Net.settings, isMain: true) {}, home(false)]) },
            { QuestionSheet(Say.Net.server, [home()]) },
            { QuestionSheet(Say.Net.elsewhere, [home()]) },
            { QuestionSheet(Say.Version.mine, [Answer(Say.Version.update, isMain: true) {}, home(false)]) },
            { QuestionSheet(Say.Join.leaveMatch, [Answer(Say.Join.stay, isMain: true) {}, Answer(Say.Join.go) {}]) },
            { QuestionSheet(Say.Net.friendGone, [Answer(Say.Net.toRoom, isMain: true) {}]) },
            { QuestionSheet(Say.Net.meGone, [Answer(Say.Net.toRoom, isMain: true) {}]) },
            { QuestionSheet(Say.Net.none, detail: Say.Net.perm, [Answer(Say.Net.retry, isMain: true) {}, Answer(Say.Net.offline) {}, Answer(Say.Net.settings) {}]) },
        ]
        return all[n % all.count]()
    }
}

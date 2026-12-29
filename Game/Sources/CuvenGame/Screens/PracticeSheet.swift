import CuvenCore
import SpriteKit

/// Three strengths of the computer, each with a cook who knows exactly how good he is, and the lesson once more.
public final class PracticeSheet: Screen {
    private static let start = Phrase("从这开始", "Start here"), next = Phrase("轮到我了！", "My turn!")
    private var sheet: Sheet!, cards: [RivalCard] = [], lesson: SignButton!
    public override var pictures: [String] { ["hud"] + Chef.allCases.flatMap { [$0.looks.calm.name, $0.looks.happy.name] } }

    /// The youngest for beginners, the surfer for everybody, the captain for the brave. Whoever I am myself is replaced by Cuven; only the captain plays against his own mirror.
    private static func rival(_ s: PracticeNetwork.Skill, me: Chef) -> Chef {
        switch s { case .easy: me == .cook ? .cuven : .cook; case .normal: me == .granny ? .cuven : .granny; case .hard: .keel }
    }
    private static func boast(_ c: Chef) -> [Phrase] {
        switch c {
        case .cook: [Phrase("我第二天上班，你第几天？", "It’s my second day. What’s yours?"), Phrase("规则我都写在手上了。", "I wrote the rules on my hand.")]
        case .cuven: [Phrase("我先替你尝一口，就一口。", "Let me taste yours first. One bite."), Phrase("要是我脚滑，算你赢。", "If I slip, you win. Deal?")]
        case .granny: [Phrase("乖，婆婆先让你三道浪。", "I’ll spare you three waves, dear."), Phrase("快点打，下午还有浪呢。", "Quick, the surf is up at three.")]
        case .keel: [Phrase("谁输了谁擦甲板。", "The loser scrubs my deck."), Phrase("赢我？分数是我打的。", "Beat me? I do the scoring here.")]
        }
    }
    /// What somebody says who has heard that you have outgrown the one before him.
    private static func dare(_ c: Chef) -> Phrase? {
        switch c {
        case .cook: nil
        case .cuven: Phrase("听说你会做？我会吃。", "You cook well? I eat well.")
        case .granny: Phrase("听说你能打？让婆婆看看。", "You’re good, I hear. Show Granny.")
        case .keel: Phrase("都说你能打。我不信。", "They say you’re good. I doubt it.")
        }
    }
    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Practice.title)); addChild(sheet.node)
        // The coral board and the flag are for whoever comes for the first time, later for the one who waits for him because he has outgrown the last one.
        // How strong the others are is told by the stars alone. In the middle there is no room for a flag, it would hide the title.
        let list: [(PracticeNetwork.Skill, Phrase)] = [(.easy, Say.Practice.easy), (.normal, Say.Practice.normal), (.hard, Say.Practice.hard)]
        let waiting = list.firstIndex { $0.0.rawValue == flow.profile.waving }, main = waiting ?? 0
        for (i, (skill, text)) in list.enumerated() {
            let c = Self.rival(skill, me: flow.profile.chef), isNext = i == waiting, says = ((isNext ? Self.dare(c) : nil) ?? Self.boast(c).randomElement()).map(services.say) ?? ""
            let card = RivalCard(i, skill, services.say(text), i == main ? .coral : .cream, c, line: says, flag: i != main ? nil : !isNext ? services.say(Self.start) : i == 1 ? nil : services.say(Self.next), isWaiting: isNext, services: services) { [weak self] in self?.flow.practise(skill, rival: c) }
            card.zPosition = CGFloat(1 + 4 * i); add(card, to: sheet.content); cards.append(card)
        }
        lesson = SignButton(services.say(Say.Practice.lesson), .cream, icon: .iconAgain) { [weak self] in self?.flow.lesson() }; add(lesson, to: sheet.content)
    }
    public override func layout() {
        let g = window.grow, edge = 24 * g, gap = 14 * g, foot = 48 * g
        // On a narrow window the cards are too slim for a name beside the porthole, but there is more height for them.
        let isTall = window.free.width < 640 * g; sheet.layout(width: 650 * g, height: (isTall ? 378 : 324) * g)
        let w = sheet.size.width, h = sheet.size.height, one = (w - 2 * edge - 2 * gap) / 3, tall = h - 32 * g - foot - 32 * g
        for (i, c) in cards.enumerated() { c.resize(one, tall, g, isTall: isTall); c.position = CGPoint(x: (CGFloat(i) - 1) * (one + gap), y: h / 2 - 32 * g - tall / 2) }
        if cards.contains(where: \.isLong) { cards.forEach { $0.lower() } }
        lesson.resize(width: 220 * g, height: foot); lesson.position = CGPoint(x: 0, y: -h / 2 + 19 * g + foot / 2)
    }
    public override func update(_ dt: Double) {
        sheet.update(dt); let calm = services.reduceMotion
        for (i, c) in cards.enumerated() where c.update(dt, calm: calm) { services.play("ui_page", volume: 0.5, rate: 0.92 + 0.07 * Double(i), pan: Double(i - 1) * 0.3) }
    }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
    public override func retire() { sheet.close() }
}

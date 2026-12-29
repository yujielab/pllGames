import CuvenCore
import SpriteKit

/// The comic in six pictures: all at once where there is room for them, on small windows two pages that are swept aside with the finger.
public final class HelpSheet: Screen {
    static let captions = [
        Phrase("一点就放肉。旗子到星星，翻面。", "Tap for a patty. Flag at the star? Flip it."),
        Phrase("按住食材，晃到正中间就松手。", "Hold a crate, let go over the middle."),
        Phrase("摇铃喂大浪，潮水冲对面！", "Ring! Feed the wave! It floods them!"),
        Phrase("好汉堡攒恶作剧。点它，送过去！", "Cook well, get pranks. Tap to send one."),
        Phrase("轮到你倒霉？赶走、擦掉、抓稳！", "Pranked? Shoo it, wipe it, hold on!"),
        Phrase("淹掉对面，到点领先也赢！", "Flood them or lead at 0:00 to win!"),
    ]
    private static let more = Phrase("下一页", "Next page"), before = Phrase("上一页", "Previous page"), show = Phrase("带我做一遍", "Show me how")
    /// Size of the letters as a part of the width of a picture, and the longest line as a multiple of the letters: Chinese sentences are short, so they get large letters and break at the comma.
    private var share: Double { services.language == .zh ? 0.095 : 0.084 }
    private var line: Double { services.language == .zh ? 10.3 : 40 }
    /// What a picture sounds like when it is touched.
    private static let voices: [(name: String, volume: Double, rate: Double)] = [("sizzle_start", 0.7, 1), ("drop_soft", 0.8, 1), ("bell", 0.6, 1), ("gull_steal", 0.6, 1), ("gull_swat", 0.7, 1), ("tide_1", 0.6, 1)]

    private var sheet: Sheet!, panels: [HelpPanel] = [], dots: [SKSpriteNode] = [], back1: IconButton!, sign: SignButton!
    private var perPage = 3, page = 0, clock = 0.0, untilNod = 2.4, nodding = 0
    /// Distance of two pages, and how far the strip lies to the left now, in points.
    private var pitch: CGFloat = 700, strip = 0.0
    /// The finger on the pictures: the one it came down on, and where the strip was then.
    private var held: HelpPanel?, grip: Double?, finger = 0
    /// The bell has been rung: seconds until the wave answers.
    private var untilBurp = 0.0
    public override var pictures: [String] { ["hud"] + Sprite.help.map(\.name) }

    public override func build() {
        sheet = Sheet(self, title: services.say(SettingsSheet.help)); addChild(sheet.node)
        panels = Self.captions.enumerated().map { HelpPanel($0.offset, services.say($0.element), after: 0.34 + 0.075 * Double($0.offset)) }
        for (i, p) in panels.enumerated() { p.node.zPosition = CGFloat(1 + i * 4); sheet.content.addChild(p.node) }
        dots = (0 ..< 2).map { let d = ($0 == 0 ? Sprite.dotOn : .dotOff).node(z: 30); sheet.content.addChild(d); return d }
        back1 = IconButton(.iconBack, size: 48, label: services.say(Self.before)) { [weak self] in self?.turn(to: 0) }; back1.zPosition = 30; back1.sound = nil; add(back1, to: sheet.content)
        sign = SignButton(services.say(Self.show), .coral) { [weak self] in self?.forward() }; sign.zPosition = 30; add(sign, to: sheet.content)
    }
    private var pages: Int { panels.count / perPage }
    private var isLast: Bool { page == pages - 1 }

    public override func layout() {
        let g = window.grow, edge = 26 * g, gap = 16 * g, foot = 50 * g, lines = 2.75
        // Room for the pictures: all six, or three.
        let W = window.free.width - 44, H = window.height - window.safe.bottom - 20 - 21 * g
        func fit(rows: Double) -> CGFloat {
            let wide = (W - 2 * edge - 2 * gap) / 3, tall = (H - 34 * g - foot - 20 * g - gap * rows) / rows
            return min(wide / 506, tall / (410 + 480 * share * lines), 0.62 * 1.1)
        }
        let six = fit(rows: 2), three = fit(rows: 1); perPage = six > three * 0.8 || six * 480 > 210 ? 6 : 3; page = min(page, pages - 1)
        let rows = CGFloat(perPage / 3); var k = perPage == 6 ? six : three, cell = CGSize.zero, tall: CGFloat = 0
        // The letters have a smallest size. Where that makes the sentences too high for the window, the pictures give way, never the board below; and where the height decides, a sentence may be wider than its picture.
        for _ in 0 ..< 4 {
            let letters = max(13, min(22, 480 * k * share)), column = max(506 * k + gap, min((W - 2 * edge + gap) / 3, 506 * k + 4 * gap))
            let text = panels.map { $0.layout(k, letters: letters, line: min(column - gap - 6 * k, line * letters)) }.max() ?? 0
            cell = CGSize(width: column, height: 410 * k + letters * 0.45 + text); tall = 34 * g + rows * cell.height + (rows - 1) * gap * 0.7 + 14 * g + foot + 20 * g
            guard tall > H + 1 else { break }
            k -= (tall - H) / (410 * rows)
        }
        sheet.layout(width: 3 * cell.width - gap + 2 * edge, height: tall)
        pitch = window.width + 40; strip = -Double(page) * pitch; panels.forEach { $0.settle(strip) }
        let top = sheet.size.height / 2 - 34 * g
        for (i, p) in panels.enumerated() {
            let row = CGFloat(i % perPage / 3), column = CGFloat(i % 3) - 1
            p.home = CGPoint(x: column * cell.width + CGFloat(i / perPage) * pitch, y: top - 205 * k - row * (cell.height + gap * 0.7))
        }
        let y = -sheet.size.height / 2 + 20 * g + foot / 2, w = 210 * g
        back1.resize(48 * min(1.2, g)); back1.position = CGPoint(x: -sheet.size.width / 2 + edge + 22 * g, y: y)
        for (i, d) in dots.enumerated() { d.position = CGPoint(x: (CGFloat(i) - 0.5) * 30 * g, y: y); d.removeAllActions(); d.setScale(0.62 * g); d.isHidden = perPage == 6 }
        sign.resize(width: w, height: foot); sign.position = CGPoint(x: perPage == 6 ? 0 : sheet.size.width / 2 - edge - w / 2, y: y)
        marks()
    }
    /// Dots, arrow and board tell which page it is.
    private func marks() {
        for (i, d) in dots.enumerated() { d.show(i == page ? .dotOn : .dotOff) }
        back1.isHidden = perPage == 6 || page == 0
        sign.set(services.say(isLast ? Self.show : Self.more), isLast ? .coral : .sea)
    }
    private func turn(to p: Int, isQuiet: Bool = false) {
        let old = page; page = max(0, min(pages - 1, p)); strip = -Double(page) * pitch
        guard page != old else { return }
        marks(); dots[page].run(.squash(0.62 * window.grow), withKey: "hop"); untilNod = 1.2; nodding = 0
        services.play("ui_page", volume: 0.8, rate: page > old ? 1 : 0.92, pan: 0)
        if page == 1 { back1.setScale(0.001); back1.run(.pop()) }
    }
    private func forward() { if isLast { flow.lesson() } else { turn(to: page + 1) } }

    public override func update(_ dt: Double) {
        sheet.update(dt); clock += dt
        if untilBurp > 0 { untilBurp -= dt; if untilBurp <= 0 { services.play("burp_big_0", volume: 0.6, rate: 1.05, pan: 0); services.feel(.burp) } }
        let calm = services.reduceMotion
        for (i, p) in panels.enumerated() where p.update(dt, strip: strip, isHeld: grip != nil, column: i % 3, calm: calm) && i < perPage {
            services.play("ui_page", volume: 0.45, rate: 0.95 + 0.05 * Double(i), pan: 0)
        }
        // One number after the other nods: this is the way to read it. After the last one the board has its turn.
        untilNod -= dt
        if untilNod <= 0, grip == nil, !calm {
            if nodding < perPage { panels[page * perPage + nodding].nod(); nodding += 1; untilNod = 0.9 } else { sign.face.run(.squash(1, amount: 0.08)); nodding = 0; untilNod = 3 }
        }
    }

    public override func touch(_ f: Finger) {
        // One finger turns the page, a second one is not asked.
        guard f.id == finger || (f.phase == .down && grip == nil) else { return }
        let p = sheet.content.convert(f.point, from: self); finger = f.id
        switch f.phase {
        case .down:
            held = panels.first { $0.isDown && abs(p.x - $0.node.position.x) < $0.half.width && abs(p.y - $0.node.position.y) < $0.half.height }; held?.press(true); grip = strip
        case .move:
            guard let grip, f.travel > 10 else { return }
            held?.press(false); held = nil
            // At the ends the strip gives way like rubber.
            let way = Double(f.point.x - f.start.x), to = grip + way, low = -Double(pages - 1) * pitch
            strip = to > 0 ? to * 0.3 : to < low ? low + (to - low) * 0.3 : to
        case .up, .cancel:
            defer { held?.press(false); held = nil; grip = nil }
            guard grip != nil else { return }
            if let held, f.phase == .up, f.travel < 14 {
                let v = Self.voices[held.number]; held.hop(calm: services.reduceMotion); if held.number == 2 { untilBurp = 0.42 }; services.play(v.name, volume: v.volume, rate: v.rate * .random(in: 0.97 ... 1.03), pan: 0); services.feel(.soft); services.announce(services.say(Self.captions[held.number])); return
            }
            let way = Double(f.point.x - f.start.x), isFar = abs(way) > 60 || (abs(way) > 20 && f.age < 0.25)
            if f.travel >= 14, isFar { turn(to: page + (way < 0 ? 1 : -1)) } else { strip = -Double(page) * pitch; sheet.touch(f) }
        }
    }
    public override func command(_ w: [String]) { if w.first == "page" { turn(to: w.count > 1 ? Int(w[1]) ?? 1 : 1) } }
    public override func back() -> Bool { sheet.close(); return true }
    public override func retire() { sheet.close() }
}

import CuvenCore
import SpriteKit

/// Four posters on the blue wall: choose my cook. A tap makes the poster swing and the cook say something; the board below confirms.
public final class RosterScreen: Screen {
    private static let title = Phrase("今天谁掌勺？", "Who's cooking today?"), choose = Phrase("选好了", "That's my chef"), mine = Phrase("我选它", "My chef"), his = Phrase("朋友选了", "Friend's chef")
    /// Order on the wall, with the tilt of each poster.
    private static let order: [(Chef, Double)] = [(.cuven, 0.031), (.cook, -0.028), (.keel, 0.024), (.granny, -0.021)]
    private var backdrop: Backdrop!, posters: [Poster] = [], head: SKNode!, done: SignButton!, home: IconButton!, bubble: Bubble?
    private let wall = SKNode()
    private var chosen = Chef.cuven, spoken: [Chef: Int] = [:], clock = 0.0, hush = 0.0, isCalm = false
    public override var music: String? { "music_title" }

    public override func build() {
        isCalm = services.reduceMotion || flow.profile.isCalm; chosen = flow.profile.chef
        backdrop = Backdrop(.roster, services: services); addChild(backdrop.node); backdrop.stage.addChild(wall)
        head = SKNode(); let word = Lettering(services.say(Self.title), size: 74, color: Palette.navy, face: .hand, maxWidth: 440); word.node.position = CGPoint(x: -8, y: 4); word.node.zPosition = 1; head.addChild(Sprite.headlineCream.node()); head.addChild(word.node); wall.addChild(head)
        for (i, (c, tilt)) in Self.order.enumerated() {
            let p = Poster(c, tilt: tilt, services: services, calm: isCalm) { [weak self] in self?.pick(c) }
            add(p, to: wall); posters.append(p); p.enter(after: 0.15 + 0.08 * Double(i)); p.isChosen = c == chosen
        }
        done = SignButton(services.say(Self.choose), width: 230, height: 60) { [weak self] in self?.finish() }; done.zPosition = 100; add(done)
        home = IconButton(.iconBack, size: 50, label: services.say(Say.back)) { [weak self] in _ = self?.back() }; home.sound = "ui_back"; home.zPosition = 100; add(home)
    }
    public override func layout() {
        backdrop.layout(window)
        let u = window.cover, f = window.free, left = (f.minX - window.width / 2) / u, right = (f.maxX - window.width / 2) / u
        let step = min(400, (right - left - 40) / 4), k = min(1, step / 344), middle = (left + right) / 2
        for (i, p) in posters.enumerated() { p.setScale(k); p.position = CGPoint(x: middle + (Double(i) - 1.5) * step + 2, y: i % 2 == 0 ? 346 : 334) }
        head.position = CGPoint(x: middle, y: 452)
        let h = max(54, 118 * u); done.resize(width: h * 4, height: h); done.position = CGPoint(x: window.width / 2 + middle * u, y: max(window.safe.bottom, 6) + h / 2 + 2)
        home.resize(50 * min(1.3, window.grow)); home.position = window.point(f.minX + 34 * window.grow, f.minY + 34 * window.grow)
        bubble?.node.removeFromParent(); bubble = nil
    }
    public override func appeared() { showStamps() }
    private func showStamps() { for p in posters { p.stamp(p.chef == chosen ? services.say(Self.mine) : nil, mine: true) } }

    private func pick(_ c: Chef) {
        if c != chosen { chosen = c; posters.forEach { $0.isChosen = $0.chef == c }; flow.pick(c); services.play("ui_stamp", volume: 0.8, rate: 1, pan: 0); showStamps() }
        guard let p = posters.first(where: { $0.chef == c }) else { return }
        p.zPosition = 5; posters.filter { $0 !== p }.forEach { $0.zPosition = 0 }; p.cheer(); speak(p)
    }
    /// One of four remarks, never the same twice in a row.
    private func speak(_ p: Poster) {
        let list = p.chef.remarks, i = spoken[p.chef].map { ($0 + 1) % list.count } ?? Int.random(in: 0 ..< list.count); spoken[p.chef] = i
        bubble?.node.removeFromParent()
        let g = min(1.35, window.grow), at = wall.convert(CGPoint(x: p.position.x + 10, y: p.position.y - 250 * p.yScale), to: self), width = 190 * g, half = width / 2 + 20 * g
        let b = Bubble(services.say(list[i]), size: 15 * g, width: width, shift: max(window.free.minX + half + 6 - at.x, min(window.free.maxX - half - 6 - at.x, 0))); b.node.position = at; b.node.zPosition = 120; addChild(b.node); b.pop(); bubble = b; hush = 3.4
    }
    public override func update(_ dt: Double) {
        clock += dt; backdrop.update(dt); posters.forEach { $0.update(dt) }
        if hush > 0 { hush -= dt; if hush <= 0 { bubble?.hide() } }
    }
    private func finish() { flow.pick(chosen); leave() }
    private func leave() { if flow.client != nil { flow.backToRoom() } else { flow.title() } }
    public override func back() -> Bool { leave(); return true }
}

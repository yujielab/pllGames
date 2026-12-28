import CuvenCore
import SpriteKit

/// Four posters on the blue wall: choose my cook. A tap makes the poster swing and the cook say something; the board below confirms.
public final class RosterScreen: Screen {
    private static let title = Phrase("今天谁掌勺？", "Who's cooking today?"), choose = Phrase("选好了", "That's my chef"), mine = Phrase("我选了", "My pick"), his = Phrase("朋友选了", "Friend's pick")
    /// Order on the wall, with the tilt of each poster.
    private static let order: [(Chef, Double)] = [(.cuven, 0.031), (.cook, -0.028), (.keel, 0.024), (.granny, -0.021)]
    private var backdrop: Backdrop!, posters: [Poster] = [], done: ArrowSign!, home: IconButton!, bubble: Bubble?, speaker: Poster?
    private let wall = SKNode(), head = SKNode()
    private var chosen = Chef.cuven, friend: Chef?, said: [Chef: Int] = [:], clock = 0.0, fall = Spring(1, frequency: 1.6, damping: 0.45)
    /// Seconds until the balloon goes, until somebody on the wall loses patience, and what is about to be said.
    private var hush = 0.0, patience = 11.0, coming: (wait: Double, poster: Poster, text: Phrase)?, knocks = (left: 0, wait: 0.0, pitch: 1.0)
    public override var music: String? { "music_title" }
    public override var pictures: [String] { ["menus", "hud"] }

    public override func build() {
        chosen = flow.profile.chef
        backdrop = Backdrop(.roster, services: services); addChild(backdrop.node); backdrop.stage.addChild(wall)
        let word = Lettering(services.say(Self.title), size: 74, color: Palette.navy, face: .hand, shadow: (Palette.hex(0xF2D6A2), CGVector(dx: 4, dy: -4)), maxWidth: 430); word.node.position = CGPoint(x: -10, y: -4); word.node.zPosition = 1; head.addChild(Sprite.headlineCream.node()); head.addChild(word.node); head.zRotation = 0.02; wall.addChild(head)
        for (i, (c, tilt)) in Self.order.enumerated() {
            let p = Poster(c, tilt: tilt, services: services, calm: services.reduceMotion) { [weak self] in self?.pick(c) }
            add(p, to: wall); posters.append(p); p.enter(after: 0.12 + 0.08 * Double(i)); p.isChosen = c == chosen
            p.landed = { [weak self] in self?.services.play("ui_page", volume: 0.55, rate: 0.85 + 0.1 * Double(i), pan: Double(i) * 0.3 - 0.45) }
        }
        done = ArrowSign(services.say(Self.choose), .init(board: .headlineCoral, nail: CGPoint(x: 0, y: 47), area: CGRect(x: -240, y: -72, width: 490, height: 142), tilt: 0.017, size: 66, room: 370, text: Palette.foam, rim: Palette.hex(0x7E1B2B), shift: -10), seed: 1, calm: services.reduceMotion) { [weak self] in self?.finish() }
        done.zPosition = 80; add(done, to: wall)
        home = IconButton(.iconBack, size: 50, label: services.say(Say.back)) { [weak self] in _ = self?.back() }; home.sound = "ui_back"; home.zPosition = 100; home.setScale(0.001); add(home)
        home.run(.sequence([.wait(forDuration: 0.7), .pop()])); done.run(.sequence([.wait(forDuration: 0.62), .call { [weak self] in self?.done.appear(push: 1.8); self?.services.play("land_1", volume: 0.5, rate: 1, pan: 0) }]))
    }
    public override func layout() {
        backdrop.layout(window)
        let u = window.cover, f = window.free, left = (f.minX - window.width / 2) / u, right = (f.maxX - window.width / 2) / u, middle = (left + right) / 2, wide = right - left
        // The board at the bottom is at least 52 points high and stays above the bar of the system; the posters take what is left.
        let k = max(1, 53 / (118 * u)), y = -540 + max(window.safe.bottom / u, 8) + 66 * k
        done.zoom = k; done.position = CGPoint(x: middle, y: y)
        let top = 354.0, size = min(1, (wide - 80) / 1376, (top - (y + 59 * k) - 6) / 742), step = 344 * size + max(0, min(84, (wide - 120 - 1376 * size) / 4))
        stack(); for (i, p) in posters.enumerated() { p.setScale(size); p.position = CGPoint(x: middle + (Double(i) - 1.5) * step + 3, y: i % 2 == 0 ? top + 4 : top - 7) }
        head.position.x = middle
        home.resize(50 * min(1.25, window.grow)); home.position = window.point(f.minX + 36 * min(1.3, window.grow), f.minY + 36 * min(1.3, window.grow))
        bubble?.node.removeFromParent(); bubble = nil
    }

    /// From left to right, the chosen one in front; every poster has ten steps of depth for itself.
    private func stack() { for (i, p) in posters.enumerated() { p.zPosition = p.isChosen ? 60 : 10 + 10 * CGFloat(i) } }

    // MARK: Choosing

    private func pick(_ c: Chef) {
        guard let p = posters.first(where: { $0.chef == c }) else { return }
        patience = 12
        if c != chosen {
            chosen = c; posters.forEach { $0.isChosen = $0.chef == c }; stack(); flow.pick(c)
            services.play("ui_stamp", volume: 0.8, rate: 1, pan: 0); showStamps()
        } else { services.play("ui_page", volume: 0.8, rate: .random(in: 0.95 ... 1.1), pan: 0) }
        p.cheer(); let list = c.remarks, i = said[c].map { ($0 + 1) % list.count } ?? Int.random(in: 0 ..< list.count); said[c] = i; say(list[i], p, after: 0.26)
    }
    private func showStamps() { for p in posters { p.stamp(p.chef == chosen ? services.say(Self.mine) : nil, mine: true) } }
    /// My friend chooses at the same time, his stamp is always up to date.
    private func watchFriend() {
        let r = flow.client?.room, seat = r.flatMap { $0.seats[1 - $0.you] }, c = pretended ?? seat.flatMap { $0.ch < 0 ? nil : Chef(wire: $0.ch) }
        guard c != friend else { return }
        friend = c; for p in posters { p.stamp(p.chef == c ? services.say(Self.his) : nil, mine: false) }
        if c != nil { services.play("ui_stamp", volume: 0.6, rate: 1.15, pan: 0.2) }
    }

    // MARK: Talking

    private func say(_ t: Phrase, _ p: Poster, after s: Double) { bubble?.hide(calm: services.reduceMotion); let old = bubble?.node; old?.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()])); bubble = nil; coming = (s, p, t) }
    private func open(_ t: Phrase, _ p: Poster) {
        let g = min(1.4, window.grow), at = p.mouth(in: self), width = 176 * g, half = Bubble.beside(width, size: 15 * g), f = window.free
        let shift = max(f.minX + half + 4 - at.x, min(f.maxX - half - 4 - at.x, (half + 7 * g) * p.side))
        let b = Bubble(services.say(t), size: 15 * g, width: width, up: false, shift: shift); b.node.position = at; b.node.zPosition = 150; addChild(b.node); b.pop(calm: services.reduceMotion)
        bubble = b; speaker = p; hush = 3.6; p.speak(); knocks = (5, 0, p.chef.voice); services.announce(services.say(t))
    }
    public override func update(_ dt: Double) {
        clock += dt; backdrop.update(dt); posters.forEach { $0.update(dt) }; done.update(dt); watchFriend(); if let bubble, let speaker { bubble.node.position = speaker.mouth(in: self) }
        fall.goal = 0; if services.reduceMotion { fall.jump(to: 0) }; fall.step(dt); head.position.y = 450 + fall.value * 330
        if clock > 0.95, clock - dt <= 0.95 { showStamps(); services.play("ui_stamp", volume: 0.5, rate: 1, pan: 0); if let p = posters.first(where: { $0.isChosen }) { say(p.chef.remarks[0], p, after: 0.6); said[p.chef] = 0 } }
        if var n = coming { n.wait -= dt; coming = n; if n.wait <= 0 { coming = nil; open(n.text, n.poster) } }
        if knocks.left > 0 { knocks.wait -= dt; if knocks.wait <= 0 { knocks.left -= 1; knocks.wait = .random(in: 0.06 ... 0.1); services.play("ui_key", volume: 0.32, rate: knocks.pitch * .random(in: 0.86 ... 1.16), pan: 0) } }
        if hush > 0 { hush -= dt; if hush <= 0 { bubble?.hide(calm: services.reduceMotion); bubble = nil } }
        patience -= dt; if patience <= 0 { patience = .random(in: 9 ... 13); if let p = posters.filter({ !$0.isChosen }).randomElement() { p.cheer(); say(p.chef.plea, p, after: 0.1) } }
    }
    private func finish() { flow.pick(chosen); leave() }
    private func leave() { if flow.client != nil { flow.backToRoom() } else { flow.title() } }
    public override func back() -> Bool { leave(); return true }
    /// Development only: pick <n> · friend <n>, as if somebody else were in the room · hurry: somebody loses patience.
    public override func command(_ w: [String]) {
        let n = w.count > 1 ? Int(w[1]) ?? 0 : 0
        switch w.first { case "pick": pick(Chef(wire: n)); case "friend": pretended = Chef(wire: n); case "hurry": patience = 0; default: break }
    }
    private var pretended: Chef?
}

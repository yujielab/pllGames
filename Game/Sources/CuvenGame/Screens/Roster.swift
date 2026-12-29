import CuvenCore
import SpriteKit

/// Four posters on the blue wall: choose my cook. A tap lifts his poster off the wall, the rays behind him turn and he says something; the board below confirms.
public final class RosterScreen: Screen {
    private static let title = Phrase("今天谁掌勺？", "Who’s cooking today?"), choose = Phrase("选好了", "That’s my chef")
    /// Order on the wall, with the tilt of each poster.
    private static let order: [(Chef, Double)] = [(.cuven, 0.031), (.cook, -0.028), (.keel, 0.024), (.granny, -0.021)]
    private var backdrop: Backdrop!, posters: [Poster] = [], done: ArrowSign!, home: IconButton!, bubble: Bubble?
    /// Whose balloon it is.
    private weak var speaker: Poster?
    private let wall = SKNode(), head = SKNode()
    /// Where the four hang from left to right. Whoever is chosen comes forward and is larger, and the others make room for him.
    private var places = [Spring](repeating: Spring(0, frequency: 2.6, damping: 0.5), count: RosterScreen.order.count)
    /// Size of the posters, how much farther than necessary they hang apart, the middle of their row, and how far everything hangs lower than usual.
    private var size = 1.0, spare = 0.0, middle = 0.0, low = 0.0
    private var chosen = Chef.cuven, friend: Chef?, said: [Chef: Int] = [:], clock = 0.0, fall = Spring(1, frequency: 1.6, damping: 0.45)
    /// Seconds until the balloon goes, until somebody on the wall loses patience, and what is about to be said.
    private var hush = 0.0, patience = 11.0, coming: (wait: Double, poster: Poster, text: Phrase, voice: Int)?
    /// Seconds until the curtain, once the cook is confirmed.
    private var leaving: Double?
    public override var music: String? { "music_title" }
    public override var pictures: [String] { Backdrop.pictures(.roster) + ["roster", "hud"] }

    public override func build() {
        chosen = flow.profile.chef
        backdrop = Backdrop(.roster, services: services); addChild(backdrop.node); backdrop.stage.addChild(wall)
        let word = Lettering(services.say(Self.title), size: 74, color: Palette.navy, face: .hand, shadow: (Palette.hex(0xF2D6A2), CGVector(dx: 4, dy: -4)), maxWidth: 430); word.node.position = CGPoint(x: -10, y: -4); word.node.zPosition = 1; head.addChild(Sprite.headlineCream.node()); head.addChild(word.node); head.zRotation = 0.02; wall.addChild(head)
        for (i, (c, tilt)) in Self.order.enumerated() {
            let p = Poster(c, tilt: tilt, services: services) { [weak self] in self?.pick(c) }
            add(p, to: wall); posters.append(p); p.enter(after: 0.12 + 0.08 * Double(i)); p.isChosen = c == chosen
            p.landed = { [weak self] in self?.services.play("ui_page", volume: 0.55, rate: 0.85 + 0.1 * Double(i), pan: Double(i) * 0.3 - 0.45) }
        }
        done = ArrowSign(services.say(Self.choose), .init(board: .headlineCoral, down: .headlineCoralDown, nail: CGPoint(x: 0, y: 47), area: CGRect(x: -240, y: -72, width: 490, height: 142), tilt: 0.017, size: 66, room: 370, text: Palette.foam, rim: Palette.coralDeep, shift: -10), seed: 1, services: services) { [weak self] in self?.finish() }
        done.zPosition = 80; add(done, to: wall)
        home = IconButton(.iconBack, size: 50, label: services.say(Say.back)) { [weak self] in _ = self?.back() }; home.sound = "ui_back"; home.zPosition = 100; home.setScale(0.001); add(home)
        home.run(.sequence([.wait(forDuration: 0.7), .pop()])); done.run(.sequence([.wait(forDuration: 0.62), .call { [weak self] in self?.done.appear(push: 1.8); self?.services.play("land_1", volume: 0.5, rate: 1, pan: 0) }]))
    }
    public override func layout() {
        backdrop.layout(window)
        let u = Double(window.cover), f = window.free
        // The board at the bottom is at least 52 points high and stays above the bar of the system; the posters take what is left.
        let k = max(1, 53 / (118 * u)), y = -540 + max(window.safe.bottom / u, 34) + 66 * k
        // Reckoned with the chosen poster, the largest one, and its shadow: it touches neither the headline nor the board below. The row fits whoever is chosen.
        let half = Double(f.width) / 2 / u - 8, need = Self.order.map { row($0.0).half }.max() ?? 1, side = 50 * min(1.25, window.grow), corner = 36 * min(1.3, window.grow)
        func hang(_ top: Double) { size = min(1, half / need, (top - (y + 59 * k) - 4) / 762); spare = max(0, min(80, (half - need * size) / 3)) }
        hang(346)
        // An iPad keeps a strip at the top for the three buttons of its window, and the round one hangs below it. If the first poster reached under that one, they all give way, and the headline with them.
        let free = Double(corner + side / 2) + 8, isUnder = window.safe.top > 0 && Double(window.width) / 2 - (need * size + 1.5 * spare) * u < Double(f.minX) + free
        low = isUnder ? max(0, 379 - (Double(window.height) / 2 - Double(f.minY) - free) / u) : 0; let top = 346 - low; hang(top)
        // It hangs in the middle of the window, also when only one side has a camera in it. There a bare edge of paper may reach a little way under it, more does not fit: then the row moves aside, and the headline and the board below with it.
        let wide = (need * size + 1.5 * spare) * u, from = Double(window.width) / 2 - wide, to = from + 2 * wide
        middle = (max(0, Double(f.minX) - 14 - from) - max(0, to - Double(f.maxX) - 14)) / u
        // In an upright window the width decides: what is left of the height is shared out above the posters, below them and below the board.
        let rest = max(0, top - (y + 59 * k) - 4 - 762 * size) / 3; done.zoom = k; done.position = CGPoint(x: middle, y: y + rest); head.position.x = middle
        stack(); arrange(); for (i, p) in posters.enumerated() { places[i].jump(to: places[i].goal); p.setScale(size); p.position = CGPoint(x: places[i].value, y: top - rest + [5, -7, -1, -9][i]) }
        home.resize(side); home.position = window.point(f.minX + corner, f.minY + corner)
        bubble?.node.removeFromParent(); bubble = nil
    }

    /// The middles of the four when `c` is chosen, and half the width of their row, at full size.
    private func row(_ c: Chef) -> (places: [Double], half: Double) {
        var x = 0.0, list = [0.0]
        for (a, b) in zip(posters, posters.dropFirst()) { x += a.distance(to: b, chosen: c); list.append(x) }
        let left = -(posters.first?.reach(c) ?? 0), right = x + (posters.last?.reach(c) ?? 0)
        return (list.map { $0 - (left + right) / 2 }, (right - left) / 2)
    }
    private func arrange() { for (i, x) in row(chosen).places.enumerated() { places[i].goal = middle + x * size + (Double(i) - 1.5) * spare } }
    /// From left to right, the chosen one in front; every poster has ten steps of depth for itself.
    private func stack() { for (i, p) in posters.enumerated() { p.zPosition = p.isChosen ? 60 : 10 + 10 * CGFloat(i) } }

    // MARK: Choosing

    private func pick(_ c: Chef) {
        guard leaving == nil, let p = posters.first(where: { $0.chef == c }) else { return }
        // Whoever cannot wait for the punch line gets it at once.
        if let b = bubble, !b.isComplete, speaker === p { p.cheer(); return b.finish() }
        patience = 12; let isNew = c != chosen
        if isNew {
            chosen = c; posters.forEach { $0.isChosen = $0.chef == c }; stack(); arrange(); flow.pick(c)
            services.play("ui_stamp", volume: 0.8, rate: 1, pan: 0); showStamps()
        } else { services.play("poke_\(Int.random(in: 0 ... 1))", volume: 0.7, rate: .random(in: 0.94 ... 1.08), pan: 0) }
        // Chosen: he shows off. Poked again: he squeaks, and has something to say about it.
        p.cheer(); if !isNew { voice(c, 3) }
        let list = c.remarks, i = said[c].map { ($0 + 1) % list.count } ?? Int.random(in: 0 ..< list.count); said[c] = i; say(list[i], p, after: isNew ? 0.26 : 0.42, voice: isNew ? 2 : 1)
    }
    private func showStamps() { for p in posters { p.stamp(p.chef == chosen ? services.say(Poster.mine) : nil, mine: true) } }
    /// My friend chooses at the same time, his stamp is always up to date.
    private func watchFriend() {
        let r = flow.client?.room, seat = r.flatMap { $0.seats[1 - $0.you] }, c = pretended ?? seat.flatMap { $0.ch < 0 ? nil : Chef(wire: $0.ch) }
        guard c != friend else { return }
        friend = c; for p in posters { p.stamp(p.chef == c ? services.say(Poster.his) : nil, mine: false) }
        if c != nil { services.play("ui_stamp", volume: 0.6, rate: 1.15, pan: 0.2) }
    }

    // MARK: Talking

    /// `voice` = 0 tongue out, 1 laughs, 2 shows off, 3 squeaks.
    private func voice(_ c: Chef, _ n: Int) { services.play("voice_\(c)_\(n)", volume: 0.9, rate: .random(in: 0.96 ... 1.05), pan: 0) }
    private func say(_ t: Phrase, _ p: Poster, after s: Double, voice: Int) { quiet(); coming = (s, p, t, voice) }
    private func quiet() { bubble?.hide(calm: services.reduceMotion); let old = bubble?.node; old?.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()])); bubble = nil }
    /// The balloon lies on the lower part of his own picture, above the labels with our stamps, and its tail goes up to his mouth.
    private func open(_ t: Phrase, _ p: Poster, voice n: Int) {
        let mouth = p.chef.posterMouth, c = p.chef, beats = services.beats(t), isJoke = beats.count > 1
        let b = Bubble(beats: beats, size: 33, width: 270, up: false, shift: -mouth.x, reach: mouth.y + 391)
        b.node.position = mouth; p.pin(b.node, z: 8); bubble = b; speaker = p; hush = isJoke ? 4.2 : 3.4; p.speak(isJoke ? 0.5 : 1.1); services.announce(services.say(t))
        // The set-up is only mumbled; his real voice comes with the punch line.
        if isJoke { b.node.run(.sequence([1.1, 0.94, 1.2, 1].flatMap { r in [SKAction.call { [weak self] in self?.services.play("ui_key", volume: 0.25, rate: r, pan: 0) }, .wait(forDuration: 0.12)] })) }
        b.pop(calm: services.reduceMotion) { [weak self, weak p] in if isJoke { p?.speak(0.45) }; self?.voice(c, n) }
    }
    public override func update(_ dt: Double) {
        clock += dt; backdrop.update(dt); posters.forEach { $0.update(dt) }; done.update(dt); watchFriend()
        for i in posters.indices { if services.reduceMotion { places[i].jump(to: places[i].goal) } else { places[i].step(dt) }; posters[i].position.x = places[i].value }
        fall.goal = 0; if services.reduceMotion { fall.jump(to: 0) }; fall.step(dt); head.position.y = 450 - low + fall.value * 330
        if clock > 0.95, clock - dt <= 0.95 { showStamps(); services.play("ui_stamp", volume: 0.5, rate: 1, pan: 0); if let p = posters.first(where: { $0.isChosen }) { say(p.chef.remarks[0], p, after: 0.6, voice: 2); said[p.chef] = 0 } }
        if let s = leaving { leaving = s - dt; if s > 0, s - dt <= 0 { leave() }; return }
        if var n = coming { n.wait -= dt; coming = n; if n.wait <= 0 { coming = nil; open(n.text, n.poster, voice: n.voice) } }
        if hush > 0 { hush -= dt; if hush <= 0 { quiet() } }
        patience -= dt; if patience <= 0 { patience = .random(in: 9 ... 13); if let p = posters.filter({ !$0.isChosen }).randomElement() { p.cheer(); say(p.chef.plea, p, after: 0.1, voice: 2) } }
    }
    /// The cook is glad, the others hang their heads, and only then the curtain comes.
    private func finish() {
        guard leaving == nil else { return }
        flow.pick(chosen); quiet(); coming = nil; leaving = services.reduceMotion ? 0.05 : 0.5; patience = 60
        for p in posters { if p.chef == chosen { p.cheer(); p.speak(0.9); voice(chosen, 1) } else { p.slump() } }
        if !services.reduceMotion { services.play("ting_0", volume: 0.25, rate: 1.25, pan: 0.3); services.play("ui_page", volume: 0.7, rate: 0.8, pan: 0) }
    }
    /// To where I came from: the practice sheet over the title, or my room if it is still open.
    private func leave() { if flow.client != nil { flow.backToRoom() } else { flow.titleWithPractice() } }
    public override func back() -> Bool { leave(); return true }
    /// Development only: pick <n> · friend <n>, as if somebody else were in the room · hurry: somebody loses patience.
    public override func command(_ w: [String]) {
        let n = w.count > 1 ? Int(w[1]) ?? 0 : 0
        switch w.first { case "pick": pick(Chef(wire: n)); case "friend": pretended = Chef(wire: n); case "hurry": patience = 0; default: break }
    }
    private var pretended: Chef?
}

import CuvenCore
import SpriteKit

/// The first picture of the game: logo, the running gag of Cuven and the gull, three signs that lead into the game.
public final class TitleScreen: Screen {
    private var backdrop: Backdrop!, chase: Chase!, post: Signpost!, logo: Logo!, gear: IconButton!, bubble: Bubble?, ticket: LastRoom?
    /// Things in front of the painting, in its units: origin = middle of the window.
    private let front = SKNode()
    private var clock = 0.0
    public override var music: String? { "music_title" }

    public override func build() {
        let calm = services.reduceMotion || flow.profile.isCalm
        backdrop = Backdrop(.title, services: services); addChild(backdrop.node); addChild(front); front.zPosition = 10
        chase = Chase(services, calm: calm); chase.node.zPosition = 2; backdrop.stage.addChild(chase.node)
        post = Signpost(services, calm: calm, screen: self, host: { [weak self] in self?.chase.depart(); self?.flow.openRoom() }, join: { [weak self] in self?.flow.askCode() }, practise: { [weak self] in self?.practise() })
        post.node.zPosition = 30; backdrop.stage.addChild(post.node); post.landed = { [weak self] in self?.thump() }
        logo = Logo(services, calm: calm); front.addChild(logo.node)
        gear = IconButton(.cog, size: 50, label: services.say(Say.Settings.title)) { [weak self] in self?.flow.settings() }; gear.zPosition = 110; add(gear); gear.setScale(0.001)
        if let code = flow.profile.lastRoom { let t = LastRoom(code, services: services) { [weak self] in self?.chase.depart(); self?.flow.visit(code) }; t.zPosition = 12; add(t); ticket = t }
        if !flow.profile.hasPlayed { let b = Bubble(services.say(Say.Title.new), size: 15 * min(1.3, window.grow), width: 200 * window.grow, up: false); b.node.zPosition = 120; addChild(b.node); bubble = b }
        logo.enter(after: 0.12); chase.enter(after: 0.45); post.enter(after: 0.75)
        gear.run(.sequence([.wait(forDuration: 1.15), .pop()]))
    }
    /// Before the first match the practice sign goes straight to the lesson.
    private func practise() { if flow.profile.hasPlayed || flow.profile.hasLearnt { flow.choosePractice() } else { chase.depart(); flow.lesson() } }

    public override func layout() {
        backdrop.layout(window)
        let u = window.cover, f = window.free, middle = CGPoint(x: window.width / 2, y: window.height / 2)
        front.position = middle; front.setScale(u)
        let left = Double(f.minX - middle.x) / u, right = Double(f.maxX - middle.x) / u
        // The smallest board is 118 units high and must be 52 points on the glass.
        let k = max(1, min(1.5, 53 / (118 * u))), x = right - 152 * k - 8 / u
        post.node.setScale(k); post.node.position = CGPoint(x: x + 14 * k, y: -452)
        let zone = left ... (x - 122 * k)
        chase.layout(zone: zone, edge: Double(-middle.x) / u ... Double(middle.x) / u)
        let boards = x - 146 * k, logoX = min(24, max((left + boards) / 2 * 0.4, left + 400), boards + 92 - 384)
        logo.node.position = CGPoint(x: logoX, y: 308)
        gear.resize(max(48, 54 * window.grow)); gear.position = window.point(f.maxX - 34 * window.grow, max(f.minY + 34 * window.grow, 40))
        ticket?.place(u, x: (left + logoX - 387) / 2, y: 190, middle: middle)
        let tip = post.below(2); bubble?.node.position = CGPoint(x: middle.x + (x + 14 * k + tip.x * k) * u, y: middle.y + (-452 + tip.y * k) * u)
    }
    /// Development only: gag <n> · ticket <code> · played · poke <x> <y> in stage units.
    public override func command(_ w: [String]) {
        switch w.first {
        case "gag": chase.begin(gag: Chase.gags[(w.count > 1 ? Int(w[1]) ?? 0 : 0) % Chase.gags.count])
        case "ticket": flow.profile.lastRoom = w.count > 1 ? w[1] : "482913"; stage.put(TitleScreen())
        case "played": flow.profile.hasPlayed = true; stage.put(TitleScreen())
        default: break
        }
    }
    private func thump() { backdrop.punch(0.5); services.play("press_1", volume: 0.6, rate: 0.8, pan: 0.4); chase.bits.puff(CGPoint(x: Double(post.node.position.x) / chase.node.xScale - 90, y: -470), 1.2, drift: -300); chase.bits.puff(CGPoint(x: Double(post.node.position.x) / chase.node.xScale + 90, y: -470), 1.2, drift: 300) }

    public override func update(_ dt: Double) {
        clock += dt; backdrop.update(dt); chase.update(dt); post.update(dt); logo.update(dt); ticket?.update(dt)
        if clock > 2.6 { bubble?.pop() }
    }
    public override func touch(_ f: Finger) {
        guard f.phase == .down else { return }
        let p = front.convert(f.point, from: self), q = logo.node.convert(f.point, from: self)
        if logo.area.contains(q) { logo.poke(at: q.x) } else { _ = chase.poke(p) }
    }
}

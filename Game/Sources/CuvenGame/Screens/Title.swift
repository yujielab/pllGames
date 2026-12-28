import CuvenCore
import SpriteKit

/// The first picture of the game: logo, the running gag of Cuven and the gull, three signs that lead into the game.
/// Newcomers find a note at the practice sign, whoever has played with a friend finds the ticket of their last room.
public final class TitleScreen: Screen {
    private var backdrop: Backdrop!, chase: Chase!, post: Signpost!, logo: Logo!, gear: IconButton!, ticket: LastRoom?, toys: Toys!
    /// The logo hangs before the painting and behind the two runners. Art units, origin = middle of the window.
    private let front = SKNode()
    public override var music: String? { "music_title" }
    public override var pictures: [String] { Backdrop.pictures(.title) + ["hud", "fx", "pranks", "faces"] }

    public override func build() {
        backdrop = Backdrop(.title, services: services); addChild(backdrop.node); addChild(front); front.zPosition = 20
        chase = Chase(services); chase.node.zPosition = 2; backdrop.stage.addChild(chase.node)
        toys = Toys(chase, services: services, in: self)
        chase.burst = { [weak self] b, p, power in if let self { toys.burst(b, at: chase.node.convert(p, to: self), power: power) } }
        chase.thud = { [weak self] x in self?.shake(at: x) }
        post = Signpost(services, isNew: !flow.profile.hasPlayed, screen: self, host: { [weak self] in self?.chase.depart(); self?.flow.openRoom() }, join: { [weak self] in self?.flow.askCode() }, practise: { [weak self] in self?.practise() })
        post.node.zPosition = 30; backdrop.stage.addChild(post.node); post.landed = { [weak self] in self?.thump() }
        logo = Logo(services); logo.node.setScale(0.93); front.addChild(logo.node)
        gear = IconButton(.cog, size: 50, label: services.say(Say.Settings.title)) { [weak self] in self?.flow.settings() }; gear.zPosition = 110; add(gear); gear.setScale(0.001)
        if let code = flow.profile.lastRoom { let t = LastRoom(code, services: services) { [weak self] in self?.chase.depart(); self?.flow.visit(code) }; t.zPosition = 24; add(t); ticket = t }
        logo.enter(after: 0.12); chase.enter(after: 0.45); post.enter(after: 0.75)
        gear.run(.sequence([.wait(forDuration: 1.15), .pop()]))
    }
    /// Before the first match the practice sign goes straight to the lesson.
    private func practise() { if flow.profile.hasPlayed || flow.profile.hasLearnt { flow.choosePractice() } else { chase.depart(); flow.lesson() } }

    public override func layout() {
        backdrop.layout(window); toys.layout(window)
        let u = window.cover, g = window.grow, f = window.free, middle = CGPoint(x: window.width / 2, y: window.height / 2)
        front.position = middle; front.setScale(u)
        let left = Double(f.minX - middle.x) / u, right = Double(f.maxX - middle.x) / u, top = Double(middle.y) / u
        // The smallest board is 118 units high and must be 52 points on the glass.
        let k = max(1, min(1.5, 53 / (118 * u))), x = right - 152 * k - 8 / u
        post.node.setScale(k); post.node.position = CGPoint(x: x + 14 * k, y: -452 - 110 * (k - 1))
        chase.layout(zone: left ... (x - 122 * k), edge: Double(-middle.x) / u ... Double(middle.x) / u)
        let boards = x - 146 * k, logoX = min(24, max((left + boards) / 2 * 0.4, left + 400), boards + 92 - 384)
        // The paper boat keeps its distance from the edge of the window, a cat's ear in the middle of the picture may not hide it either.
        logo.node.position = CGPoint(x: logoX, y: top - Double(max(14 * g, window.safe.top + 6)) / u - Logo.top * 0.93)
        gear.resize(50 * g); gear.position = window.point(f.maxX - 34 * g, f.minY + 34 * g)
        let free = (logoX - 372 - left) * u; ticket?.place(x: f.minX + free / 2, width: max(108, min(free - 22, 118 * g)), in: window)
    }
    /// Development only: gag <n> · question <n>
    public override func command(_ w: [String]) {
        switch w.first {
        case "gag": chase.begin(gag: Chase.gags[(w.count > 1 ? Int(w[1]) ?? 0 : 0) % Chase.gags.count])
        case "question": stage.present(QuestionSheet.sample(w.count > 1 ? Int(w[1]) ?? 0 : 0))
        default: break
        }
    }
    /// The big fish comes down: dust, a jolt, and every board on the post swings.
    private func shake(at x: Double) {
        let p = chase.node.convert(CGPoint(x: x, y: -452), to: self); guard p.x > -80, p.x < window.width + 80 else { return }
        toys.burst(.dust, at: p, power: 0.9); backdrop.punch(0.22); services.play("land_4", volume: 0.5, rate: .random(in: 0.75 ... 0.85), pan: Double(p.x / window.width) * 1.4 - 0.7)
        post.signs.enumerated().forEach { $1.shove($0 % 2 == 0 ? 1.1 : -1.1) }
    }
    /// The post sticks in the planks: dust on both sides, the picture gives a little.
    private func thump() {
        backdrop.punch(0.5); services.play("press_1", volume: 0.6, rate: 0.8, pan: 0.4); chase.quake()
        toys.burst(.dust, at: backdrop.stage.convert(CGPoint(x: post.node.position.x, y: post.node.position.y - 10), to: self), power: 0.8 * post.node.xScale)
    }
    public override func update(_ dt: Double) {
        backdrop.update(dt); chase.update(dt); post.update(dt); logo.update(dt); ticket?.update(dt); toys.update(dt)
    }
    public override func touch(_ f: Finger) {
        guard f.phase == .down else { return }
        let q = logo.node.convert(f.point, from: self)
        if logo.area.contains(q) { logo.poke(at: q.x) } else if !chase.poke(front.convert(f.point, from: self)) { toys.touch(at: f.point) }
    }
}

import CuvenCore
import SpriteKit

/// The first picture of the game: logo, the running gag of Cuven and the gull, three signs that lead into the game.
/// Newcomers find a yellow board below the practice sign, whoever has played with a friend finds the ticket of their last room.
public final class TitleScreen: Screen {
    private var backdrop: Backdrop!, chase: Chase!, post: Signpost!, logo: Logo!, gear: IconButton!, ticket: LastRoom?, toys: Toys!
    /// The logo hangs before the painting and behind the two runners. Art units, origin = middle of the window.
    private let front = SKNode()
    /// The big entrance belongs to the first title after the start of the app. Later the breaker of the curtain has just gone over everything: it hangs there and swings.
    private static var isFirst = true
    /// Back from the four cooks: the practice sheet hangs over the title from the first moment, as it was left.
    private let isPractising: Bool
    /// How far the wheel has left its corner to the cross of a sheet, 0 to 1.
    private var shade: Double
    public override var music: String? { "music_title" }
    public override var pictures: [String] { Backdrop.pictures(.title) + ["hud", "fx", "title_gags", "splash"] + (isPractising ? nextPictures : []) }
    public override var nextPictures: [String] { PracticeSheet().pictures }

    public init(practising: Bool = false) { isPractising = practising; shade = practising ? 1 : 0; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }

    public override func build() {
        backdrop = Backdrop(.title, services: services); addChild(backdrop.node); addChild(front); front.zPosition = 20
        chase = Chase(services); chase.node.zPosition = 2; backdrop.stage.addChild(chase.node)
        chase.guest.node.zPosition = 11; backdrop.node.addChild(chase.guest.node)          // in front of the water and the boats, behind the shop and the planks
        toys = Toys(chase, services: services, in: self)
        chase.burst = { [weak self] b, p, power in if let self { toys.burst(b, at: chase.node.convert(p, to: self), power: power) } }
        chase.thud = { [weak self] x in self?.shake(at: x) }
        post = Signpost(services, isNew: !flow.profile.hasPlayed, screen: self, host: { [weak self] in self?.flow.openRoom() }, join: { [weak self] in self?.flow.askCode() }, practise: { [weak self] in self?.practise() })
        post.node.zPosition = 30; backdrop.stage.addChild(post.node); post.landed = { [weak self] in self?.thump() }
        logo = Logo(services); front.addChild(logo.node)
        gear = IconButton(.cog, size: 50, label: services.say(Say.Settings.title)) { [weak self] in self?.flow.settings() }; gear.zPosition = 110; add(gear)
        if let code = flow.profile.lastRoom { let t = LastRoom(code, wins: flow.profile.lastWins, services: services) { [weak self] in self?.flow.visit(code) }; t.zPosition = 24; add(t); ticket = t }
        if isPractising { flow.choosePractice() }
        guard Self.isFirst else { logo.stand(); post.stand(); ticket?.stand(); chase.enter(after: 0.55); return drip() }
        Self.isFirst = false; logo.enter(after: 0.12); chase.enter(after: 0.45); post.enter(after: 0.75)
        gear.setScale(0.001); gear.run(.sequence([.wait(forDuration: 1.15), .pop()]))
    }
    /// The last drops of the breaker fall from the boards.
    private func drip() {
        guard !services.reduceMotion else { return }
        run(.sequence([.wait(forDuration: 0.24), .call { [weak self] in
            guard let self else { return }
            for s in post.signs.prefix(2) { toys.burst(.water, at: s.parent?.convert(s.position, to: self) ?? .zero, power: 0.7) }
            services.play("drop_wet", volume: 0.3, rate: 1, pan: 0.5)
        }]))
    }
    /// The curtain comes. This way it works for a link and for a friend who starts, too.
    public override func swept() { chase.scatter() }
    /// Before the first match the practice sign goes straight to the lesson.
    private func practise() { if flow.profile.hasPlayed || flow.profile.hasLearnt { flow.choosePractice() } else { flow.lesson() } }

    public override func layout() {
        backdrop.layout(window); toys.layout(window)
        let u = window.cover, g = window.grow, f = window.free, middle = CGPoint(x: window.width / 2, y: window.height / 2)
        front.position = middle; front.setScale(u)
        let left = Double(f.minX - middle.x) / u, right = Double(f.maxX - middle.x) / u, top = Double(middle.y) / u
        // An upright window has height to spare but no width: there the post stands at the far edge of the pier and is longer, and the two run in front, from the left edge to the pole.
        let isTall = window.width < 0.86 * window.height
        // The smallest board is 118 units high and must be 52 points on the glass. Where no camera keeps the red one off the edge, on an iPad, it keeps its distance by itself.
        let k = max(isTall ? 0.82 : 1, min(1.5, 53 / (118 * u))), x = right - 152 * k - (window.safe.right > 0 || window.height < 500 ? 8 : 18) / u, boards = x - 146 * k, pole = x + 14 * k
        // So much higher hang the boards in an upright window; below a ticket the golden ball stays clear of its label.
        let lift = !isTall ? 0 : ticket == nil ? 60 : max(0, min(60, 293 - Double(max(12 * g, window.safe.top + 6) + 153 * g + 14) / u))
        post.node.setScale(k); post.node.position = CGPoint(x: pole, y: isTall ? -278 : -452 - 110 * (k - 1)); post.extra = lift / k
        // The wall of the shop ends at -228, the lower boards begin 118 units to the left of the pole.
        chase.layout(zone: left ... (isTall ? pole : x - 122 * k), edge: Double(-middle.x) / u ... Double(middle.x) / u, sea: isTall ? (pole - 118 * k - 228) / 2 : nil); chase.node.zPosition = isTall ? 40 : 2
        // In a narrow window the lettering grows smaller, until its C stands free of the edge. In an upright one its ribbon ends above the tip of the red board, and beside it are only the wheel and the ticket if there is one.
        let edge = left + (isTall ? 24 : 14) / u, end = ticket == nil ? right - 24 / u : (Double(f.maxX - middle.x) - 66 * g - 124) / u
        let fit = isTall ? min(0.74, (end - edge) / 763, (boards + 12 - edge) / 694) : min(0.93, (boards + 52 - edge) / 748)
        let logoX = max(isTall ? (ticket == nil ? min(-30, boards + 12 - 316 * fit) : left) : min(24, max((left + boards) / 2 * 0.4, left + 400), boards + 92 - 384), edge + 378 * fit)
        logo.node.setScale(fit)
        // The paper boat keeps its distance from the edge of the window, a cat's ear in the middle of the picture may not hide it either.
        logo.node.position = CGPoint(x: logoX, y: top - Double(max(14 * g, window.safe.top + 6)) / u - Logo.top * fit)
        gear.resize(50 * g); gear.position = window.point(f.maxX - 34 * g, f.minY + 34 * g)
        // The ticket hangs to the left of the lettering; in a window without room there between the lettering and the wheel, with its label away from the golden ball of the post.
        let free = (logoX - 400 * fit - left) * u, a = middle.x + (logoX + 385 * fit) * u, b = f.maxX - 66 * g, isAside = free < 118
        ticket?.place(x: isAside ? (a + b) / 2 : f.minX + free / 2, width: isAside ? max(96, min(b - a - 14, 118 * g)) : max(108, min(free - 22, 118 * g)), side: isAside ? -1 : 1, in: window)
    }
    /// Development only: gag <n> · question <n> · swept (without the wave) · wins <mine> <his>, then `title`.
    public override func command(_ w: [String]) {
        switch w.first {
        case "gag": chase.begin(gag: Chase.gags[(w.count > 1 ? Int(w[1]) ?? 0 : 0) % Chase.gags.count])
        case "question": stage.present(QuestionSheet.sample(w.count > 1 ? Int(w[1]) ?? 0 : 0))
        case "swept": swept()
        case "wins": flow.profile.lastWins = w.dropFirst().compactMap { Int($0) }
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
        shade = Ease.clamp(shade + (stage.sheets.isEmpty ? -dt : dt) / 0.12); gear.alpha = 1 - shade
    }
    public override func touch(_ f: Finger) {
        guard f.phase == .down else { return }
        let q = logo.node.convert(f.point, from: self)
        if logo.area.contains(q) { logo.poke(at: q.x) } else if !chase.poke(front.convert(f.point, from: self)) { toys.touch(at: f.point) }
    }
}

public extension Flow {
    /// The title with the choice of the strength over it: there hangs the board that leads to the four cooks.
    func titleWithPractice() { stage.go { TitleScreen(practising: true) } }
}

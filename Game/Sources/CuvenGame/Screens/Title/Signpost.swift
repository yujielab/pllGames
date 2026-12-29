import CuvenCore
import SpriteKit

/// One arrow board of the signpost. It hangs on its two nails: a finger presses it flat against the post and makes it swing, the wind moves it a little.
final class ArrowSign: Button {
    /// `drop` = how far the word stands below the middle, for a board whose nails are close to it.
    struct Look { let board: Sprite, down: Sprite, nail: CGPoint, area: CGRect, tilt: Double, size: CGFloat, room: CGFloat, text: SKColor, rim: SKColor, shift: CGFloat; var drop: CGFloat = 0 }
    /// Size of the whole board; it is multiplied with the little pop when it appears.
    var zoom: CGFloat = 1 { didSet { setScale(max(0.001, pop.value) * zoom) } }
    private let hinge = SKNode(), board: SKSpriteNode, word: Lettering, look: Look, seed: Double, services: any Services
    /// Where the paint and the word go when the board is pressed; the nails stay.
    private static let sink = CGVector(dx: 5, dy: -8)
    private var angle: Spring, pop = Spring(0, frequency: 3.4, damping: 0.42), clock = 0.0
    private var calm: Bool { services.reduceMotion }

    init(_ text: String, _ look: Look, seed: Double, services: any Services, action: @escaping @MainActor () -> Void) {
        self.look = look; self.seed = seed; self.services = services; angle = Spring(look.tilt, frequency: 1.5, damping: 0.13)
        board = look.board.node(at: CGPoint(x: -look.nail.x, y: -look.nail.y))
        word = Lettering(text, size: look.size, color: look.text, face: .hand, outline: (look.rim, look.size * 0.05), shadow: (look.rim, CGVector(dx: look.size * 0.05, dy: -look.size * 0.07)), maxWidth: look.room)
        word.node.zPosition = 1
        hinge.position = look.nail; hinge.addChild(board); hinge.addChild(word.node)
        let face = SKNode(); face.addChild(hinge)
        super.init(face, area: look.area, label: text, action: action)
        place(false); setScale(0.001)
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// It hangs there, or is just about to.
    var isUp: Bool { pop.goal == 1 }
    /// Slaps onto the post or the wall and swings out.
    func appear(push: Double = 5) { pop.goal = 1; if calm { pop.jump(to: 1); setScale(zoom) } else { angle.velocity = seed > 1.5 ? -push : push } }
    /// Is simply there, and swings back from this angle.
    func stand(_ a: Double) { pop.jump(to: 1); setScale(zoom); if !calm { angle.value = look.tilt + a } }
    /// A push in radians per second, for example when the post lands or a neighbour is hit.
    func shove(_ v: Double) { if !calm { angle.velocity += v } }

    private func place(_ down: Bool) {
        board.show(down ? look.down : look.board)
        word.node.position = CGPoint(x: look.shift - look.nail.x + (down ? Self.sink.dx : 0), y: -look.nail.y - 2 - look.drop + (down ? Self.sink.dy : 0))
    }
    /// The whole board goes in at once, the side under the finger a little more; the rest is swinging.
    override func pressed(_ on: Bool) {
        place(on); guard !calm else { return }
        let side = Double(max(-1, min(1, (finger.x - look.nail.x) / (look.area.width / 2))))
        if on { angle.value -= 0.045 * side; angle.velocity -= 1.1 * side } else { angle.velocity += 0.9 * side }
    }
    func update(_ dt: Double) {
        clock += dt
        if calm { angle.jump(to: look.tilt) } else { angle.goal = look.tilt + 0.012 * sin(clock * 1.1 + seed * 2.1) + 0.008 * sin(clock * 1.9 + seed); angle.step(dt) }
        hinge.zRotation = angle.value
        if !pop.settled { pop.step(dt); setScale(max(0.001, pop.value) * zoom) }
    }
}

/// The post on the pier with the three ways into the game. It falls from the sky, sticks in the planks and trembles; the boards slap onto it one after the other.
/// Newcomers find a fourth, yellow board at the bottom. Units: art units, origin = foot of the post.
final class Signpost {
    let node = SKNode()
    let signs: [ArrowSign], note: FirstNote?
    private let pole = SKNode(), post = Sprite.post.node(), services: any Services
    /// Where the boards hang, from above, and the yellow one.
    private static let nails = [CGPoint(x: -14, y: 484), CGPoint(x: -2, y: 340), CGPoint(x: -14, y: 212)], lowest = CGPoint(x: -4, y: 95)
    /// So much longer than drawn is the pole, and so much higher hang the boards. Only plain wood is stretched, the golden ball and the rope at the foot keep their size.
    var extra = 0.0 {
        didSet {
            guard extra != oldValue else { return }
            // Only the longer pole is stretched in its middle. At its own length it is a plain picture: at a scale of exactly 1 SpriteKit draws the ends too large, and the golden ball becomes an egg.
            post.centerRect = extra == 0 ? CGRect(x: 0, y: 0, width: 1, height: 1) : CGRect(x: 0, y: 0.36, width: 1, height: 0.26); post.yScale = 1 + extra / Sprite.post.height
            note?.sign.position.y = Self.lowest.y + extra
            for (s, p) in zip(signs, Self.nails) { s.position.y = p.y + extra }
        }
    }
    private var fall = 1.0, tremble = Spring(0, frequency: 4.2, damping: 0.12), wait = 0.0, next = 0, clock = 0.0
    private var calm: Bool { services.reduceMotion }
    /// Tells when the post hits the planks.
    var landed: (@MainActor () -> Void)?

    init(_ s: any Services, isNew: Bool, screen: Screen, host: @escaping @MainActor () -> Void, join: @escaping @MainActor () -> Void, practise: @escaping @MainActor () -> Void) {
        services = s; note = isNew ? FirstNote(services: s, action: practise) : nil
        let dark = Palette.coralDeep, deep = Palette.seaDeep
        signs = [
            ArrowSign(s.say(Say.Title.host), .init(board: .postCoral, down: .postCoralDown, nail: CGPoint(x: 12, y: 49), area: CGRect(x: -140, y: -64, width: 290, height: 128), tilt: 0.052, size: 74, room: 218, text: Palette.foam, rim: dark, shift: 10), seed: 1, services: s, action: host),
            ArrowSign(s.say(Say.Title.join), .init(board: .postSea, down: .postSeaDown, nail: CGPoint(x: 12, y: 42), area: CGRect(x: -128, y: -64, width: 262, height: 124), tilt: -0.042, size: 62, room: 188, text: Palette.foam, rim: deep, shift: -8), seed: 2, services: s, action: join),
            ArrowSign(s.say(Say.Title.practice), .init(board: .postCream, down: .postCreamDown, nail: CGPoint(x: 14, y: 34), area: CGRect(x: -106, y: -66, width: 214, height: 118), tilt: 0.035, size: 50, room: 146, text: Palette.navy, rim: Palette.hex(0xFFF7E4), shift: 8), seed: 3, services: s, action: practise),
        ]
        // Whoever hears the boards instead of seeing them is told what they do.
        let spoken = [
            Phrase("约朋友。开一个房间，把房间号发给他。", "Play a friend. Opens a room, and you send the code."), Phrase("进房间。输入朋友的房间号。", "Join a room. Enter your friend’s code."),
            Phrase("练习。跟电脑打一局。", "Practice. A match against the computer."),
        ]
        for (b, t) in zip(signs, spoken) { b.label = s.say(t) }
        let own = Sprite.post; post.anchorPoint = .zero; post.position = CGPoint(x: -own.anchor.x * own.width, y: -own.anchor.y * own.height)
        pole.addChild(post); node.addChild(pole)
        for (i, p) in Self.nails.enumerated() { signs[i].position = p; signs[i].zPosition = CGFloat(3 - i); screen.add(signs[i], to: pole) }
        if let note { note.sign.position = Self.lowest; note.sign.zPosition = 4; screen.add(note.sign, to: pole); note.hopped = { [weak self] in self?.signs[2].shove(1.6) } }
        node.isHidden = true
    }
    func enter(after s: Double) { wait = s }
    /// Stands there already; the breaker has just gone over it, and the boards swing out.
    func stand() { fall = 0; next = signs.count; for (i, s) in signs.enumerated() { s.stand(i % 2 == 0 ? 0.1 : -0.1) }; note?.sign.stand(-0.12) }

    func update(_ dt: Double) {
        clock += dt
        if wait > 0 { wait -= dt; return }
        node.isHidden = false
        if fall > 0 {
            // 0.26 s from above the picture to the planks, faster and faster.
            fall = calm ? 0 : max(0, fall - dt / 0.26); pole.position.y = (1 - pow(1 - fall, 2)) * 1300
            if fall == 0 { tremble.velocity = 2.4; clock = 0; landed?(); pole.run(.squash(1, amount: calm ? 0 : 0.07)) }
            pole.alpha = 1
        }
        if fall == 0, next < signs.count, clock > 0.16 + 0.1 * Double(next) {
            signs[next].appear(); tremble.velocity += next % 2 == 0 ? 0.5 : -0.5; services.play("land_\(3 - next)", volume: 0.5, rate: 1, pan: 0.4); next += 1
            if next == signs.count { note?.sign.run(.sequence([.wait(forDuration: 0.35), .call { [weak self] in self?.note?.sign.appear(push: 4); self?.services.play("ui_page", volume: 0.5, rate: 1.3, pan: 0.4) }])) }
        }
        tremble.step(dt); pole.zRotation = calm ? 0 : tremble.value * 0.35
        signs.forEach { $0.update(dt) }; note?.update(dt, calm: calm)
    }
}

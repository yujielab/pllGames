import CuvenCore
import SpriteKit

/// The poster of one cook on the roster, made of sheets so that it can come alive: hard shadow, paper, picture with rays, the cook, his name band, two brass nails.
/// It hangs from the nails and swings when touched. The chosen one is lifted off the wall, his rays turn and his nails flash.
/// Units: art units, origin = the middle between the two nails.
final class Poster: Button {
    let chef: Chef
    /// Tells when it hangs on its nails.
    final var landed: (@MainActor () -> Void)?
    private let hang = SKNode(), shadow = Sprite.posterShadow.node(), cook: PosterCook, rays: PosterRays, nails: [SKSpriteNode], flash = Sprite.posterFlash.node(z: 7), tilt: Double, services: any Services
    private var calm: Bool { services.reduceMotion }
    private var swing: Spring, size = Spring(Poster.far, frequency: 2.6, damping: 0.4), lift = Spring(0, frequency: 2.6, damping: 0.42), stretch = Spring(0, frequency: 3.4, damping: 0.3)
    private var clock: Double, wait = 0.0, fall = 1.0, untilFlash = 1.2
    /// The nail that came out at the end, and how far the paper hangs down from the other one.
    private var lost: Int?, sag = Spring(0, frequency: 0.95, damping: 0.16)
    private let title: String
    var isChosen = false {
        didSet {
            size.goal = isChosen ? Self.near : Self.far; lift.goal = isChosen ? 1 : 0
            label = isChosen ? title + ", " + services.say(Self.mine) : title
        }
    }
    static let mine = Phrase("我选了", "My pick"), his = Phrase("朋友选了", "Friend’s")
    private static let nail = 135.0
    /// Size of the chosen poster and of the others: six percent between them.
    private static let near = 1.04, far = 0.98
    /// Half the width of the paper, and how far its lower corners hang below the nails.
    private static let half = 165.0, depth = 704.0
    /// Half the width when `c` is chosen.
    func reach(_ c: Chef) -> Double { Self.half * (c == chef ? Self.near : Self.far) }
    /// How far from this one its neighbour on the right hangs when `c` is chosen: where the two lean towards each other, the same strip of wall stays free between all of them.
    /// The shadow falls to the right and needs room, too; the chosen one throws the longer shadow and swings more.
    func distance(to next: Poster, chosen c: Chef) -> Double {
        let lean = (reach(c) * tilt - next.reach(c) * next.tilt) / Self.half
        return reach(c) + next.reach(c) + max(lean * Self.depth, -lean * 22) + (c == chef ? 34 : c == next.chef ? 30 : 24)
    }

    init(_ c: Chef, tilt: Double, services: any Services, action: @escaping @MainActor () -> Void) {
        chef = c; self.tilt = tilt; self.services = services; swing = Spring(tilt, frequency: 0.82, damping: 0.12); clock = Double(c.rawValue) * 1.7
        cook = PosterCook(c); rays = PosterRays(c); title = services.say(c.name) + ". " + services.say(c.role)
        nails = [Sprite.posterPin.node(at: CGPoint(x: -Self.nail, y: 0), z: 6), Sprite.posterPin.node(at: CGPoint(x: Self.nail, y: 2), z: 6)]
        let face = SKNode(); face.addChild(hang)
        super.init(face, area: CGRect(x: -166, y: -704, width: 330, height: 726), label: title, action: action)
        sound = nil; give = 0.03
        let (ink, rim, band): (UInt32, UInt32, Sprite) = switch c {
        case .cuven: (0x17355E, 0x111E4A, .posterBandCuven); case .keel: (0x1B4F9C, 0x0F3468, .posterBandKeel); case .granny: (0x0E5F63, 0x06494C, .posterBandGranny); case .cook: (0xA32A3C, 0x7E1B2B, .posterBandCook)
        }
        let name = Lettering(services.say(c.name), size: 66, color: Palette.foam, outline: (Palette.hex(rim), 4), shadow: (Palette.hex(rim), CGVector(dx: 4, dy: -6)), maxWidth: 268)
        let role = Lettering(services.say(c.role), size: 40, color: Palette.hex(ink), face: .hand, maxWidth: 280), story = Lettering(services.say(c.story), size: 36, color: Palette.brown, face: .text, maxWidth: 296)
        name.node.position = CGPoint(x: 0, y: -489); role.node.position = CGPoint(x: 0, y: -574); story.node.position = CGPoint(x: 0, y: -641)
        hang.addChild(shadow); hang.addChild(Sprite.posterPaper.node(z: 1)); rays.node.zPosition = 2; cook.node.zPosition = 3; hang.addChild(rays.node); hang.addChild(cook.node)
        hang.addChild(band.node(at: CGPoint(x: 0, y: -490), z: 4)); for (n, z) in [(name, 5.0), (role, 2), (story, 2)] { n.node.zPosition = z; hang.addChild(n.node) }
        nails.forEach { hang.addChild($0) }; hang.addChild(flash); flash.isHidden = true; isHidden = true
    }
    required init?(coder aDecoder: NSCoder) { nil }

    func enter(after s: Double) { wait = s }
    /// Things that belong onto this poster and swing with it: the balloon.
    func pin(_ n: SKNode, z: CGFloat) { n.zPosition = z; hang.addChild(n) }
    /// The side under the finger gives way at once.
    override func pressed(_ on: Bool) { let side = finger.x < 0 ? -1.0 : 1.0; if !calm { swing.value -= on ? 0.012 * side : 0; swing.velocity += (on ? -0.25 : 0.5) * side } }
    /// A push from the side that was touched, a hop towards the player, one wild turn of the rays.
    func cheer() { guard !calm else { return }; size.velocity = 1.1; swing.velocity += finger.x < 0 ? -0.3 : 0.3; cook.jump(); rays.whirl(); untilFlash = 0.3 }
    /// Talks for some seconds.
    func speak(_ s: Double) { cook.speak(s) }
    /// Somebody else is taken: a nail comes out, and the poster hangs its head.
    func slump() {
        guard !calm, lost == nil else { return }
        let i = Int.random(in: 0 ... 1), n = nails[i]; lost = i; sag.goal = i == 0 ? 0.13 : -0.13; sag.velocity = i == 0 ? 0.5 : -0.5
        n.run(.group([.moveBy(x: i == 0 ? -40 : 40, y: 0, duration: 0.7), .rotate(byAngle: 7, duration: 0.7), .sequence([SKAction.moveBy(x: 0, y: 46, duration: 0.14).eased(Ease.out), SKAction.moveBy(x: 0, y: -900, duration: 0.56).eased { $0 * $0 }])]))
    }

    /// A paper label with a stamp comes down on the lower edge of the picture: my choice on the left, my friend's on the right. nil = taken off again.
    func stamp(_ text: String?, mine: Bool) {
        let name = mine ? "mine" : "friend"
        guard let text else { hang.childNode(withName: name)?.run(.sequence([.group([.fadeOut(withDuration: 0.16), .scale(to: 1.25, duration: 0.16)]), .removeFromParent()])); hang.childNode(withName: name)?.name = nil; return }
        guard hang.childNode(withName: name) == nil else { return }
        let n = SKNode(), side = mine ? -1.0 : 1; n.name = name; n.zPosition = mine ? 5.6 : 5.4; n.position = CGPoint(x: 80 * side, y: -424); n.zRotation = mine ? 0.075 : -0.06
        let word = Lettering(text, size: 37, color: Palette.hex(mine ? 0xB01824 : 0x1B559A), face: .hand, maxWidth: mine ? 124 : 130); word.node.zPosition = 0.1
        n.addChild((mine ? Sprite.posterMine : .posterHis).node(scale: 0.9)); n.addChild(word.node); hang.addChild(n)
        if calm { n.alpha = 0; n.run(.fadeIn(withDuration: 0.25)); return }
        n.setScale(2.1); n.alpha = 0; n.run(.group([.fadeIn(withDuration: 0.07), .sequence([SKAction.scale(to: 0.9, duration: 0.12).eased(Ease.into), .on { [weak self] _ in self?.swing.velocity += 0.2 * side; self?.stretch.velocity += 0.5 }, SKAction.scale(to: 1, duration: 0.22) { Ease.back($0, 3) }])]))
    }
    /// Light runs over one of the two nails.
    private func shine() {
        flash.position = nails[Int.random(in: 0 ... 1)].position; flash.setScale(0.001); flash.zRotation = 0; flash.isHidden = false
        flash.run(.sequence([.group([.rotate(byAngle: 0.9, duration: 0.42), .sequence([SKAction.scale(to: 1, duration: 0.16).eased(Ease.out), SKAction.scale(to: 0.001, duration: 0.26).eased(Ease.into)])]), .hide()]), withKey: "flash")
    }
    func update(_ dt: Double) {
        if wait > 0 { wait -= dt; return }
        isHidden = false; clock += dt
        if fall > 0 {
            // Falls faster and faster onto its nails; there the paper stretches and swings out.
            fall = max(0, fall - dt / (calm ? 0.3 : 0.26)); if calm { alpha = 1 - fall }
            if fall == 0 { alpha = 1; if !calm { swing.velocity += tilt > 0 ? 0.3 : -0.3; stretch.velocity = 1.5; cook.jump(-0.8) }; landed?() }
        }
        size.step(dt); lift.step(dt); stretch.step(dt); sag.step(dt); cook.update(dt, calm: calm, isAwake: isChosen); rays.update(dt, isTurning: isChosen && fall == 0 && !calm)
        if isChosen, !calm, lost == nil { untilFlash -= dt; if untilFlash <= 0 { untilFlash = .random(in: 1.6 ... 3.4); shine() } }
        swing.goal = tilt + (calm ? 0 : (isChosen ? 0.013 : 0.006) * sin(clock * (isChosen ? 2.1 : 1.2))); swing.step(dt)
        // It turns around the middle of its nails, and around the last one as soon as the other is gone.
        let hold = lost == nil ? 0 : lost == 0 ? Self.nail : -Self.nail, a = sag.value
        hang.zRotation = swing.value + a; hang.position = CGPoint(x: hold * (1 - cos(a)), y: -hold * sin(a) + (calm ? 0 : (1 - (1 - fall) * (1 - fall)) * 1250))
        let breath = isChosen && !calm ? 0.005 * sin(clock * 3.4) : 0
        hang.xScale = size.value + breath - stretch.value * 0.3; hang.yScale = size.value + breath + stretch.value
        shadow.position = CGPoint(x: 8 + 10 * lift.value, y: -12 - 16 * lift.value)
    }
}

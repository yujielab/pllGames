import CuvenCore
import SpriteKit

/// Who will it be? A fat question mark hops about on the name plate of a friend who is not here yet. The point of the node is the upper edge of the plate.
final class RoomQuestion {
    let node = SKNode()
    private let mark = Sprite.duelQuestion.node(), shadow = Sprite.titleShadow.node(scale: 0.4)
    private var clock = 0.0
    init() { mark.zPosition = 1; shadow.alpha = 0.7; node.addChild(shadow); node.addChild(mark) }
    /// Two small hops, then he looks left and right.
    func step(_ dt: Double, calm: Bool) {
        guard !calm else { return }
        clock += dt; let t = clock.truncatingRemainder(dividingBy: 2.6), hop = t < 0.84 ? abs(sin(t / 0.42 * .pi)) : 0, land = t > 0.84 && t < 1.1 ? sin((t - 0.84) / 0.26 * .pi) : 0
        mark.position.y = CGFloat(hop) * 34; mark.yScale = CGFloat(1 + hop * 0.05 - land * 0.13); mark.xScale = CGFloat(1 - hop * 0.04 + land * 0.1)
        mark.zRotation = CGFloat(t > 1.1 ? sin((t - 1.1) / 1.5 * 2 * .pi) * 0.12 : 0); shadow.setScale(CGFloat(0.4 - hop * 0.12))
    }
}

/// A brass name plate with a small tag below it that says a few words, and a slip with the green stamp that is slammed on it when the player is ready.
final class RoomPlate {
    let plate = SKNode(), tag = SKNode(), stamp = SKNode()
    let ducks: PlateDucks
    private let board: Slices, words: Lettering, green: Lettering
    private var line: Lettering, text = ""
    private(set) var isStamped = false
    /// Widest tag in points.
    var room: CGFloat = 200 { didSet { fit() } }
    private var size: CGFloat = 13

    init(_ side: Side, services: any Services) {
        let mine = side == .me; ducks = PlateDucks(side, label: mine ? services.say(RoomWords.duck) : ""); ducks.button.position.y = 46
        board = Slices(mine ? .plateMine : .plateHis, base: CGSize(width: 190, height: 88)); plate.addChild(board)
        words = Lettering(services.say(mine ? Say.Room.me : Say.Room.friend), size: 48, color: Palette.foam, face: .hand, outline: (mine ? Palette.tealDeep : Palette.navy, 5), maxWidth: 130); words.node.zPosition = 1; words.node.position.y = 3; plate.addChild(words.node)
        board.resize(width: max(200, words.width + 100))                                                   // the word never touches the two screws. Not 190: at its own size SpriteKit draws the ends too wide
        let paper = Slices.card(width: 480, height: 196), frame = Sprite.stampReady.node(z: 1); paper.setScale(0.5)
        green = Lettering(services.say(Say.Room.ready), size: 46, color: Palette.hex(0x17783F), face: .hand, maxWidth: 176); green.node.zPosition = 2
        for n in [paper, frame, green.node] as [SKNode] { stamp.addChild(n) }; stamp.isHidden = true
        line = Lettering("", size: 13)
    }
    /// The few words below the plate. They turn over when they change.
    func say(_ s: String, size: CGFloat, atOnce: Bool = false, calm: Bool = false) {
        guard s != text || size != self.size else { return }
        let isNew = s != text; text = s; self.size = size
        if atOnce || !isNew || calm { fit() } else {
            tag.run(.sequence([SKAction.scaleY(to: 0, duration: 0.09), .call { [weak self] in self?.fit() }, SKAction.scaleY(to: 1, duration: 0.24) { Ease.back($0, 3) }]), withKey: "turn")
        }
    }
    private func fit() {
        tag.removeAllChildren()
        guard !text.isEmpty else { return }
        let l = Lettering(text, size: size, color: Palette.foam, face: .text, maxWidth: room - size * 1.6), k = size * 1.75 / 56
        let b = Slices(.tagHis, base: CGSize(width: 104, height: 56), caps: 30); b.setScale(k); b.resize(width: (l.width + size * 1.6) / k)
        l.node.zPosition = 1; tag.addChild(b); tag.addChild(l.node); line = l
    }
    /// The stamp comes down hard, or is wiped off. `scale` = its size on the screen.
    func setStamp(_ on: Bool, scale: CGFloat, tilt: CGFloat, atOnce: Bool = false, calm: Bool = false, hit: @escaping @MainActor () -> Void = {}) {
        guard on != isStamped || atOnce else { return }
        isStamped = on; stamp.removeAllActions(); stamp.zRotation = tilt; stamp.setScale(scale)
        if atOnce { stamp.isHidden = !on; stamp.alpha = 1; return }
        if on {
            stamp.isHidden = false; stamp.alpha = 0
            if calm { stamp.run(.sequence([.fadeIn(withDuration: 0.2), .call(hit)])); return }
            stamp.setScale(scale * 3.2); stamp.zRotation = tilt * 3
            stamp.run(.sequence([.group([SKAction.scale(to: scale, duration: 0.13).eased(Ease.into), .rotate(toAngle: tilt, duration: 0.13), .fadeIn(withDuration: 0.06)]), .call(hit), .squash(scale, amount: 0.16)]))
        } else { stamp.run(.sequence([.group([.fadeOut(withDuration: 0.14), .scale(to: scale * 0.7, duration: 0.14)]), .hide()])) }
    }
}

import CuvenCore
import SpriteKit

/// The yellow board for newcomers, the lowest one on the post: a button like the three above it, only that it cannot keep still. It hops until somebody tries it.
final class FirstNote {
    private static let text = Phrase("第一次来？", "New here?")
    let sign: ArrowSign
    private var untilHop = 3.0
    /// It has jumped: the board above it moves too.
    var hopped: (@MainActor () -> Void)?

    init(services s: any Services, action: @escaping @MainActor () -> Void) {
        sign = ArrowSign(s.say(Self.text), .init(board: .postSun, down: .postSunDown, nail: CGPoint(x: 0, y: 25), area: CGRect(x: -112, y: -62, width: 226, height: 108), tilt: -0.045, size: 43, room: 180, text: Palette.navy, rim: Palette.hex(0xFFF3C0), shift: 0, drop: 4), seed: 4, services: s, action: action)
        sign.label = s.say(Say.Title.new)
    }
    func update(_ dt: Double, calm: Bool) {
        sign.update(dt); guard sign.isUp, !calm else { return }
        untilHop -= dt; guard untilHop <= 0 else { return }
        untilHop = .random(in: 4.5 ... 6.5); sign.shove(1.9); sign.face.run(.squash(1, amount: 0.1)); hopped?()
    }
}

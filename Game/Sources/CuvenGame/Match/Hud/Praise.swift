import CuvenCore
import SpriteKit

/// The word over the bell when a burger has been served. In a low place its letters stay large and only the burst behind them gets flatter.
final class Praise {
    let node = SKNode()
    /// How large it has come out, and how far it reaches to the sides, up to the edge of the letters and down to the last ray.
    let scale: CGFloat, width: CGFloat, above: CGFloat, below: CGFloat
    private let plate: SKSpriteNode, letters: SKNode, flat: CGSize, tilt: CGFloat, isLimp: Bool
    private var age = 0.0
    private static let hold = 0.62, leave = 0.2

    /// `free` = where it may stand, `u` = points per art unit of the effects.
    init(_ text: String, _ look: Effects.Shout, in free: CGSize, unit u: CGFloat) {
        let d = DrawnWord.of(text), p = (d?.plate ?? .sun).pictures[0], wide = 0.95 * free.width, high = 0.93 * free.height; isLimp = look == .bad
        let size: CGSize
        if let d {
            scale = min(max(d.size * u, d.least), wide / d.picture.width, high / (1.15 * d.picture.height)); letters = d.picture.node(scale: scale, z: 1); size = CGSize(width: d.picture.width * scale, height: d.picture.height * scale)
        } else {
            let row = Lettering(text, size: min(88 * u, 0.62 * high), color: Palette.foam, outline: (Palette.ink, min(88 * u, 0.62 * high) * 0.11), maxWidth: wide); row.node.zPosition = 1; letters = SKNode(); letters.addChild(row.node)
            size = CGSize(width: row.width, height: row.height); scale = 0.3
        }
        flat = CGSize(width: min(max(scale, size.width * 1.1 / p.width), wide / p.width), height: min(scale, (2 * high - size.height) / p.height)); plate = p.node()
        above = size.height / 2; below = max(size.height, p.height * flat.height) / 2; width = max(size.width, p.width * flat.width); tilt = flat.height < 0.8 * scale ? 0.025 : 0.06
        node.addChild(plate); node.addChild(letters); step(0, isCalm: true); node.alpha = 0
    }
    /// False = it has left.
    @discardableResult func step(_ dt: Double, isCalm: Bool) -> Bool {
        age += dt; let up = Ease.clamp(age / 0.18), out = Ease.clamp((age - Self.hold) / Self.leave), beat = Double(Int(age * 12)); plate.xScale = flat.width; plate.yScale = flat.height; guard out < 1 else { return false }
        if isCalm { node.alpha = CGFloat(min(Ease.clamp(age / 0.12), 1 - out)); node.zRotation = tilt; return true }
        let pop = CGFloat(Ease.back(up, 1.2)); node.alpha = 1; node.zRotation = tilt - CGFloat(1 - Ease.out(up)) * 0.3 - CGFloat(sin(beat * 2.4) * 0.01); letters.zRotation = CGFloat(sin(beat * 1.7) * 0.02)
        if isLimp { node.xScale = max(0.01, pop); node.yScale = max(0.01, pop) * CGFloat(1 - 0.09 * Ease.ramp(age, 0.25, Self.hold)) * CGFloat(1 - 0.7 * Ease.into(out)); node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1)) } else { node.setScale(max(0.01, pop * CGFloat(1 - Ease.into(out)))) }
        return true
    }
}

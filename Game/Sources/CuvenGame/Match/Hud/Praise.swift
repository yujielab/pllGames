import CuvenCore
import SpriteKit

/// The word over the bell when a burger has been served, on its star. Nothing in it is ever pressed: for a low place there are stars that have been drawn low, and what has to be smaller gets smaller as a whole.
final class Praise {
    let node = SKNode()
    /// Points per unit of a drawn word, or the size of a written one: whoever can choose between two places takes the one in which this is larger.
    let scale: CGFloat
    /// How far it reaches from side to side, from its middle up to the edge of the letters, and down to the last ray.
    let width: CGFloat, up: CGFloat, down: CGFloat
    private let letters: SKNode, tilt: CGFloat, isLimp: Bool
    private(set) var age = 0.0
    private static let hold = 0.62, leave = 0.2
    /// So many points of the star may hide behind the slip above it. Letters that are smaller than `least` nobody can read.
    private static let tucked: CGFloat = 9, least: CGFloat = 12

    /// `free` = the place for all of it, `u` = points per art unit of the effects. nil = no word can be read in there.
    init?(_ text: String, _ look: Effects.Shout, in free: CGSize, unit u: CGFloat) {
        let wide = free.width - 4, high = free.height - 1, lean: CGFloat = high < 80 ? 0.03 : 0.06, d = DrawnWord.of(text); guard wide > 30, high > 18 else { return nil }
        let size: CGSize, top: CGFloat, one: CGFloat; isLimp = look == .bad; tilt = lean; letters = SKNode()
        if let d {
            let p = d.picture, k = min(max(d.size * u, d.least), wide / p.width, high / (1.1 * p.height + lean * p.width)); guard 0.6 * p.height * k >= Self.least else { return nil }
            one = k; letters.addChild(p.node(scale: k)); size = CGSize(width: p.width * k, height: p.height * k); top = (1 - p.anchor.y) * size.height
        } else {
            let (rows, points) = Self.rows(text, wide: 0.9 * wide, high: high, most: max(88 * u, 40)); guard points >= Self.least else { return nil }
            let l = Lettering(rows, size: points, color: Palette.foam, outline: (Palette.ink, points * 0.11)); letters.addChild(l.node); one = points; size = CGSize(width: l.width + 0.22 * points, height: l.height + 0.22 * points); top = size.height / 2
        }
        let swing = lean * size.width / 2, above = top + swing, below = size.height - top + swing
        // the star is as large as in the drawing, or as the place allows; of two shapes the one that shows more
        let drawn = d?.plate.pictures[0] ?? (look == .great ? .burstGold : Sprite.burst[1]), stars = [drawn, drawn.name == Sprite.burstMeh.name ? .praiseMeh : drawn.name == Sprite.burstGold.name ? .praiseGold : .praiseGood].map { s in
            (s, min(d == nil ? 1.5 * size.width / s.width : max(one, 1.2 * size.width / s.width), wide / s.width, (high - above) / (s.anchor.y * s.height), (above + Self.tucked) / ((1 - s.anchor.y) * s.height)))
        }
        let area = stars.map { $0.0.width * $0.0.height * $0.1 * $0.1 }, (star, k) = area[1] > 1.1 * area[0] ? stars[1] : stars[0]
        scale = one; width = max(size.width, star.width * k); up = above; down = max(below, star.anchor.y * star.height * k)
        letters.zPosition = 1; node.addChild(star.node(scale: k)); node.addChild(letters); node.alpha = 0
    }
    /// The text in one line, or in two where the letters come out clearly larger that way, and their size.
    private static func rows(_ s: String, wide: CGFloat, high: CGFloat, most: CGFloat) -> (String, CGFloat) {
        let font = Face.sign.font(for: s).name, words = s.split(separator: " ").map(String.init); func long(_ s: String) -> CGFloat { max(0.1, LetterRow.width(s, font: font, size: 100) / 100) }
        let one = min(most, wide / long(s), high / 1.3), cuts = (1 ..< max(1, words.count)).map { [words[..<$0].joined(separator: " "), words[$0...].joined(separator: " ")] }
        guard let best = cuts.min(by: { max(long($0[0]), long($0[1])) < max(long($1[0]), long($1[1])) }) else { return (s, one) }
        let two = min(most, wide / max(long(best[0]), long(best[1])), high / 2.4); return two > 1.15 * one ? (best.joined(separator: "\n"), two) : (s, one)
    }
    /// False = it has left.
    @discardableResult func step(_ dt: Double, isCalm: Bool) -> Bool {
        age += dt; let up = Ease.clamp(age / 0.18), out = Ease.clamp((age - Self.hold) / Self.leave), beat = Double(Int(age * 12)); guard out < 1 else { return false }
        if isCalm { node.alpha = CGFloat(min(Ease.clamp(age / 0.12), 1 - out)); node.zRotation = tilt; return true }
        let pop = CGFloat(Ease.back(up, 1.2)); node.alpha = 1; node.zRotation = tilt - CGFloat(1 - Ease.out(up)) * 0.3 - CGFloat(sin(beat * 2.4) * 0.01); letters.zRotation = CGFloat(sin(beat * 1.7) * 0.02); node.setScale(max(0.01, pop * CGFloat(1 - Ease.into(out))))
        // the air goes out of a bad one
        if isLimp { node.yScale *= CGFloat(1 - 0.09 * Ease.ramp(age, 0.25, Self.hold)); node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1)) }
        return true
    }
}

import CuvenCore
import SpriteKit

/// What a word stands on. It says what the word means before anybody has read it: a sun for the best, a star for praise, a limp grey puff for a poor burger,
/// a coral shield with a shaking rim when something has to be done at once, a splash for the tide.
struct WordPlate {
    /// One picture, or two that take turns.
    let pictures: [Sprite]
    /// The free field for letters, with one line and with two, and its middle. In art units.
    let one: CGSize, two: CGSize
    var middle = CGPoint.zero

    static let sun = WordPlate(pictures: [.burstGold], one: CGSize(width: 330, height: 130), two: CGSize(width: 310, height: 170))
    static let stars = [
        WordPlate(pictures: [Sprite.burst[0]], one: CGSize(width: 190, height: 94), two: CGSize(width: 166, height: 132)), WordPlate(pictures: [Sprite.burst[1]], one: CGSize(width: 296, height: 112), two: CGSize(width: 250, height: 154)),
        WordPlate(pictures: [Sprite.burst[2]], one: CGSize(width: 424, height: 132), two: CGSize(width: 350, height: 182)),
    ]
    static let puff = WordPlate(pictures: [.burstMeh], one: CGSize(width: 320, height: 110), two: CGSize(width: 290, height: 150))
    static let shield = WordPlate(pictures: Sprite.burstWarnShort, one: CGSize(width: 330, height: 120), two: CGSize(width: 290, height: 160))
    static let wideShield = WordPlate(pictures: Sprite.burstWarnLong, one: CGSize(width: 440, height: 120), two: CGSize(width: 400, height: 160))
    static let splash = WordPlate(pictures: [.burstTide], one: CGSize(width: 390, height: 120), two: CGSize(width: 360, height: 150), middle: CGPoint(x: 0, y: -20))

    /// The plates that a text of this meaning may stand on; a long sentence always gets a star.
    static func all(for l: Effects.Shout, isLong: Bool) -> [WordPlate] {
        switch l {
        case .prank: [shield, wideShield]
        case .bad: [puff]
        case .great: [sun]
        case .tide where !isLong: [splash]
        case .good, .golden, .tide: stars
        }
    }
}

/// A shouted word that an artist has drawn, with its plate and its size among the others. Whoever shouts passes the text and knows nothing about it.
struct DrawnWord {
    let picture: Sprite, plate: WordPlate
    /// Points per art unit are `size` times the unit of the window, but never less than `least`: phones are small.
    let size: CGFloat, least: CGFloat

    static func of(_ text: String) -> DrawnWord? { all[text] }
    private static let all: [String: DrawnWord] = {
        var d: [String: DrawnWord] = [:]
        func add(_ p: Phrase, _ zh: Sprite, _ en: Sprite, _ plate: WordPlate, _ size: CGFloat, _ least: CGFloat, en wide: WordPlate? = nil) {
            d[p.zh] = DrawnWord(picture: zh, plate: plate, size: size, least: least); d[p.en] = DrawnWord(picture: en, plate: wide ?? plate, size: size, least: least)
        }
        typealias M = Say.Match
        add(M.superb, .wordSuperbZh, .wordSuperbEn, .sun, 0.66, 0.3)
        add(M.amazing, .wordAmazingZh, .wordAmazingEn, .sun, 0.7, 0.32)
        add(M.watering, .wordMouthZh, .wordMouthEn, .sun, 0.74, 0.33)
        add(M.legendary, .wordLegendZh, .wordLegendEn, .sun, 0.78, 0.35); add(Phrase("鲜掉眉毛！", "Eye-popping!"), .wordLegendZh, .wordLegendEn, .sun, 0.78, 0.35)
        add(M.good, .wordGoodZh, .wordGoodEn, .stars[1], 0.52, 0.27)
        add(M.fair, .wordFairZh, .wordFairEn, .puff, 0.54, 0.32)
        add(M.oops, .wordBadZh, .wordBadEn, .puff, 0.56, 0.32)
        add(M.gull, .wordShooZh, .wordShooEn, .wideShield, 0.66, 0.34, en: .shield); add(M.ink, .wordWipeZh, .wordWipeEn, .shield, 0.66, 0.34, en: .wideShield)
        add(M.wave, .wordHoldZh, .wordHoldEn, .shield, 0.66, 0.34, en: .wideShield); add(M.fish, .wordFishZh, .wordFishEn, .wideShield, 0.66, 0.34, en: .shield)
        add(M.steady, .wordSteadyZh, .wordSteadyEn, .sun, 0.66, 0.32); add(Say.Joke.smash, .wordSmashZh, .wordSmashEn, .sun, 0.66, 0.32)
        add(M.crash, .wordCrashZh, .wordCrashEn, .sun, 0.66, 0.32)
        // somebody has just been saved, or nearly
        add(Say.Joke.phew, .wordPhewZh, .wordPhewEn, .stars[2], 0.66, 0.32); add(Say.Joke.closeOne, .wordPhewZh, .wordCloseoneEn, .stars[2], 0.66, 0.32)
        add(Say.Joke.soClose, .wordCloseZh, .wordCloseEn, .stars[1], 0.56, 0.3)
        return d
    }()
}

/// One word in the picture: its plate jumps up turned, the word follows; then both tremble like a drawing on twos.
final class ShoutedWord {
    let node = SKNode(), text: String, look: Effects.Shout, isCalm: Bool, hasRoom: Bool, half: CGSize
    private(set) var hold: Double
    /// How large the letters have come out, in points. Whoever can choose between several places takes the largest.
    let size: CGFloat
    var home = CGPoint.zero, age = 0.0, hasBurst = false
    /// Asked for its place when the window has changed. nil = it belongs to nothing in the picture.
    var spot: Effects.Spot?
    /// The whole plate stays in here, also while it swings and is larger than at rest.
    var frame = CGRect.zero
    /// At which age it has been said once more.
    private var repeated = -1.0
    var rect: CGRect { CGRect(x: home.x - half.width, y: home.y - half.height, width: 2 * half.width, height: 2 * half.height) }
    /// Everything that pops up one after the other: a drawn word is one piece, letters come one by one.
    private var letters: [(node: SKNode, place: CGPoint, size: CGFloat)] = []
    private let plate: SKSpriteNode, pictures: [Sprite], plateSize: CGSize, drop: CGFloat

    private static let best: CGFloat = 88
    /// One line of a word: its pieces and their widths at size 1.
    private struct Line { let parts: [String], widths: [CGFloat], gap: CGFloat; var width: CGFloat { max(0.1, widths.reduce(0, +) + gap * CGFloat(max(0, parts.count - 1))) } }
    /// The text in one line, and a long one also in two lines of about the same length.
    private static func lines(_ s: String) -> [[Line]] {
        let isLatin = s.allSatisfy(\.isASCII), parts = isLatin ? s.split(separator: " ").map(String.init) : s.map { $0 == "！" ? "!" : String($0) }, font = Face.sign.font(for: s).name
        let widths = parts.map { LetterRow.width($0, font: font, size: 100) / 100 + ($0 == "!" ? 0.1 : 0) }
        func line(_ r: Range<Int>) -> Line { Line(parts: Array(parts[r]), widths: Array(widths[r]), gap: isLatin ? 0.24 : 0) }
        let one = line(0 ..< parts.count), cuts = (1 ..< max(1, parts.count)).filter { parts[$0] != "!" }.map { [line(0 ..< $0), line($0 ..< parts.count)] }
        let two = cuts.min { max($0[0].width, $0[1].width) < max($1[0].width, $1[1].width) }
        return [[one]] + (one.width > 5.4 ? [two].compactMap { $0 } : [])
    }

    /// Everything is made to fit into `free`.
    init(_ s: String, _ l: Effects.Shout, hold h: Double, hasRoom r: Bool, free: CGSize, _ fx: Effects) {
        text = s; look = l; hold = h; hasRoom = r; isCalm = fx.isCalm
        if let d = DrawnWord.of(s) {
            let p = d.plate.pictures[0], w = d.picture, wide = max(p.width, w.width), high = max(p.height, w.height)
            // on a low window a broad plate leaves room beside it for the face of the big wave
            let least = l == .prank && wide > 1.5 * high && fx.window.width > fx.window.height ? min(d.least, 0.2 * fx.window.width / wide) : d.least, k = min(max(d.size * fx.unit, least), free.width / wide, free.height / high)
            size = w.height * k * 0.7; pictures = d.plate.pictures; plateSize = CGSize(width: k, height: k); half = CGSize(width: wide * k / 2, height: high * k / 2); plate = p.node(); drop = 30 * k
            let n = w.node(z: 1); letters = [(n, CGPoint(x: 0, y: d.plate.middle.y * k), k)]
        } else {
            // the smallest plate in which the letters come out about as large as in any other; in a low place it gets broader than it is drawn
            let texts = Self.lines(s), isLong = (texts[0].first?.width ?? 0) > 5.4, plans = WordPlate.all(for: l, isLong: isLong).flatMap { b in texts.map { lines in
                let p = b.pictures[0], y = min(1.15 * fx.unit, free.height / p.height), x = min(1.15 * fx.unit, free.width / p.width, 1.32 * y)
                let area = lines.count == 1 ? b.one : b.two, high = min(x, y), letters = min(area.width * x / (lines.map(\.width).max() ?? 1), area.height * high / (lines.count == 1 ? 1 : 1.9)), k = min(1, Self.best * fx.unit / letters)
                return (plate: b, x: x * k, y: high * k, size: letters * k, lines: lines)
            } }
            let most = plans.map(\.size).max() ?? 0, plan = plans.first { $0.size >= 0.92 * most } ?? plans[0], p = plan.plate.pictures[0], big = plan.size
            size = big; pictures = plan.plate.pictures; plateSize = CGSize(width: plan.x, height: plan.y); half = CGSize(width: p.width * plan.x / 2, height: p.height * plan.y / 2); plate = p.node(); drop = 30 * plan.y
            for (i, line) in plan.lines.enumerated() {
                var x = -line.width * big / 2; let y = plan.plate.middle.y * plan.y + (plan.lines.count == 1 ? 0 : big * (i == 0 ? 0.52 : -0.52))
                for (part, w) in zip(line.parts, line.widths) {
                    let row = Lettering(part, size: big, color: l == .bad ? Palette.cream : Palette.foam, outline: (Palette.ink, big * 0.11), shadow: (Palette.ink, CGVector(dx: big * 0.03, dy: -big * 0.06)))
                    row.node.zPosition = 1 + CGFloat(letters.count) * 0.1; letters.append((row.node, CGPoint(x: x + w * big / 2, y: y), 1)); x += (w + line.gap) * big
                }
            }
        }
        node.addChild(plate); for l in letters { node.addChild(l.node) }
    }

    /// Said once more while it is still there: it jumps, and stays `h` seconds longer.
    func sayAgain(for h: Double) { repeated = age; hold = max(hold, age + h) }

    /// Sets everything for the present age.
    func show() {
        let out = Ease.clamp((age - hold) / 0.3), tilt: CGFloat = look == .prank ? 0 : 0.07
        if pictures.count > 1 { plate.show(pictures[isCalm ? 0 : Int(age * 8) % pictures.count]) }
        plate.xScale = plateSize.width; plate.yScale = plateSize.height
        if isCalm {
            for l in letters { l.node.position = l.place; l.node.setScale(l.size) }
            node.zRotation = tilt; node.alpha = CGFloat(min(Ease.clamp(age / 0.15), 1 - out)); stand(at: home); return
        }
        let up = Ease.clamp(age / 0.2), beat = Double(Int(age * 12)), shake = age < hold ? 1.0 : 0, pop = CGFloat(Ease.back(up, 2.6))
        node.zRotation = tilt - CGFloat(1 - Ease.out(up)) * 0.4 - CGFloat(sin(beat * 2.4) * 0.014 * shake)
        for (i, l) in letters.enumerated() {
            let t = Ease.clamp((age - 0.05 - Double(i) * 0.04) / 0.2); l.node.setScale(max(0.001, l.size * CGFloat(Ease.back(t, 3.4))))
            l.node.zRotation = CGFloat(sin(beat * 1.7 + Double(i) * 2) * (letters.count == 1 ? 0.026 : 0.035) * shake) + (letters.count == 1 ? 0 : i % 2 == 0 ? 0.03 : -0.03)
            l.node.position = CGPoint(x: l.place.x, y: l.place.y - CGFloat(1 - Ease.out(t)) * drop)
        }
        if look == .bad {
            // the air goes out of it, then it slides away
            node.yScale = max(0.01, pop) * CGFloat(1 - 0.09 * Ease.ramp(age, 0.25, hold)); node.xScale = max(0.01, pop) * CGFloat(1 + 0.03 * Ease.ramp(age, 0.25, hold))
            node.zRotation -= CGFloat(out) * 0.4; node.alpha = CGFloat(1 - Ease.ramp(out, 0.5, 1)); stand(at: CGPoint(x: home.x, y: home.y - CGFloat(out * out) * 120), sinks: out > 0)
        } else { node.setScale(max(0.01, (repeated < 0 ? 1 : 1 + 0.2 * CGFloat(1 - Ease.ramp(age, repeated, repeated + 0.15))) * pop * CGFloat(out < 0.35 ? 1 + 0.14 * Ease.out(out / 0.35) : 1.14 * (1 - Ease.into(Ease.ramp(out, 0.35, 0.9)))))); stand(at: home) }
    }
    /// Goes to `p`, or as near to it as the plate has room there. `sinks` = it may leave the frame at the bottom.
    private func stand(at p: CGPoint, sinks: Bool = false) {
        let c = abs(cos(node.zRotation)), s = abs(sin(node.zRotation)), x = min(frame.width / 2, node.xScale * (half.width * c + half.height * s)), y = min(frame.height / 2, node.yScale * (half.height * c + half.width * s))
        node.position = CGPoint(x: min(max(p.x, frame.minX + x), frame.maxX - x), y: min(sinks ? p.y : max(p.y, frame.minY + y), frame.maxY - y))
    }
}

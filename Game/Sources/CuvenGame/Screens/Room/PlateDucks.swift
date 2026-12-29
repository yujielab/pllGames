import SpriteKit

/// The lucky ducks that a player takes along into the next match sit on his name plate, so that a win with their help is told honestly. Those he could have but does not want only look out from behind it.
/// A tap on one of those brings it up, a tap on one that sits there sends it back. Units of the plate; the button stands in the middle of its upper edge.
final class PlateDucks {
    private final class Duck {
        let node = Sprite.duck[0].node(), place: CGFloat
        /// 0 = behind the plate, 1 = on top of it.
        var up: Spring, quack = 0.0
        init(_ x: CGFloat, isUp: Bool) { place = x; up = Spring(isUp ? 1 : 0, frequency: 2.4, damping: 0.42); up.goal = isUp ? 1 : 0; node.isHidden = true }
    }
    private(set) var button: Button!
    /// So many shall come along.
    var chosen: @MainActor (Int) -> Void = { _ in }
    var quacked: @MainActor () -> Void = {}
    /// The arrows lie on the ends of the plate: a finger hits the ducks only above them.
    var isNarrow = false { didSet { fit() } }
    private let face = SKNode(), side: CGFloat
    private var ducks: [Duck] = [], worn = 0, clock = 0.0

    /// They sit on the outer half of the plate, the stamp needs the inner one.
    init(_ s: Side, label: String) {
        side = s == .me ? -1 : 1
        button = Button(face, area: .zero, label: label) { [weak self] in self?.tap() }; button.sound = nil; button.give = 0; button.isHidden = true; button.isListening = false
    }
    func show(worn w: Int, pond: Int) {
        let all = max(w, pond); worn = w
        while ducks.count > all { let d = ducks.removeLast(); d.node.run(.sequence([.group([.moveBy(x: 0, y: -40, duration: 0.2), .fadeOut(withDuration: 0.2)]), .removeFromParent()])) }
        while ducks.count < all { let d = Duck(side * (64 - CGFloat(ducks.count) * 45), isUp: ducks.count < w); ducks.append(d); face.addChild(d.node) }
        for (i, d) in ducks.enumerated() { d.up.goal = i < w ? 1 : 0 }
        button.isHidden = all == 0; button.isListening = all > 0; fit()
    }
    /// From the outer end of the plate, with a gap to the arrow beside it, to a little behind the last duck.
    private func fit() {
        let width = max(104, 56 + CGFloat(ducks.count - 1) * 45), low: CGFloat = isNarrow ? 20 : -34
        button.area = CGRect(x: side < 0 ? -80 : 80 - width, y: low, width: width, height: isNarrow ? 88 : 116)
    }
    private func tap() {
        guard let i = ducks.indices.min(by: { abs(ducks[$0].place - button.finger.x) < abs(ducks[$1].place - button.finger.x) }) else { return }
        ducks[i].quack = 0.4; ducks[i].up.velocity += 3; quacked(); chosen(i < worn ? worn - 1 : worn + 1)
    }
    func step(_ dt: Double, calm: Bool) {
        clock += dt
        for (i, d) in ducks.enumerated() {
            if calm { d.up.jump(to: d.up.goal) } else { d.up.step(dt) }
            d.quack -= dt; let h = CGFloat(d.up.value), isShut = (clock + Double(i) * 1.3).truncatingRemainder(dividingBy: 3.7) < 0.14, k = 0.56 * (1 + min(0.12, abs(CGFloat(d.up.velocity)) * 0.012))
            d.node.isHidden = false; d.node.show(Sprite.duck[d.quack > 0 ? 1 : isShut ? 2 : 0]); d.node.zPosition = h > 0.55 ? 3 - CGFloat(i) * 0.1 : -0.5
            d.node.position = CGPoint(x: d.place, y: -25 + 22 * h); d.node.xScale = -side * (1.12 - k); d.node.yScale = k; d.node.zRotation = calm ? 0 : CGFloat(sin(clock * 2.1 + Double(i))) * 0.06
        }
    }
}

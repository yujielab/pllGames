import CuvenCore
import SpriteKit

/// My friend has the lesson first: a burger grows on the barrel, one layer after the other, as far as he has come. When he is done, the lid falls on it.
/// Art units of the stage, origin = where the bun stands.
final class LessonBurger {
    let node = SKNode()
    /// A layer lies on the burger; true = it was the lid.
    var landed: @MainActor (Bool) -> Void = { _ in }
    private static let foods: [Food] = [.patty, .cheddar, .lettuce, .tomato, .onion, .patty, .cheddar]
    private var layers: [SKSpriteNode] = [], height: CGFloat = 0, fall: Faller?, squash = Spring(1, frequency: 4.2, damping: 0.36), isClosed = false, isGone = false
    init() { node.setScale(Self.size); node.isHidden = true }
    private static let size: CGFloat = 1.14
    /// They belong to the kitchen; the room asks for them only when somebody learns.
    private static let pictures = foods.map { $0.layer() } + foods.compactMap(\.edge) + [.layerBunBottom, .layerBunBottomEdge, .layerBunTop, .layerBunTopEdge]
    private var isAsked = false, isLoaded = false
    var isThere: Bool { !layers.isEmpty }

    /// `part` = how much of the lesson he has behind him, 0 to 1; nil = he is done with it or has none.
    func step(_ dt: Double, part: Double?, calm: Bool) {
        if part == nil, isGone || layers.isEmpty { isGone = false; return }
        guard isLoaded else { if !isAsked { isAsked = true; Textures.shared.prepare(Self.pictures.map(\.name)) { [weak self] in self?.isLoaded = true } }; return }
        guard !isGone else { return }
        squash.goal = 1; if calm { squash.jump(to: 1) } else { squash.step(dt) }
        node.yScale = Self.size * CGFloat(squash.value); node.xScale = Self.size * CGFloat(2 - squash.value); node.isHidden = false
        if var f = fall, let top = layers.last {
            let isDown = f.step(dt) || calm; top.position.y = height + CGFloat(calm ? 0 : f.height); fall = isDown ? nil : f; guard isDown else { return }
            squash.velocity -= isClosed ? 3.4 : 2.2; height += layers.count == 1 ? 58 : CGFloat(Self.foods[layers.count - 2 < Self.foods.count ? layers.count - 2 : 0].height()); landed(isClosed)
        } else if !isClosed {
            guard let p = part else { return add(.layerBunTop, .layerBunTopEdge, isLid: true) }
            if layers.isEmpty { add(.layerBunBottom, .layerBunBottomEdge) } else if layers.count <= min(Self.foods.count, Int(p * Double(Self.foods.count) + 0.01)) { let f = Self.foods[layers.count - 1]; add(f.layer(), f.edge) }
        }
    }
    private func add(_ s: Sprite, _ edge: Sprite?, isLid: Bool = false) {
        let n = s.node(z: 1 + CGFloat(layers.count) * 0.1); if let edge { n.addChild(edge.node(z: 0.5 - n.zPosition)) }
        n.position = CGPoint(x: layers.isEmpty || isLid ? 0 : CGFloat(layers.count % 3 - 1) * 7, y: height + 560); node.addChild(n); layers.append(n); fall = Faller(560, gravity: 3400, bounce: 0); isClosed = isLid
    }
    /// Somebody takes the whole burger: all layers in one node of this size, and the barrel is empty for the rest of the lesson.
    func handOver() -> SKNode? {
        guard isThere else { return nil }
        let all = SKNode(); all.setScale(Self.size); if let last = layers.last, fall != nil { last.position.y = height }
        for l in layers { l.removeFromParent(); all.addChild(l) }
        layers = []; clear(); isGone = true; return all
    }
    /// The big burger stands here from now on, or he has gone.
    func clear() { layers.forEach { $0.removeFromParent() }; layers = []; height = 0; fall = nil; isClosed = false; node.isHidden = true }
}

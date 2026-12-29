import CuvenCore
import SpriteKit

extension Food {
    /// Flat and easy to tell apart, for the order ticket.
    var mini: Sprite {
        switch self {
        case .lettuce: .miniLettuce
        case .tomato: .miniTomato
        case .onion: .miniOnion
        case .pickles: .miniPickles
        case .cheddar: .miniCheddar
        case .egg: .miniEgg
        case .ketchup: .miniKetchup
        case .house: .miniHouse
        case .mustard: .miniMustard
        case .patty: .miniPatty
        }
    }
    /// The same line as a pale print: it lies on the bun already.
    var done: Sprite {
        switch self {
        case .lettuce: .doneLettuce
        case .tomato: .doneTomato
        case .onion: .doneOnion
        case .pickles: .donePickles
        case .cheddar: .doneCheddar
        case .egg: .doneEgg
        case .ketchup: .doneKetchup
        case .house: .doneHouse
        case .mustard: .doneMustard
        case .patty: .donePatty
        }
    }
}

/// One line of an order: the picture of a layer and the crayon mark beside it. The line that comes next is large and in full colour, one that is done is only a pale print, so that the eye finds its way in an instant.
final class OrderRow {
    let food: SKSpriteNode, mark = Sprite.markGood.node(z: 5)
    private(set) var state: Kitchen.Mark?, isDone = false, at = CGPoint.zero
    var isNext = false
    private let z: CGFloat, look: (new: Sprite, done: Sprite)
    private var pop = Spring(0, frequency: 4, damping: 0.32), grow = Spring(1, frequency: 3.4, damping: 0.34), wide: CGFloat = 1, tall: CGFloat = 1, markSize: CGFloat = 1, isPlaced = false
    /// Seconds that are left of its cry "I am missing!".
    private var cry = 0.0

    init(_ new: Sprite, _ done: Sprite, _ i: Int) { look = (new, done); z = 1 + CGFloat(i) * 0.1; food = new.node(z: z); mark.isHidden = true }

    /// `wide`, `tall` = points per unit of the picture.
    func place(_ p: CGPoint, wide w: CGFloat, tall t: CGFloat, markAt m: CGPoint, markSize s: CGFloat) { at = p; wide = w; tall = t; mark.position = m; markSize = s; isPlaced = false }
    /// `done` = this layer lies on the bun, `m` = how well. true when the mark is new.
    func set(_ m: Kitchen.Mark?, done: Bool) -> Bool {
        if done != isDone { isDone = done; food.show(done ? look.done : look.new); if done { grow.velocity -= 7 } }
        guard m != state else { return false }
        let old = state; state = m; guard let m else { return false }
        mark.show(m.picture); mark.zRotation = m == .gold ? 0.06 : .random(in: -0.09 ... 0.09); pop.value = old == nil ? 0.15 : 0.6; pop.velocity = m == .gold ? 22 : 16; return true
    }
    func cheer() { pop.velocity += 13 }
    func miss() { cry = 1.7 }

    func update(_ dt: Double, time: Double, isCalm: Bool) {
        pop.goal = state == nil ? 0 : 1; grow.goal = isNext ? 1.2 : 1; cry = max(0, cry - dt)
        if isCalm { pop.jump(to: pop.goal); grow.jump(to: grow.goal) } else { pop.step(dt); grow.step(dt) }
        let s = CGFloat(max(0, pop.value)); mark.isHidden = s < 0.03; if !mark.isHidden { mark.setScale(markSize * s) }
        if isPlaced, pop.settled, grow.settled, !isNext, cry == 0 { return }
        // three jumps out of the paper when it was forgotten, a small hop now and then while it waits for its turn
        let j = cry > 0 ? CGFloat(abs(sin((1.7 - cry) / 1.7 * 3 * .pi))) : 0, k = (time / 1.3).truncatingRemainder(dividingBy: 1), hop = isNext && !isCalm && cry == 0 ? CGFloat(k < 0.22 ? sin(.pi * k / 0.22) : 0) : 0, g = CGFloat(grow.value) * (1 + 0.25 * j)
        food.xScale = wide * g * (1 - 0.03 * hop); food.yScale = tall * g * (1 + 0.05 * hop); food.zRotation = 0.1 * j * (Int(cry * 1.76) % 2 == 0 ? 1 : -1)
        food.position = CGPoint(x: at.x, y: at.y + 4.5 * hop * wide); food.zPosition = z + (isNext || j > 0.02 ? 2 : 0); isPlaced = true
    }
}

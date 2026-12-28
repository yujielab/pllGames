import CuvenCore
import SpriteKit

/// The board with the burger that grows on it. The tower bends and bounces like a stack of springs.
final class BurgerView {
    let node = SKNode()
    /// Width of a bun in art units: offsets of the rules are percent of it.
    static let width = 268.0
    private final class Floor {
        let sprite: SKSpriteNode, food: Food?, height: Double, x: Double
        var squash = Spring(1, frequency: 4.6, damping: 0.34), y = 0.0
        init(_ s: Sprite, _ food: Food?, height: Double, x: Double) { sprite = s.node(); self.food = food; self.height = height; self.x = x }
    }
    private let board = Sprite.board.node(), tower = SKNode()
    private var floors: [Floor] = [], lid: Floor?
    private var sway = Spring(0, frequency: 2.6, damping: 0.16), snake = Spring(0, frequency: 5.2, damping: 0.14), size = Spring(1, frequency: 2, damping: 0.9), slide = Spring(0, frequency: 2.4, damping: 0.5)
    private var side: CGFloat = 1, ceiling = 400.0

    init() { node.addChild(board); node.addChild(tower); tower.zPosition = 1; bake() }
    func layout(_ p: KitchenPlan, _ box: Box) { node.position = p.board.at; node.setScale(p.board.unit); side = p.side; ceiling = box.h / Double(p.board.unit) }

    /// Top of the stack in art units above the board.
    var top: Double { (floors.last.map { $0.y + $0.height } ?? 0) * size.value }

    // MARK: Things that happen

    /// An empty board with the lower half of a bun.
    func bake() {
        tower.removeAllChildren(); floors = []; lid = nil
        let b = Floor(.layerBunBottom, nil, height: 36, x: 0); floors = [b]; tower.addChild(b.sprite)
    }
    func arrive() { bake(); slide.value = 420 * Double(-side); slide.goal = 0; slide.velocity = 0 }
    func add(_ l: Kitchen.Layer) {
        let f = Floor(l.food.layer(l.beef?.look), l.food, height: l.food.height(l.beef?.look), x: l.offset / 100 * Self.width)
        floors.append(f); f.sprite.zPosition = CGFloat(floors.count) * 0.1; tower.addChild(f.sprite); bump(1, push: l.offset / 34)
    }
    func removeTop() { guard floors.count > 1 else { return }; floors.removeLast().sprite.removeFromParent(); bump(-0.4, push: 0.2); if lid != nil { lid?.sprite.removeFromParent(); lid = nil } }
    func close() {
        guard lid == nil else { return }
        let f = Floor(.layerBunTop, nil, height: 92, x: (floors.last?.x ?? 0) * 0.5); f.sprite.zPosition = 5; tower.addChild(f.sprite); lid = f; bump(1.2, push: 0)
    }
    /// Something lands on the tower: every floor gives way, the upper ones first and most.
    func bump(_ power: Double, push: Double) {
        for (i, f) in floors.enumerated() { let depth = Double(floors.count - 1 - i); f.squash.velocity -= 5.5 * power * exp(-depth * 0.3) }
        lid?.squash.velocity -= 5 * power
        sway.velocity += push * 1.2; snake.velocity += push * 1.6 + 0.6 * power
    }

    // MARK: Every frame

    func update(_ dt: Double, _ k: Kitchen) {
        sway.step(dt); snake.step(dt); slide.step(dt)
        while floors.count - 1 < k.layers.count { add(k.layers[floors.count - 1]) }
        while floors.count - 1 > k.layers.count { removeTop() }
        let high = floors.reduce(0) { $0 + $1.height } + 122
        size.goal = min(1, ceiling / high); size.step(dt)
        sway.goal = floors.isEmpty ? 0 : floors.map(\.x).reduce(0, +) / Double(floors.count) / 268 * 1.2
        var y = 0.0; let all = floors + (lid.map { [$0] } ?? []), h = max(1, high)
        for f in all {
            f.squash.step(dt); let q = max(0.55, min(1.35, f.squash.value)), s = y / h
            f.y = y; f.sprite.position = CGPoint(x: f.x + (sway.value * s * s * 60 + snake.value * sin(s * 5) * 16), y: y)
            f.sprite.zRotation = -(sway.value * 2 * s * 60 + snake.value * 5 * cos(s * 5) * 16) / h; f.sprite.yScale = q; f.sprite.xScale = 1 + (1 - q) * 0.45
            y += f.height * q
        }
        tower.setScale(size.value); tower.position.x = slide.value; board.position.x = slide.value
    }
}

extension Food {
    /// Picture in the stack.
    func layer(_ look: Kitchen.Look? = nil) -> Sprite {
        switch self {
        case .lettuce: .layerLettuce
        case .tomato: .layerTomato
        case .onion: .layerOnion
        case .pickles: .layerPickles
        case .cheddar: .layerCheddar
        case .egg: .layerEgg
        case .ketchup: .layerKetchup
        case .house: .layerHouse
        case .mustard: .layerMustard
        case .patty: look == .pale ? .layerPattyPale : look == .dark ? .layerPattyDark : .layerPatty
        }
    }
    /// How much higher the stack is with this on it, art units.
    func height(_ look: Kitchen.Look? = nil) -> Double {
        switch self {
        case .lettuce, .tomato: 20
        case .onion, .pickles: 14
        case .cheddar: 9
        case .egg: 12
        case .ketchup, .house, .mustard: 5
        case .patty: look == .dark ? 38 : 40
        }
    }
    /// Picture on the crane.
    func load(_ look: Kitchen.Look? = nil) -> Sprite {
        switch self {
        case .lettuce: .loadLettuce
        case .tomato: .loadTomato
        case .onion: .loadOnion
        case .pickles: .loadPickles
        case .cheddar: .loadCheddar
        case .egg: .loadEgg
        case .ketchup: .loadKetchup
        case .house: .loadHouse
        case .mustard: .loadMustard
        case .patty: look == .pale ? .loadPattyPale : look == .dark ? .loadPattyDark : .loadPatty
        }
    }
}

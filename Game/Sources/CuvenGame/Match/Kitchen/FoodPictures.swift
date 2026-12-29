import CuvenCore
import SpriteKit

/// Which pictures belong to a food, and how thick it is.
extension Food {
    /// In the stack, seen from the side.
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
    /// The black outline of `layer`. It belongs below everything else in a stack. Sauces lie inside the outline of the others and have none.
    var edge: Sprite? {
        switch self {
        case .lettuce: .layerLettuceEdge
        case .tomato: .layerTomatoEdge
        case .onion: .layerOnionEdge
        case .pickles: .layerPicklesEdge
        case .cheddar: .layerCheddarEdge
        case .egg: .layerEggEdge
        case .patty: .layerPattyEdge
        case .ketchup, .house, .mustard: nil
        }
    }
    /// One layer on its own, with its outline.
    func loose(_ look: Kitchen.Look? = nil, scale: CGFloat = 1) -> SKSpriteNode {
        let n = layer(look).node(scale: scale); if let edge { n.addChild(edge.node(z: -0.05)) }; return n
    }
    /// How much higher the stack is with this on it, art units.
    func height(_ look: Kitchen.Look? = nil) -> Double {
        switch self {
        case .lettuce, .tomato, .onion, .pickles: 20
        case .cheddar, .ketchup: 9
        case .egg: 14
        case .house, .mustard: 10
        case .patty: look == .dark ? 38 : 40
        }
    }
    /// A line of sauce that is not finished: a tenth longer with every picture, beginning at the right end. nil = nothing to be seen yet.
    func line(_ amount: Double) -> Sprite? {
        let i = Int(amount * 10 + 0.001), list = self == .house ? Sprite.sauceHouse : self == .mustard ? Sprite.sauceMustard : Sprite.sauceKetchup
        return i >= 10 ? layer() : i < 1 ? nil : list[i - 1]
    }
    /// Sauce between the nozzle and the burger, 62 units long.
    var stream: [Sprite] { self == .house ? Sprite.squirtHouse : self == .mustard ? Sprite.squirtMustard : Sprite.squirtKetchup }
    /// On the hook of the crane.
    var load: Sprite {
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
        case .patty: .loadPatty
        }
    }
    /// Falling like a leaf; the last picture lies flat.
    var falls: [Sprite] {
        switch self {
        case .lettuce: Sprite.fallLettuce
        case .tomato: Sprite.fallTomato
        case .onion: Sprite.fallOnion
        case .pickles: Sprite.fallPickles
        case .cheddar: Sprite.fallCheddar
        case .egg: Sprite.fallEgg
        default: Sprite.fallPatty
        }
    }
    /// Crate or bottle: at rest, and in the moment it is hit.
    var crate: (calm: Sprite, hit: Sprite) {
        switch self {
        case .lettuce: (.crateLettuce, .crateLettuceOn)
        case .tomato: (.crateTomato, .crateTomatoOn)
        case .onion: (.crateOnion, .crateOnionOn)
        case .pickles: (.cratePickles, .cratePicklesOn)
        case .cheddar: (.crateCheddar, .crateCheddarOn)
        case .egg, .patty: (.crateEgg, .crateEggOn)
        case .ketchup: (.bottleKetchup, .bottleKetchupOn)
        case .house: (.bottleHouse, .bottleHouseOn)
        case .mustard: (.bottleMustard, .bottleMustardOn)
        }
    }
    /// What it sounds like when it lands.
    var thud: String {
        switch self {
        case .lettuce: "drop_leaf"
        case .tomato, .egg, .pickles: "drop_wet"
        case .patty: "drop_meat"
        default: "drop_soft"
        }
    }
}

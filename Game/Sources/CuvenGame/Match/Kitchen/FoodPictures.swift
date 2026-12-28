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

extension SKSpriteNode {
    /// Shows a picture only up to a part of its width, as if it were just being drawn from one end to the other.
    func show(_ s: Sprite, part: Double, fromRight: Bool) {
        guard part < 1 else { return show(s) }
        let p = max(0.02, part), x = fromRight ? 1 - p : 0, scale = (xScale, yScale)
        xScale = 1; yScale = 1                                                                 // the size of a sprite may include its scale
        texture = SKTexture(rect: CGRect(x: x, y: 0, width: p, height: 1), in: s.texture)
        size = CGSize(width: s.width * p, height: s.height); anchorPoint = CGPoint(x: (s.anchor.x - x) / p, y: s.anchor.y)
        (xScale, yScale) = scale
    }
}

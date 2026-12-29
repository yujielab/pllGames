import CuvenCore

/// What the big head of a cook can say without a word.
enum DuelMood: Sendable {
    case grin, glare, blink
    /// Bored, looks up to the ticket; a huge yawn; bad news; the friend is here.
    case wait, yawn, oh, hello
    /// The three faces for the friend, and what a finger does to a cheek.
    case tongue, laugh, proud, poked
    static let teases = [tongue, laugh, proud]
}

/// The pictures of one cook in the room. Trunk and head are separate, so that the head can turn, nod and change its face.
/// Registration point: tip of the nose of the grinning cook for `body` and `shadow`, the neck for all heads.
struct DuelLooks {
    let body, shadow, grin, glare, blink, wait, yawn, oh, hello, poked: Sprite, tease: [Sprite]

    func head(_ m: DuelMood) -> Sprite {
        switch m {
        case .grin: grin
        case .glare: glare
        case .blink: blink
        case .wait: wait
        case .yawn: yawn
        case .oh: oh
        case .hello: hello
        case .tongue: tease[0]
        case .laugh: tease[1]
        case .proud: tease[2]
        case .poked: poked
        }
    }
    var all: [Sprite] { [body, shadow, grin, glare, blink, wait, yawn, oh, hello, poked] + tease }
}

extension Chef {
    var duel: DuelLooks {
        switch self {
        case .cuven: DuelLooks(body: .cuvenDuelBody, shadow: .cuvenDuelShadow, grin: .cuvenDuelHeadGrin, glare: .cuvenDuelHeadGlare, blink: .cuvenDuelHeadBlink, wait: .cuvenDuelHeadWait, yawn: .cuvenDuelHeadYawn, oh: .cuvenDuelHeadOh, hello: .cuvenDuelHeadHello, poked: .cuvenDuelHeadPoked, tease: Sprite.cuvenDuelHeadTease)
        case .keel: DuelLooks(body: .keelDuelBody, shadow: .keelDuelShadow, grin: .keelDuelHeadGrin, glare: .keelDuelHeadGlare, blink: .keelDuelHeadBlink, wait: .keelDuelHeadWait, yawn: .keelDuelHeadYawn, oh: .keelDuelHeadOh, hello: .keelDuelHeadHello, poked: .keelDuelHeadPoked, tease: Sprite.keelDuelHeadTease)
        case .granny: DuelLooks(body: .grannyDuelBody, shadow: .grannyDuelShadow, grin: .grannyDuelHeadGrin, glare: .grannyDuelHeadGlare, blink: .grannyDuelHeadBlink, wait: .grannyDuelHeadWait, yawn: .grannyDuelHeadYawn, oh: .grannyDuelHeadOh, hello: .grannyDuelHeadHello, poked: .grannyDuelHeadPoked, tease: Sprite.grannyDuelHeadTease)
        case .cook: DuelLooks(body: .cookDuelBody, shadow: .cookDuelShadow, grin: .cookDuelHeadGrin, glare: .cookDuelHeadGlare, blink: .cookDuelHeadBlink, wait: .cookDuelHeadWait, yawn: .cookDuelHeadYawn, oh: .cookDuelHeadOh, hello: .cookDuelHeadHello, poked: .cookDuelHeadPoked, tease: Sprite.cookDuelHeadTease)
        }
    }
}

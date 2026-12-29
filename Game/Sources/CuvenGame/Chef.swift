import CuvenCore

/// The four cooks. They play exactly alike and differ only in looks. The raw value is the number on the wire.
public enum Chef: Int, CaseIterable, Sendable {
    case cuven, keel, granny, cook
    public init(wire: Int) { self = Chef(rawValue: wire) ?? .cuven }

    public var name: Phrase {
        switch self {
        case .cuven: Phrase("Cuven", "Cuven")
        case .keel: Phrase("橘船长", "Captain Keel")
        case .granny: Phrase("浪花婆婆", "Granny Swell")
        case .cook: Phrase("小满", "Minnow")
        }
    }

    /// All pictures of one cook. How they fit together: `Art/NOTES.md`.
    public struct Looks {
        /// In the shop window, from the waist up. Registration point: middle of the sill.
        let cook, gloat, soaked, spill, cheer: [Sprite], ouch, serve: Sprite
        /// Heads for the portholes of the duel bar.
        let calm, happy, panic, wet: Sprite
        /// Busts of the room, nose to nose. All of them look right; registration point: tip of the nose.
        let duel: [Sprite]
        /// Result: `win` looks right, stands on the ground; `lose` looks left, sits.
        let win, lose: [Sprite]
        let poster: Sprite
        /// Direction of the pictures in the window and in the porthole.
        let looksRight: Bool
    }
    var looks: Looks {
        switch self {
        case .cuven: Looks(cook: Sprite.cuvenCook, gloat: Sprite.cuvenGloat, soaked: Sprite.cuvenSoaked, spill: Sprite.cuvenSpill, cheer: Sprite.cuvenCheer, ouch: .cuvenOuch, serve: .cuvenServe, calm: .cuvenFaceCalm, happy: .cuvenFaceHappy, panic: .cuvenFacePanic, wet: .cuvenFaceWet, duel: Sprite.cuvenDuel, win: Sprite.cuvenWin, lose: Sprite.cuvenLose, poster: .posterCuven, looksRight: true)
        case .keel: Looks(cook: Sprite.keelCook, gloat: Sprite.keelGloat, soaked: Sprite.keelSoaked, spill: Sprite.keelSpill, cheer: Sprite.keelCheer, ouch: .keelOuch, serve: .keelServe, calm: .keelFaceCalm, happy: .keelFaceHappy, panic: .keelFacePanic, wet: .keelFaceWet, duel: Sprite.keelDuel, win: Sprite.keelWin, lose: Sprite.keelLose, poster: .posterKeel, looksRight: false)
        case .granny: Looks(cook: Sprite.grannyCook, gloat: Sprite.grannyGloat, soaked: Sprite.grannySoaked, spill: Sprite.grannySpill, cheer: Sprite.grannyCheer, ouch: .grannyOuch, serve: .grannyServe, calm: .grannyFaceCalm, happy: .grannyFaceHappy, panic: .grannyFacePanic, wet: .grannyFaceWet, duel: Sprite.grannyDuel, win: Sprite.grannyWin, lose: Sprite.grannyLose, poster: .posterGranny, looksRight: false)
        case .cook: Looks(cook: Sprite.cookCook, gloat: Sprite.cookGloat, soaked: Sprite.cookSoaked, spill: Sprite.cookSpill, cheer: Sprite.cookCheer, ouch: .cookOuch, serve: .cookServe, calm: .cookFaceCalm, happy: .cookFaceHappy, panic: .cookFacePanic, wet: .cookFaceWet, duel: Sprite.cookDuel, win: Sprite.cookWin, lose: Sprite.cookLose, poster: .posterCook, looksRight: true)
        }
    }
}

extension Chef {
    /// His head on a card or a ticket, drawn once more in that size: the large one breaks into hard pixels when it is shown that small.
    var badge: (happy: Sprite, panic: Sprite) {
        switch self {
        case .cuven: (.cuvenFaceHappySmall, .cuvenFacePanicSmall)
        case .keel: (.keelFaceHappySmall, .keelFacePanicSmall)
        case .granny: (.grannyFaceHappySmall, .grannyFacePanicSmall)
        case .cook: (.cookFaceHappySmall, .cookFacePanicSmall)
        }
    }
}

extension Services {
    /// The text in the language of the device.
    public func say(_ p: Phrase) -> String { language == .zh ? p.zh : p.en }
}

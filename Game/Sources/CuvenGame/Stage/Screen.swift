import CuvenCore
import SpriteKit

/// One screen of the game. Subclasses build their nodes once in `build` and place them in `layout`,
/// which also runs again when the window changes: the player folds the phone or turns it round.
open class Screen: SKNode {
    /// Set before `build` is called.
    public internal(set) weak var stage: Stage!
    public var window: Window { stage.window }
    public var services: any Services { stage.services }
    /// Buttons of this screen, the last one is on top. Use `add(_: Button)`.
    public private(set) var buttons: [Button] = []
    /// Piece of music of this screen, nil = leave the current one alone.
    open var music: String? { nil }
    /// Groups of pictures this screen needs (`Sprite.groups`). The curtain stays closed until they are loaded, so that nothing pops in or stutters.
    open var pictures: [String] { [] }
    /// Pictures of the sheet that is opened from here most often. They are loaded as soon as the screen stands, so that it comes with the finger.
    open var nextPictures: [String] { [] }

    public override init() { super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }

    open func build() {}
    open func layout() {}
    open func update(_ dt: Double) {}
    /// Fingers that have not come down on a button.
    open func touch(_ f: Finger) {}
    /// The curtain is open and the screen can be used.
    open func appeared() {}
    open func disappeared() {}
    /// The wave that changes the screens sets out from the right: whoever stands here may notice it.
    open func swept() {}
    /// A sheet whose question is over, because the match has ended behind it.
    open func retire() { stage?.dismiss(self) }
    /// The app went to the background or came back.
    open func active(_ on: Bool) {}
    /// Something happened in the room (`flow.arena`), told once. Changes of the screen that follow from it are made by `Flow`.
    open func room(_ e: RoomClient.Event) {}
    /// The phone has been shaken.
    open func shaken() {}
    /// Hardware keyboard, VoiceOver's two-finger scrub: one step back. False = nothing to go back to.
    open func back() -> Bool { false }

    /// Commands for pictures and tests that `Game.debug` does not know itself.
    open func command(_ words: [String]) {}

    public func add(_ b: Button, to parent: SKNode? = nil) { b.screen = self; buttons.append(b); (parent ?? self).addChild(b) }
    public func remove(_ b: Button) { buttons.removeAll { $0 === b }; b.removeFromParent() }
    func button(at p: CGPoint) -> Button? { buttons.last { $0.isOn && $0.hits(p) } }
}

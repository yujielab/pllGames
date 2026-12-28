import CuvenGame
import SpriteKit
import SwiftUI

/// Puts the SpriteKit view on the screen and keeps the stage informed about size, safe area and links.
struct GameView: UIViewControllerRepresentable {
    let services: DeviceServices
    func makeUIViewController(context: Context) -> GameController { GameController(services: services) }
    func updateUIViewController(_ controller: GameController, context: Context) {}
}

final class GameController: UIViewController {
    private let services: DeviceServices
    private var stage: Stage?
    private var link: URL?

    init(services: DeviceServices) { self.services = services; super.init(nibName: nil, bundle: nil); services.host = self }
    @available(*, unavailable) required init?(coder: NSCoder) { nil }

    private var game: SKView { view as! SKView }
    override func loadView() {
        let v = GameSKView(frame: UIScreen.main.bounds)
        v.isMultipleTouchEnabled = true; v.ignoresSiblingOrder = false; v.shouldCullNonVisibleNodes = true
        v.preferredFramesPerSecond = 60; v.backgroundColor = UIColor(named: "LaunchSea")
        v.changed = { [weak self] in self?.fit() }
        view = v
    }
    private func fit() {
        guard game.bounds.width > game.bounds.height, game.bounds.height > 0 else { return }    // the first layout can still be portrait
        if let stage { stage.refreshWindow() } else {
            Game.launch(ProcessInfo.processInfo.arguments)
            let s = Stage(size: game.bounds.size, services: services) { Game.firstScreen($0) }
            stage = s; game.presentScene(s)
            if let link { self.link = nil; open(link) }
        }
    }
    func open(_ url: URL) {
        guard let stage else { link = url; return }
        Game.open(url.absoluteString, stage)
    }
    func active(_ on: Bool) { services.active(on); stage?.active(on); game.isPaused = !on }

    // A swipe from the bottom edge must not throw the player out of a match.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var prefersStatusBarHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    // Escape on a hardware keyboard and VoiceOver's two-finger scrub go one step back.
    override var canBecomeFirstResponder: Bool { true }
    override func accessibilityPerformEscape() -> Bool { stage?.goBack() ?? false }
    override var keyCommands: [UIKeyCommand]? { [UIKeyCommand(input: UIKeyCommand.inputEscape, modifierFlags: [], action: #selector(escape))] }
    @objc private func escape() { _ = stage?.goBack() }
}

/// Reports every change of size or safe area: rotation, folding the phone, window resizing.
private final class GameSKView: SKView {
    var changed: (() -> Void)?
    override func layoutSubviews() { super.layoutSubviews(); changed?() }
    override func safeAreaInsetsDidChange() { super.safeAreaInsetsDidChange(); changed?() }
}

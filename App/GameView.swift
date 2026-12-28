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
    private var hasWaited = false

    init(services: DeviceServices) { self.services = services; super.init(nibName: nil, bundle: nil); services.host = self }
    @available(*, unavailable) required init?(coder: NSCoder) { nil }

    private var game: SKView { view as! SKView }
    override func loadView() {
        let v = GameSKView(frame: CGRect(x: 0, y: 0, width: 800, height: 400))
        v.isMultipleTouchEnabled = true; v.ignoresSiblingOrder = false; v.shouldCullNonVisibleNodes = true
        v.backgroundColor = UIColor(named: "LaunchSea")                                    // the same colour as the launch screen: no flash in between
        v.changed = { [weak self] in self?.fit() }
        view = v
    }
    private func fit() {
        let size = game.bounds.size
        guard size.width > 0, size.height > 0 else { return }
        if let stage { stage.refreshWindow(); return }
        if size.width < size.height, !hasWaited {                                          // a phone held upright: the turn to landscape follows at once
            Task { try? await Task.sleep(for: .seconds(0.6)); if self.stage == nil { self.hasWaited = true; self.fit() } }
            return
        }
        let s = Stage(size: size, services: services) { Game.firstScreen($0) }
        stage = s; game.presentScene(s)
        #if DEBUG
        // Launch arguments "-debug <command>;<command>" open a screen in a chosen state, for pictures and tests.
        let words = ProcessInfo.processInfo.arguments
        if let i = words.firstIndex(of: "-debug") { for c in words[(i + 1)...].joined(separator: " ").split(separator: ";") { if c == "facts" { s.put(FactsScreen()); s.screen?.appeared() } else { Game.debug(String(c), s) } } }
        #endif
        if let link { self.link = nil; open(link) }
    }
    func open(_ url: URL) {
        guard let stage else { link = url; return }
        Game.open(url.absoluteString, stage)
    }
    func active(_ on: Bool) { services.active(on); stage?.active(on); game.isPaused = !on }
    /// The app has really gone to the background or comes back from there. A banner, a call or the control centre only calls `active`.
    func asleep(_ on: Bool) { stage?.asleep(on) }
    override func didReceiveMemoryWarning() { super.didReceiveMemoryWarning(); Textures.shared.forget() }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    // Escape on a hardware keyboard and VoiceOver's two-finger scrub go one step back.
    override var canBecomeFirstResponder: Bool { true }
    override func accessibilityPerformEscape() -> Bool { stage?.goBack() ?? false }
    override var keyCommands: [UIKeyCommand]? { [UIKeyCommand(input: UIKeyCommand.inputEscape, modifierFlags: [], action: #selector(escape))] }
    @objc private func escape() { _ = stage?.goBack() }
}

/// Reports every change of size or safe area: rotation, folding the phone, window resizing. Runs as fast as the display can.
private final class GameSKView: SKView {
    var changed: (() -> Void)?
    override func layoutSubviews() { super.layoutSubviews(); changed?() }
    override func safeAreaInsetsDidChange() { super.safeAreaInsetsDidChange(); changed?() }
    override func didMoveToWindow() {
        super.didMoveToWindow()
        if let screen = window?.windowScene?.screen { preferredFramesPerSecond = screen.maximumFramesPerSecond }
    }
}

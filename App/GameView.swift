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
    private var hasWaited = false, isLively = true

    init(services: DeviceServices) {
        self.services = services; super.init(nibName: nil, bundle: nil); services.host = self
        #if DEBUG
        Watch.begin()
        #endif
        // One address for the server and for the room links: the build setting LINK_HOST.
        if let host = Bundle.main.object(forInfoDictionaryKey: "CuvenHost") as? String, host.contains(".") { Flow.home = "https://\(host)" }
    }
    @available(*, unavailable) required init?(coder: NSCoder) { nil }

    private var game: SKView { view as! SKView }
    override func loadView() {
        let v = GameSKView(frame: CGRect(x: 0, y: 0, width: 800, height: 400))
        v.isMultipleTouchEnabled = true; v.ignoresSiblingOrder = false; v.shouldCullNonVisibleNodes = true
        v.backgroundColor = UIColor(named: "LaunchSea")                                    // the same colour as the launch screen: no flash in between
        v.changed = { [weak self] in self?.fit() }
        v.isPlaying = { [services] in services.screen.attention == .playing }
        view = v; run()
        // The phone has become hot, or cool again. The system says it on a thread of its own.
        NotificationCenter.default.addObserver(forName: ProcessInfo.thermalStateDidChangeNotification, object: nil, queue: .main) { [weak self] _ in MainActor.assumeIsolated { self?.run() } }
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        UIApplication.shared.applicationSupportsShakeToEdit = false; becomeFirstResponder()     // keys and shaking arrive here
        view.window?.windowScene?.sizeRestrictions?.minimumSize = CGSize(width: 640, height: 430)   // on the iPad: smaller than that no two thumbs fit beside each other
    }
    private func fit() {
        let size = game.bounds.size
        guard size.width > 0, size.height > 0 else { return }
        if let stage { stage.refreshWindow(); return }
        if size.width < size.height, !hasWaited, traitCollection.userInterfaceIdiom == .phone {   // a phone held upright: the turn to landscape follows at once
            Task { try? await Task.sleep(for: .seconds(0.6)); if self.stage == nil { self.hasWaited = true; self.fit() } }
            return
        }
        let s = Stage(size: size, services: services) { Game.firstScreen($0) }
        stage = s; game.presentScene(s)
        #if DEBUG
        watch = Watch(s)
        // Launch arguments "-debug <command>;<command>" open a screen in a chosen state, for pictures and tests; "wait 5" waits five seconds before the next one.
        let words = ProcessInfo.processInfo.arguments
        if let i = words.firstIndex(of: "-debug") { debug(words[(i + 1)...].joined(separator: " ").split(separator: ";")[...], s) }
        #endif
        if let link { self.link = nil; Game.open(link.absoluteString, s) }
    }
    #if DEBUG
    private var watch: Watch?
    private func debug(_ commands: ArraySlice<Substring>, _ s: Stage) {
        guard let c = commands.first else { return }
        let rest = commands.dropFirst()
        if c.hasPrefix("wait ") { Task { try? await Task.sleep(for: .seconds(Double(c.dropFirst(5)) ?? 1)); self.debug(rest, s) }; return }
        if c == "facts" { s.put(FactsScreen()); s.screen?.appeared() } else { Game.debug(String(c), s) }
        debug(rest, s)
    }
    #endif
    /// The system may tell a room link twice, once as an address and once as an activity.
    private var opened: (url: URL, at: Double)?
    func open(_ url: URL) {
        let now = CACurrentMediaTime()
        if let o = opened, o.url == url, now - o.at < 1 { return }
        opened = (url, now)
        guard let stage else { link = url; return }
        Game.open(url.absoluteString, stage)
    }
    func active(_ on: Bool) {
        services.active(on); stage?.active(on)
        #if DEBUG
        watch?.phase(on ? "active" : "inactive")
        #endif
        if on { becomeFirstResponder(); awake(); (view as? GameSKView)?.settle("in front") }
    }
    /// SpriteKit stops the view by itself when the game leaves the front, and on the return it gives back the value from before. So nobody else touches `isPaused`: whoever did so a moment too early
    /// would have his "stopped" given back, and the game would stand still for good. After every return it is looked after all the same.
    private func awake() {
        Task {
            for s in [0, 0.1, 0.5, 2] as [Double] {
                try? await Task.sleep(for: .seconds(s))
                guard UIApplication.shared.applicationState == .active else { continue }
                if game.isPaused { game.isPaused = false }
                if let stage, stage.isPaused { stage.isPaused = false }
            }
        }
    }
    /// The app has really gone to the background or comes back from there. A banner, a call or the control centre only calls `active`.
    func asleep(_ on: Bool) {
        stage?.asleep(on)
        #if DEBUG
        watch?.phase(on ? "asleep" : "awake")
        #endif
    }
    override func didReceiveMemoryWarning() { super.didReceiveMemoryWarning(); Textures.shared.forget() }

    // MARK: Pace

    /// As many pictures as the display can show while something happens. When nobody has touched the glass for a while, sixty a second: nobody sees it, and the battery lasts longer.
    /// Low Power Mode is the system's business, it slows the display down by itself. A hot phone stays at sixty until it has cooled down, before the system makes it stutter.
    func pace(_ isLively: Bool) { self.isLively = isLively; run() }
    private func run() {
        let isHot = [.serious, .critical].contains(ProcessInfo.processInfo.thermalState)
        game.preferredFramesPerSecond = isLively && !isHot ? 120 : 60                       // a display that can do less does what it can
    }

    // MARK: Orientation

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { traitCollection.userInterfaceIdiom == .pad ? .all : .landscape }
    /// During a match the picture does not turn when somebody tilts the device. But whoever folds or unfolds his phone in the middle of it takes it into his hands anew:
    /// for a few seconds the picture may follow him, otherwise it would stand on its head until the end of the match.
    @available(iOS 26, *) override var prefersInterfaceOrientationLocked: Bool { services.screen.attention == .playing && !isTakenAnew }
    private var isTakenAnew = false, hold: Task<Void, Never>?
    override func viewWillTransition(to size: CGSize, with coordinator: any UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        guard size != view.bounds.size else { return }
        isTakenAnew = true; attentionChanged(); hold?.cancel()
        hold = Task { try? await Task.sleep(for: .seconds(6)); if !Task.isCancelled { isTakenAnew = false; attentionChanged() } }
    }
    func attentionChanged() {
        (viewIfLoaded as? GameSKView)?.settle("attention")
        guard #available(iOS 26, *) else { return }
        setNeedsUpdateOfPrefersInterfaceOrientationLocked(); parent?.setNeedsUpdateOfPrefersInterfaceOrientationLocked()
        #if DEBUG
        Task { try? await Task.sleep(for: .seconds(1)); print("HOLD the game wants \(prefersInterfaceOrientationLocked), the system says \(viewIfLoaded?.window?.windowScene?.effectiveGeometry.isInterfaceOrientationLocked ?? false)"); fflush(nil) }
        #endif
    }

    // MARK: Keys, shaking

    override func motionEnded(_ motion: UIEvent.EventSubtype, with event: UIEvent?) { if motion == .motionShake { stage?.shaken() } }
    // Escape on a hardware keyboard and VoiceOver's two-finger scrub go one step back.
    override var canBecomeFirstResponder: Bool { true }
    override func accessibilityPerformEscape() -> Bool { stage?.goBack() ?? false }
    override var keyCommands: [UIKeyCommand]? { [UIKeyCommand(input: UIKeyCommand.inputEscape, modifierFlags: [], action: #selector(escape))] }
    @objc private func escape() { _ = stage?.goBack() }
}

/// Reports every change of size or safe area: rotation, folding the phone, moving and pulling a window.
private final class GameSKView: SKView {
    var changed: (() -> Void)?
    /// While somebody plays nothing may jump, and no finger may be lost: a new place for the upper row waits until he is done.
    var isPlaying: () -> Bool = { false }
    private var controls: CGFloat = 0, measured = CGSize.zero, since = 0.0, asking: Task<Void, Never>?
    override func layoutSubviews() {
        super.layoutSubviews(); let isNew = measured != bounds.size; measure(); changed?()
        if isNew { settle("size") }
    }
    override func safeAreaInsetsDidChange() { super.safeAreaInsetsDidChange(); measure(); changed?(); settle("safe area") }
    override func didMoveToWindow() { super.didMoveToWindow(); settle("window") }
    /// On the iPad the three window buttons lie in the upper left corner. What the game shows there begins below them.
    override var safeAreaInsets: UIEdgeInsets { var e = super.safeAreaInsets; e.top = max(e.top, controls); return e }
    /// The system hears only after a while where the window buttons of a new window lie, and it tells nobody when it knows: one start in seven was laid out as if there were none.
    /// So it is asked a few times more after everything that can change them: a new window, another size, the return to the front, the end of a match. And then every other second,
    /// because after a slow start it has needed longer than those four.
    func settle(_ why: String) {
        guard #available(iOS 26, *), traitCollection.userInterfaceIdiom == .pad else { return }
        asking?.cancel()
        asking = Task { [weak self] in
            var pauses = [0.05, 0.15, 0.3, 0.5, 1, 2][...]
            while true {
                let pause = pauses.popFirst()
                try? await Task.sleep(for: .seconds(pause ?? 2)); guard !Task.isCancelled, let self, window != nil else { return }
                let old = controls; measure(); let isNew = controls != old
                if isNew { changed?() }
                #if DEBUG
                if isNew { print("ROW the system knew it late: window buttons down to \(old), now to \(controls), \(((CACurrentMediaTime() - since) * 100).rounded() / 100) s after the window had its size") }
                if pause == nil ? isNew : pauses.isEmpty { print("ROW \(why): the upper row begins at \(safeAreaInsets.top), window buttons down to \(controls), window \(Int(bounds.width)) x \(Int(bounds.height))"); fflush(nil) }
                #endif
            }
        }
    }
    private func measure() {
        guard #available(iOS 26, *), traitCollection.userInterfaceIdiom == .pad else { return }
        let now = CACurrentMediaTime(); if measured != bounds.size { measured = bounds.size; since = now }       // whoever pulls at his window is not cooking at that moment
        let old = controls; controls = 0
        let new = edgeInsets(for: .safeArea(cornerAdaptation: .vertical)).top; controls = isPlaying() && now - since > 5 ? old : new
    }
    // What VoiceOver, Voice Control, Switch Control and the tests find on the glass is the list of the game (`Reader`). SpriteKit would answer with all its nodes, and those have no wheel in a match.
    private var parts: [Any]?
    override var accessibilityElements: [Any]? { get { parts } set { parts = newValue } }
    override var automationElements: [Any]? { get { parts } set {} }
    override func accessibilityElementCount() -> Int { parts?.count ?? 0 }
    override func accessibilityElement(at index: Int) -> Any? { parts.flatMap { $0.indices.contains(index) ? $0[index] : nil } }
    override func index(ofAccessibilityElement element: Any) -> Int { parts?.firstIndex { $0 as AnyObject === element as AnyObject } ?? NSNotFound }
}

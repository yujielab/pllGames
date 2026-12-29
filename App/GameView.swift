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
        UIDevice.current.beginGeneratingDeviceOrientationNotifications()
        NotificationCenter.default.addObserver(forName: UIDevice.orientationDidChangeNotification, object: nil, queue: .main) { [weak self] _ in MainActor.assumeIsolated { self?.turned() } }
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
    /// During a match the picture does not turn when somebody tilts the device: whoever goes on playing sees it the right way up. But whoever turns it with all fingers off the glass, or folds or unfolds
    /// his phone, takes it into his hands anew: for a few seconds the picture may follow him, otherwise it would stand on its head until the end of the match.
    @available(iOS 26, *) override var prefersInterfaceOrientationLocked: Bool { services.screen.attention == .playing && !isTakenAnew }
    private var isTakenAnew = false, hold: Task<Void, Never>?
    private func takenAnew() {
        isTakenAnew = true; attentionChanged(); hold?.cancel()
        hold = Task { try? await Task.sleep(for: .seconds(6)); if !Task.isCancelled { isTakenAnew = false; attentionChanged() } }
    }
    override func viewWillTransition(to size: CGSize, with coordinator: any UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        if size != view.bounds.size { takenAnew() }
    }
    /// How the device was held the last time that it did not lie flat; unknown = nobody was allowed to have the picture with him.
    private var way = UIDeviceOrientation.unknown
    /// The system looks at the lock when the device is turned, and not again when the lock ends: a moment later is too late, then the picture stays as it is until the next turn.
    private func turned() {
        let now = UIDevice.current.orientation; guard now.isValidInterfaceOrientation, now != way else { return }
        way = now
        guard services.screen.attention == .playing else { return }
        guard (viewIfLoaded as? GameSKView)?.isInUse == false else { way = .unknown; return }
        #if DEBUG
        print("TURN the device is \(now.rawValue), nobody touches the glass: the picture may follow, \(Self.push)")
        push()
        #endif
        takenAnew()
    }
    #if DEBUG
    /// An experiment (`.github/lab.sh turnspad`): the lock has ended at the moment of the turn. What makes the simulator carry the turn out? `-push 1`
    private static let push = ProcessInfo.processInfo.arguments.firstIndex(of: "-push").flatMap { Int(ProcessInfo.processInfo.arguments[$0 + 1]) } ?? 0
    private func push() {
        guard #available(iOS 26, *) else { return }
        Task {
            func pause(_ s: Double) async { try? await Task.sleep(for: .seconds(s)) }
            func askLock() { setNeedsUpdateOfPrefersInterfaceOrientationLocked(); parent?.setNeedsUpdateOfPrefersInterfaceOrientationLocked() }
            func askWays() { setNeedsUpdateOfSupportedInterfaceOrientations(); parent?.setNeedsUpdateOfSupportedInterfaceOrientations() }
            switch Self.push {
            case 1: for _ in 0 ..< 4 { await pause(0.4); askLock() }                       // asks again when the lock has really ended
            case 2: for _ in 0 ..< 4 { await pause(0.4); askLock(); askWays() }
            case 3: await pause(0.6); isTakenAnew = false; askLock(); await pause(0.6); isTakenAnew = true; askLock()
            case 4: await pause(0.6); view.window?.windowScene?.sizeRestrictions?.minimumSize = CGSize(width: 641, height: 431)
            case 5:
                await pause(0.6); let c = UIViewController(); c.view.backgroundColor = .clear; c.modalPresentationStyle = .fullScreen; present(c, animated: false)
                await pause(0.6); c.dismiss(animated: false)
            default: break
            }
            print("TURN pushed \(Self.push)"); fflush(nil)
        }
    }
    #endif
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
final class GameSKView: SKView {
    var changed: (() -> Void)?
    /// While somebody plays nothing may jump, and no finger may be lost: a new place for the upper row waits until he is done.
    var isPlaying: () -> Bool = { false }
    /// Where the upper row begins on an iPad; nil = a phone, or an iPad before iPadOS 26.
    private var top: CGFloat?, measured = CGSize.zero, since = 0.0, asking: Task<Void, Never>?
    /// A finger lies on the glass or has just left it. The ball of the thumb that holds the device is no finger, see `Stage`.
    var isInUse: Bool { fingers.contains { $0.phase != .ended && $0.phase != .cancelled && $0.majorRadius <= 64 } || CACurrentMediaTime() < busy }
    private var fingers = Set<UITouch>(), busy = 0.0
    func isBusy(for s: Double) { busy = CACurrentMediaTime() + s }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) { fingers.formUnion(touches); super.touchesBegan(touches, with: event) }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { lifted(touches); super.touchesEnded(touches, with: event) }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { lifted(touches); super.touchesCancelled(touches, with: event) }
    private func lifted(_ touches: Set<UITouch>) { if touches.contains(where: { $0.majorRadius <= 64 }) { isBusy(for: 0.8) }; fingers.subtract(touches) }
    override func layoutSubviews() {
        super.layoutSubviews(); let isNew = measured != bounds.size; measure(); changed?()
        if isNew { settle("size") }
    }
    override func safeAreaInsetsDidChange() { super.safeAreaInsetsDidChange(); measure(); changed?(); settle("safe area") }
    override func didMoveToWindow() { super.didMoveToWindow(); settle("window") }
    /// In a window on the iPad three buttons lie in the upper left corner. What the game shows there begins below them.
    override var safeAreaInsets: UIEdgeInsets { var e = super.safeAreaInsets; if let top { e.top = top }; return e }
    /// The system hears only after a while where the buttons of a new window lie, and it tells nobody when it knows.
    /// So it is asked a few times more after everything that can change them: a new window, another size, the return to the front, the end of a match. Then it is quiet again.
    func settle(_ why: String) {
        guard #available(iOS 26, *), traitCollection.userInterfaceIdiom == .pad else { return }
        asking?.cancel()
        asking = Task { [weak self] in
            for pause in [0.05, 0.15, 0.3, 0.5, 1, 2] {
                try? await Task.sleep(for: .seconds(pause)); guard !Task.isCancelled, let self, window != nil else { return }
                let old = top; measure(); guard top != old else { continue }
                changed?()
                #if DEBUG
                print("ROW the system knew it late: the upper row began at \(old ?? -1), now at \(top ?? -1), \(((CACurrentMediaTime() - since) * 100).rounded() / 100) s after the window had its size")
                #endif
            }
            #if DEBUG
            if let self { print("ROW \(why): the upper row begins at \(safeAreaInsets.top), the system says \(plain) and with buttons \(said), window \(Int(bounds.width)) x \(Int(bounds.height))"); fflush(nil) }
            #endif
        }
    }
    private var plain: CGFloat = 0, said: CGFloat = 0
    /// A game that fills the screen shows no buttons, they come with the menu bar and only while somebody pulls it down. There the system is not listened to: to the same game in the same place it says 53
    /// at four starts and 5.5 at the fifth, and stays with it. 5.5 is what the round corner of the display needs. In a smaller window the buttons are always there, also as long as the system does not know them.
    private func measure() {
        guard #available(iOS 26, *), traitCollection.userInterfaceIdiom == .pad, let window, let screen = window.windowScene?.screen.bounds.size else { return }
        let now = CACurrentMediaTime(); if measured != bounds.size { measured = bounds.size; since = now }       // whoever pulls at his window is not cooking at that moment
        let w = window.bounds.size, isWhole = min(w.width, w.height) > min(screen.width, screen.height) - 1 && max(w.width, w.height) > max(screen.width, screen.height) - 1
        let old = top; top = nil; plain = super.safeAreaInsets.top; said = edgeInsets(for: .safeArea(cornerAdaptation: .vertical)).top
        top = old != nil && isPlaying() && now - since > 5 ? old : isWhole ? 5.5 : max(53, plain, said)
    }
    // What VoiceOver, Voice Control, Switch Control and the tests find on the glass is the list of the game (`Reader`). SpriteKit would answer with all its nodes, and those have no wheel in a match.
    private var parts: [Any]?
    override var accessibilityElements: [Any]? { get { parts } set { parts = newValue } }
    override var automationElements: [Any]? { get { parts } set {} }
    override func accessibilityElementCount() -> Int { parts?.count ?? 0 }
    override func accessibilityElement(at index: Int) -> Any? { parts.flatMap { $0.indices.contains(index) ? $0[index] : nil } }
    override func index(ofAccessibilityElement element: Any) -> Int { parts?.firstIndex { $0 as AnyObject === element as AnyObject } ?? NSNotFound }
}

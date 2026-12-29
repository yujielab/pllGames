import CuvenCore
import SpriteKit

/// The only SpriteKit scene of the game. It owns the current screen, the curtain between two screens, sheets on top, and all fingers.
public final class Stage: SKScene {
    /// The device with the player's switches applied.
    public var services: any Services { comfort }
    let comfort: Comfort
    /// Who I am, which room I am in, which screen comes next.
    public private(set) lazy var flow = Flow(self)
    public private(set) var window: Window
    public private(set) var screen: Screen?
    /// A smaller screen on top of the current one: settings, pause, a question.
    public private(set) var sheets: [Screen] = []
    /// The sheet that waits for its pictures.
    private var ordered: Screen?
    /// Seconds since the start, never jumps by more than a tenth of a second per frame.
    public private(set) var time = 0.0
    /// The clock of the device as SpriteKit passes it to `update`: goes on while the app sleeps. Only for the network and for the exact time of a touch.
    public private(set) var now = 0.0

    private var last: TimeInterval?
    private var fingers: [UITouch: (finger: Finger, start: Double, button: Button?, owner: Screen?)] = [:]
    private var nextFinger = 0
    private let first: (Stage) -> Screen
    /// A room link that came before the first picture.
    var link: String?
    /// Seconds since the last finger.
    public private(set) var idle = 0.0

    /// Where the curtain is. When the app starts it is closed, in the plain colour of the launch screen.
    private enum Turn { case closed, opening, rest, closing }
    private var turn = Turn.closed, curtain: Curtain?
    /// The screen that comes next, what follows when it can be used, and whether the pictures of the current one are in memory.
    private var coming: Screen?, after: (() -> Void)?, loads = 0, isLoaded = false, closed = 0.0
    /// It is built when its pictures are in memory, not earlier: SpriteKit crashes when a picture is used while the background loads it.
    private var loading: Screen?
    /// So long the first curtain waits for the room in which the player was when the app was closed.
    private var patience = 0.0
    private let tiny = TinyWindow()
    private(set) lazy var reader = Reader(self)
    /// True while no curtain is in front of the screen.
    public var isAtRest: Bool { turn == .rest }
    /// Where the wave between two screens is: it comes, covers everything, or goes.
    var wave: String { switch turn { case .closing: "wave comes"; case .closed: "covered"; case .opening: "wave goes"; case .rest: "" } }
    /// False until the scene stands in its view for the first time.
    var isBorn: Bool { curtain != nil }

    public init(size: CGSize, services: any Services, first: @escaping (Stage) -> Screen) {
        comfort = Comfort(services); self.first = first; window = Window(size: size, safe: .zero)
        super.init(size: size)
        scaleMode = .resizeFill; backgroundColor = Palette.sea
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public override func didMove(to view: SKView) {
        window = Window(size: size, safe: view.safeAreaInsets)
        guard curtain == nil else { return }
        let c = Curtain(window: window, calm: services.reduceMotion, isClosed: true); c.zPosition = 9000; addChild(c); curtain = c
        tiny.node.zPosition = 9500; addChild(tiny.node); tiny.layout(window, services)
        Textures.shared.prepare(["curtain"]) {}
        if let link { self.link = nil; Game.open(link, self) } else { flow.comeBack(); if flow.isComingBack { patience = 1.5 } }
        if screen == nil, loads == 0 { go { first(self) } }                                                 // whoever comes by a link sees his room at once and not the title
    }
    public override func didChangeSize(_ oldSize: CGSize) { refreshWindow() }
    /// The app calls this too when only the safe area has changed.
    public func refreshWindow() {
        let w = Window(size: size, safe: view?.safeAreaInsets ?? window.safe)
        guard w != window, size.width > 0 else { return }
        window = w; cancelFingers(); curtain?.layout(w)
        screen?.layout(); sheets.forEach { $0.layout() }
        // iOS draws the new window once before the next step of the game. Many things are only placed with that step: so they get one without time, and a second one for whatever makes room for others
        if turn != .closed { for _ in 0 ..< 2 { screen?.update(0); sheets.forEach { $0.update(0) } } }
        if tiny.layout(w, services) { screen?.active(false) }
    }

    // MARK: Navigation

    /// Changes the screen behind a wave that rolls across the picture. A second call during the wave replaces the first. `then` runs when the new screen can be used.
    public func go(_ make: () -> Screen, then: (() -> Void)? = nil) {
        let s = Textures.shared.naming(make); foresee(s); coming = s; after = then
        switch turn {
        case .rest:
            cancelFingers(); turn = .closing; screen?.swept(); services.play("ui_whoosh", volume: 0.8, rate: 1, pan: 0)
            guard let c = curtain else { return }
            if c.parent == nil { addChild(c) }
            c.isCalm = services.reduceMotion; c.close { [weak self] in self?.change() }
        case .closed: change()
        case .closing, .opening: break                                                          // as soon as the curtain is there
        }
    }
    /// A screen that is about to come: its pictures are loaded while the last one is still open.
    func foresee(_ s: Screen) { s.stage = self; Textures.shared.prepare(s.pictures) {} }
    /// Behind the closed curtain: the pictures are loaded, then the old screen goes and the new one is built. It stands still until the curtain opens.
    private func change() {
        turn = .closed
        guard let s = coming else { return }
        coming = nil; sheets.forEach { $0.disappeared(); $0.removeFromParent() }; sheets = []; ordered = nil
        loads += 1; isLoaded = false; closed = 0; loading = s; let n = loads
        load(s) { [weak self] in self?.load(s) { [weak self] in guard let self, n == self.loads else { return }; self.build() } }               // twice: a friend who has come in the meantime brings pictures of his own
    }
    private func build() {
        guard let s = loading else { return }
        loading = nil; install(s); s.speed = 0; isLoaded = true
    }
    private func load(_ s: Screen, then: @escaping @MainActor () -> Void) {
        Textures.shared.prepare(s.pictures, then: then)
    }
    /// With the first frame in which everything is ready.
    private func open() {
        guard isLoaded, patience <= 0 else { return }
        turn = .opening; screen?.speed = 1
        curtain?.open { [weak self] in
            guard let self, turn == .opening else { return }
            turn = .rest; Textures.shared.forget(); screen?.appeared(); Textures.shared.prepare(screen?.nextPictures ?? []) {}
            let more = after; after = nil
            if let s = coming { go({ s }, then: more) } else { more?() }
        }
    }
    private func install(_ s: Screen) {
        if let old = screen { old.disappeared(); old.removeFromParent() }
        Textures.shared.turn(s.pictures)
        screen = s; s.stage = self; addChild(s); s.build(); s.layout()
        if let m = s.music { services.music(m, fade: 0.6, then: nil) }
    }
    /// Without the wave, for tests.
    public func put(_ make: @autoclosure () -> Screen) {
        let s = Textures.shared.naming(make); loads += 1; loading = nil                             // the first screen of all may still be on its way
        coming = nil; after = nil; turn = .rest; curtain?.removeFromParent(); s.stage = self
        load(s) { [weak self] in self?.install(s); Textures.shared.forget() }                     // nobody draws the curtain here, so nobody else would give the old pictures back
    }
    /// A sheet on top. Its pictures are there most of the time, and it comes in this very frame; else everything goes on moving until they are. The last wish counts.
    public func present(_ s: Screen) {
        cancelFingers(); s.stage = self; ordered = s
        Textures.shared.prepare(s.pictures) { [weak self] in
            guard let self, self.ordered === s else { return }
            self.ordered = nil; self.sheets.append(s); s.zPosition = 5000 + CGFloat(self.sheets.count) * 100
            self.addChild(s); s.build(); s.layout(); s.appeared()
        }
    }
    public func dismiss(_ s: Screen) {
        guard let i = sheets.firstIndex(where: { $0 === s }) else { return }
        cancelFingers(); sheets.remove(at: i); s.disappeared(); s.removeFromParent()
    }
    /// Pulls up all open sheets: what they ask about is over.
    public func retireSheets() { ordered = nil; sheets.forEach { $0.retire() } }
    public func active(_ on: Bool) {
        if !on { cancelFingers() }
        last = nil; screen?.active(on); sheets.forEach { $0.active(on) }
    }
    /// The app has really gone to the background, or comes back. (A banner or the control centre only calls `active`.)
    public func asleep(_ on: Bool) { flow.client?.active(!on); if !on { idle = 0; flow.cameBack() } }
    /// Told by the phone: somebody has shaken it.
    public func shaken() { if turn == .rest || turn == .opening { (sheets.last ?? screen)?.shaken() } }
    /// One step back. While a wave rolls there is nothing to go back from.
    public func goBack() -> Bool { turn == .closing || turn == .closed || (sheets.last ?? screen)?.back() ?? false }

    // MARK: Time

    public override func update(_ currentTime: TimeInterval) {
        let dt = min(0.1, max(0, currentTime - (last ?? currentTime))); last = currentTime; time += dt; now = currentTime; idle += dt
        flow.tick(dt); reader.tick(dt)
        if turn == .closed {
            closed += dt; if patience > 0 { patience = flow.isComingBack ? patience - dt : 0 }
            if closed > 8 { build() }                                                           // whatever is missing then has to come while the game goes on
            return open()
        }
        screen?.update(dt); sheets.forEach { $0.update(dt) }
    }

    // MARK: Fingers

    public override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        idle = 0
        for t in touches where !Self.isPalm(t) {
            let p = t.location(in: self); nextFinger += 1
            let f = Finger(id: nextFinger, phase: .down, point: p, start: p, step: .zero, age: 0, time: t.timestamp)
            guard turn == .rest || turn == .opening, !tiny.isOn, let owner = sheets.last ?? screen else { continue }
            let b = owner.button(at: p); b?.press(true)
            fingers[t] = (f, t.timestamp, b, owner)
            if b == nil { if !(owner is MatchScreen) { bubble(at: p) }; owner.touch(f) }
        }
    }
    private lazy var bubbles = (0 ..< 3).map { Sprite.curtainBubble[$0 % 2].node(z: 8900) }
    /// Rises where a finger touches nothing: the glass is alive, there is just nothing here. In the match the kitchen answers itself.
    private func bubble(at p: CGPoint) {
        let n = bubbles[nextFinger % bubbles.count], time = 0.34, isCalm = services.reduceMotion
        n.removeAllActions(); if n.parent == nil { addChild(n) }
        n.position = p; n.alpha = 0.95; n.setScale(isCalm ? 1 : 0.5)
        n.run(.sequence([.group([SKAction.scale(to: isCalm ? 1 : 1.5, duration: time).eased(Ease.out), .moveBy(x: 0, y: isCalm ? 0 : 16, duration: time), SKAction.fadeOut(withDuration: time).eased(Ease.into)]), .removeFromParent()]))
    }
    public override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) { for t in touches { moved(t, .move) } }
    public override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { for t in touches { moved(t, .up) } }
    public override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { for t in touches { moved(t, .cancel) } }

    private func moved(_ t: UITouch, _ phase: Finger.Phase) {
        guard var e = fingers[t] else { return }
        let p = t.location(in: self)
        e.finger.step = CGVector(dx: p.x - e.finger.point.x, dy: p.y - e.finger.point.y); e.finger.point = p; e.finger.phase = phase; e.finger.age = t.timestamp - e.start; e.finger.time = t.timestamp
        fingers[t] = phase == .move ? e : nil
        guard let b = e.button else { e.owner?.touch(e.finger); return }
        let inside = b.hits(p) || e.finger.travel < 12
        b.press(phase == .move && inside)
        if phase == .up, inside, b.isOn { b.trigger() }
    }
    /// The ball of the thumb that lies on the glass is not a finger.
    private static func isPalm(_ t: UITouch) -> Bool {
        #if canImport(UIKit)
        t.majorRadius > 64
        #else
        false
        #endif
    }
    private func cancelFingers() {
        let all = fingers; fingers = [:]
        for var e in all.values { e.button?.press(false); if e.button == nil { e.finger.phase = .cancel; e.owner?.touch(e.finger) } }
    }
}

extension SKNode {
    /// This node and everything below it. For tests: the number must not grow from match to match.
    var nodeCount: Int { children.reduce(1) { $0 + $1.nodeCount } }
}

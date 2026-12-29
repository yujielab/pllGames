import SpriteKit

/// One picture of the art folder: its name, its size in art units and the point that sits on the node's position.
/// The constants are written by `Art/export.mjs` into `Sprites.generated.swift`.
public struct Sprite: Hashable, Sendable {
    public let name: String
    public let width: CGFloat, height: CGFloat
    public let anchor: CGPoint

    public init(_ name: String, _ width: CGFloat, _ height: CGFloat, _ x: CGFloat, _ y: CGFloat) {
        self.name = name; self.width = width; self.height = height; anchor = CGPoint(x: x, y: y)
    }
    public var size: CGSize { CGSize(width: width, height: height) }
    public var texture: SKTexture { Textures.shared[name] }

    /// A node that shows this picture. Place it in a container that is scaled from art units to points.
    public func node(at p: CGPoint = .zero, scale: CGFloat = 1, z: CGFloat = 0) -> SKSpriteNode {
        let n = SKSpriteNode(texture: texture, size: size)
        n.anchorPoint = anchor; n.position = p; n.zPosition = z; n.setScale(scale)
        return n
    }
}

/// A place in a picture that the artist has marked: where a thing sits on a head, where a head sits on its neck. In art units from the registration point, y upwards; `tilt` in degrees, counterclockwise.
public struct Mark: Sendable, Equatable {
    public let x, y, tilt, width: CGFloat
    public init(_ x: CGFloat, _ y: CGFloat, _ tilt: CGFloat = 0, _ width: CGFloat = 0) { self.x = x; self.y = y; self.tilt = tilt; self.width = width }
    public var point: CGPoint { CGPoint(x: x, y: y) }
    public var angle: CGFloat { tilt * .pi / 180 }
}
public extension Sprite {
    func mark(_ place: String) -> Mark? { Sprite.marks["\(name)/\(place)"] }
    /// The plain white shape of this picture, same size and registration point. Only pictures with `cast` in Art/sprites have one.
    var cast: Sprite? { Sprite.casts[name] }
    /// The bright rim of this picture on the side the light comes from. Only pictures with `edge` in Art/export.mjs or Art/sprites have one.
    var edge: Sprite? { Sprite.edges[name] }
}
/// The one hard shadow of this world: every prop throws it to the lower right at noon, longer and to the front when the sun is low.
public enum Shade {
    public static let day = Palette.navy, gold = Palette.hex(0x7A4A64), storm = Palette.hex(0x1C2F4F), alpha: CGFloat = 0.34, shift = CGPoint(x: 9, y: -7)
    /// The shadow of a picture, coloured and dark, at its place beside the thing. Whoever moves or turns the thing moves the shadow along: it always falls to the lower right.
    public static func of(_ s: Sprite, z: CGFloat = -0.05) -> SKSpriteNode? {
        guard let c = s.cast else { return nil }
        let n = c.node(at: shift, z: z); n.color = day; n.colorBlendFactor = 1; n.alpha = alpha
        return n
    }
    /// The bright rim of a picture, a child for the node that shows it. When that node changes its picture, call `follow` too.
    public static func edge(_ s: Sprite, _ color: SKColor, alpha: CGFloat) -> SKSpriteNode? {
        guard let e = s.edge else { return nil }
        let n = e.node(z: 0.05); n.color = color; n.colorBlendFactor = 1; n.alpha = alpha; n.blendMode = .screen
        return n
    }
    public static func follow(_ rim: SKSpriteNode?, _ s: Sprite) {
        guard let rim else { return }
        if let e = s.edge { rim.isHidden = false; rim.show(e) } else { rim.isHidden = true }
    }

    /// What the light of the hour does to a shadow. The bay knows the hour, everybody who throws a shadow may ask.
    public struct Hour: Equatable, Sendable {
        /// 0 to 1 each: the golden order, the rosy time after it, the night of the last thirty seconds.
        public var gold: CGFloat = 0, late: CGFloat = 0, night: CGFloat = 0
        public init(gold: CGFloat = 0, late: CGFloat = 0, night: CGFloat = 0) { self.gold = gold; self.late = late; self.night = night }
        private func mix(_ noon: CGFloat, _ g: CGFloat, _ l: CGFloat, _ n: CGFloat) -> CGFloat {
            let x = noon + (l - noon) * late, y = x + (g - x) * gold
            return y + (n - y) * night
        }
        public var shift: CGPoint { CGPoint(x: mix(9, 4, 5, 0), y: mix(-7, -14, -10, -5)) }
        public var alpha: CGFloat { mix(0.34, 0.40, 0.36, 0.52) }
        public var color: SKColor {
            let c: [(CGFloat, CGFloat, CGFloat, CGFloat)] = [(0x24, 0x7A, 0x4E, 0x0F), (0x40, 0x4A, 0x44, 0x1E), (0x6E, 0x64, 0x70, 0x3C)], v = c.map { mix($0.0, $0.1, $0.2, $0.3) / 255 }
            return SKColor(red: v[0], green: v[1], blue: v[2], alpha: 1)
        }
    }
    @MainActor public static var hour = Hour()
}

public extension SKSpriteNode {
    /// Changes the picture and keeps position and scale. Every picture brings its own size and anchor.
    func show(_ s: Sprite) {
        let x = xScale, y = yScale                                                       // the size counts at scale 1, whatever SpriteKit makes of it at another one
        if x != 1 || y != 1 { xScale = 1; yScale = 1 }
        texture = s.texture; size = s.size; anchorPoint = s.anchor
        if x != 1 || y != 1 { xScale = x; yScale = y }
    }
}

/// Keeps every texture once, but only as long as the screen that uses it. Small screens shrink the pictures a lot, so all of them use mipmaps.
/// On the device the pictures of a group lie on a few big sheets, an atlas (`App/Art.xcassets/<group>.spriteatlas`). It is loaded as a whole, and one after the other: asked for a
/// hundred single pictures of one sheet, SpriteKit reads the whole sheet a hundred times at once, which took seven seconds and four gigabytes. A few big backgrounds have no group: they stand for themselves.
@MainActor public final class Textures {
    public static let shared = Textures()
    /// The group of a picture.
    private static let home = Dictionary(Sprite.groups.flatMap { g in g.value.map { ($0, g.key) } }) { a, _ in a }
    private var cache: [String: SKTexture] = [:], old: [String: SKTexture] = [:], atlases: [String: SKTextureAtlas] = [:]
    /// What the current screen has ordered. It stays, also when no node shows it yet. The curtain closes every screen, so it never goes.
    private var kept: Set<String> = []
    private let always: Set<String> = ["curtain"]
    /// Groups that are being loaded in the background or wait for it, and those that are there. SpriteKit crashes when the main thread touches a picture that the
    /// background is just loading, so nobody ever gets one of the first kind: whoever cannot wait gets a copy of his own.
    private var coming: Set<String> = [], ready: Set<String> = [], queue: [String] = [], isBusy = false, copies: [String: SKTexture] = [:]
    private var waiting: [(groups: Set<String>, done: @MainActor () -> Void)] = []
    private var isNaming = false
    /// While a screen is being made it only says which pictures it will show. `prepare` brings them, and none is drawn before: so nobody comes too late here.
    public func naming<T>(_ make: () -> T) -> T { isNaming = true; defer { isNaming = false }; return make() }
    #if DEBUG
    private let start = ProcessInfo.processInfo.systemUptime
    /// Groups that somebody has asked for although no list names them: their pictures are read from the disk in the middle of the game, and it stops for that long.
    public private(set) var late: [String: String] = [:]
    private func note(_ t: String) {
        print(t + " \(Int((ProcessInfo.processInfo.systemUptime - start) * 1000))")
        #if canImport(UIKit)
        fflush(nil)
        #endif
    }
    #endif

    public subscript(name: String) -> SKTexture {
        let g = Self.home[name] ?? name
        if coming.contains(g) {
            if let c = copies[name] { return c }
            let c = SKTexture(imageNamed: name); c.usesMipmaps = true; copies[name] = c
            return c
        }
        if !isNaming, ready.insert(g).inserted {                                                      // whoever asks uses it at once, and SpriteKit loads it then
            #if DEBUG
            if !always.contains(g) { late[g] = name; note("LATE \(g) (\(name))") }
            #endif
        }
        return known(name)
    }
    private func known(_ name: String) -> SKTexture {
        if let t = cache[name] { return t }
        let t = old[name] ?? Self.home[name].map { atlas($0).textureNamed(name) } ?? SKTexture(imageNamed: name)
        t.usesMipmaps = true; cache[name] = t
        return t
    }
    private func atlas(_ g: String) -> SKTextureAtlas {
        if let a = atlases[g] { return a }
        let a = SKTextureAtlas(named: g); atlases[g] = a
        return a
    }
    /// The next screen begins and has ordered these groups. What it shares with the last one is not loaded again; the rest is given back by `forget`.
    public func turn(_ list: [String]) {
        old.merge(cache) { a, _ in a }; kept = Self.groups(list).union(always); cache = old.filter { Self.home[$0.key] == nil && kept.contains($0.key) }
    }
    public func forget() {
        old = [:]; let used = kept.union(cache.keys.map { Self.home[$0] ?? $0 })
        ready.formIntersection(used); atlases = atlases.filter { used.contains($0.key) || coming.contains($0.key) }
    }
    /// The groups of a list in which single pictures may stand too.
    private static func groups(_ list: [String]) -> Set<String> { Set(list.map { Sprite.groups[$0] == nil ? home[$0] ?? $0 : $0 }) }
    /// Brings these groups into memory, so that nothing stutters when it appears for the first time. `then` runs when all of them are there, whoever asked for them first.
    public func prepare(_ list: [String], then done: @escaping @MainActor () -> Void) {
        let groups = Self.groups(list)
        let fresh = groups.filter { !ready.contains($0) && !coming.contains($0) }.sorted()
        guard !fresh.isEmpty || !groups.isDisjoint(with: coming) else { return done() }
        waiting.append((groups, done)); coming.formUnion(fresh)
        queue = fresh + queue.filter(groups.contains) + queue.filter { !groups.contains($0) }          // the last wish first
        if !isBusy { next() }
    }
    private func next() {
        isBusy = !queue.isEmpty
        guard isBusy else { return }
        let g = queue.removeFirst()
        #if canImport(UIKit)
        let over: @Sendable () -> Void = { Task { @MainActor in self.brought(g) } }
        #else
        let over: @Sendable () -> Void = { MainActor.assumeIsolated { self.brought(g) } }             // the browser has one thread, and often the pictures too
        #endif
        guard let names = Sprite.groups[g] else { return SKTexture.preload([known(g)], withCompletionHandler: over) }
        #if DEBUG && canImport(UIKit)
        if Self.way == 1 || Self.way == 2, atlases[g] == nil { return bring(g, names) }                // whoever has asked for one of its pictures already keeps that atlas
        let t = ProcessInfo.processInfo.systemUptime; defer { print("MAIN \(g) \(Int((ProcessInfo.processInfo.systemUptime - t) * 1000)) ms") }
        #endif
        let a = atlas(g); names.forEach { a.textureNamed($0).usesMipmaps = true }                     // now, so that they are made in the background too
        a.preload(completionHandler: over)
    }
    #if DEBUG
    /// Only for the question "smooth" of the Lab: does the picture stand still while a group is loaded? 0 = as the game does it, 1 = the atlas is made in the background too, 2 = SpriteKit makes it from its name, 3 = as 0, but only when the wave covers everything.
    static let way = { let w = ProcessInfo.processInfo.arguments; return w.firstIndex(of: "-way").flatMap { $0 + 1 < w.count ? Int(w[$0 + 1]) : nil } ?? 0 }()
    #if canImport(UIKit)
    private func bring(_ g: String, _ names: [String]) {
        let there: @Sendable (SKTextureAtlas) -> Void = { new in nonisolated(unsafe) let a = new; Task { @MainActor in self.atlases[g] = a; self.brought(g) } }
        if Self.way == 2 { return SKTextureAtlas.preloadTextureAtlasesNamed([g]) { _, all in all.forEach { a in names.forEach { a.textureNamed($0).usesMipmaps = true }; there(a) } } }
        DispatchQueue.global(qos: .userInitiated).async {
            nonisolated(unsafe) let a = SKTextureAtlas(named: g); names.forEach { a.textureNamed($0).usesMipmaps = true }
            a.preload { there(a) }
        }
    }
    #endif
    #endif
    private func brought(_ g: String) {
        #if DEBUG
        note("LOAD \(g)")
        #endif
        arrived(g); next()
    }
    private func arrived(_ g: String) {
        coming.remove(g); ready.insert(g); copies = copies.filter { Self.home[$0.key] != g }
        let done = waiting.filter { $0.groups.isDisjoint(with: coming) }
        waiting.removeAll { $0.groups.isDisjoint(with: coming) }
        done.forEach { $0.done() }
    }
}

/// Plays a row of pictures on a sprite node, like a cartoon on twos. Drive it from `update`, or let it run on its own with `loop`.
public extension SKAction {
    /// One pass through the frames.
    static func frames(_ list: [Sprite], fps: Double = 10) -> SKAction {
        .sequence(list.map { s in .sequence([.show(s), .wait(forDuration: 1 / fps)]) })
    }
    static func loop(_ list: [Sprite], fps: Double = 10) -> SKAction { .repeatForever(.frames(list, fps: fps)) }
    static func show(_ s: Sprite) -> SKAction { .on { ($0 as? SKSpriteNode)?.show(s) } }
    /// Runs game code from an action. SpriteKit calls it on the main thread.
    static func call(_ body: @escaping @MainActor () -> Void) -> SKAction { .run { MainActor.assumeIsolated { body() } } }
    /// Like `call`, with the node the action runs on.
    static func on(_ body: @escaping @MainActor (SKNode) -> Void) -> SKAction { .customAction(withDuration: 0) { node, _ in MainActor.assumeIsolated { body(node) } } }
}

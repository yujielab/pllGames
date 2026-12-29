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
}
/// The one hard shadow of this world: every prop throws it to the lower right.
public enum Shade {
    public static let day = Palette.navy, gold = Palette.hex(0x7A4A64), storm = Palette.hex(0x1C2F4F), alpha: CGFloat = 0.34, shift = CGPoint(x: 9, y: -7)
    /// The shadow of a picture, coloured and dark, at its place beside the thing. Whoever moves or turns the thing moves the shadow along: it always falls to the lower right.
    public static func of(_ s: Sprite, z: CGFloat = -0.05) -> SKSpriteNode? {
        guard let c = s.cast else { return nil }
        let n = c.node(at: shift, z: z); n.color = day; n.colorBlendFactor = 1; n.alpha = alpha
        return n
    }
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
@MainActor public final class Textures {
    public static let shared = Textures()
    private var cache: [String: SKTexture] = [:], old: [String: SKTexture] = [:]
    /// Pictures that are being loaded in the background, and those that are there. SpriteKit crashes when the main thread asks for the size of a picture that the
    /// background is just loading, so nobody ever gets one of the first kind: whoever cannot wait gets a copy of his own.
    private var coming: Set<String> = [], ready: Set<String> = [], copies: [String: SKTexture] = [:]
    private var waiting: [(names: Set<String>, done: @MainActor () -> Void)] = []

    public subscript(name: String) -> SKTexture {
        if coming.contains(name) {
            if let c = copies[name] { return c }
            let c = Self.make(name); copies[name] = c
            return c
        }
        ready.insert(name)                                                                            // whoever asks uses it at once, and SpriteKit loads it then
        return known(name)
    }
    /// For the measurement on the Mac: 0 = picture by picture, 1 = whole atlases at once, 2 = one atlas after the other, 3 = picture by picture, one atlas after the other, the first picture alone.
    private static let way = UserDefaults.standard.integer(forKey: "way")
    private static let home = Dictionary(Sprite.groups.flatMap { g in g.value.map { ($0, g.key) } }) { a, _ in a }
    private static var atlases: [String: SKTextureAtlas] = [:]
    private static func atlas(_ g: String) -> SKTextureAtlas { if let a = atlases[g] { return a }; let a = SKTextureAtlas(named: g); atlases[g] = a; return a }
    private static func make(_ name: String) -> SKTexture {
        let t: SKTexture = if way == 1 || way == 2, let g = home[name] { atlas(g).textureNamed(name) } else { SKTexture(imageNamed: name) }
        t.usesMipmaps = true
        return t
    }
    private func known(_ name: String) -> SKTexture {
        if let t = cache[name] { return t }
        let t = old[name] ?? Self.make(name)
        cache[name] = t
        return t
    }
    /// The next screen begins. What it shares with the last one is not loaded again; the rest is given back by `forget`.
    public func turn() { old.merge(cache) { a, _ in a }; cache = [:] }
    public func forget() { old = [:]; ready.formIntersection(cache.keys) }
    /// Brings single pictures and all pictures of these groups (the folders `App/Art.xcassets/<group>.spriteatlas`) into memory, so that nothing stutters when it appears for the first time.
    /// `then` runs when all of them are there, whoever asked for them first.
    public func prepare(_ groups: [String], then done: @escaping @MainActor () -> Void) {
        let names = Set(groups.flatMap { Sprite.groups[$0] ?? [$0] }), fresh = names.filter { !ready.contains($0) && !coming.contains($0) }      // a group or a single picture
        guard !names.isDisjoint(with: coming) || !fresh.isEmpty else { return done() }
        waiting.append((names, done))
        guard !fresh.isEmpty else { return }
        let list = fresh.map(known); coming.formUnion(fresh)
        let start = ProcessInfo.processInfo.systemUptime, homes = Set(fresh.compactMap { Self.home[$0] }).sorted(), single = fresh.filter { Self.home[$0] == nil }.map(known), n = homes.count
        let over: @Sendable () -> Void = { Task { @MainActor in print("LOAD \(fresh.count) pictures, \(n) atlases: \(Int((ProcessInfo.processInfo.systemUptime - start) * 1000)) ms"); self.arrived(Set(fresh)) } }
        switch Self.way {
        case 1: SKTextureAtlas.preloadTextureAtlases(homes.map(Self.atlas)) { over() }
        case 2: oneByOne(homes) { SKTexture.preload(single, withCompletionHandler: over) }
        case 3: oneByOne(homes, of: Set(fresh)) { SKTexture.preload(single, withCompletionHandler: over) }
        default: SKTexture.preload(list, withCompletionHandler: over)
        }
    }
    private func oneByOne(_ rest: [String], then: @escaping @MainActor () -> Void) {
        guard let g = rest.first else { return then() }
        Self.atlas(g).preload { Task { @MainActor in self.oneByOne(Array(rest.dropFirst()), then: then) } }
    }
    private func oneByOne(_ rest: [String], of names: Set<String>, then: @escaping @MainActor () -> Void) {
        guard let g = rest.first else { return then() }
        let l = names.filter { Self.home[$0] == g }.sorted()
        SKTexture.preload([known(l[0])]) {
            Task { @MainActor in SKTexture.preload(l.map { self.known($0) }) { Task { @MainActor in self.oneByOne(Array(rest.dropFirst()), of: names, then: then) } } }
        }
    }
    private func arrived(_ names: Set<String>) {
        coming.subtract(names); names.forEach { copies[$0] = nil }
        ready.formUnion(names.filter { cache[$0] != nil || old[$0] != nil })
        let done = waiting.filter { $0.names.isDisjoint(with: coming) }
        waiting.removeAll { $0.names.isDisjoint(with: coming) }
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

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
    public subscript(name: String) -> SKTexture {
        if let t = cache[name] { return t }
        let t: SKTexture
        if let known = old[name] { t = known } else { t = SKTexture(imageNamed: name); t.usesMipmaps = true }
        cache[name] = t
        return t
    }
    /// The next screen begins. What it shares with the last one is not loaded again; the rest is given back by `forget`.
    public func turn() { old.merge(cache) { a, _ in a }; cache = [:] }
    public func forget() { old = [:] }
    /// Brings single pictures and all pictures of these groups (the folders `App/Art.xcassets/<group>.spriteatlas`) into memory, so that nothing stutters when it appears for the first time.
    public func prepare(_ groups: [String], then done: @escaping @MainActor () -> Void) {
        let names = groups.flatMap { Sprite.groups[$0] ?? [$0] }                                     // a group or a single picture
        guard !names.isEmpty else { return done() }
        #if DEBUG && canImport(UIKit)
        let start = ProcessInfo.processInfo.systemUptime
        SKTexture.preload(names.map { self[$0] }) { Task { @MainActor in print("LOAD \(names.count) pictures, \(groups.count) groups: \(Int((ProcessInfo.processInfo.systemUptime - start) * 1000)) ms"); done() } }
        #else
        SKTexture.preload(names.map { self[$0] }) { Task { @MainActor in done() } }
        #endif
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

@MainActor public class SKTexture: Equatable {
    public let name: String
    let part: CGRect
    public var usesMipmaps = false
    public var filteringMode: SKTextureFilteringMode = .linear
    /// Pictures live as long as somebody holds one of their textures: a sheet with all its pictures, or a picture that stands for itself.
    private let hold: SKHost.Hold
    public init(imageNamed name: String) { self.name = name; part = CGRect(x: 0, y: 0, width: 1, height: 1); hold = SKHost.Hold(name) }
    init(_ name: String, in atlas: SKHost.Hold) { self.name = name; part = CGRect(x: 0, y: 0, width: 1, height: 1); hold = atlas }
    public init(rect: CGRect, in t: SKTexture) {
        name = t.name; hold = t.hold
        part = CGRect(x: t.part.minX + rect.minX * t.part.width, y: t.part.minY + rect.minY * t.part.height, width: rect.width * t.part.width, height: rect.height * t.part.height)
    }
    public func textureRect() -> CGRect { part }
    public func size() -> CGSize { let s = SKHost.canvas?.textureSize(name) ?? .zero; return CGSize(width: s.width * part.width, height: s.height * part.height) }
    public func preload(completionHandler: @escaping @Sendable () -> Void) { SKHost.bring(name, completionHandler) }
    /// The game only ever asks for one at a time.
    public static func preload(_ t: [SKTexture], withCompletionHandler done: @escaping @Sendable () -> Void) { if let one = t.first { one.preload(completionHandler: done) } else { done() } }
    nonisolated public static func == (l: SKTexture, r: SKTexture) -> Bool { l === r }
}
public enum SKTextureFilteringMode: Int { case nearest, linear }
@MainActor public class SKTextureAtlas {
    private let name: String, hold: SKHost.Hold
    public init(named name: String) { self.name = name; hold = SKHost.Hold(name) }
    public func textureNamed(_ name: String) -> SKTexture { SKTexture(name, in: hold) }
    public func preload(completionHandler: @escaping @Sendable () -> Void) { SKHost.bring(name, completionHandler) }
}
public extension SKHost {
    /// Brings the pictures of a sheet and says when they are there. A page that has everything at hand answers at once.
    static var fetch: (_ name: String, _ done: @escaping @Sendable () -> Void) -> Void = { $1() }
    /// Nobody shows a picture of this sheet any more.
    nonisolated(unsafe) static var drop: (_ name: String) -> Void = { _ in }
    static func bring(_ name: String, _ done: @escaping @Sendable () -> Void) { fetch(name, done) }
    nonisolated(unsafe) fileprivate static var holders: [String: Int] = [:]
    /// Counts who holds a sheet. The page has one thread, so nothing can come in between.
    nonisolated final class Hold {
        private let name: String
        init(_ name: String) { self.name = name; SKHost.holders[name, default: 0] += 1 }
        deinit { let n = SKHost.holders[name]! - 1; SKHost.holders[name] = n == 0 ? nil : n; if n == 0 { SKHost.drop(name) } }
    }
}

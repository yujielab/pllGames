@MainActor public class SKTexture: Equatable {
    public let name: String
    let part: CGRect
    public var usesMipmaps = false
    public var filteringMode: SKTextureFilteringMode = .linear
    public init(imageNamed name: String) { self.name = name; part = CGRect(x: 0, y: 0, width: 1, height: 1) }
    public init(rect: CGRect, in t: SKTexture) {
        name = t.name
        part = CGRect(x: t.part.minX + rect.minX * t.part.width, y: t.part.minY + rect.minY * t.part.height, width: rect.width * t.part.width, height: rect.height * t.part.height)
    }
    public func textureRect() -> CGRect { part }
    public func size() -> CGSize { let s = SKHost.canvas?.textureSize(name) ?? .zero; return CGSize(width: s.width * part.width, height: s.height * part.height) }
    public func preload(completionHandler: @escaping @Sendable () -> Void) { completionHandler() }
    public static func preload(_ t: [SKTexture], withCompletionHandler done: @escaping @Sendable () -> Void) { done() }
    nonisolated public static func == (l: SKTexture, r: SKTexture) -> Bool { l === r }
}
public enum SKTextureFilteringMode: Int { case nearest, linear }
@MainActor public class SKTextureAtlas {
    public init(named: String) {}
    public func textureNamed(_ name: String) -> SKTexture { SKTexture(imageNamed: name) }
    public func preload(completionHandler: @escaping @Sendable () -> Void) { completionHandler() }
    public static func preloadTextureAtlases(_ a: [SKTextureAtlas], withCompletionHandler done: @escaping @Sendable () -> Void) { done() }
}

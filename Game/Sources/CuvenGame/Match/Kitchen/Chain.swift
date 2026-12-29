import CuvenCore

/// The trick of a good cook: the layer above the beef hangs ready before the beef comes, and then everything lands one after the other, like the end of a joke: ba, dum, tss.
/// This one listens for it, and shows an idle right thumb that it exists.
struct Chain {
    /// Seconds after a landing in which the next one still belongs to it, and seconds a thumb has to be idle.
    private static let gap = 0.9, idle = 0.6
    /// Whoever has done it so often knows it.
    private static let lessons = 5
    private var left = 0.0, drums = 0, chains = 0, rest = 0.0, shown: Int?

    /// The right thumb is busy.
    mutating func touch() { rest = 0 }
    /// The beef is on its way, and the next layer that hung ready for it comes right behind.
    mutating func begin() { left = Self.gap; drums = 0 }
    /// Another layer has landed: which drum it gets, nil = it stands alone.
    mutating func land() -> Int? {
        guard left > 0 else { return nil }
        left = Self.gap; drums += 1; if drums == 1 { chains += 1 }
        return min(2, drums - 1)
    }
    mutating func stop() { left = 0 }
    /// The food that could be hung up now, said once for every beef. `isFree` = nothing else asks for attention.
    mutating func hint(_ dt: Double, _ k: Kitchen, isFree: Bool) -> Food? {
        left = max(0, left - dt); rest += dt
        guard isFree, chains < Self.lessons, rest > Self.idle, k.wanted == .patty, k.load == nil, k.waiting == nil, !k.isStunned, shown != k.done, let f = Self.above(k) else { return nil }
        shown = k.done; return f
    }
    /// What lies on the beef that comes next.
    static func above(_ k: Kitchen) -> Food? { k.order?.layers.dropFirst(k.done).first { $0 != .patty } }
    /// A new burger begins.
    mutating func newOrder() { shown = nil }
}

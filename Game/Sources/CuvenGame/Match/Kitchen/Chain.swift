import CuvenCore

/// The trick of a good cook: the layer above the beef hangs ready before the beef comes, and then everything lands one after the other, like the end of a joke: ba, dum, tss.
struct Chain {
    /// Seconds after a landing in which the next one still belongs to it.
    private static let gap = 0.9
    private var left = 0.0, drums = 0

    /// The beef is on its way, and the next layer that hung ready for it comes right behind.
    mutating func begin() { left = Self.gap; drums = 0 }
    /// Another layer has landed: which drum it gets, nil = it stands alone.
    mutating func land() -> Int? {
        guard left > 0 else { return nil }
        left = Self.gap; drums += 1; return min(2, drums - 1)
    }
    mutating func stop() { left = 0 }
    mutating func update(_ dt: Double) { left = max(0, left - dt) }
    /// What lies on the beef that comes next.
    static func above(_ k: Kitchen) -> Food? { k.order?.layers.dropFirst(k.done).first { $0 != .patty } }
}

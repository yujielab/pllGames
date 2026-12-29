import SpriteKit

/// Only one actor is on stage. Whoever wants to be funny asks for the light first: what the player must react to always gets it, what has just hit comes second,
/// and the last laugh of a gag only when nobody else is on and the last one is a while ago. Nobody ever waits in a queue: a gag that is not told now is left out,
/// because a joke that comes late is none.
public final class Spotlight {
    public enum Rank: Int, Sendable { case topper, hit, order }
    /// Two last laughs are at least this many seconds apart.
    public static let rest: CGFloat = 10
    private var rank: Rank?, left: CGFloat = 0, cut: (() -> Void)?, quiet: CGFloat = 6
    public init() {}

    /// Takes the stage for `seconds`. False = not now, leave it out. `cut` is called when somebody more important comes on: be gone within 0.1 s.
    public func take(_ r: Rank, for seconds: CGFloat, cut: (() -> Void)? = nil) -> Bool {
        if let now = rank, r.rawValue < now.rawValue || r == .topper { return false }
        if r == .topper, quiet > 0 { return false }
        let old = self.cut
        rank = r; left = seconds; self.cut = cut
        if r == .topper { quiet = Self.rest + seconds }
        old?()
        return true
    }
    /// Ready before the time was over.
    public func leave(_ r: Rank) { if rank == r { rank = nil; cut = nil } }
    /// Nothing may be said any more: the match is over.
    public func clear() { let c = cut; rank = nil; cut = nil; quiet = 0; c?() }
    public var isFree: Bool { rank == nil }

    func update(_ dt: CGFloat) {
        quiet = max(0, quiet - dt)
        guard rank != nil else { return }
        left -= dt
        if left <= 0 { rank = nil; cut = nil }
    }
}

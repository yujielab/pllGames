import CuvenCore

/// A patty takes ten seconds: whoever lets a place on the iron stand empty has to wait for it later. This tells the left thumb when it rests although more meat will be needed.
/// The right thumb has `Chain`.
struct Reminder {
    /// Seconds a thumb has to rest, and between two reminders. Whoever has filled the iron so often knows it.
    private static let idle = 1.0, pause = 4.0, lessons = 5
    private var rest = 0.0, fills = 0, isFull = false, hasWarned = false

    /// The left thumb is busy.
    mutating func touch() { rest = 0 }
    /// The places on which the outline of a patty should breathe now. `next` = the order after this one, `left` = seconds until the end. `isFree` = nothing else asks for attention.
    mutating func places(_ dt: Double, _ k: Kitchen, next: Order?, left: Double, isFree: Bool) -> [Int] {
        rest += dt; let empty = k.spots.indices.filter { k.spots[$0] == nil }
        if empty.isEmpty != isFull { isFull.toggle(); if isFull { fills += 1 } }
        guard isFree, !empty.isEmpty, fills < Self.lessons else { return [] }
        // the short burgers of the high tide need a patty every four seconds
        if left < 35, left > 30, !hasWarned { hasWarned = true; rest = -Self.pause; return empty }
        let meat = k.spots.count { $0.map { $0.stage != .charcoal } ?? false } + k.tray.count
        guard rest > Self.idle, meat < beefs(k.order, from: k.done) + beefs(next, from: 0) else { return [] }
        rest = -Self.pause; return [empty[0]]
    }
    private func beefs(_ o: Order?, from i: Int) -> Int { o?.layers.dropFirst(i).count { $0 == .patty } ?? 0 }
}

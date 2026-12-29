import SpriteKit

/// One rule for every pose, every mood and every window: its brows end below whatever hangs at the top, its mouth ends above the water in front, and neither leaves the window at the side.
/// A wave that needs more room than that moves aside, goes up or down, and when nothing else helps it makes itself smaller.
struct WaveFit {
    /// How far it is moved from the place where it wants to be, in units of the bay, and how much of its size is left.
    private(set) var x = 0.0, y = 0.0, scale = 1.0
    /// How tall it may stretch itself now, 1 = as drawn.
    private(set) var tall = 9.0
    /// The pose it has been put right for.
    private var last = (low: 0.0, reach: 0.0)
    /// Something new hangs in its way, a balloon or a plate: seconds since then, how many there were, and how high it stood. It ducks quickly, but one sees it go.
    private var room = (age: 9.0, count: 99, y: 0.0)
    private static let ducks = 0.1

    /// `foot` and `size` = where it wants to be. `signs` = what hangs in the window, the first one lies above the whole window; `water` = upper edge of the water in front of it. `plate` = something in the middle of the sky: it looks past it if it can, else it stays behind it. All in units from the sill.
    /// A new pose has its place in the same frame, a cut from drawing to drawing. After that it glides: `pace` = how quickly, per second; nil = never.
    mutating func update(_ dt: Double, _ head: Gulper.Head, foot: CGPoint, size s: Double, side: Double, signs all: [CGRect], plate: CGRect?, gap: Double, water: Double, pace: Double?) {
        guard let window = all.first else { return }
        let left = Double(window.minX) + 3 * gap, right = Double(window.maxX) - 3 * gap, back = -head.from * s, ahead = head.reach * s
        // first the sides: as far as its eyes and its mouth need it
        let low = left + (side > 0 ? back : ahead), high = right - (side > 0 ? ahead : back), stand = low < high ? min(max(foot.x, low), high) : (low + high) / 2
        var best = (x: 0.0, scale: 0.0, top: 0.0, worth: -99.0)
        for signs in plate.map({ [all + [$0], all] }) ?? [all] where best.scale < 0.62 { best.worth = -99; for i in -20 ... 20 {
            let at = stand + 12 * Double(i), toLeft = at - left, toRight = right - at
            var k = min(1, (side > 0 ? toLeft : toRight) / back, (side > 0 ? toRight : toLeft) / ahead); if k < 0.3 { continue }
            let a = at + side * head.from * s * k, b = at + side * head.to * s * k
            var top = 999.0; for r in signs where Double(r.minX) < max(a, b) + gap && Double(r.maxX) > min(a, b) - gap { top = min(top, Double(r.minY)) }
            k = min(k, (top - gap - water) / ((head.top - head.low) * s))
            let worth = k - 0.0015 * abs(at - stand) - 0.0006 * abs(at - foot.x - x); if worth > best.worth { best = (at - foot.x, k, top - gap, worth) }
        } }
        // up until its mouth is out of the water, then down until its brows are free
        let k = max(0.5, best.scale), up = max(0, water - foot.y - head.low * s * k), down = max(0, foot.y + up + head.top * s * k - best.top), isNew = head.low != last.low || head.reach != last.reach, u = isNew ? 1 : pace.map { 1 - exp(-$0 * dt) } ?? 1
        last = (head.low, head.reach)
        x += (best.x - x) * u; y += (up - down - y) * u; scale += (k - scale) * u
        // the brows do not wait until it has arrived
        let count = all.count + (plate == nil ? 0 : 1), free = min(y, best.top - foot.y - head.top * s * scale); if count > room.count, pace != nil { room.age = 0 }; room.count = count; room.age += dt
        let v = min(1, room.age / Self.ducks); y = v < 1 ? room.y + (free - room.y) * v * v * (3 - 2 * v) : free; if v >= 1 { room.y = y }
        tall = v < 1 ? 9 : (best.top - foot.y - y) / (head.top * s * scale)
    }
    /// It leaps, or it is somewhere where nothing hangs above it: back to where it wants to be.
    mutating func release(_ dt: Double, pace: Double?) {
        let u = pace.map { exp(-$0 * dt) } ?? 0; x *= u; y *= u; scale = 1 + (scale - 1) * u; tall = 9
    }
}

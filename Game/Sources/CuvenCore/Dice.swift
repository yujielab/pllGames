/// Repeatable random numbers (mulberry32). The server uses the same function, so a seed gives the same match on both sides.
public struct Dice: RandomNumberGenerator, Sendable {
    private var state: UInt32
    public init(seed: UInt32) { state = seed }
    public mutating func roll() -> UInt32 {
        state &+= 0x6D2B_79F5
        var t = (state ^ (state >> 15)) &* (1 | state)
        t = (t &+ ((t ^ (t >> 7)) &* (61 | t))) ^ t
        return t ^ (t >> 14)
    }
    /// 0 ..< n
    public mutating func pick(_ n: Int) -> Int { Int((UInt64(roll()) * UInt64(n)) >> 32) }
    public mutating func next() -> UInt64 { UInt64(roll()) << 32 | UInt64(roll()) }
    /// 0 ..< 1
    public mutating func unit() -> Double { Double(roll()) / 4_294_967_296 }
}

/// What the player does against a prank that has arrived. One value per prank, fed with time and fingers; the views draw it.
/// Positions are parts of the window, 0...1, from the top left corner.
public struct Defence: Sendable {
    public enum Outcome: Sendable, Equatable { case countered, hit }
    public let kind: Prank, flight: Wire.Flight
    /// Seconds since the impact, negative while it is still flying towards us.
    public internal(set) var age: Double
    /// 0...1: how far the counter-move has got (ink wiped off, seconds held).
    public internal(set) var progress = 0.0
    /// Set once.
    public internal(set) var outcome: Outcome?
    /// Seconds in which the counter-move works.
    public let window: Double

    /// Skeleton: the bodies follow.
    public init(_ flight: Wire.Flight, matchTime: Double, rules: Rules = .standard) { kind = Prank(rawValue: max(0, min(3, flight.k - 1)))!; self.flight = flight; age = matchTime - Double(flight.hit) / 1000; window = 1.5 }
    public mutating func step(_ dt: Double, fingersDown: Int) { age += dt }
    /// The gull was touched.
    public mutating func swat() {}
    /// A finger rubbed over the ink, distance in parts of the window's height.
    public mutating func rub(_ distance: Double) {}
    /// The fish was flicked, speed in window heights per second.
    public mutating func flick(speed: Double) {}
}

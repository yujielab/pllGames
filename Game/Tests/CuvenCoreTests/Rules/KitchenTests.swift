import Testing
@testable import CuvenCore

/// A kitchen that has an order and nothing to wait for.
func kitchen(_ order: String, rules: Rules = .standard) -> Kitchen { var k = Kitchen(rules: rules); k.begin(Order(order)!); k.step(0.2); k.events = []; return k }

extension Kitchen {
    /// Holds a crate and lets go at the given pass through the middle (1 = first).
    mutating func stack(_ f: Food, pass: Int = 3) { hold(f); step(f.isSauce ? 1 : 0.45 + 0.4 * Double(pass - 1)); release(f); step(0.25) }
    /// A perfect patty lies on the tray at once.
    mutating func ready(_ n: Int = 1) { for _ in 0 ..< n { tray.append(Beef()) } }
}

@Suite struct KitchenTests {
    @Test func aPerfectBurger() {
        var k = kitchen("BLk")
        #expect(k.tap(spot: 0) == nil)
        k.step(0.45); #expect(k.events == [.pressed(spot: 0)])
        k.step(5); #expect(k.events.last == .star(spot: 0, side: 1))
        #expect(k.tap(spot: 0) == nil)
        k.step(0.45 + 5); #expect(k.tap(spot: 0) == nil)
        #expect(k.layers.count == 1 && k.wanted == .lettuce)
        k.stack(.lettuce); k.stack(.ketchup)
        #expect(k.isComplete)
        guard case .served(let s) = k.ring() else { Issue.record("not served"); return }
        #expect(s.quality >= 98 && s.grade == .superb && s.mistakes == 0)
        #expect(k.order == nil && k.layers.isEmpty)
    }
}

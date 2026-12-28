/// Everything that can lie between the two halves of a bun. `code` is the letter used in orders on the wire.
public enum Food: Int, CaseIterable, Codable, Sendable {
    case lettuce, tomato, onion, pickles, cheddar, egg, ketchup, house, mustard, patty

    public var code: Character { ["L", "T", "O", "P", "C", "E", "k", "h", "m", "B"][rawValue] }
    public init?(code: Character) { guard let f = Food.allCases.first(where: { $0.code == code }) else { return nil }; self = f }
    public var isSauce: Bool { self == .ketchup || self == .house || self == .mustard }
    /// The nine crates and bottles in reading order.
    public static let crates: [Food] = [.lettuce, .tomato, .onion, .pickles, .cheddar, .egg, .ketchup, .house, .mustard]
}

/// What a guest wants: the layers between the two halves of the bun, from the bottom up.
public struct Order: Hashable, Sendable {
    public var layers: [Food]
    public init(_ layers: [Food]) { self.layers = layers }
    /// "BLTk" = patty, lettuce, tomato, ketchup.
    public init?(_ text: String) { let l = text.map { Food(code: $0) }; guard !l.isEmpty, !l.contains(nil) else { return nil }; layers = l.compactMap(\.self) }
    public var text: String { String(layers.map(\.code)) }
    public var size: Int { layers.count }
    public var patties: Int { layers.count { $0 == .patty } }
}

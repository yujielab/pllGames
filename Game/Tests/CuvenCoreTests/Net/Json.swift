import Foundation

/// Any JSON text with whole numbers, to compare two messages without regard to the order of their members. A member that is null counts as missing.
enum Json: Codable, Equatable {
    case null, flag(Bool), number(Int), text(String), list([Json]), object([String: Json])

    init(from d: any Decoder) throws {
        let c = try d.singleValueContainer()
        if c.decodeNil() { self = .null }
        else if let v = try? c.decode(Bool.self) { self = .flag(v) }
        else if let v = try? c.decode(Int.self) { self = .number(v) }
        else if let v = try? c.decode(String.self) { self = .text(v) }
        else if let v = try? c.decode([Json].self) { self = .list(v) }
        else { self = .object(try c.decode([String: Json].self).filter { $0.value != .null }) }
    }
    func encode(to e: any Encoder) throws {
        var c = e.singleValueContainer()
        switch self {
        case .null: try c.encodeNil()
        case .flag(let v): try c.encode(v)
        case .number(let v): try c.encode(v)
        case .text(let v): try c.encode(v)
        case .list(let v): try c.encode(v)
        case .object(let v): try c.encode(v)
        }
    }
    init(parsing text: String) throws { self = try JSONDecoder().decode(Json.self, from: Data(text.utf8)) }
    var written: String { get throws { String(decoding: try JSONEncoder().encode(self), as: UTF8.self) } }

    var int: Int { if case .number(let v) = self { v } else { .min } }
    var string: String { if case .text(let v) = self { v } else { "?" } }
    subscript(_ key: String) -> Json { if case .object(let o) = self { o[key] ?? .null } else { .null } }

    /// A file of the folder `rules`, which the app and the server share.
    static func file(_ name: String) throws -> Data {
        var folder = URL(fileURLWithPath: #filePath)
        for _ in 0 ..< 5 { folder.deleteLastPathComponent() }
        return try Data(contentsOf: folder.appendingPathComponent("rules/" + name))
    }
}

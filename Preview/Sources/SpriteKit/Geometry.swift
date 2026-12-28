// Stand-in for the part of CoreGraphics that the game uses.
@_exported import FoundationEssentials
#if canImport(WASILibc)
@_exported import WASILibc
#elseif canImport(Glibc)
@_exported import Glibc
#endif

public typealias CGFloat = Double
public typealias TimeInterval = Double

public struct CGPoint: Hashable, Codable, Sendable {
    public var x: CGFloat, y: CGFloat
    public init(x: CGFloat = 0, y: CGFloat = 0) { self.x = x; self.y = y }
    public static let zero = CGPoint()
}
public struct CGVector: Hashable, Codable, Sendable {
    public var dx: CGFloat, dy: CGFloat
    public init(dx: CGFloat = 0, dy: CGFloat = 0) { self.dx = dx; self.dy = dy }
    public static let zero = CGVector()
}
public struct CGSize: Hashable, Codable, Sendable {
    public var width: CGFloat, height: CGFloat
    public init(width: CGFloat = 0, height: CGFloat = 0) { self.width = width; self.height = height }
    public static let zero = CGSize()
}
public struct CGRect: Hashable, Codable, Sendable {
    public var origin: CGPoint, size: CGSize
    public init(origin: CGPoint = .zero, size: CGSize = .zero) { self.origin = origin; self.size = size }
    public init(x: CGFloat, y: CGFloat, width: CGFloat, height: CGFloat) { self.init(origin: CGPoint(x: x, y: y), size: CGSize(width: width, height: height)) }
    public static let zero = CGRect()
    public static let null = CGRect(x: .infinity, y: .infinity, width: 0, height: 0)
    public var isNull: Bool { origin.x == .infinity }
    public var isEmpty: Bool { isNull || size.width == 0 || size.height == 0 }
    public var width: CGFloat { abs(size.width) }
    public var height: CGFloat { abs(size.height) }
    public var minX: CGFloat { min(origin.x, origin.x + size.width) }
    public var maxX: CGFloat { max(origin.x, origin.x + size.width) }
    public var minY: CGFloat { min(origin.y, origin.y + size.height) }
    public var maxY: CGFloat { max(origin.y, origin.y + size.height) }
    public var midX: CGFloat { origin.x + size.width / 2 }
    public var midY: CGFloat { origin.y + size.height / 2 }
    public func contains(_ p: CGPoint) -> Bool { p.x >= minX && p.x < maxX && p.y >= minY && p.y < maxY }
    public func insetBy(dx: CGFloat, dy: CGFloat) -> CGRect { CGRect(x: minX + dx, y: minY + dy, width: width - 2 * dx, height: height - 2 * dy) }
    public func offsetBy(dx: CGFloat, dy: CGFloat) -> CGRect { CGRect(x: origin.x + dx, y: origin.y + dy, width: size.width, height: size.height) }
    public func intersects(_ r: CGRect) -> Bool { !isNull && !r.isNull && minX < r.maxX && r.minX < maxX && minY < r.maxY && r.minY < maxY }
    public func union(_ r: CGRect) -> CGRect {
        if isNull { return r }; if r.isNull { return self }
        let x = min(minX, r.minX), y = min(minY, r.minY)
        return CGRect(x: x, y: y, width: max(maxX, r.maxX) - x, height: max(maxY, r.maxY) - y)
    }
    public func intersection(_ r: CGRect) -> CGRect {
        guard intersects(r) else { return .null }
        let x = max(minX, r.minX), y = max(minY, r.minY)
        return CGRect(x: x, y: y, width: min(maxX, r.maxX) - x, height: min(maxY, r.maxY) - y)
    }
}
public struct UIEdgeInsets: Hashable, Sendable {
    public var top: CGFloat, left: CGFloat, bottom: CGFloat, right: CGFloat
    public init(top: CGFloat = 0, left: CGFloat = 0, bottom: CGFloat = 0, right: CGFloat = 0) { self.top = top; self.left = left; self.bottom = bottom; self.right = right }
    public static let zero = UIEdgeInsets()
}

/// Affine map: x' = a x + c y + tx, y' = b x + d y + ty.
public struct SKMatrix: Sendable {
    public var a = 1.0, b = 0.0, c = 0.0, d = 1.0, tx = 0.0, ty = 0.0
    public init(a: Double = 1, b: Double = 0, c: Double = 0, d: Double = 1, tx: Double = 0, ty: Double = 0) { self.a = a; self.b = b; self.c = c; self.d = d; self.tx = tx; self.ty = ty }
    /// First `inner`, then self.
    func concat(_ i: SKMatrix) -> SKMatrix {
        SKMatrix(a: a * i.a + c * i.b, b: b * i.a + d * i.b, c: a * i.c + c * i.d, d: b * i.c + d * i.d, tx: a * i.tx + c * i.ty + tx, ty: b * i.tx + d * i.ty + ty)
    }
    func apply(_ p: CGPoint) -> CGPoint { CGPoint(x: a * p.x + c * p.y + tx, y: b * p.x + d * p.y + ty) }
    func inverse() -> SKMatrix {
        let k = a * d - b * c; guard abs(k) > 1e-12 else { return SKMatrix() }
        return SKMatrix(a: d / k, b: -b / k, c: -c / k, d: a / k, tx: (c * ty - d * tx) / k, ty: (b * tx - a * ty) / k)
    }
    func bounds(_ r: CGRect) -> CGRect {
        let p = [CGPoint(x: r.minX, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.minX, y: r.maxY), CGPoint(x: r.maxX, y: r.maxY)].map(apply)
        let x = p.map(\.x).min()!, y = p.map(\.y).min()!
        return CGRect(x: x, y: y, width: p.map(\.x).max()! - x, height: p.map(\.y).max()! - y)
    }
}

public final class UIColor: Hashable, @unchecked Sendable {
    public let r: Double, g: Double, b: Double, a: Double
    public init(red: CGFloat, green: CGFloat, blue: CGFloat, alpha: CGFloat) { r = red; g = green; b = blue; a = alpha }
    public convenience init(white: CGFloat, alpha: CGFloat) { self.init(red: white, green: white, blue: white, alpha: alpha) }
    public static func == (l: UIColor, m: UIColor) -> Bool { l.r == m.r && l.g == m.g && l.b == m.b && l.a == m.a }
    public func hash(into h: inout Hasher) { h.combine(r); h.combine(g); h.combine(b); h.combine(a) }
    public func withAlphaComponent(_ alpha: CGFloat) -> UIColor { UIColor(red: r, green: g, blue: b, alpha: alpha) }
    public static let white = UIColor(white: 1, alpha: 1), black = UIColor(white: 0, alpha: 1), clear = UIColor(white: 0, alpha: 0), red = UIColor(red: 1, green: 0, blue: 0, alpha: 1)
    func mixed(with o: UIColor, _ t: Double) -> UIColor { UIColor(red: r + (o.r - r) * t, green: g + (o.g - g) * t, blue: b + (o.b - b) * t, alpha: a + (o.a - a) * t) }
}
public typealias SKColor = UIColor

/// Only there so that `required init?(coder:)` compiles.
public final class NSCoder {}

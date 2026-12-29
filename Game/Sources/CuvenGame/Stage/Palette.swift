import SpriteKit

/// The colours of the harbour. Pictures carry their own colours; these are for text, boxes and light.
public enum Palette {
    public static let ink = hex(0x211A2C), navy = hex(0x17355E), sea = hex(0x2F86D6), turquoise = hex(0x35C6CF), foam = hex(0xFFFDF6), sand = hex(0xFFE9C7)
    public static let coral = hex(0xFF6B57), yellow = hex(0xFFC93C), wood = hex(0xC98B5A), leaf = hex(0x3E9A3A), cream = hex(0xFFF3D6), brown = hex(0x4A3A44), dusk = hex(0x3A2A5C), red = hex(0xE23B3B)
    /// Contours of light letters on a painted board: the dark shade of the board, not ink. Ink is for words that stand free in the picture.
    public static let coralDeep = hex(0x7E1B2B), seaDeep = hex(0x0F3468), tealDeep = hex(0x0B5D66)

    public static func hex(_ v: UInt32, _ alpha: CGFloat = 1) -> SKColor {
        SKColor(red: CGFloat(v >> 16 & 255) / 255, green: CGFloat(v >> 8 & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: alpha)
    }
}

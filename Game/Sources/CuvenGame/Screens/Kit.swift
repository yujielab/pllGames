import SpriteKit

/// Measures that several screens share. The parts themselves lie in the folder `Kit`: SignButton, IconButton, Toggle, Sheet, Bubble.
extension Window {
    /// Sheets are drawn for the smallest phone (667 x 375) and grow by this factor on larger windows.
    var grow: CGFloat { max(1, min(1.6, min(free.width / 667, height / 375))) }
}

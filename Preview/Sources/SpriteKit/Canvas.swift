/// Where the stand-in paints. The browser host paints on a canvas, tests can record.
@MainActor public protocol SKCanvas: AnyObject {
    func begin(size: CGSize, background: UIColor)
    /// `rect` is in the local, y-up space of the matrix. `slice` holds the four fixed borders of a stretched picture as parts of its size (left, bottom, right, top).
    func image(_ name: String, _ m: SKMatrix, rect: CGRect, part: CGRect, slice: UIEdgeInsets?, own: CGSize, alpha: Double, tint: UIColor?, blend: SKBlendMode)
    func box(_ m: SKMatrix, rect: CGRect, radius: Double, fill: UIColor, stroke: UIColor?, line: Double, alpha: Double, blend: SKBlendMode)
    func text(_ s: String, _ m: SKMatrix, x: Double, y: Double, font: String, size: Double, color: UIColor, outline: UIColor?, width: Double, alpha: Double)
    /// Everything until `endCrop` is kept only where the pictures painted between `beginMask` and `endMask` are.
    func beginCrop(); func beginMask(); func endMask(); func endCrop()
    func textureSize(_ name: String) -> CGSize
    func textWidth(_ s: String, font: String, size: Double) -> Double
    func end()
}
@MainActor public enum SKHost { public static var canvas: (any SKCanvas)? }

public enum SKBlendMode: Int, Sendable { case alpha = 0, add = 1, subtract = 2, multiply = 3, multiplyX2 = 4, screen = 5, replace = 6 }

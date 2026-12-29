import SpriteKit

/// The painted background of a screen, alive: sheets at different depths before a camera that breathes, clouds, water that glitters, and light of its own for every scene.
/// The boards of the screen lie in front of it.
public final class Backdrop {
    public enum Scene: Sendable { case title, roster, room, result }
    /// Put this into the screen at zPosition 0. Origin = middle of the window.
    public let node = SKNode()
    /// Figures that belong into the painting go here: art units of the 1536 x 1080 frame, origin = middle of the frame, y up.
    /// This plane is in focus and stands still, so that buttons may touch it; only `punch` moves it for a moment.
    public let stage = SKNode()
    private let scenery: any Panorama, services: any Services
    private var kick = Spring(0, frequency: 2, damping: 0.6), time = 0.0, unit: CGFloat = 1

    /// `isCool`: only the result knows it, see `ResultPanorama`.
    public init(_ s: Scene, services v: any Services, isCool: Bool = false) {
        services = v; scenery = switch s { case .title: TitlePanorama(); case .roster: RosterPanorama(); case .room: RoomPanorama(); case .result: ResultPanorama(isCool: isCool) }
        for (i, s) in scenery.sheets.enumerated() { s.node.zPosition = CGFloat(i * 2); node.addChild(s.node) }
        stage.zPosition = 50; node.addChild(stage); place(0); v.loop("harbour_loop", volume: scenery.harbour, rate: 1)
    }
    /// What `Screen.pictures` has to name for this scene: groups and single pictures.
    public static func pictures(_ s: Scene) -> [String] {
        switch s { case .title: ["title_sky", "title", "menus"]; case .roster: ["roster_bg", "menus"]; case .room: ["room_sky", "room", "menus"]; case .result: ["result_sky", "result", "menus"] }
    }
    /// A point of the approved 1536 x 1080 pictures (y down) in the coordinates of `stage`.
    public static func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x - 768, y: 540 - y) }
    /// Points per unit of `stage`.
    public var scale: CGFloat { unit }
    public func layout(_ w: Window) { node.position = CGPoint(x: w.width / 2, y: w.height / 2); unit = w.cover; node.setScale(unit) }
    public func update(_ dt: Double) {
        let isCalm = services.reduceMotion, k = isCalm ? 0 : max(0, kick.step(dt)); if !isCalm { time += dt }
        scenery.update(dt, flash: k, isCalm: isCalm); place(k)
    }
    /// The camera gives a small push, for example when the friend comes in.
    public func punch(_ power: Double = 1) { kick.velocity += 13 * power }

    /// The camera circles a little around the plane in focus: that one stands still, and the farther a sheet is behind it, the more it slides.
    /// Far sheets are a little bigger than the window, so that their borders never show.
    private func place(_ k: Double) {
        let x = 17 * sin(time * 0.23) + 5 * sin(time * 0.61), y = 5 * sin(time * 0.31)
        for s in scenery.sheets {
            let far = 1 - s.depth; s.node.position = CGPoint(x: x * far, y: y * far); s.node.setScale((1 + 0.045 * far) * (1 + k * (0.012 + 0.018 * s.depth)))
        }
        stage.setScale(1 + 0.03 * k)
    }
}

/// One painted place: its sheets, and what lives in it.
protocol Panorama: AnyObject {
    /// Back to front, with their depths: 0 = as far as one can see, 1 = the plane in focus.
    var sheets: [(node: SKNode, depth: Double)] { get }
    /// How loud the harbour is here.
    var harbour: Double { get }
    /// `flash` = strength of the push of the camera right now. In the calm version nothing travels, only the glints come and go.
    func update(_ dt: Double, flash: Double, isCalm: Bool)
}

import SpriteKit

/// My own cook. One never sees him in a match, because one looks through his eyes. When I have won he jumps up in front of the camera and cheers.
/// Lies in the coordinates of the window, in points.
final class Victor {
    let node = SKSpriteNode(texture: nil, size: .zero)
    private var time = 0.0, frame = 0, height = Spring(-1, frequency: 1.9, damping: 0.42), stretch = Spring(0, frequency: 3.4, damping: 0.3)
    init() { node.isHidden = true }

    /// He stands in the lower right corner, behind the edge of the window, so that nobody sees that he ends at the hip.
    func update(_ dt: Double, chef: Chef, window: Window, isCalm: Bool) {
        time += dt; height.goal = 0; let looks = chef.looks, i = Int(time * 6) % looks.cheer.count
        if i != frame { frame = i; stretch.velocity += 2.2 }
        let unit = min(window.height * 0.56, window.width * 0.4) / 320, h = isCalm ? 0 : height.step(dt), s = isCalm ? 0 : stretch.step(dt), flip: CGFloat = looks.looksRight ? -1 : 1
        node.isHidden = false; node.show(looks.cheer[i]); node.alpha = isCalm ? min(1, time * 2) : 1
        node.position = CGPoint(x: window.width - 12 - 184 * unit, y: (-34 + 380 * min(0.08, h)) * unit); node.xScale = flip * unit * (1 - 0.14 * s); node.yScale = unit * (1 + 0.2 * s); node.zRotation = isCalm ? 0 : 0.035 * sin(time * 5)
    }
}

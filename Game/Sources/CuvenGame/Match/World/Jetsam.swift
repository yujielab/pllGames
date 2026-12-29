import SpriteKit

/// What the big wave gives back after it has swallowed a shop: one thing after the other flies out of its mouth, falls into the sea and rocks there.
final class Jetsam {
    let node = SKNode()
    /// `turns` = how often it turns round in the air, `isGone` = it vanishes where it lands, `isWhole` = it does not come out of the throat and has its full size at once.
    struct Throw {
        var from: CGPoint, to: CGPoint, scale: CGFloat, height: CGFloat = 260, turns: CGFloat = 1, after = 0.0, duration = 0.62, lean: CGFloat = 0, isGone = false, isWhole = false
    }
    private struct Thing { let node: SKNode, isCalm: Bool, lands: () -> Void; var way: Throw, time: Double }
    private var things: [Thing] = [], time = 0.0, weight = Spring(0, frequency: 1.6, damping: 0.25)

    /// `lands` is called in the frame in which it hits the water. In the calm version it does not fly, it is there.
    func spit(_ n: SKNode, _ w: Throw, isCalm: Bool, lands: @escaping () -> Void = {}) {
        n.isHidden = true; n.zPosition = CGFloat(things.count) * 8; node.addChild(n); things.append(Thing(node: n, isCalm: isCalm, lands: lands, way: w, time: -w.after))
    }
    /// In the new window the place where all this swims is so much higher.
    func rise(by y: CGFloat) { for i in things.indices { things[i].way.from.y += y; things[i].way.to.y += y } }
    /// Something heavy has landed on what swims here: it goes down and comes up again.
    func nudge() { weight.velocity -= 260 }

    func update(_ dt: Double) {
        guard !things.isEmpty else { return }
        time += dt; let deep = weight.step(dt)
        for i in things.indices {
            let old = things[i].time; things[i].time += dt; let x = things[i], w = x.way, t = min(1, x.time / w.duration), n = x.node; n.isHidden = x.time < 0 || w.isGone && (t >= 1 || x.isCalm); guard x.time >= 0 else { continue }
            if t < 1 {
                n.position = x.isCalm ? w.to : CGPoint(x: Ease.mix(w.from.x, w.to.x, t), y: Ease.mix(w.from.y, w.to.y, t) + 4 * w.height * t * (1 - t)); n.alpha = x.isCalm ? t : 1
                // it is small as long as it comes out of the throat
                n.setScale(w.scale * (w.isWhole || x.isCalm ? 1 : 0.35 + 0.65 * Ease.out(Ease.ramp(t, 0, 0.4)))); n.zRotation = w.lean * CGFloat(t) + (x.isCalm ? 0 : w.turns * 2 * .pi * CGFloat(1 - t))
            } else {
                let a = x.time - w.duration, k = Double(i), dip = x.isCalm ? 0 : -44 * exp(-a * 3.4) * sin(a * 8.5), sway = x.isCalm ? 0.3 : 1
                n.alpha = 1; n.position = CGPoint(x: w.to.x + 4 * sway * sin(a * 0.9), y: w.to.y + dip + deep + 4 * sway * sin(time * 1.9)); n.setScale(w.scale)
                n.zRotation = w.lean + sway * (0.05 * sin(time * 1.5 + k * 0.6) + 0.16 * exp(-a * 3) * sin(a * 9)); if old < w.duration { x.lands() }
            }
        }
    }
}

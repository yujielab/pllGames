import CuvenCore
import SpriteKit
#if canImport(Metal)
import Metal
#endif

/// Development only: what SpriteKit really does, as numbers and as a picture. The browser preview is a stand-in and must answer the same as a phone.
/// `-debug facts` in the simulator, `node shoot.mjs --do facts` in the preview; Preview/facts.mjs compares the two.
public final class FactsScreen: Screen {
    public override func build() {
        let back = SKSpriteNode(color: Palette.hex(0x8FB7D9), size: window.size); back.anchorPoint = .zero; addChild(back)
    }
    public override func layout() { while children.count > 1 { children.last?.removeFromParent() }; picture() }
    public override func appeared() {
        for f in Facts.numbers() {
            #if canImport(Metal)
            print("FACT \(f)")
            #else
            services.announce("FACT \(f)")                                             // the output of a web page is kept back until its buffer is full
            #endif
        }
    }

    /// Every cell shows one rule. If a cell looks different on the phone, the stand-in is wrong.
    private func picture() {
        let cell = CGSize(width: window.width / 6, height: window.height / 4); var i = 0
        func next(_ name: String, _ draw: (SKNode) -> Void) {
            let n = SKNode(); n.position = CGPoint(x: cell.width * (CGFloat(i % 6) + 0.5), y: window.height - cell.height * (CGFloat(i / 6) + 0.5)); n.zPosition = CGFloat(i + 1) * 50; i += 1; addChild(n)
            let l = SKLabelNode(fontNamed: "LilitaOne"); l.text = name; l.fontSize = 11; l.fontColor = .black; l.position = CGPoint(x: 0, y: -cell.height / 2 + 4); n.addChild(l); draw(n)
        }
        func box(_ c: SKColor, _ r: CGRect, z: CGFloat = 0, alpha: CGFloat = 1) -> SKSpriteNode { let s = SKSpriteNode(color: c, size: r.size); s.anchorPoint = .zero; s.position = r.origin; s.zPosition = z; s.alpha = alpha; return s }
        let red = SKColor(red: 1, green: 0, blue: 0, alpha: 1), blue = SKColor(red: 0, green: 0, blue: 1, alpha: 1), green = SKColor(red: 0, green: 0.7, blue: 0, alpha: 1)
        next("quarters of an atlas picture") { n in
            let s = Sprite.logo, k = 100 / s.width
            for q in 0 ..< 4 {
                let t = SKSpriteNode(texture: SKTexture(rect: CGRect(x: CGFloat(q % 2) / 2, y: CGFloat(q / 2) / 2, width: 0.5, height: 0.5), in: s.texture), size: CGSize(width: 50, height: s.height * k / 2))
                t.anchorPoint = .zero; t.position = CGPoint(x: CGFloat(q % 2) * 56 - 53, y: CGFloat(q / 2) * (s.height * k / 2 + 6) - 34); n.addChild(t)
            }
        }
        next("quarters of a single picture") { n in
            for q in 0 ..< 4 {
                let t = SKSpriteNode(texture: SKTexture(rect: CGRect(x: CGFloat(q % 2) / 2, y: CGFloat(q / 2) / 2, width: 0.5, height: 0.5), in: Sprite.titleSky.texture), size: CGSize(width: 60, height: 40))
                t.anchorPoint = .zero; t.position = CGPoint(x: CGFloat(q % 2) * 66 - 63, y: CGFloat(q / 2) * 46 - 40); n.addChild(t)
            }
        }
        next("a board, sliced") { n in let s = Slices.sign(.signCoral, width: 760); s.setScale(0.17); n.addChild(s) }
        next("paper, nine slices") { n in let s = Slices.paper(width: 1100, height: 520); s.setScale(0.13); n.addChild(s) }
        next("z: green over blue over red") { n in
            let a = box(red, CGRect(x: -50, y: -30, width: 60, height: 60)); a.addChild(box(green, CGRect(x: 30, y: 10, width: 60, height: 20), z: 5)); n.addChild(a); n.addChild(box(blue, CGRect(x: -20, y: -10, width: 60, height: 60), z: 1))
        }
        next("same z: later is on top") { n in
            let a = box(red, CGRect(x: -50, y: -30, width: 60, height: 60)); a.addChild(box(green, CGRect(x: 30, y: 10, width: 60, height: 20))); n.addChild(a); n.addChild(box(blue, CGRect(x: -20, y: -10, width: 60, height: 60)))
        }
        next("alpha .5 on the parent") { n in
            let p = SKNode(); p.alpha = 0.5; p.addChild(box(red, CGRect(x: -50, y: -30, width: 60, height: 60))); p.addChild(box(blue, CGRect(x: -20, y: -10, width: 60, height: 60), z: 1)); n.addChild(p)
        }
        next("tint 0, .5, 1; add") { n in
            for (j, f) in [0.0, 0.5, 1].enumerated() { let s = Sprite.starHit.node(at: CGPoint(x: CGFloat(j) * 40 - 60, y: 0), scale: 34 / Sprite.starHit.width); s.color = red; s.colorBlendFactor = f; n.addChild(s) }
            let s = Sprite.starHit.node(at: CGPoint(x: 60, y: 0), scale: 34 / Sprite.starHit.width); s.blendMode = .add; n.addChild(s)
        }
        next("show() on a scaled node") { n in
            let a = Sprite.logo.node(at: CGPoint(x: -36, y: 0), scale: 60 / Sprite.logo.width), b = Sprite.cog.node(at: CGPoint(x: 36, y: 0), scale: 60 / Sprite.logo.width); b.show(.logo); n.addChild(a); n.addChild(b)
        }
        next("turned +30°, mirrored") { n in
            let a = Sprite.cuvenDuel[0].node(at: CGPoint(x: -34, y: 0), scale: 0.06); a.zRotation = .pi / 6; n.addChild(a)
            let b = Sprite.cuvenDuel[0].node(at: CGPoint(x: 34, y: 0), scale: 0.06); b.xScale = -0.06; n.addChild(b)
        }
        for (name, h) in [("left", SKLabelHorizontalAlignmentMode.left), ("center", .center), ("right", .right)] {
            next("label, \(name) + its frame") { n in
                for (j, f) in ["ZCOOLQingKeHuangYou-Regular", "ZCOOLKuaiLe-Regular", "LilitaOne", "Grandstander-Bold"].enumerated() {
                    let l = SKLabelNode(fontNamed: f); l.text = j < 2 ? "码头Ag8" : "Burger8"; l.fontSize = 22; l.horizontalAlignmentMode = h; l.position = CGPoint(x: 0, y: CGFloat(j) * -30 + 36); l.zPosition = 2; n.addChild(l)
                    let r = l.frame; n.addChild(box(SKColor(white: 0, alpha: 0.35), CGRect(x: r.minX, y: r.minY, width: r.width, height: r.height)))
                    n.addChild(box(red, CGRect(x: -60, y: CGFloat(j) * -30 + 36, width: 120, height: 1), z: 1))
                }
            }
        }
        next("lettering in a box") { n in
            for (j, t) in [("开一局", Face.sign), ("New match", .sign), ("码头对决", .hand), ("482 913", .digit)].enumerated() {
                let l = Lettering(t.0, size: 24, face: t.1, outline: (Palette.ink, 2.4)); l.node.position = CGPoint(x: 0, y: CGFloat(j) * -32 + 48); l.node.zPosition = 1; n.addChild(l.node)
                n.addChild(box(SKColor(white: 1, alpha: 0.5), CGRect(x: -l.width / 2, y: l.node.position.y - l.height / 2, width: l.width, height: l.height)))
            }
        }
        next("sliced: narrow, balloon, large balloon") { n in
            let a = Slices.sign(.signCoral, width: 260), b = Slices.balloon(width: 200, height: 125), c = Slices.balloon(width: 420, height: 300)
            a.setScale(0.3); a.position = CGPoint(x: -30, y: 40); b.setScale(0.4); b.position = CGPoint(x: 38, y: 34); c.setScale(0.25); c.position = CGPoint(x: 0, y: -30); n.addChild(a); n.addChild(b); n.addChild(c)
        }
        next("a paragraph") { n in n.addChild(Lettering("没连上网。看看 Wi-Fi 或流量开了没有。", size: 15, color: Palette.navy, face: .text, wrap: 120).node) }
        next("a paragraph") { n in n.addChild(Lettering("Your friend taps the link or types these six digits.", size: 15, color: Palette.navy, face: .text, wrap: 130).node) }
    }
}

enum Facts {
    /// Moves a scene of its own by hand, so that the numbers do not depend on the speed of the computer.
    private final class Lab {
        let scene = SKScene(size: CGSize(width: 400, height: 300)); var now = 100.0
        #if canImport(Metal)
        let renderer = SKRenderer(device: MTLCreateSystemDefaultDevice()!)
        init() { renderer.scene = scene; renderer.update(atTime: now) }
        func step(_ dt: Double) { now += dt; renderer.update(atTime: now) }
        #else
        let view = SKView(frame: CGRect(x: 0, y: 0, width: 400, height: 300))
        init() { view.presentScene(scene); view.frame(at: now) }
        func step(_ dt: Double) { now += dt; view.frame(at: now) }
        #endif
    }
    private final class Log { var lines: [String] = [], frame = 0 }
    static func numbers() -> [String] {
        var out: [String] = []
        func r(_ x: CGFloat) -> String { let v = (Double(x) * 1000).rounded() / 1000; return "\(v == 0 ? 0 : v)" }
        func z(_ s: CGSize) -> String { "\(r(s.width)) x \(r(s.height))" }
        func b(_ q: CGRect) -> String { "\(r(q.minX)),\(r(q.minY)) \(r(q.width)) x \(r(q.height))" }
        func fact(_ name: String, _ v: String) { out.append("\(name) = \(v)") }

        // sizes
        let s = SKSpriteNode(color: .white, size: CGSize(width: 100, height: 60)); s.setScale(0.5)
        fact("size after setScale(0.5)", z(s.size)); fact("its frame", b(s.frame))
        s.size = CGSize(width: 100, height: 60); fact("size set to 100 x 60 at scale 0.5", "\(z(s.size)), scale \(r(s.xScale)), frame \(b(s.frame))")
        s.setScale(1); fact("then scale 1", z(s.size)); s.xScale = -1; fact("then xScale -1", "\(z(s.size)) frame \(b(s.frame))")
        let p = SKNode(), c = SKSpriteNode(color: .white, size: CGSize(width: 40, height: 20)); p.setScale(2); p.position = CGPoint(x: 10, y: 0); c.position = CGPoint(x: 30, y: 0); p.addChild(c)
        fact("size in a parent of scale 2", z(c.size)); fact("frame there", b(c.frame)); fact("accumulated frame of the parent", b(p.calculateAccumulatedFrame())); fact("frame of the parent", b(p.frame))
        c.isHidden = true; fact("accumulated frame with a hidden child", b(p.calculateAccumulatedFrame())); c.isHidden = false; c.alpha = 0; fact("with a child of alpha 0", b(p.calculateAccumulatedFrame()))
        let t = Sprite.logo.node(scale: 0.1); fact("a sprite of the game, node(scale: 0.1)", "\(z(t.size)) frame \(b(t.frame))"); t.show(.cog); fact("show() on it", "\(z(t.size)) scale \(r(t.xScale)) frame \(b(t.frame))")
        let u = SKSpriteNode(texture: nil, size: .zero); u.texture = Sprite.logo.texture; fact("texture set on an empty sprite: size", z(u.size))
        let part = SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.logo.texture); fact("half of a texture is half as wide", r(part.size().width / Sprite.logo.texture.size().width))

        // actions
        func trace(_ name: String, _ make: (SKNode, @escaping @MainActor (String) -> Void) -> Void, steps: [Double], _ show: (SKNode) -> String = { _ in "" }) {
            let lab = Lab(), n = SKSpriteNode(color: .white, size: CGSize(width: 10, height: 10)), log = Log()
            lab.scene.addChild(n); make(n) { log.lines.append("\(log.frame):\($0)") }
            for d in steps { log.frame += 1; lab.step(d); let v = show(n); if !v.isEmpty { log.lines.append("\(log.frame)=\(v)") } }
            fact(name, log.lines.joined(separator: " "))
        }
        let tenth = Array(repeating: 0.1, count: 8), near = Array(repeating: 1.0 / 16, count: 8)
        trace("custom action of 0 s", { n, log in n.run(.customAction(withDuration: 0) { _, t in log("call \(r(t))") }) }, steps: tenth)
        trace("custom action of 0.25 s", { n, log in n.run(.customAction(withDuration: 0.25) { _, t in log("\(r(t))") }) }, steps: tenth)
        trace("three calls in a row", { n, log in n.run(.sequence([.call { log("a") }, .call { log("b") }, .call { log("c") }])) }, steps: tenth)
        trace("on, on, call", { n, log in n.run(.sequence([.on { _ in log("a") }, .on { _ in log("b") }, .call { log("c") }])) }, steps: tenth)
        trace("wait 0.25, call, wait 0.1, call", { n, log in n.run(.sequence([.wait(forDuration: 0.25), .call { log("a") }, .wait(forDuration: 0.1), .call { log("b") }])) }, steps: tenth)
        trace("move 1 in 0.25 s, then on 1 in 0.25 s", { n, _ in n.run(.sequence([.moveBy(x: 1, y: 0, duration: 0.25), .moveBy(x: 1, y: 0, duration: 0.25)])) }, steps: tenth) { r($0.position.x) }
        trace("scale(to: 2) in 0.25 s", { n, _ in n.run(.scale(to: 2, duration: 0.25)) }, steps: tenth) { r($0.xScale) }
        trace("scale(to: 2) in 0 s", { n, _ in n.run(.scale(to: 2, duration: 0)) }, steps: near) { r($0.xScale) }
        trace("frames at 10 a second, looped", { n, log in n.run(.repeatForever(.sequence([.call { log("a") }, .wait(forDuration: 0.1), .call { log("b") }, .wait(forDuration: 0.1)]))) }, steps: near)
        trace("repeat 3 times 0.1 s", { n, log in n.run(.sequence([.repeat(.sequence([.wait(forDuration: 0.1), .call { log("x") }]), count: 3), .call { log("end") }])) }, steps: near)
        trace("same key replaces", { n, _ in n.run(.moveBy(x: 1, y: 0, duration: 0.4), withKey: "k"); n.run(.moveBy(x: 0, y: 1, duration: 0.4), withKey: "k") }, steps: tenth) { "\(r($0.position.x)),\(r($0.position.y))" }
        trace("two moves at once add up", { n, _ in n.run(.moveBy(x: 1, y: 0, duration: 0.4)); n.run(.moveBy(x: 1, y: 0, duration: 0.4)) }, steps: tenth) { r($0.position.x) }
        trace("rotate(toAngle: -3) from 3", { n, _ in n.zRotation = 3; n.run(.rotate(toAngle: -3, duration: 0.4)) }, steps: tenth) { r($0.zRotation) }
        trace("rotate(byAngle: 7)", { n, _ in n.run(.rotate(byAngle: 7, duration: 0.4)) }, steps: tenth) { r($0.zRotation) }
        trace("resize(toWidth: 50) at scale 0.5", { n, _ in n.setScale(0.5); n.run(.resize(toWidth: 50, height: 50, duration: 0.4)) }, steps: tenth) { "\(z(($0 as? SKSpriteNode)?.size ?? .zero)) frame \(r($0.frame.width))" }
        trace("eased", { n, _ in n.run(SKAction.moveBy(x: 1, y: 0, duration: 0.4).eased { $0 * $0 }) }, steps: tenth) { r($0.position.x) }
        trace("eased past the end", { n, _ in n.run(SKAction.moveBy(x: 1, y: 0, duration: 0.4).eased { 1 + 0.5 * (1 - $0) * $0 * 4 }) }, steps: tenth) { r($0.position.x) }
        trace("eased sequence", { n, _ in n.run(SKAction.sequence([.moveBy(x: 1, y: 0, duration: 0.2), .moveBy(x: 1, y: 0, duration: 0.2)]).eased { $0 * $0 }) }, steps: tenth) { r($0.position.x) }
        trace("fadeOut from 0.5", { n, _ in n.alpha = 0.5; n.run(.fadeOut(withDuration: 0.4)) }, steps: tenth) { r($0.alpha) }
        trace("speed 2 on the node", { n, _ in n.speed = 2; n.run(.moveBy(x: 1, y: 0, duration: 0.4)) }, steps: tenth) { r($0.position.x) }
        trace("speed 2 on the action", { n, _ in let a = SKAction.moveBy(x: 1, y: 0, duration: 0.4); a.speed = 2; n.run(a) }, steps: tenth) { r($0.position.x) }
        trace("an action started by an action", { n, log in n.run(.sequence([.wait(forDuration: 0.15), .call { [weak n] in log("start"); n?.run(.sequence([.call { log("in") }, .moveBy(x: 1, y: 0, duration: 0.2)])) }])) }, steps: tenth) { r($0.position.x) }
        trace("group of 0.1 and 0.3, then a call", { n, log in n.run(.sequence([.group([.wait(forDuration: 0.1), .wait(forDuration: 0.3)]), .call { log("x") }])) }, steps: near)
        trace("removeFromParent, then a call", { n, log in n.run(.sequence([.wait(forDuration: 0.1), .removeFromParent(), .call { log("still") }])) }, steps: tenth) { $0.parent == nil ? "gone" : "there" }
        trace("paused node", { n, _ in n.isPaused = true; n.run(.moveBy(x: 1, y: 0, duration: 0.4)) }, steps: tenth) { "\(r($0.position.x))\($0.isPaused ? "p" : "")" }
        trace("paused after two frames", { n, _ in n.run(.moveBy(x: 1, y: 0, duration: 0.4)); n.run(.sequence([.wait(forDuration: 0.05), .on { $0.isPaused = true }])) }, steps: tenth) { "\(r($0.position.x))\($0.isPaused ? "p" : "")" }
        trace("paused parent", { n, _ in let c = SKNode(); n.addChild(c); n.isPaused = true; c.run(.moveBy(x: 1, y: 0, duration: 0.4)) }, steps: tenth) { "\(r($0.children[0].position.x))\($0.isPaused ? "p" : "")\($0.children[0].isPaused ? "c" : "")" }
        trace("speed 0 for a while", { n, _ in n.speed = 0; n.run(.moveBy(x: 1, y: 0, duration: 0.2)); n.parent?.run(.sequence([.wait(forDuration: 0.25), .call { [weak n] in n?.speed = 1 }])) }, steps: tenth) { r($0.position.x) }
        trace("parent with speed 0 for a while", { n, _ in let c = SKNode(); n.addChild(c); n.speed = 0; c.run(.moveBy(x: 1, y: 0, duration: 0.2)); n.parent?.run(.sequence([.wait(forDuration: 0.25), .call { [weak n] in n?.speed = 1 }])) }, steps: tenth) { r($0.children[0].position.x) }
        trace("curve: past the goal", { n, _ in n.run(.scale(to: 2, duration: 0.4) { Ease.back($0, 3) }) }, steps: tenth) { r($0.xScale) }
        trace("curve: there and back, looped", { n, _ in n.run(.repeatForever(.sequence([.scale(to: 2, duration: 0.2) { Ease.back($0, 3) }, .scale(to: 1, duration: 0.2) { Ease.back($0, 3) }]))) }, steps: tenth) { r($0.xScale) }
        trace("curve: on two nodes", { n, _ in let a = SKAction.moveBy(x: 1, y: 0, duration: 0.3) { $0 }, c = SKNode(); n.addChild(c); n.run(a); c.run(.sequence([.wait(forDuration: 0.1), a])) }, steps: tenth) { "\(r($0.position.x)),\(r($0.children[0].position.x))" }
        trace("timing function on a custom action", { n, log in n.run(SKAction.customAction(withDuration: 0.4) { _, t in log("\(r(t))") }.eased { $0 * $0 }) }, steps: tenth)
        trace("timing mode ease out", { n, _ in let a = SKAction.moveBy(x: 1, y: 0, duration: 0.4); a.timingMode = .easeOut; n.run(a) }, steps: tenth) { r($0.position.x) }
        trace("timing mode ease in", { n, _ in let a = SKAction.moveBy(x: 1, y: 0, duration: 0.4); a.timingMode = .easeIn; n.run(a) }, steps: tenth) { r($0.position.x) }
        trace("timing mode ease in and out", { n, _ in let a = SKAction.moveBy(x: 1, y: 0, duration: 0.4); a.timingMode = .easeInEaseOut; n.run(a) }, steps: tenth) { r($0.position.x) }
        trace("pop", { n, _ in n.setScale(0.01); n.run(.pop(duration: 0.4)) }, steps: tenth) { r($0.xScale) }
        trace("squash", { n, _ in n.run(.squash()) }, steps: near) { "\(r($0.xScale))/\(r($0.yScale))" }
        do {
            let lab = Lab(), n = SKNode(); var log: [String] = []; n.run(.moveBy(x: 1, y: 0, duration: 0.4)); lab.step(0.1); lab.step(0.1); log.append(r(n.position.x)); lab.scene.addChild(n); for _ in 0 ..< 5 { lab.step(0.1); log.append(r(n.position.x)) }
            fact("run outside the scene, added after 0.2 s", log.joined(separator: " "))
        }
        return out
    }
}

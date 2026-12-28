import CuvenCore
import SpriteKit
#if canImport(UIKit)
import UIKit
#endif

/// What VoiceOver, Voice Control and Switch Control find on the glass. SpriteKit paints one picture without parts, so elements are laid over it:
/// the sentences and buttons of the screen on top, line by line. In a match the whole kitchen is one field that passes every touch on.
final class Reader {
    struct Item {
        enum Kind { case words, button, field }
        var kind: Kind, text: String, value: String? = nil, isOn = true, button: Button? = nil, action: (() -> Void)? = nil
        /// Points from the top left corner of the window.
        var box: CGRect
    }
    private static let field = Phrase("厨房。这里的触摸直接传给游戏。", "The kitchen. Touches here go straight to the game.")
    private static let on = Phrase("开", "On"), off = Phrase("关", "Off"), menu = Phrase("菜单", "Menu")

    private unowned let stage: Stage
    init(_ s: Stage) { stage = s }

    // MARK: What there is

    /// Everything that can be read or pressed now, in the order in which one reads. Nothing while a wave rolls over the picture.
    func items() -> [Item] {
        guard stage.isAtRest, let top = stage.sheets.last ?? stage.screen else { return [] }
        var found: [Item] = []
        func visit(_ n: SKNode) {
            guard !n.isHidden, n.alpha >= 0.1, !n.accessibilityElementsHidden else { return }
            if let b = n as? Button {
                let set = (b as? Toggle).map { stage.services.say($0.isSet ? Self.on : Self.off) }
                found.append(Item(kind: b.isListening ? .button : .words, text: b.label, value: set ?? b.accessibilityValue, isOn: b.isOn || !b.isListening, button: b, action: { b.trigger() }, box: box(b.area, in: b)))
            } else if let t = n.accessibilityLabel, !t.isEmpty, let p = n.parent {
                if !(top is MatchScreen) { found.append(Item(kind: .words, text: t, box: box(n.calculateAccumulatedFrame(), in: p))) }
            } else { n.children.forEach(visit) }
        }
        visit(top)
        let glass = CGRect(origin: .zero, size: stage.window.size), all = Self.inOrder(found.filter { !$0.text.isEmpty && $0.box.intersects(glass) })
        guard let m = top as? MatchScreen else { return all }
        let b = m.table.layout.menu, menu = Item(kind: .button, text: stage.services.say(Self.menu), action: { m.openMenu() }, box: CGRect(x: b.x, y: b.y, width: b.w, height: b.h))
        let edge = (all + [menu]).map(\.box.maxY).max() ?? 0                              // the buttons stay reachable: the field begins below them
        return all + [menu, Item(kind: .field, text: stage.services.say(Self.field), box: CGRect(x: 0, y: edge, width: glass.width, height: glass.height - edge))]
    }
    /// The smallest upright box around a tilted one.
    private func box(_ r: CGRect, in n: SKNode) -> CGRect {
        let c = [CGPoint(x: r.minX, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.minX, y: r.maxY), CGPoint(x: r.maxX, y: r.maxY)].map { n.convert($0, to: stage) }
        let l = c.map(\.x).min() ?? 0, t = c.map(\.y).max() ?? 0
        return CGRect(x: l, y: stage.window.height - t, width: (c.map(\.x).max() ?? 0) - l, height: t - (c.map(\.y).min() ?? 0))
    }
    /// Line by line. Words that stand side by side are read in one breath: "Served 3 to 5".
    static func inOrder(_ list: [Item]) -> [Item] {
        var lines: [[Item]] = []
        for i in list.sorted(by: { $0.box.midY < $1.box.midY }) {
            if let r = lines.last?.min(by: { $0.box.height < $1.box.height })?.box, i.box.midY - r.midY < min(r.height, i.box.height) * 0.6 { lines[lines.count - 1].append(i) } else { lines.append([i]) }
        }
        return lines.flatMap { line in
            line.sorted { $0.box.minX < $1.box.minX }.reduce(into: [Item]()) { out, i in
                if let l = out.last, l.kind == .words, i.kind == .words, i.box.minX - l.box.maxX < 1.5 * i.box.height { out[out.count - 1].text += " " + i.text; out[out.count - 1].box = l.box.union(i.box) } else { out.append(i) }
            }
        }
    }

    // MARK: What the system gets

    #if canImport(UIKit)
    /// Stays the same as long as its button or sentence is there, so that the reading finger does not lose its place.
    private final class Spot: UIAccessibilityElement {
        weak var button: Button?
        private var action: (() -> Void)?, isOn = false
        func show(_ i: Item) {
            button = i.button; action = i.kind == .button ? i.action : nil; isOn = i.isOn; accessibilityLabel = i.text; accessibilityValue = i.value; accessibilityFrameInContainerSpace = i.box
            var t: UIAccessibilityTraits = switch i.kind { case .words: .staticText; case .button: i.button is Toggle ? .toggleButton : .button; case .field: .allowsDirectInteraction }
            if !i.isOn { t.insert(.notEnabled) }; accessibilityTraits = t
        }
        override func accessibilityActivate() -> Bool { guard isOn, let action else { return false }; action(); return true }
    }
    private var spots: [Spot] = [], wait = 0.0, last: ObjectIdentifier?
    /// Looks for changes four times a second while somebody listens, else once a second.
    func tick(_ dt: Double) {
        wait -= dt; guard wait <= 0, let view = stage.view else { return }
        wait = UIAccessibility.isVoiceOverRunning || UIAccessibility.isSwitchControlRunning ? 0.25 : 1
        var old = spots; let before = spots.map(ObjectIdentifier.init)
        spots = items().map { i in
            let k = old.firstIndex { i.button == nil ? $0.button == nil && $0.accessibilityLabel == i.text : $0.button === i.button }
            let s = k.map { old.remove(at: $0) } ?? Spot(accessibilityContainer: view); s.show(i); return s
        }
        guard spots.map(ObjectIdentifier.init) != before else { return }
        view.accessibilityElements = spots
        let top = (stage.sheets.last ?? stage.screen).map(ObjectIdentifier.init), isNew = top != last && !spots.isEmpty; if isNew { last = top }
        UIAccessibility.post(notification: isNew ? .screenChanged : .layoutChanged, argument: isNew ? spots.first : nil)
    }
    #else
    func tick(_ dt: Double) {}
    #endif
}

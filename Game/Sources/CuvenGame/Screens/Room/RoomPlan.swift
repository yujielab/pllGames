import SpriteKit

/// Where everything of the room stands, for any window. Points, y up. The cooks belong to the painting and grow with the window;
/// the boards keep the size of a thumb. The middle column holds what is to be done, the sides left and right of it belong to the two players.
struct RoomPlan {
    /// Points per art unit of the painting, and the size factor of boards and words.
    let unit: CGFloat, grow: CGFloat
    let middle: CGFloat
    let headline: CGPoint, headlineScale: CGFloat
    let leave: CGPoint, leaveSize: CGSize
    /// The ticket while I wait, and as a reminder in the corner when the friend is here.
    let ticket: CGPoint, ticketScale: CGFloat, corner: CGPoint, cornerScale: CGFloat
    let hint: CGPoint, share: CGPoint, warm: CGPoint, ready: CGPoint
    let shareSize: CGSize, warmSize: CGSize, readySize: CGSize
    /// Name plates, the tags below them, the arrows beside mine.
    let plates: [CGPoint], tags: [CGPoint], plateScale: CGFloat, arrows: [CGPoint], arrowSize: CGFloat
    let stamps: [CGPoint], stampScale: CGFloat
    /// Room for a line of words on one side.
    let sideWidth: CGFloat
    /// How far each cook stands back while the middle is full of boards, in art units.
    let apart: CGFloat

    init(_ w: Window) {
        let f = w.free, g = w.grow, H = w.height
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x, y: H - y) }
        unit = w.cover; grow = g; middle = w.width / 2
        let cx = middle

        headlineScale = max(unit, 0.42); headline = p(cx, f.minY + max(82 * unit, 80 * headlineScale))
        let under = f.minY + max(82 * unit, 80 * headlineScale) + 76 * headlineScale                       // lower edge of the headline

        leaveSize = CGSize(width: 104 * g, height: 46 * min(g, 1.3)); leave = p(f.minX + 10 + leaveSize.width / 2, f.minY + 10 + leaveSize.height / 2)

        // middle column, from the headline down to the lower edge
        let column = 236 * g, th = 122 * g, hh = 22 * g, gap = 7 * g
        shareSize = CGSize(width: 220 * g, height: 62 * g); warmSize = CGSize(width: 220 * g, height: 50 * g); readySize = CGSize(width: 220 * g, height: 68 * g)
        let all = th + hh + shareSize.height + warmSize.height + 3 * gap, bottom = f.maxY - 6
        var y = under + max(0, (bottom - under - all) * 0.5)
        ticketScale = column / 432; ticket = p(cx, y + th / 2); y += th + gap
        hint = p(cx, y + hh / 2); y += hh + gap
        share = p(cx, y + shareSize.height / 2); y += shareSize.height + gap
        warm = p(cx, y + warmSize.height / 2)
        ready = p(cx, f.maxY - 8 * g - readySize.height / 2)
        cornerScale = 134 * g / 432; corner = p(f.maxX - 10 - 67 * g, f.minY + 8 + 35 * g)

        // both sides
        let left = (f.minX + cx - column / 2) / 2, right = (cx + column / 2 + f.maxX) / 2
        sideWidth = min(cx - column / 2 - f.minX, f.maxX - cx - column / 2) - 8
        plateScale = 0.5 * g; let ph = 100 * plateScale, tagY = f.maxY - 6 - 13 * g, plateY = tagY - 13 * g - 5 - ph / 2
        plates = [p(left, plateY), p(right, plateY)]; tags = [p(left, tagY), p(right, tagY)]
        arrowSize = 46 * g; let ax = 207 * plateScale / 2 + arrowSize / 2 + 3; arrows = [p(left - ax, plateY), p(left + ax, plateY)]
        stampScale = 0.44 * g; let sx = 207 * plateScale * 0.42, sy = plateY - ph * 0.82
        stamps = [p(left + sx, sy), p(right - sx, sy)]
        apart = max(0, (column / 2 + 8) / unit - 20)
    }
}

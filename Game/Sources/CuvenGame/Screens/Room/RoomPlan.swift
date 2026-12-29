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
    /// My side is narrow, for example beside the camera of a closed phone: the arrows lie on both ends of my plate, and a finger hits only what it sees of them.
    let isNarrow: Bool
    let stamps: [CGPoint], stampScale: CGFloat
    /// Room for a line of words on one side.
    let sideWidth: CGFloat
    /// How far each cook stands back while the middle is full of boards, in art units; the card of a closed room is wider.
    let apart: CGFloat, apartClosed: CGFloat
    /// How far the cooks stand lower than in the painting, so that nothing on their heads touches the headline, in art units. `top` = the highest point of it above the middle of the painting.
    func sink(top: CGFloat) -> CGFloat { min(Self.deepest, max(0, lack(top))) }
    private func lack(_ top: CGFloat) -> CGFloat { (under + 11 - (height / 2 - top * unit)) / unit }
    private static let deepest: CGFloat = 60
    /// The headline. When a pile on a head is so high that the cooks cannot stand low enough, the board gets smaller instead of hiding it.
    func sign(top: CGFloat) -> (at: CGPoint, scale: CGFloat) {
        let less = min(0.3, max(0, lack(top) - Self.deepest) * unit / (160 * headlineScale)), s = headlineScale * (1 - less); return (CGPoint(x: headline.x, y: headline.y + 82 * (headlineScale - s)), s)
    }
    /// Where a word may be shouted: above the eyebrows, between the two boards at the top.
    let shout: CGRect
    /// The card of a closed room and the boards below it.
    let cardWidth: CGFloat, waySize: CGSize
    private let under: CGFloat, bottom: CGFloat, height: CGFloat, below: CGFloat?

    /// `isTall` = the sentence under the ticket takes two lines.
    init(_ w: Window, isTall: Bool) {
        let f = w.free, g = w.grow, H = w.height
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x, y: H - y) }
        unit = w.cover; grow = g; middle = w.width / 2
        let cx = middle

        let corners = 10 + 104 * g + 6 + 10 + 141 * g                                                      // "Leave" on the left, the ticket on the right
        headlineScale = min(max(unit, 0.36), (f.maxX - f.minX - corners) / 520); headline = p(cx, f.minY + 82 * headlineScale)
        under = f.minY + 160 * headlineScale                                                               // lower edge of the headline
        bottom = f.maxY - 6; height = H

        leaveSize = CGSize(width: 104 * g, height: 46 * min(g, 1.3)); leave = p(f.minX + 10 + leaveSize.width / 2, f.minY + 10 + leaveSize.height / 2)

        // middle column, from the headline down to the lower edge
        let column = 236 * g, th = 122 * g, hh = (isTall ? 41 : 25) * g, gap = 7 * g, clear = max(9, gap)                             // clear = between two boards that a finger can hit
        shareSize = CGSize(width: 220 * g, height: 62 * g); warmSize = CGSize(width: 220 * g, height: 50 * g); readySize = CGSize(width: 220 * g, height: 68 * g)
        let all = th + hh + shareSize.height + warmSize.height + 2 * gap + clear
        // An upright window would cut off their eyes: there the two stand so near that every eye is whole, and the boards hang below their noses.
        let half = middle / unit, eyes = half - 282, isUpright = eyes < (column / 2 + 46) / unit
        below = isUpright ? H / 2 + 14 : nil
        var y = below ?? under + max(0, (bottom - under - all) * 0.5)
        ticketScale = column / 432; ticket = p(cx, y + th / 2); y += th + gap
        hint = p(cx, y + hh / 2); y += hh + gap
        share = p(cx, y + shareSize.height / 2); y += shareSize.height + clear
        warm = p(cx, y + warmSize.height / 2)
        ready = p(cx, f.maxY - 8 * g - readySize.height / 2)
        cornerScale = 134 * g / 432; corner = p(f.maxX - 10 - 67 * g, f.minY + 8 + 35 * g)

        let brows = H / 2 + 238 * unit - max(0, under + 11 - H / 2 + 370 * unit), l = leave.x + leaveSize.width / 2 + 6, r = corner.x - 74 * g
        shout = CGRect(x: l, y: brows, width: r - l, height: H - f.minY - 4 - brows)

        // both sides
        let edge = cx - max(column / 2, readySize.width / 2 + 8), left = (f.minX + edge) / 2, right = (cx + column / 2 + f.maxX) / 2
        sideWidth = min(cx - column / 2 - f.minX, f.maxX - cx - column / 2) - 8
        plateScale = 0.5 * g; let ph = 100 * plateScale, tagY = f.maxY - 6 - 13 * g, plateY = tagY - 13 * g - 5 - ph / 2
        plates = [p(left, plateY), p(right, plateY)]; tags = [p(left, tagY), p(right, tagY)]
        let beside = 207 * plateScale / 2 + 23 * g + 3, reach = left - f.minX; isNarrow = beside + 23 * g + 3 > reach
        arrowSize = isNarrow ? max(44, 44 * g) : 46 * g; let ax = isNarrow ? min(beside, reach - arrowSize / 2) : beside; arrows = [p(left - ax, plateY), p(left + ax, plateY)]
        stampScale = (isNarrow ? 0.36 : 0.44) * g; let sx = 207 * plateScale * 0.42, sy = plateY - ph * 0.82
        stamps = [p(left + min(sx, reach - 124 * stampScale), sy), p(right - sx, sy)]                      // mine never slips under the boards in the middle
        // A cook holds his tool 460 to 745 units behind his nose: either all of it is in the picture, or nothing. Without it the face has more air.
        func stand(_ near: CGFloat, _ wide: CGFloat) -> CGFloat { isUpright ? max(40, eyes) : near + 20 + 745 + 12 <= half ? near : max(wide, half - 470) }
        apart = stand((column / 2 + 14) / unit, (column / 2 + 46) / unit)
        cardWidth = isUpright ? column : min(300 * g, f.width - 120); waySize = CGSize(width: 220 * g, height: 50 * g); apartClosed = stand((cardWidth / 2 + 30) / unit, (cardWidth / 2 + 30) / unit)
    }

    /// A closed room: the card is `card` points high, `ways` boards hang below it. Everything stands in the middle of the free height.
    func closed(card: CGFloat, ways: Int) -> (card: CGPoint, ways: [CGPoint]) {
        let gap = max(9, 7 * grow), step = waySize.height + gap, top = below ?? under + max(0, (bottom - under - card - CGFloat(ways) * step) * 0.42)
        return (CGPoint(x: middle, y: height - top - card / 2), (0 ..< ways).map { CGPoint(x: middle, y: height - top - card - gap - waySize.height / 2 - CGFloat($0) * step) })
    }
}

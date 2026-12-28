import CuvenCore
import SpriteKit

/// Where everything of the result stands, for any window. Figures, post and banner belong to the painting and use the art units of its stage;
/// boards to press are measured in points. On wide phones the two figures step aside and the boards between them grow, so that they can be read.
struct ResultPlan {
    /// Points per art unit, and the size factor of boards and words.
    let unit: CGFloat, grow: CGFloat
    /// In the stage of the backdrop: feet of the winner, seat of the loser and his wreck, top of the post.
    let winner: CGPoint, winnerScale: CGFloat, wreck: CGPoint, post: CGPoint
    /// How far the two busts of a draw stand back from their place in the room.
    let apart: CGFloat
    /// Size of the score boards and of the gull compared with the approved picture.
    let boards: CGFloat, gull: CGFloat
    let ribbon: CGPoint
    /// Points from here on, y up.
    let strip: CGPoint, stripSize: CGFloat, stripWidth: CGFloat
    let home: CGPoint, homeSize: CGSize, ticket: CGPoint, ticketScale: CGFloat
    /// "Rematch" and the second board. When the friend has gone a note takes their place, with one board to its right.
    let again: CGPoint, againSize: CGSize, second: CGPoint, secondSize: CGSize, note: CGPoint, noteWidth: CGFloat, leave: CGPoint
    /// Chin of the friend: his balloon hangs there, and a strip of paper just below. Words end at `right`, short of the camera.
    let chin: CGPoint, right: CGFloat
    /// How much lower the two busts of a draw stand, and where their sparks fly.
    let sink: CGFloat, sparks: [CGPoint]

    /// `isLatin` = the words are longer.
    init(_ w: Window, _ story: ResultStory, isLatin: Bool) {
        /// The winner, whose arms and board have to stay inside the window.
        let dancer: Chef? = story.outcome == .draw ? nil : story.outcome == .win ? story.me : story.rival
        let u = w.cover, g = w.grow, f = w.free
        unit = u; grow = g
        /// 0 = the picture as it was approved, 1 = the widest phone.
        let wide = max(0, min(1, (w.width / u - 1560) / 790))
        func x(_ art: CGFloat) -> CGFloat { w.width / 2 + (art - 768) * u }
        func art(_ y: CGFloat) -> CGFloat { 540 + (w.height / 2 - y) / u }                                  // points, y up -> units of the picture, y down
        let edge = 768 - w.width / u / 2, reach = dancer.map { $0.looks.win.map { $0.anchor.x * $0.width }.max() ?? 400 } ?? 400
        winnerScale = (dancer == .granny ? 0.86 : 0.93) + 0.07 * wide
        let feet = max(edge + 10 + reach * winnerScale, 336 - 130 * wide), seat = 1312 + 130 * wide, middle = 812 + 4 * wide
        let back = 285 + 120 * wide, down = 70 * wide
        winner = Backdrop.at(feet, 1022); wreck = Backdrop.at(seat, 779); apart = back; sink = down; right = f.maxX - 8

        // from the bottom upwards: boards to press, score boards, gull, ribbon
        let high = 58 * min(g, 1.3), low = f.maxY - 8 * min(g, 1.3)
        againSize = CGSize(width: 176 * g, height: high); secondSize = CGSize(width: (isLatin ? 170 : 138) * g, height: high)
        let y = w.height - low + high / 2, gap = 10 * g, all = againSize.width + gap + secondSize.width
        let left = max(x(feet + 160), min(x(middle + 18) - all / 2, f.maxX - 10 - all))
        again = CGPoint(x: left + againSize.width / 2, y: y); second = CGPoint(x: left + againSize.width + gap + secondSize.width / 2, y: y)
        noteWidth = min(f.maxX - 10 - left - gap - againSize.width, 330 * g); note = CGPoint(x: left + noteWidth / 2, y: y); leave = CGPoint(x: left + noteWidth + gap + againSize.width / 2, y: y)
        boards = 1 + 0.2 * wide; gull = 1 - 0.1 * wide
        post = Backdrop.at(middle, min(656, art(y + high / 2) - 14 - 258 * boards))
        func points(_ ax: CGFloat, _ ay: CGFloat) -> CGPoint { CGPoint(x: x(ax), y: w.height / 2 + (540 - ay) * u) }
        sparks = [-1, 1].map { Backdrop.at(768 + $0 * (back - 95), 396 + down) }
        chin = switch story.outcome {
        case .win: points(seat, 779 - Soaked.chin(story.rival))
        case .lose, .close: points(feet, 1022 - Dancer.chin(story.rival) * winnerScale)
        case .draw: points(768 + back + 250, 640 + down)
        }

        homeSize = CGSize(width: (isLatin ? 158 : 116) * g, height: 46 * min(g, 1.3)); home = CGPoint(x: f.minX + 10 + homeSize.width / 2, y: w.height - f.minY - 10 - homeSize.height / 2)
        ticketScale = 134 * g / 432; ticket = CGPoint(x: f.maxX - 10 - 67 * g, y: w.height - f.minY - 8 - 35 * g)
        // the banner hangs in the middle, unless the ticket needs the room
        let banner = min(768, 768 + (ticket.x - 67 * g - 12 - w.width / 2) / u - 296)
        ribbon = Backdrop.at(banner, 152); stripSize = max(12.5, min(24, 26 * u)); stripWidth = 476 * u; strip = CGPoint(x: x(banner), y: w.height - (152 + 98) * u)
    }
}

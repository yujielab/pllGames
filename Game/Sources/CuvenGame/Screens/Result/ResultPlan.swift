import CuvenCore
import SpriteKit

/// Where everything of the result stands, for any window. Figures, post and banner belong to the painting and use the art units of its stage;
/// boards to press are measured in points. On wide phones the two figures step aside and the boards between them grow, so that they can be read.
struct ResultPlan {
    /// Points per art unit, and the size factor of boards and words.
    let unit: CGFloat, grow: CGFloat
    /// In the stage of the backdrop: feet of the winner, seat of the loser and his wreck, top of the post.
    let winner: CGPoint, winnerScale: CGFloat, wreck: CGPoint, post: CGPoint
    /// After a draw: how far the two busts stand back from their place in the room, and their size.
    let apart: CGFloat, bust: CGFloat
    /// Size of the score boards and of the gull; middles of the three boards below the top of the post.
    let boards: CGFloat, gull: CGFloat, rows: [CGFloat]
    let ribbon: CGPoint
    /// Points from here on, y up.
    let strip: CGPoint, stripSize: CGFloat, stripWidth: CGFloat
    let home: CGPoint, homeSize: CGSize, ticket: CGPoint, ticketScale: CGFloat
    /// "Rematch" and the second board. When the friend has gone a note takes their place, with one board to its right.
    let again: CGPoint, againSize: CGSize, second: CGPoint, secondSize: CGSize, note: CGPoint, noteWidth: CGFloat, leave: CGPoint
    /// Chin of the friend: his balloon hangs there, and a strip of paper just below. `mumble` = the chin of the loser, whoever he is. Words end at `right`, short of the camera.
    let chin: CGPoint, mumble: CGPoint, right: CGFloat
    /// How much lower the two busts of a draw stand, and where their sparks fly.
    let sink: CGFloat, sparks: [CGPoint]
    /// In the stage: the burger in the winner's hand, and the place where the toppings hang from which he chooses.
    let trophy: CGPoint, choice: CGPoint

    /// `isLatin` = the words are longer.
    init(_ w: Window, _ story: ResultStory, isLatin: Bool) {
        /// The winner, whose arms and board have to stay inside the window.
        let isDraw = story.outcome == .draw, dancer: Chef? = isDraw ? nil : story.outcome == .win ? story.me : story.rival
        let u = w.cover, g = w.grow, f = w.free
        unit = u; grow = g
        /// 0 = the picture as it was approved, 1 = the widest phone.
        let wide = max(0, min(1, (w.width / u - 1560) / 790))
        func x(_ art: CGFloat) -> CGFloat { w.width / 2 + (art - 768) * u }
        func art(_ y: CGFloat) -> CGFloat { 540 + (w.height / 2 - y) / u }                                  // points, y up -> units of the picture, y down
        let edge = 768 - w.width / u / 2, reach = dancer.map { $0.looks.win.map { $0.anchor.x * $0.width }.max() ?? 400 } ?? 400
        winnerScale = (dancer == .granny ? 0.86 : 0.93) + 0.07 * wide
        let feet = max(edge + 10 + reach * winnerScale, 336 - 130 * wide), seat = 1312 + 130 * wide, middle = 812 + 4 * wide
        let back = 176 + 60 * wide, down: CGFloat = 60
        winner = Backdrop.at(feet, 1022); wreck = Backdrop.at(seat, 779); apart = back; bust = 0.8; sink = down; right = f.maxX - 8

        // from the bottom upwards: boards to press, score boards, gull, ribbon
        let high = 58 * min(g, 1.3), low = f.maxY - 8 * min(g, 1.3)
        againSize = CGSize(width: 176 * g, height: high); secondSize = CGSize(width: (isLatin ? 170 : 138) * g, height: high)
        let y = w.height - low + high / 2, gap = 10 * g, all = againSize.width + gap + secondSize.width
        let left = max(x(feet + 160), min(x(middle + 18) - all / 2, f.maxX - 10 - all))
        again = CGPoint(x: left + againSize.width / 2, y: y); second = CGPoint(x: left + againSize.width + gap + secondSize.width / 2, y: y)
        noteWidth = min(f.maxX - 10 - left - gap - againSize.width, 330 * g); note = CGPoint(x: left + noteWidth / 2, y: y); leave = CGPoint(x: left + noteWidth + gap + againSize.width / 2, y: y)
        // the heads of the two cooks look over the first board; after a draw the boards are smaller, so that the burger stands between the hands of both
        let size = isDraw ? 0.8 + 0.12 * wide : 1 + 0.08 * wide, first = (isDraw ? 4 : ScoreHeads.high) + 40; boards = size; gull = 0.84 - 0.06 * wide; rows = [0, 1, 2].map { first + $0 * 75 }
        post = Backdrop.at(middle, min(isDraw ? 700 : 646, art(y + high / 2) - 12 - (first + 192) * size))
        let hand = dancer.map(Dancer.burger) ?? .zero; trophy = CGPoint(x: winner.x + hand.x * winnerScale, y: winner.y + hand.y * winnerScale); choice = Backdrop.at(middle, 352)
        func points(_ ax: CGFloat, _ ay: CGFloat) -> CGPoint { CGPoint(x: x(ax), y: w.height / 2 + (540 - ay) * u) }
        sparks = [-1, 1].map { Backdrop.at(middle + $0 * 104, 470) }
        mumble = points(seat, 779 - Soaked.chin(story.outcome == .win ? story.rival : story.me))
        chin = switch story.outcome {
        case .win: mumble
        case .lose, .close: points(feet, 1022 - Dancer.chin(story.rival) * winnerScale)
        case .draw: points(768 + back + 210, 610 + down)
        }

        homeSize = CGSize(width: (isLatin ? 158 : 116) * g, height: 46 * min(g, 1.3)); home = CGPoint(x: f.minX + 10 + homeSize.width / 2, y: w.height - f.minY - 10 - homeSize.height / 2)
        ticketScale = 134 * g / 432; ticket = CGPoint(x: f.maxX - 10 - 67 * g, y: w.height - f.minY - 8 - 35 * g)
        // the banner hangs in the middle, unless the ticket needs the room
        let banner = min(768, 768 + (ticket.x - 67 * g - 12 - w.width / 2) / u - 296)
        ribbon = Backdrop.at(banner, 152); stripSize = max(12.5, min(24, 26 * u)); stripWidth = (476 + 150 * min(1, 2 * wide)) * u; strip = CGPoint(x: x(banner), y: w.height - (152 + 98) * u)
    }
}

import CuvenCore
import SpriteKit

/// Where everything of the result stands, for any window. Figures, post and banner belong to the painting and use the art units of its stage;
/// boards to press are measured in points. On wide phones the two figures step aside and the boards between them grow, so that they can be read.
/// Banner, post and the big board have one common middle: the board is the plinth of the tower.
struct ResultPlan {
    /// Points per art unit, and the size factor of boards and words. `zoom` = how much smaller than the painting the scene is, 1 in every window that is wider than high.
    let unit: CGFloat, grow: CGFloat, zoom: CGFloat
    /// In the stage of the backdrop: feet of the winner, seat of the loser and his wreck, top of the post. `edge` = the left edge of the window.
    let winner: CGPoint, winnerScale: CGFloat, wreck: CGPoint, post: CGPoint, edge: CGFloat
    /// After a draw: how far the two busts stand back from their place in the room, and their size.
    let apart: CGFloat, bust: CGFloat
    /// Size of the score boards and of the gull; middles of the three boards below the top of the post.
    let boards: CGFloat, gull: CGFloat, rows: [CGFloat]
    let ribbon: CGPoint, ribbonScale: CGFloat
    /// The card with the headline hangs from the banner: middle of its upper edge seen from there. Points from here on, y up: height of its letters, widest card.
    let card: CGPoint, cardSize: CGFloat, cardWidth: CGFloat
    /// Between the toppings on one side and as far on the other: the widest card where a wide one is better than a high one.
    let cardMost: CGFloat
    /// Where the pier begins. Its stall stands at the left edge; a window that would show no more of it than the tip of the roof and half a bell shows nothing of it.
    let pier: CGPoint
    let home: CGPoint, homeSize: CGSize, ticket: CGPoint, ticketScale: CGFloat
    /// "Rematch" and the second board. When the friend has gone a note takes their place, with one board to its right.
    let again: CGPoint, againSize: CGSize, second: CGPoint, secondSize: CGSize, note: CGPoint, noteWidth: CGFloat, leave: CGPoint
    /// Chins of the winner, of the loser and of the friend: their balloons hang there. Words end at `right`, short of the camera.
    let boast: CGPoint, mumble: CGPoint, chin: CGPoint, right: CGFloat
    /// Right edge of the score boards, in points: nothing that belongs to the loser goes over his numbers.
    let fence: CGFloat
    /// How much lower the two busts of a draw stand, and where their sparks fly.
    let sink: CGFloat, sparks: [CGPoint]
    /// In the stage: where the three toppings hang from which the winner chooses, above the burger in his hand, and how wide each of them is.
    let toppings: [CGPoint], topping: CGFloat
    /// Fingers that reach for a topping end here, below the board in the corner.
    let ceiling: CGFloat
    /// On the loser's sign, in the coordinates of its middle: the lucky duck, and how wide it is.
    let duck: CGPoint, duckWidth: CGFloat

    /// `isLatin` = the words are longer.
    init(_ w: Window, _ story: ResultStory, isLatin: Bool) {
        let isDraw = story.outcome == .draw, champion = story.winner, loser = story.loser
        let small = min(1, w.width / w.cover / 1430), u = w.cover * small, g = w.grow, f = w.free, floor = w.height / 2 - 540 * w.cover
        unit = u; grow = g; zoom = small
        /// 0 = the picture as it was approved, 1 = the widest phone.
        let wide = small < 1 ? 0 : max(0, min(1, (w.width / u - 1560) / 790))
        func x(_ art: CGFloat) -> CGFloat { w.width / 2 + (art - 768) * u }
        func art(x p: CGFloat) -> CGFloat { 768 + (p - w.width / 2) / u }
        func art(_ y: CGFloat) -> CGFloat { 1080 - (y - floor) / u }                                       // points, y up -> units of the picture, y down
        func points(_ ax: CGFloat, _ ay: CGFloat) -> CGPoint { CGPoint(x: x(ax), y: floor + (1080 - ay) * u) }
        let left = art(x: 0), end = art(x: w.width); edge = left - 768; pier = Backdrop.at(336 + (left > 20 ? left - 88 : 0), 1022)

        // the winner's burger and the loser's elbow stay inside the window
        winnerScale = champion == .granny ? 0.86 : 0.93 + 0.07 * wide
        let feet = max(left + 10 + Dancer.reach(champion) * winnerScale, 336 - 130 * wide), seat = min(1312 + 130 * wide, end - 12 - Soaked.reach(loser).right), middle = 812 + 4 * wide
        let back = 176 + 60 * wide, down: CGFloat = 60
        winner = Backdrop.at(feet, 1022); wreck = Backdrop.at(seat, 779); apart = back; bust = 0.8; sink = down; right = f.maxX - 8

        // from the bottom upwards: boards to press, score boards, gull, card, ribbon
        let high = 58 * min(g, 1.3), low = f.maxY - 8 * min(g, 1.3), y = w.height - low + high / 2, gap = 10 * g
        againSize = CGSize(width: 176 * g, height: high); again = CGPoint(x: x(middle), y: y)
        let next = again.x + againSize.width / 2 + gap, start = again.x - againSize.width / 2 + 12 * g
        secondSize = CGSize(width: min((isLatin ? 170 : 138) * g, f.maxX - 10 - next), height: high); second = CGPoint(x: next + secondSize.width / 2, y: y)
        // the heads of the two cooks look over the first board; after a draw the boards are smaller, so that the burger stands between the hands of both
        let size = isDraw ? 0.8 + 0.12 * wide : 1 + 0.08 * wide, first = (isDraw ? 4 : ScoreHeads.high) + 40; fence = x(middle + 256 * size); boards = size; gull = 0.84 - 0.2 * wide; rows = [0, 1, 2].map { first + $0 * 75 }
        // the friend has gone: a note under the scores and beside it the board that leads back. Three lines need their width, in a narrow window the paper lies over the winner's boots
        let row = min(f.maxX - 10 - start - gap - againSize.width, 318 * g)
        noteWidth = max(row, 192 * g); note = CGPoint(x: start + row - noteWidth / 2, y: y); leave = CGPoint(x: start + row + gap + againSize.width / 2, y: y)
        post = Backdrop.at(middle, min(isDraw ? 700 : 646, art(y + high / 2) - 12 - (first + 192) * size))
        sparks = [-1, 1].map { Backdrop.at(middle + $0 * 104, 470) }
        mumble = points(seat, 779 - Soaked.chin(loser) - (loser == .keel ? 14 : 0));          // his mouth sits lowest: the balloon stays off the button below
         boast = points(feet, 1022 - Dancer.chin(champion) * winnerScale)
        chin = isDraw ? points(768 + back + 210, 610 + down) : story.outcome == .win ? mumble : boast

        homeSize = CGSize(width: (isLatin ? 158 : 116) * g, height: 46 * min(g, 1.3)); home = CGPoint(x: f.minX + 10 + homeSize.width / 2, y: w.height - f.minY - 10 - homeSize.height / 2)
        ticketScale = 134 * g / 432; ticket = CGPoint(x: f.maxX - 10 - 67 * g, y: w.height - f.minY - 8 - 35 * g)
        // the banner hangs in the middle, unless the ticket needs the room; its two poles are 283 units away from there. It keeps its size where the scene is smaller than the painting. In a high window it hangs down to the scene, in every other one from the upper edge
        let large = min(2, 1 / small), isHigh = large > 1.315, banner = isHigh ? 768 : min(middle, art(x: ticket.x - 67 * g - 12) - 296 * large), top = isHigh ? 170 - 236 * large : 1080 - (928 + 24 * wide) * large
        ribbon = Backdrop.at(banner, top); ribbonScale = large; card = CGPoint(x: 0, y: -84); cardSize = max(16.5, min(30, 36 * u * large))

        // a row above the burger and his hat, each piece beside the next one, left of the banner. Granny holds her burger right below the board in the corner: there the row begins farther to the right
        let bun = Dancer.bun(champion), hand = points(feet + bun.x * winnerScale, 1022 - bun.y * winnerScale), crest = points(0, 1022 - Dancer.crest(champion) * winnerScale).y, roof = home.y - homeSize.height / 2 - 3
        let from = f.minX + 4, wish = (0.62 + 0.05 * wide) * 250 * u
        /// Their places when the row has to end before `pole`, and how wide a piece is then.
        func pieces(before pole: CGFloat) -> (width: CGFloat, places: [CGPoint]) {
            let piece = min(wish, (pole - 6 - from) / 3.32), half = piece * 0.33, step = piece * 1.12, least = hand.y + half + piece * 0.4, most = roof - 4 - half
            let a = max(from + piece * 0.54, min(hand.x + (least > most ? piece * 0.45 : 0), pole - 6 - piece * 2.78)), level = crest + half + 8 * g
            let over = min(most, max(level - 8, least)), next1 = max(level, over - piece * 0.06), next2 = max(level + 5, next1 - piece * 0.06)
            return (piece, [CGPoint(x: a, y: over), CGPoint(x: a + step, y: min(next1, most)), CGPoint(x: a + 2 * step, y: min(next2, most))])
        }
        // where the whole row lies below the card, three lines of it, it may be longer
        let long = pieces(before: x(730)), isBelow = isHigh || small < 1 && long.places[2].y + long.width * 0.33 < points(0, top + 84 * large).y - 5 * cardSize
        let chosen = isBelow ? long : pieces(before: x(banner - 283 * large)), beside = isBelow ? 283 * large * u : x(banner) - (chosen.places[2].x + chosen.width / 2)
        toppings = chosen.places.map { CGPoint(x: ($0.x - w.width / 2) / u, y: 540 - art($0.y)) }; topping = chosen.width / u; ceiling = 540 - art(roof)
        cardMost = isHigh ? min(w.width - 40, 520 * u * large) : min(2 * (beside - 6), 300 * g); cardWidth = isHigh ? cardMost : min(cardMost, (500 + 190 * wide) * u * large)

        // the duck sits at the left end of his sign, right beside the boards
        duckWidth = 52 * min(g, 1.4) / u; duck = CGPoint(x: max(middle + 256 * size + duckWidth / 2, seat - 262) - seat, y: -34)
    }
}

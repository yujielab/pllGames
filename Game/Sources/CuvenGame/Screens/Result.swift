import CuvenCore
import SpriteKit

/// Winner on the pier, loser in the water, three boards, rematch. (First version, still empty.)
public final class ResultScreen: Screen {
    let result: Wire.Result, me: Chef, rival: Chef, seat: Seat
    public init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat) { result = r; self.me = me; self.rival = rival; self.seat = seat; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
}

#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// Messages between a phone and the room. `Server/src/protocol.ts` describes the same messages; `rules/messages.json` holds examples for both.
/// Times are whole milliseconds on the room's clock, which starts at 0 when the room opens.
/// The tide runs from -1000 (the host's shop is under water) to 1000 (the guest's shop is).
public enum Wire {
    public static let version = 1
    /// Close codes of the room. After `expired` and `replaced` the phone stays away, after all others it comes back.
    /// 4400 ... 4599 = the room refused the visit, code minus 4000 is the HTTP status (only for browsers, which cannot see a status).
    public enum Close { public static let expired = 4000, bad = 4007, fast = 4008, replaced = 4009 }

    /// Teasing: both have poked each other at the same moment and bump their heads. Only the room can tell, so it tells both.
    public static let bump = 4

    // MARK: Phone -> room

    /// Everything with an `n` counts exactly once: n is 1, 2, 3 ... and the phone repeats the message until the room has confirmed it.
    /// `match` is the number of the match it belongs to.
    public enum Up: Sendable, Equatable {
        case ping(c: Int)
        /// What the friend sees of my shop, and the heartbeat: action 0...31, layers on the bun 0...15, patties on the griddle 0...4. See `Pose` for the lesson.
        case pose(c: Int, act: Int, layers: Int, patties: Int)
        /// Cook, and how many lucky ducks I wear; more than there are for me I do not get. Takes "ready" back, unless only the ducks are others.
        case pick(chef: Int, ducks: Int)
        /// I have won this match and choose what the loser gets on his head: the first, second or third thing on offer, -1 = the gull shall choose.
        case hat(match: Int, Int)
        /// My cook makes a face: 0 tongue out, 1 laughs, 2 shows off. 3 = I poke my friend, 5 = I shake off the water, 6 = I make the burger between us hop. Between two matches only.
        case tease(Int)
        /// `match` = the last match this phone knows. After a match "ready" means "again".
        case ready(match: Int, on: Bool)
        /// `order` = place in the list of orders, 100 = the golden one. `at` = ms since the opening bell.
        case serve(n: Int, match: Int, order: Int, quality: Int, at: Int)
        /// `token` = 0 or 1, the float.
        case prank(n: Int, match: Int, token: Int)
        /// `countered` false = it got me.
        case parry(n: Int, match: Int, prank: Int, countered: Bool)
        /// The final bell rang here and everything before it has been sent.
        case done(n: Int, match: Int)
        /// I give this match up, but I stay in the room: my friend wins, before the opening bell nobody.
        case quit(n: Int, match: Int)
        /// I leave for good. In a match that means giving it up.
        case bye

        public var text: String {
            switch self {
            case .ping(let c): #"{"t":"ping","c":\#(c)}"#
            case .pose(let c, let a, let b, let g): #"{"t":"pose","c":\#(c),"a":\#(a),"b":\#(b),"g":\#(g)}"#
            case .pick(let ch, let ducks): #"{"t":"pick","ch":\#(ch),"aid":\#(ducks)}"#
            case .hat(let m, let i): #"{"t":"hat","m":\#(m),"i":\#(i)}"#
            case .tease(let k): #"{"t":"tease","k":\#(k)}"#
            case .ready(let m, let on): #"{"t":"ready","m":\#(m),"on":\#(on)}"#
            case .serve(let n, let m, let o, let q, let at): #"{"t":"serve","n":\#(n),"m":\#(m),"o":\#(o),"q":\#(q),"at":\#(at)}"#
            case .prank(let n, let m, let i): #"{"t":"prank","n":\#(n),"m":\#(m),"i":\#(i)}"#
            case .parry(let n, let m, let p, let r): #"{"t":"parry","n":\#(n),"m":\#(m),"p":\#(p),"r":\#(r ? 1 : 0)}"#
            case .done(let n, let m): #"{"t":"done","n":\#(n),"m":\#(m)}"#
            case .quit(let n, let m): #"{"t":"quit","n":\#(n),"m":\#(m)}"#
            case .bye: #"{"t":"bye"}"#
            }
        }
        /// Reads what a phone has sent: the practice referee needs it. nil = not one of these messages.
        public init?(_ text: String) {
            struct Raw: Decodable { var t: String, c, a, b, g, ch, aid, n, m, o, q, at, i, k, p, r: Int?, on: Bool? }
            guard let v = try? JSONDecoder().decode(Raw.self, from: Data(text.utf8)) else { return nil }
            switch v.t {
            case "ping": guard let c = v.c else { return nil }; self = .ping(c: c)
            case "pose": guard let c = v.c, let a = v.a, let b = v.b, let g = v.g else { return nil }; self = .pose(c: c, act: a, layers: b, patties: g)
            case "pick": guard let ch = v.ch, let aid = v.aid else { return nil }; self = .pick(chef: ch, ducks: aid)
            case "hat": guard let m = v.m, let i = v.i, -1 ... 2 ~= i else { return nil }; self = .hat(match: m, i)
            case "tease": guard let k = v.k, 0 ... 6 ~= k, k != Wire.bump else { return nil }; self = .tease(k)
            case "ready": guard let m = v.m, let on = v.on else { return nil }; self = .ready(match: m, on: on)
            case "serve": guard let n = v.n, let m = v.m, let o = v.o, let q = v.q, let at = v.at else { return nil }; self = .serve(n: n, match: m, order: o, quality: q, at: at)
            case "prank": guard let n = v.n, let m = v.m, let i = v.i else { return nil }; self = .prank(n: n, match: m, token: i)
            case "parry": guard let n = v.n, let m = v.m, let p = v.p, let r = v.r else { return nil }; self = .parry(n: n, match: m, prank: p, countered: r == 1)
            case "done": guard let n = v.n, let m = v.m else { return nil }; self = .done(n: n, match: m)
            case "quit": guard let n = v.n, let m = v.m else { return nil }; self = .quit(n: n, match: m)
            case "bye": self = .bye
            default: return nil
            }
        }
    }

    // MARK: Room -> phone

    /// Nobody plays; a match with its countdown; the match is over and both may ask for another one.
    public enum Phase: String, Codable, Sendable { case lobby, play, result }
    /// `tide` = a shop went under, `time` = final bell, `away` = somebody stayed away too long and the match does not count, `left` = somebody gave up.
    public enum Why: String, Codable, Sendable { case tide, time, away, left }
    /// `ch` -1 = the room remembers that somebody has this place, but not who. `aid` = how many lucky ducks he wears, `pond` = how many he may take, both 0...3.
    /// `on` false = his phone is not there: `off` 1 = he has gone to another app himself, else the line is dead; `end` = when the match is called off because of that.
    public struct Player: Codable, Sendable, Equatable {
        public var ch: Int, on, rdy: Bool, aid, pond: Int, off, end: Int?
        public init(ch: Int, on: Bool, rdy: Bool, aid: Int = 0, pond: Int = 0, off: Int? = nil, end: Int? = nil) { self.ch = ch; self.on = on; self.rdy = rdy; self.aid = aid; self.pond = pond; self.off = off; self.end = end }
        /// He looks at another app, so nothing is wrong with the network.
        public var isElsewhere: Bool { !on && off == 1 }
    }
    /// `at` = when it is called, `w` = seat that won it, -1 = nobody yet.
    public struct Gold: Codable, Sendable, Equatable { public var at: Int, o: String, w: Int; public init(at: Int, o: String, w: Int) { self.at = at; self.o = o; self.w = w } }
    /// What a match is remembered for: the rarest thing that is true about it and was not told after the last two. `n` = the number in the headline, `s` = the seat it is about.
    /// `k`, the rarest first: "blitz" (n seconds until the shop went under) · "comeback" (s had been far behind) · "nabs" (the gull robbed s n times) · "crash" (n times two pranks met in
    /// the air) · "last" (s took the lead with n seconds left; 1 = with his last bite) · "rally" (one fish, n flights) · "streak" (n superb burgers in a row by s) · "close" ·
    /// "golden" (the golden order made the difference for s) · "gold" (n burgers by s without a single flaw) · "atlast" (s has won after n defeats in a row) · "level" (both have won n now) ·
    /// "turns" (the lead changed hands n times) · "total" (n burgers of both). A newer room may know more of them: then show nothing.
    public struct Head: Codable, Sendable, Equatable { public var k: String, n, s: Int?; public init(k: String, n: Int? = nil, s: Int? = nil) { self.k = k; self.n = n; self.s = s } }
    /// `w` = seat of the winner, -1 = draw or no result. `gone` = seat that left or stayed away, nil = nobody or both. `head` = only if the match was played to its end.
    public struct Result: Codable, Sendable, Equatable {
        public var w: Int, why: Why, tide: Int, serves, best, landed: [Int], gone: Int?, head: Head?
        public init(w: Int, why: Why, tide: Int, serves: [Int], best: [Int], landed: [Int], gone: Int? = nil, head: Head? = nil) { self.w = w; self.why = why; self.tide = tide; self.serves = serves; self.best = best; self.landed = landed; self.gone = gone; self.head = head }
    }
    /// What the loser of the last match wears on his head through the whole next one. `of` = one to three layers from the bottom up, letters as in the orders, "^" = the lid.
    /// `seat` = `gull`: this time the lid has landed on the gull, so nobody wears anything.
    public struct Pile: Codable, Sendable, Equatable { public static let gull = 2; public var seat: Int, of: String; public init(seat: Int, of: String) { self.seat = seat; self.of = of } }
    /// The winner (`by`) may choose the next layer, one of these three letters. When the time is up (`until`, on the room's clock), the gull does it.
    public struct Offer: Codable, Sendable, Equatable { public var by: Int, of: String, until: Int; public init(by: Int, of: String, until: Int) { self.by = by; self.of = of; self.until = until } }
    /// A prank on its way. `k` = kind 1...4, `from` = seat, `hit` = impact in ms since the start, `leg` = how often a fish has been thrown back.
    public struct Flight: Codable, Sendable, Equatable { public var p, k, from, hit, leg: Int; public init(p: Int, k: Int, from: Int, hit: Int, leg: Int) { self.p = p; self.k = k; self.from = from; self.hit = hit; self.leg = leg } }
    /// Arrays with two entries belong to seat 0 and seat 1. `at` = opening bell on the room's clock, `high` = high tide in ms since the bell,
    /// `next` = place of the order everybody is at. Every seat has two prank floats: `hand` = their kinds 1...4, `fill` = how full they are in percent; 100 = ready to be thrown.
    public struct Game: Codable, Sendable, Equatable {
        public var at, dur, high: Int, orders: [String], gold: Gold, tide: Int, serves, best, landed, next: [Int], hand, fill: [[Int]], air: [Flight], res: Result?
        public init(at: Int, dur: Int, high: Int, orders: [String], gold: Gold, tide: Int, serves: [Int], best: [Int], landed: [Int], next: [Int], hand: [[Int]], fill: [[Int]], air: [Flight], res: Result?) {
            self.at = at; self.dur = dur; self.high = high; self.orders = orders; self.gold = gold; self.tide = tide; self.serves = serves; self.best = best; self.landed = landed; self.next = next; self.hand = hand; self.fill = fill; self.air = air; self.res = res
        }
    }
    /// The complete state: after every connection and after every change that is not one of the small messages below.
    /// `m` = number of the match, 0 before the first one, never used twice. `until` = when the room closes if nobody stays, 0 during a match. `n` = my last action that was counted.
    /// `wins` = matches that seat 0 and seat 1 have won since these two have been playing with each other.
    /// `knock` = somebody wanted to come in whose app is older (-1) or newer (1) than mine: one of us has to update.
    public struct Room: Codable, Sendable, Equatable {
        public var code: String, you: Int, ph: Phase, m, now, until, n: Int, seats: [Player?], wins: [Int], pile: Pile?, offer: Offer?, g: Game?, knock: Int?
        public init(code: String, you: Int, ph: Phase, m: Int, now: Int, until: Int, n: Int, seats: [Player?], wins: [Int] = [0, 0], pile: Pile? = nil, offer: Offer? = nil, g: Game?, knock: Int? = nil) {
            self.code = code; self.you = you; self.ph = ph; self.m = m; self.now = now; self.until = until; self.n = n; self.seats = seats; self.wins = wins; self.pile = pile; self.offer = offer; self.g = g; self.knock = knock
        }
    }
    /// A burger was counted. `gold` 1 = it won the golden order. All values are totals, never differences, so nothing can be counted twice.
    public struct Tide: Codable, Sendable, Equatable {
        public var seat, o, q, push, gold, tide: Int, serves, best, next: [Int], hand, fill: [[Int]]
        public init(seat: Int, o: Int, q: Int, push: Int, gold: Int, tide: Int, serves: [Int], best: [Int], next: [Int], hand: [[Int]], fill: [[Int]]) { self.seat = seat; self.o = o; self.q = q; self.push = push; self.gold = gold; self.tide = tide; self.serves = serves; self.best = best; self.next = next; self.hand = hand; self.fill = fill }
    }
    /// Prank `p` is over: `r` 1 = countered, 0 = it got him, 2 = it met another one in the air and both fell into the sea.
    public struct Out: Codable, Sendable, Equatable { public var p, r: Int, landed: [Int]; public init(p: Int, r: Int, landed: [Int]) { self.p = p; self.r = r; self.landed = landed } }
    /// What the friend is doing: `a` = one of the acts of the match screen, `b` = layers on his bun, `g` = patties on his griddle.
    /// Between two matches `a` = his place. In the lesson `b` = the step he is at, `g` = how many there are.
    public struct Pose: Codable, Sendable, Equatable {
        public var a, b, g: Int
        public init(a: Int = 0, b: Int = 0, g: Int = 0) { self.a = a; self.b = b; self.g = g }
    }
    /// Where somebody is between two matches: he has the lesson first, he is still at the result of the last match, or he is in the room, where he may change his cook.
    public enum Place: Int, Sendable { case lesson = 8, result, room }

    public enum Down: Sendable, Equatable {
        case room(Room), tide(Tide), prank(Flight, hand: [[Int]], fill: [[Int]]), out(Out), pose(Pose), tease(Int), pong(c: Int, s: Int), ack(n: Int, no: String?)

        /// nil for anything that is not exactly one of the messages above. An unknown message is ignored, so the room can learn new ones.
        public init?(_ text: String) {
            struct Head: Decodable { var t: String }
            struct Throw: Decodable { var p, k, from, hit, leg: Int, hand, fill: [[Int]] }
            struct Pong: Decodable { var c, s: Int }
            struct Face: Decodable { var k: Int }
            struct Ack: Decodable { var n: Int, no: String? }
            let d = Data(text.utf8), j = JSONDecoder()
            func read<T: Decodable>(_ t: T.Type) -> T? { try? j.decode(t, from: d) }
            func pair(_ a: [Int]...) -> Bool { a.allSatisfy { $0.count == 2 } }
            func floats(_ h: [[Int]]) -> Bool { h.count == 2 && h.allSatisfy { $0.count == 2 } }
            switch read(Head.self)?.t {
            case "room":
                guard let v = read(Room.self), v.seats.count == 2, pair(v.wins), 0 ... 1 ~= v.you, v.g != nil || v.ph == .lobby else { return nil }
                if let g = v.g { guard pair(g.serves, g.best, g.landed, g.next), floats(g.hand), floats(g.fill) else { return nil } }
                self = .room(v)
            case "tide": guard let v = read(Tide.self), 0 ... 1 ~= v.seat, pair(v.serves, v.best, v.next), floats(v.hand), floats(v.fill) else { return nil }; self = .tide(v)
            case "prank": guard let v = read(Throw.self), 0 ... 1 ~= v.from, floats(v.hand), floats(v.fill) else { return nil }; self = .prank(Flight(p: v.p, k: v.k, from: v.from, hit: v.hit, leg: v.leg), hand: v.hand, fill: v.fill)
            case "out": guard let v = read(Out.self), pair(v.landed) else { return nil }; self = .out(v)
            case "pose": guard let v = read(Pose.self) else { return nil }; self = .pose(v)
            case "tease": guard let v = read(Face.self), 0 ... 6 ~= v.k else { return nil }; self = .tease(v.k)
            case "pong": guard let v = read(Pong.self) else { return nil }; self = .pong(c: v.c, s: v.s)
            case "ack": guard let v = read(Ack.self) else { return nil }; self = .ack(n: v.n, no: v.no)
            default: return nil
            }
        }
        public var text: String {
            func pack<T: Encodable>(_ t: String, _ v: T) -> String { let e = JSONEncoder(); e.outputFormatting = .sortedKeys; let s = String(decoding: (try? e.encode(v)) ?? Data(), as: UTF8.self); return #"{"t":"\#(t)","# + s.dropFirst() }
            struct Throw: Encodable { var p, k, from, hit, leg: Int, hand, fill: [[Int]] }
            switch self {
            case .room(let v): return pack("room", v)
            case .tide(let v): return pack("tide", v)
            case .prank(let f, let hand, let fill): return pack("prank", Throw(p: f.p, k: f.k, from: f.from, hit: f.hit, leg: f.leg, hand: hand, fill: fill))
            case .out(let v): return pack("out", v)
            case .pose(let v): return pack("pose", v)
            case .tease(let k): return #"{"t":"tease","k":\#(k)}"#
            case .pong(let c, let s): return #"{"t":"pong","c":\#(c),"s":\#(s)}"#
            case .ack(let n, let no): return no.map { #"{"t":"ack","n":\#(n),"no":"\#($0)"}"# } ?? #"{"t":"ack","n":\#(n)}"#
            }
        }
    }
}

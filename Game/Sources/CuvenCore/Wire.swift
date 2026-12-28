#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// Messages between a phone and the room. `Server/src/protocol.ts` describes the same messages; `rules/messages.json` holds examples for both.
/// Times are whole milliseconds. The tide runs from -1000 (the host's shop is under water) to 1000 (the guest's shop is).
public enum Wire {
    public static let version = 1
    /// Close codes of the room.
    public enum Close { public static let expired = 4000, left = 4001, bad = 4007, fast = 4008, replaced = 4009 }

    // MARK: Phone -> room

    public enum Up: Sendable, Equatable {
        case ping(c: Int)
        /// What the friend sees of my shop, and the heartbeat: action 0...31, layers on the bun 0...15, patties on the griddle 0...4.
        case pose(c: Int, act: Int, layers: Int, patties: Int)
        case pick(chef: Int)
        case ready(match: Int, on: Bool)
        case serve(n: Int, match: Int, order: Int, quality: Int, at: Int)
        case prank(n: Int, match: Int, token: Int)
        /// `countered` false = it got me.
        case parry(n: Int, match: Int, prank: Int, countered: Bool)
        case done(n: Int, match: Int)
        case bye

        public var text: String {
            switch self {
            case .ping(let c): #"{"t":"ping","c":\#(c)}"#
            case .pose(let c, let a, let b, let g): #"{"t":"pose","c":\#(c),"a":\#(a),"b":\#(b),"g":\#(g)}"#
            case .pick(let ch): #"{"t":"pick","ch":\#(ch)}"#
            case .ready(let m, let on): #"{"t":"ready","m":\#(m),"on":\#(on)}"#
            case .serve(let n, let m, let o, let q, let at): #"{"t":"serve","n":\#(n),"m":\#(m),"o":\#(o),"q":\#(q),"at":\#(at)}"#
            case .prank(let n, let m, let i): #"{"t":"prank","n":\#(n),"m":\#(m),"i":\#(i)}"#
            case .parry(let n, let m, let p, let r): #"{"t":"parry","n":\#(n),"m":\#(m),"p":\#(p),"r":\#(r ? 1 : 0)}"#
            case .done(let n, let m): #"{"t":"done","n":\#(n),"m":\#(m)}"#
            case .bye: #"{"t":"bye"}"#
            }
        }
    }

    // MARK: Room -> phone

    public enum Phase: String, Codable, Sendable { case lobby, play, result }
    public enum Why: String, Codable, Sendable { case tide, time, away, left }
    public struct Player: Codable, Sendable, Equatable { public var ch: Int, on, rdy: Bool; public init(ch: Int, on: Bool, rdy: Bool) { self.ch = ch; self.on = on; self.rdy = rdy } }
    public struct Gold: Codable, Sendable, Equatable { public var at: Int, o: String, w: Int; public init(at: Int, o: String, w: Int) { self.at = at; self.o = o; self.w = w } }
    /// `w` = seat of the winner, -1 = draw.
    public struct Result: Codable, Sendable, Equatable { public var w: Int, why: Why, tide: Int, serves, best, landed: [Int]; public init(w: Int, why: Why, tide: Int, serves: [Int], best: [Int], landed: [Int]) { self.w = w; self.why = why; self.tide = tide; self.serves = serves; self.best = best; self.landed = landed } }
    /// A prank on its way. `k` = kind 1...4, `from` = seat, `hit` = impact in ms since the start, `leg` = how often a fish has been thrown back.
    public struct Flight: Codable, Sendable, Equatable { public var p, k, from, hit, leg: Int; public init(p: Int, k: Int, from: Int, hit: Int, leg: Int) { self.p = p; self.k = k; self.from = from; self.hit = hit; self.leg = leg } }
    /// Arrays with two entries belong to seat 0 and seat 1.
    public struct Game: Codable, Sendable, Equatable {
        public var at, dur, high: Int, orders: [String], gold: Gold, tide: Int, serves, best, landed, next: [Int], hand: [[Int]], soon, fill: [Int], air: [Flight], res: Result?
        public init(at: Int, dur: Int, high: Int, orders: [String], gold: Gold, tide: Int, serves: [Int], best: [Int], landed: [Int], next: [Int], hand: [[Int]], soon: [Int], fill: [Int], air: [Flight], res: Result?) {
            self.at = at; self.dur = dur; self.high = high; self.orders = orders; self.gold = gold; self.tide = tide; self.serves = serves; self.best = best; self.landed = landed; self.next = next; self.hand = hand; self.soon = soon; self.fill = fill; self.air = air; self.res = res
        }
    }
    public struct Room: Codable, Sendable, Equatable {
        public var code: String, you: Int, ph: Phase, m, now, until, n: Int, seats: [Player?], g: Game?
        public init(code: String, you: Int, ph: Phase, m: Int, now: Int, until: Int, n: Int, seats: [Player?], g: Game?) { self.code = code; self.you = you; self.ph = ph; self.m = m; self.now = now; self.until = until; self.n = n; self.seats = seats; self.g = g }
    }
    public struct Tide: Codable, Sendable, Equatable {
        public var seat, o, q, push, gold, tide: Int, serves, best, next: [Int], hand: [[Int]], soon, fill: [Int]
        public init(seat: Int, o: Int, q: Int, push: Int, gold: Int, tide: Int, serves: [Int], best: [Int], next: [Int], hand: [[Int]], soon: [Int], fill: [Int]) { self.seat = seat; self.o = o; self.q = q; self.push = push; self.gold = gold; self.tide = tide; self.serves = serves; self.best = best; self.next = next; self.hand = hand; self.soon = soon; self.fill = fill }
    }
    public struct Out: Codable, Sendable, Equatable { public var p, r: Int, landed: [Int]; public init(p: Int, r: Int, landed: [Int]) { self.p = p; self.r = r; self.landed = landed } }
    public struct Pose: Codable, Sendable, Equatable { public var a, b, g: Int; public init(a: Int, b: Int, g: Int) { self.a = a; self.b = b; self.g = g } }

    public enum Down: Sendable, Equatable {
        case room(Room), tide(Tide), prank(Flight, hand: [[Int]]), out(Out), pose(Pose), pong(c: Int, s: Int), ack(n: Int, no: String?)

        /// nil for anything that is not exactly one of the messages above. An unknown message is ignored, so the room can learn new ones.
        public init?(_ text: String) {
            struct Head: Decodable { var t: String }
            struct Throw: Decodable { var p, k, from, hit, leg: Int, hand: [[Int]] }
            struct Pong: Decodable { var c, s: Int }
            struct Ack: Decodable { var n: Int, no: String? }
            let d = Data(text.utf8), j = JSONDecoder()
            func read<T: Decodable>(_ t: T.Type) -> T? { try? j.decode(t, from: d) }
            switch read(Head.self)?.t {
            case "room": guard let v = read(Room.self), v.seats.count == 2, 0 ... 1 ~= v.you else { return nil }; self = .room(v)
            case "tide": guard let v = read(Tide.self), 0 ... 1 ~= v.seat else { return nil }; self = .tide(v)
            case "prank": guard let v = read(Throw.self) else { return nil }; self = .prank(Flight(p: v.p, k: v.k, from: v.from, hit: v.hit, leg: v.leg), hand: v.hand)
            case "out": guard let v = read(Out.self) else { return nil }; self = .out(v)
            case "pose": guard let v = read(Pose.self) else { return nil }; self = .pose(v)
            case "pong": guard let v = read(Pong.self) else { return nil }; self = .pong(c: v.c, s: v.s)
            case "ack": guard let v = read(Ack.self) else { return nil }; self = .ack(n: v.n, no: v.no)
            default: return nil
            }
        }
        public var text: String {
            func pack<T: Encodable>(_ t: String, _ v: T) -> String { let e = JSONEncoder(); e.outputFormatting = .sortedKeys; let s = String(decoding: (try? e.encode(v)) ?? Data(), as: UTF8.self); return #"{"t":"\#(t)","# + s.dropFirst() }
            struct Throw: Encodable { var p, k, from, hit, leg: Int, hand: [[Int]] }
            switch self {
            case .room(let v): return pack("room", v)
            case .tide(let v): return pack("tide", v)
            case .prank(let f, let hand): return pack("prank", Throw(p: f.p, k: f.k, from: f.from, hit: f.hit, leg: f.leg, hand: hand))
            case .out(let v): return pack("out", v)
            case .pose(let v): return pack("pose", v)
            case .pong(let c, let s): return #"{"t":"pong","c":\#(c),"s":\#(s)}"#
            case .ack(let n, let no): return no.map { #"{"t":"ack","n":\#(n),"no":"\#($0)"}"# } ?? #"{"t":"ack","n":\#(n)}"#
            }
        }
    }
}

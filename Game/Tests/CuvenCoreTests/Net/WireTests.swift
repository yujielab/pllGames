import Foundation
import Testing
@testable import CuvenCore

/// Both sides of the wire read the same examples, `rules/messages.json`. The server's test checks that they are what the room really sends.
@Suite struct WireTests {
    struct Examples: Decodable { var up: [Json], bad: [String], down: [Json] }
    let examples: Examples
    init() throws { examples = try JSONDecoder().decode(Examples.self, from: Json.file("messages.json")) }

    @Test func everythingAPhoneSays() throws {
        for e in examples.up {
            let u = try #require(Wire.Up(try e.written), "\(e)")
            #expect(try Json(parsing: u.text) == e)
        }
        #expect(Set(examples.up.map { $0["t"].string }) == ["ping", "pose", "pick", "hat", "tease", "ready", "serve", "prank", "parry", "done", "quit", "bye"])
    }
    @Test func everythingTheRoomSays() throws {
        for e in examples.down {
            let d = try #require(Wire.Down(try e.written), "\(e)")
            #expect(try Json(parsing: d.text) == e)
            #expect(Wire.Down(d.text) == d)
        }
        #expect(Set(examples.down.map { $0["t"].string }) == ["room", "tide", "prank", "out", "pose", "tease", "pong", "ack"])
    }
    @Test func whatIsNotAMessageIsIgnored() {
        for t in ["", "hello", "null", "[]", "{}", #"{"t":"party","x":1}"#, #"{"t":"tide"}"#, #"{"t":"ack","n":"1"}"#, #"{"t":"tease"}"#, #"{"t":"tease","k":7}"#,
                  #"{"t":"room","code":"482913","you":2,"ph":"lobby","m":0,"now":1,"until":2,"n":0,"seats":[null,null],"wins":[0,0]}"#,
                  #"{"t":"room","code":"482913","you":0,"ph":"lobby","m":0,"now":1,"until":2,"n":0,"seats":[null],"wins":[0,0]}"#,
                  #"{"t":"room","code":"482913","you":0,"ph":"play","m":0,"now":1,"until":2,"n":0,"seats":[null,null],"wins":[0,0]}"#,
                  #"{"t":"room","code":"482913","you":0,"ph":"lobby","m":0,"now":1,"until":2,"n":0,"seats":[null,null],"wins":[0]}"#,
                  #"{"t":"tide","seat":2,"o":0,"q":1,"push":0,"gold":0,"tide":0,"serves":[0,0],"best":[0,0],"next":[0,0],"hand":[[1,2],[1,2]],"fill":[[0,0],[0,0]]}"#,
                  #"{"t":"tide","seat":0,"o":0,"q":1,"push":0,"gold":0,"tide":0,"serves":[0],"best":[0,0],"next":[0,0],"hand":[[1,2],[1,2]],"fill":[[0,0],[0,0]]}"#] {
            #expect(Wire.Down(t) == nil, "\(t)")
        }
        #expect(Wire.Up(Wire.Down.tease(Wire.bump).text) == nil, "only the room says that")
        for t in examples.bad { _ = Wire.Up(t) }                             // the practice referee trusts its own phone; nothing may crash
    }
    /// Texts that were damaged on the way: no crash, whatever arrives, and the client goes on afterwards.
    @MainActor @Test func damagedMessagesDoNoHarm() throws {
        let room = TestRoom(), a = room.phone(), b = room.phone()
        a.client.open(chef: 0); room.run(1); b.client.join(TestRoom.code, chef: 1); room.run(1)
        a.client.ready(true); b.client.ready(true); room.run(6)
        let texts = try examples.down.map { try $0.written }
        var dice = Dice(seed: 3)
        for i in 0 ..< 6000 {
            var t = Array(texts[dice.pick(texts.count)])
            for _ in 0 ... dice.pick(3) {
                let at = dice.pick(t.count), odd = ["-1", "99", "null", "[]", "{}", "\"", ",", "99999999999999999999", "1e99", "0.5", "true"][dice.pick(11)]
                switch dice.pick(3) {
                case 0: t.remove(at: at)
                case 1: t.removeSubrange(at ..< min(t.count, at + 1 + dice.pick(8)))
                default: t.replaceSubrange(at ... at, with: Array(odd))
                }
                if t.isEmpty { break }
            }
            room.say(String(t), to: 0)
            if i % 20 == 0 { room.run(0.02); _ = a.client.nextOrder; _ = a.client.patience; _ = a.client.ticket; a.client.serve(order: a.client.nextOrder, quality: 90) }
        }
        room.tellState(); room.run(1)
        #expect(a.client.room?.g == b.client.room?.g || a.client.state != .online)
    }
}

import CuvenCore
import SpriteKit

/// What fingers do in the room, and the ways out of it.
extension RoomScreen {
    /// The board stands on the glass at this place: on wide screens the share sheet points at it.
    func send() {
        let s = plan.shareSize, p = plan.share, from = CGRect(x: p.x - s.width / 2, y: p.y - s.height / 2, width: s.width, height: s.height)
        guard state.friend != nil, let code = state.code else { return flow.share(from: from) }
        let link = "\(flow.server)/r/\(code)"; services.share(services.say(RoomWords.calling.with(["code": code, "link": link])), link: link, from: from)
    }
    func copyCode() { flow.copyInvitation(); ticket.copied(); hint.flash(services.say(Say.Room.copied), seconds: 3); sound("ui_stamp", 0.7, 1.2); services.announce(services.say(Say.Room.copied)) }
    func toggleReady() {
        let on = !state.me.isReady
        if preview != nil { preview?.me.isReady = on } else { flow.ready(on) }
    }
    func nextCook(_ step: Int) {
        if state.me.isReady { toggleReady() }
        let c = Chef.allCases[(state.me.chef.rawValue + step + 4) % 4]
        if preview != nil { preview?.me.chef = c }
        flow.pick(c); services.announce(services.say(c.name))
    }

    /// So many lucky ducks shall come along.
    func take(ducks n: Int) { if preview != nil { preview?.me.ducks = n } else { flow.client?.wear(ducks: n) } }

    /// One of the boards under the card of a closed room.
    func go(_ i: Int) { if let w = notice?.ways, i < w.count { go(w[i]) } }
    func go(_ way: RoomWay) {
        switch way {
        case .retry, .here: if preview != nil { preview = .sample("opening", me: state.me.chef) } else { flow.knockAgain() }
        case .own: flow.openRoom()
        case .computer, .practice: flow.warmUp()
        case .settings: flow.openSettings()
        case .update: flow.openStore()
        }
    }

    /// A tap on my own cook makes a face at my friend, a flick to the side brings the next cook. A tap on my friend's cook is a finger in his cheek. The burger hops, the gull complains.
    func feel(_ f: Finger) {
        let isMine = f.start.x < plan.middle, isBurger = abs(f.start.x - plan.middle) < 150 * plan.unit && f.start.y < window.height / 2 - 60 * plan.unit
        let isNabs = drop.goal == 0 && !thief.hasIt && CGRect(x: -95, y: -35, width: 190, height: 150).contains(nabs.node.convert(f.start, from: self))
        if f.phase == .down {
            wake(); services.feel(.tap); if glass.isWet { glass.wipe(); return sound("ui_page", 0.5, 1.3) }
            if isNabs { nabs.squeeze(0.8); sound("gull_call_\(Int.random(in: 0 ... 1))", 0.7, .random(in: 1 ... 1.15)); fx.burst(.feathers, at: f.point, power: 0.6) }
            else if isBurger, drop.goal == 0 { hopBurger(byMe: true) }
            else if isMine { mine.pat() } else if teasing.pokes() { tease(Teasing.poke) }
            if !isMine, !isNabs, isApart, notice == nil, !calm { share.face.run(.wiggle(0.04, times: 2)) }            // nobody there? This is how he comes
            return
        }
        guard f.phase == .up, isMine, !isNabs, !(isBurger && drop.goal == 0) else { return }
        let dx = f.point.x - f.start.x
        if f.travel < 14 { if let k = teasing.face() { tease(k) } }
        else if abs(dx) > 40, notice == nil { if state.me.isReady, !isApart { fx.note(services.say(RoomWords.first), at: f.point) } else { nextCook(dx < 0 ? 1 : -1) } }
    }

    /// room <state>: shows a state of `RoomState.sample`; a second command changes the same screen, so the change itself can be seen.
    /// room offer: the question for a newcomer; room copy: a tap on the ticket; room tease <number>: my friend does something, 4 = both heads bump.
    public static func debug(_ words: [String], _ stage: Stage) {
        let s = RoomState.sample(words.first ?? "alone", me: stage.flow.profile.chef)
        if let r = stage.screen as? RoomScreen, r.preview != nil { switch words.first { case "offer": r.ask(); case "copy": r.copyCode(); case "tease": r.teased(Int(words.last ?? "") ?? 0); default: r.preview = s } } else { stage.put(RoomScreen(preview: s)); stage.screen?.appeared() }
    }
}

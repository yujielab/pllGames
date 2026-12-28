import CuvenCore
import SpriteKit

/// What fingers do in the room, and the ways out of it.
extension RoomScreen {
    /// The board stands on the glass at this place: on wide screens the share sheet points at it.
    func send() { let s = plan.shareSize, p = plan.share; flow.share(from: CGRect(x: p.x - s.width / 2, y: p.y - s.height / 2, width: s.width, height: s.height)) }
    func copyCode() { flow.copyInvitation(); ticket.copied(); hint.flash(services.say(Say.Room.copied), seconds: 3); sound("ui_stamp", 0.7, 1.2); services.announce(services.say(Say.Room.copied)) }
    func toggleReady() {
        let on = !state.me.isReady
        if preview != nil { preview?.me.isReady = on } else { wish = (on, 1.5); flow.ready(on) }
    }
    func nextCook(_ step: Int) {
        let c = Chef.allCases[(state.me.chef.rawValue + step + 4) % 4]
        if preview != nil { preview?.me.chef = c }
        flow.pick(c); services.announce(services.say(c.name))
    }

    /// One of the boards under the card of a closed room.
    func go(_ i: Int) { if let w = notice?.ways, i < w.count { go(w[i]) } }
    func go(_ way: RoomWay) {
        switch way {
        case .retry, .here: if preview != nil { preview = .sample("opening", me: state.me.chef) } else { flow.knockAgain() }
        case .own: flow.openRoom()
        case .computer: flow.warmUp()
        case .settings: flow.openSettings()
        case .update: flow.openStore()
        }
    }

    /// A tap on my own cook brings the next one, a flick to the side too. My friend's cook gets a pat on the nose, the burger hops.
    func feel(_ f: Finger) {
        let isMine = f.start.x < plan.middle, isBurger = abs(f.start.x - plan.middle) < 150 * plan.unit && f.start.y < window.height / 2 - 60 * plan.unit
        if f.phase == .down {
            services.feel(.tap)
            if isBurger, drop.goal == 0 { drop.velocity += 700; sound("drop_meat", 0.6, .random(in: 0.95 ... 1.1)) }
            else { (isMine ? mine : his)?.pat(); sound("ui_tap", 0.7, isMine ? 1 : 0.8, pan: isMine ? -0.4 : 0.4) }
            if !isMine, state.friend == nil, notice == nil, !calm { share.face.run(.wiggle(0.04, times: 2)) }            // nobody there? This is how he comes
            return
        }
        guard f.phase == .up, isMine, !(isBurger && drop.goal == 0), notice == nil else { return }
        let dx = f.point.x - f.start.x
        if state.me.isReady { fx.note(services.say(RoomWords.first), at: f.point) } else if f.travel < 14 { nextCook(1) } else if abs(dx) > 40 { nextCook(dx < 0 ? 1 : -1) }
    }

    /// room <state>: shows a state of `RoomState.sample`; a second command changes the same screen, so the change itself can be seen. room offer: the question for a newcomer; room copy: a tap on the ticket.
    public static func debug(_ words: [String], _ stage: Stage) {
        let s = RoomState.sample(words.first ?? "alone", me: stage.flow.profile.chef)
        if let r = stage.screen as? RoomScreen, r.preview != nil { switch words.first { case "offer": r.ask(); case "copy": r.copyCode(); default: r.preview = s } } else { stage.put(RoomScreen(preview: s)); stage.screen?.appeared() }
    }
}

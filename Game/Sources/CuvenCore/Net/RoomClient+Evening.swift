/// What two friends do with each other between two matches: choose a cook, take a lucky duck, crown the loser, make faces.
extension RoomClient {
    // MARK: Who I am

    /// Changes my cook. Takes "ready" back.
    public func pick(chef: Int) { wantsReady = false; change(chef, ducks ?? 0) }
    /// Takes so many lucky ducks along, at most as many as swim in my pond (`Wire.Player.pond`). My "ready" and that of my friend stay as they are.
    public func wear(ducks n: Int) {
        guard let r = room, !r.isPlaying, let mine = r.seats[r.you], 0 ... mine.pond ~= n, n != mine.aid else { return }
        change(chef, n)
    }
    private func change(_ c: Int, _ n: Int) {
        chef = c; ducks = n; isChoosing = true; isAnyChef = false; showChoice()
        if isSynced { send(.pick(chef: c, ducks: n)) }
    }
    /// My own choice is seen at once and does not jump back when a message arrives that is older than it.
    private func showChoice() {
        guard let r = room, !r.isPlaying, let mine = r.seats[r.you] else { return }
        room?.seats[r.you]?.ch = chef; room?.seats[r.you]?.aid = min(ducks ?? mine.aid, mine.pond)
    }
    /// A new state has arrived. What the room does not know yet it hears again after a break, everything else I take from the room.
    func agree(isFirst: Bool) {
        guard let r = room, let mine = r.seats[r.you] else { return }
        if isChoosing, !r.isPlaying, mine.ch != chef || ducks.map({ min($0, mine.pond) != mine.aid }) ?? false {
            showChoice(); if isFirst { send(.pick(chef: chef, ducks: ducks ?? mine.aid)) }
        } else { isChoosing = false; chef = max(0, mine.ch); ducks = mine.aid }
        if r.offer?.by != r.you { layer = nil } else if isFirst, let layer { send(.hat(match: r.m, layer)) }
    }

    // MARK: The loser's head

    /// It is up to me what the loser gets on his head (`room.offer`), and I have not chosen yet.
    public var isMyChoice: Bool { room.map { $0.offer?.by == $0.you } ?? false && layer == nil }
    /// Seconds that are left for it, for the winner as well as for the one who waits. nil = there is nothing to choose.
    public var choiceTime: Double? {
        guard let o = room?.offer, let t = clock.room(at: now * 1000) else { return nil }
        return max(0, (Double(o.until) - t) / 1000)
    }
    /// The first, second or third thing on offer lands on the loser's head; -1 = the gull shall choose, which also happens by itself when the time is up.
    /// The pile changes when the room has heard of it.
    public func choose(layer i: Int) {
        guard isMyChoice, let r = room, -1 ... 2 ~= i else { return }
        layer = i; if isSynced { send(.hat(match: r.m, i)) }
    }

    // MARK: Where we are

    /// Tells my friend where I am between two matches. Call it as often as you like, best once per frame: it is sent when it changes.
    public func stand(_ p: Wire.Place) { if room?.isPlaying == false { pose(act: p.rawValue, layers: 0, patties: 0) } }
    /// Where my friend is. As long as he has not said it he is where the last match has left him.
    public var friendPlace: Wire.Place { Wire.Place(rawValue: friendPose.a) ?? (room?.ph == .result ? .result : .room) }
    /// Tells him that I have the lesson first, at which step of how many I am, or that I am done with it.
    public func learn(_ on: Bool, step: Int = 0, of all: Int = 0) { pose(act: (on ? Wire.Place.lesson : .room).rawValue, layers: on ? step : 0, patties: on ? all : 0) }
    public var isFriendLearning: Bool { friendPlace == .lesson }

    // MARK: Teasing

    /// My cook makes a face: 0 tongue out, 1 laughs, 2 shows off. 3 = I poke my friend, 5 = I shake off the water, 6 = I make the burger between us hop.
    /// False = it was not sent: only between two matches, at most twice a second, and only when somebody is there to see it.
    @discardableResult public func tease(_ k: Int) -> Bool {
        guard isSynced, let r = room, !r.isPlaying, r.seats[r.other]?.on == true, 0 ... 6 ~= k, k != Wire.bump, now - teasedAt >= 0.5 else { return false }
        teasedAt = now; send(.tease(k)); return true
    }
    /// What has piled up in a tunnel is not shown all at once.
    func teased(_ k: Int) {
        guard room?.isPlaying == false, now - wasTeasedAt > 0.2 || k == Wire.bump else { return }
        wasTeasedAt = now; events.append(.teased(k))
    }
}

import CuvenCore
import SpriteKit

/// The end of a match: the loser drips on the sign of his drowned shop, the winner leaps in from the left, both look at each other, and only then the banner says who has won.
/// What wants an answer stands there after 0.9 seconds: the big board, the toppings for the loser's head, his lucky ducks. Everything else plays beside it.
/// The running order is in `Result/ResultScreen+Show.swift`, the burger on the loser's head in `Result/ResultScreen+Pile.swift`.
public final class ResultScreen: Screen {
    public override var pictures: [String] {
        let isMine = story.isMineLeft, w = story.winner, l = story.loser
        var all: [Sprite] = [isMine ? .pier : .pierRival, isMine ? .wreck : .wreckHome, isMine ? .raft : .raftHome, .wreckFront, story.outcome == .win ? .ribbon : .ribbonGrey, .scorePost, .titleShadow, .ferryTicket]
        if story.outcome == .draw { all += w.duel.all; all += l.duel.all; all += Sprite.shadowEyes; all += Sprite.duelSpark; all += Sprite.duelGull; all.append(.duelBurger) } else { all += w.looks.win; all += l.looks.lose; all += Sprite.duck }
        for c in [w, l] { all += [c.looks.happy, c.looks.wet, c.looks.calm, c.looks.panic] }
        for more in [Sprite.scoreRow, Sprite.scoreboatGull, Sprite.gullHover, Sprite.gullDine, Sprite.gullFly, Sprite.burst, Sprite.cloudDust, Sprite.feather, Sprite.starTurn, Sprite.glassDrop, Array(ToppingChoice.pictures.values)] { all += more }
        if let s = stage as Stage?, let word = story.drawnTitle(s.services.language) { all.append(word) }
        return Backdrop.pictures(.result) + ["hud", "fx"] + all.map(\.name)
    }
    let story: ResultStory
    private let tally: (me: Int, friend: Int)?
    /// The room as it is now; `preview` replaces it in pictures and tests.
    private(set) var state: RoomState
    var preview: RoomState?
    private(set) var plan: ResultPlan!, backdrop: Backdrop!, fx: Effects!, rain: Effects!, ribbon: ResultRibbon!
    private(set) var dancer: Dancer?, soaked: Soaked?, duel: [DuelCook] = [], rows: [ScoreRow] = [], heads: ScoreHeads?
    /// Everything that plays on the painting. In a window that is higher than wide it is smaller than the painting, so that all of it has room side by side.
    let actors = SKNode()
    private var pier: SKSpriteNode!
    /// The post with the numbers has dropped into the water, or is on its way: a new window does not bring it back.
    var isCleared = false
    /// Size of the gull: as planned, or a little smaller below a paper that hangs low.
    private(set) var gullSize: CGFloat = 0.84
    let gull = FeastGull(), post = SKNode(), card = StoryCard(), choice = ToppingChoice(), glass = WetGlass()
    /// After a draw: the burger that nobody gets, and the one who eats it.
    let prize = Sprite.duelBurger.node(), nabs = DuelGull(), sparks = [Sprite.duelSpark[0].node(), Sprite.duelSpark[2].node()]
    private let tag = Strip(), note = NoteCard()
    private(set) var rematch: RematchSign!, home: SignButton!, leave: SignButton!, ticket: TallyTicket?
    private(set) var props: [String: Prop] = [:]
    /// The ducks of the loser, on my phone or on that of my friend. `sag` = how far the big board hangs askew under their weight.
    var ducks: RaftDucks?, isDuckProud = false, sag = Spring(0, frequency: 2.6, damping: 0.3)
    /// What the friend says who wants to go on, what the winner says while he chooses, and what the loser mumbles. `remarks` = everything that is being said.
    private var call: Remark?, remarks: [Remark] = []
    var boast: Remark?, hasAsked = false
    var excuse: (remark: Remark, left: Double)?, mumbled = 0, excuseAt: Double?
    /// The first ducks of his life: the loser says what they are for, `explained` = seconds for which it has stood there. `isNovice` = in pictures.
    var isExplaining = false, explained = 0.0, isNovice = false, hasTakenDucks = false
    /// The friend is in the room already and may be another cook by now: he has left this picture. `deadline` = for pictures, the end of the choice.
    var isNextDoor = false, deadline: Double?
    /// What is still to come, in order. A touch plays everything up to the next stop at once.
    var cues: [(at: Double, play: @MainActor () -> Void)] = [], isHurried = false
    var clock = 0.0, isOver = false
    private var nudge = 9.0
    /// What the two wear on their heads, and when the next thing may happen to it.
    var worn: RoomState.Pile?, isCrowning = false, hasCrownedGull = false, busy = 0.0
    /// How often the loser has shaken himself, the last time, and whether nobody had asked him to. `soakedAt` = when his water has hit the others.
    var shakes = 0, shakenAt = -9.0, wasAsked = false, soakedAt = -9.0
    var calm: Bool { services.reduceMotion }
    /// It is me who sits in the water.
    var isLoserMe: Bool { story.outcome == .lose || story.outcome == .close }
    /// How many matches these two have played this evening: jokes and excuses go by it.
    private(set) var number = 0

    /// `tally` = matches won in this room, this one included; nil when there is no friend.
    public convenience init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat, isPractice: Bool = false, tally: (me: Int, friend: Int)? = nil) {
        self.init(ResultStory(r, me: me, rival: rival, seat: seat, isPractice: isPractice), tally: tally)
    }
    init(_ s: ResultStory, tally: (me: Int, friend: Int)?, preview: RoomState? = nil) {
        story = s; self.tally = tally; self.preview = preview; state = preview ?? RoomState(line: .fine, me: .init(chef: s.me), friend: .init(chef: s.rival)); super.init()
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    // MARK: Building

    public override func build() {
        let o = story.outcome, stage: SKNode; if let now = newest { state = now }
        number = tally.map { max(0, $0.me + $0.friend - 1) } ?? flow.arena?.room?.m ?? 0
        backdrop = Backdrop(.result, services: services, isCool: isLoserMe); addChild(backdrop.node); stage = actors; backdrop.stage.addChild(actors)
        pier = (isLoserMe ? Sprite.pierRival : .pier).node(z: 1); stage.addChild(pier)
        ribbon = ResultRibbon(services.say(story.title), drawn: story.drawnTitle(services.language), isGrey: o != .win); ribbon.node.zPosition = 30; stage.addChild(ribbon.node)
        post.zPosition = 20; stage.addChild(post); post.addChild(Sprite.scorePost.node())
        switch o {
        case .win, .lose, .close:
            // low sun behind the winner's shop, cold dusk for the one who has gone under
            let light = Palette.hex(isLoserMe ? 0xA9C8FF : 0xFFC27A), w = Dancer(story.winner, light: light), l = Soaked(story.loser, mine: isLoserMe, light: light)
            w.node.zPosition = 18; l.node.zPosition = 2; stage.addChild(l.node); stage.addChild(w.node); dancer = w; soaked = l; gull.node.zPosition = 8; post.addChild(gull.node)
        case .draw:
            duel = [DuelCook(story.me, side: .me), DuelCook(story.rival, side: .rival)]
            for (i, d) in duel.enumerated() { d.isCalm = calm; d.node.zPosition = CGFloat(12 + i * 3); stage.addChild(d.node) }
            for s in sparks { s.isHidden = true; s.zPosition = 34; stage.addChild(s) }
            prize.zPosition = 6; prize.isHidden = true; post.addChild(prize); let m = Sprite.duelBurger.mark("gull")?.point ?? CGPoint(x: 3, y: 218); nabs.node.position = m; nabs.node.zPosition = 1; prize.addChild(nabs.node)
        }
        choice.node.zPosition = 60; stage.addChild(choice.node)
        buildRows()

        let score = tally.map { [$0.me, $0.friend] } ?? state.wins
        rematch = RematchSign(self, boast: isLoserMe && score[1] > 0 ? Say.Loser.again(mine: score[0], his: score[1]) : nil) { [weak self] in self?.ask($0) }
        makeSecond(hasIcon: true)
        home = SignButton(services.say(homeWord), .cream, icon: .iconBack) { [weak self] in self?.flow.leave() }; home.sound = "ui_back"; add(home)
        leave = SignButton(services.say(Say.Net.toRoom), .coral) { [weak self] in self?.flow.backToRoom() }; add(leave)
        for (k, n, z) in [("again", rematch.node, 220.0), ("leave", leave!, 221), ("home", home!, 222), ("note", note.node, 219), ("tag", tag.node, 230)] { if n.parent == nil { addChild(n) }; n.zPosition = z; props[k] = Prop(n) }
        if let t = tally {
            let old = [t.me - (o == .win ? 1 : 0), t.friend - (isLoserMe ? 1 : 0)].map { max(0, $0) }
            let k = TallyTicket(services, cooks: story.leftFirst([story.me, story.rival]), before: story.leftFirst(old), after: story.leftFirst([t.me, t.friend]), mine: story.isMineLeft ? 0 : 1); k.node.zPosition = 215; addChild(k.node); ticket = k; props["ticket"] = Prop(k.node)
        }
        fx = Effects(services: services); fx.back.zPosition = 180; fx.front.zPosition = 300; addChild(fx.back); addChild(fx.front); glass.node.zPosition = 320; addChild(glass.node)
        // paper falls behind the figures and the boards, so that it never hides a number (bits lie 80 above their layer, the painting begins at 50)
        rain = Effects(services: services); rain.front.zPosition = 56 - 80; addChild(rain.front)
        dress(); buildDucks(); write()
    }
    private var hasIcon = true
    /// The second board: one word with a picture, or a whole sentence in two lines.
    private var short: SignButton?, long: BoastSign?
    private var second: Button? { short ?? long }
    /// Width of the second board with its picture, as a multiple of its height.
    private var wordNeed: CGFloat { (short?.need ?? 0) + (hasIcon ? 0 : 0.72) }
    private func makeSecond(hasIcon on: Bool) {
        let isIn = props["second"]?.isIn == true; if let second { remove(second) }; short = nil; long = nil; hasIcon = on; let word = services.say(secondWord)
        if isAlone, services.language == .en { long = BoastSign(word, label: word, isCream: true) { [weak self] in self?.goOn() } } else {
            short = SignButton(word, .cream, icon: on ? isAlone ? .iconShare : story.isPractice ? .iconRobot : .iconCap : nil) { [weak self] in self?.goOn() }
        }
        guard let second else { return }
        second.zPosition = 221; add(second); props["second"] = Prop(second); props["second"]?.show(isIn)
    }
    private func buildRows() {
        let both = story.leftFirst([story.me, story.rival]), list: [(Phrase, [Int], CGFloat)] = [(Say.Result.served, story.served, 1), (Say.Result.best, story.best, -0.6), (Say.Result.pranks, story.pranks, 0.6)]
        rows = list.enumerated().map { i, e in
            let r = ScoreRow(services.say(e.0), story.leftFirst(e.1), isMineLeft: story.isMineLeft, tilt: e.2 * .pi / 180, hasStar: i == 1)
            r.node.zPosition = CGFloat(i) + 1; post.addChild(r.node)
            r.ticked = { [weak self] in self?.sound("tick_\(Int($0 * 40) % 2)", 0.5, 0.9 + $0 * 0.5) }
            r.done = { [weak self] in self?.counted(i) }
            return r
        }
        if story.outcome != .draw { let h = ScoreHeads(winner: both[0], loser: both[1]); h.node.position.y = -ScoreHeads.high; h.node.zPosition = 0.5; post.addChild(h.node); heads = h }
    }

    // MARK: Places

    public override func layout() {
        let stood = plan?.apart; plan = ResultPlan(window, story, isLatin: services.language == .en); let p = plan!, w = window
        for d in duel { if let old = stood, d.distance == old { d.distance = p.apart; d.moved(from: old) } }                   // after a draw: both stand where this window wants them, and do not walk
        backdrop.layout(w); actors.setScale(p.zoom); actors.position = CGPoint(x: 0, y: 540 * (p.zoom - 1)); fx.unit = max(0.4, p.unit); fx.layout(w); rain.unit = fx.unit; rain.layout(w)
        pier.position = p.pier; dancer?.node.position = p.winner; dancer?.node.setScale(p.winnerScale); soaked?.node.position = p.wreck; post.position = p.post; post.setScale(p.boards); if isCleared { post.removeAllActions(); post.isHidden = true }; ribbon.node.position = p.ribbon; ribbon.node.setScale(p.ribbonScale)
        prize.removeAction(forKey: "land"); prize.setScale(0.62 / p.boards)
        for (i, r) in rows.enumerated() { r.node.position.y = -p.rows[i] }; duel.forEach { $0.sink = p.sink; $0.zoom = p.bust }; for (i, s) in sparks.enumerated() { s.position = p.sparks[i]; s.setScale(0.42); s.xScale = i == 0 ? 0.42 : -0.42 }
        func set(_ k: String, _ at: CGPoint, from: CGPoint, scale: CGFloat = 1, tilt: CGFloat = 0) { guard let q = props[k] else { return }; q.home = at; q.outside = from; q.scale = scale; q.tilt = tilt }
        let low = -90 * p.grow
        rematch.resize(p.againSize); set("again", p.again, from: CGPoint(x: p.again.x, y: low))
        // a narrow board has room for the word or for the picture
        if short != nil, hasIcon != (wordNeed * p.secondSize.height * 0.86 <= p.secondSize.width) { makeSecond(hasIcon: !hasIcon) }
        short?.resize(width: p.secondSize.width, height: p.secondSize.height); long?.resize(width: p.secondSize.width, height: p.secondSize.height); set("second", p.second, from: CGPoint(x: p.second.x, y: low))
        home.resize(width: p.homeSize.width, height: p.homeSize.height); set("home", p.home, from: CGPoint(x: -p.homeSize.width, y: p.home.y))
        leave.resize(width: p.againSize.width, height: p.againSize.height); set("leave", p.leave, from: CGPoint(x: p.leave.x, y: low))
        set("ticket", p.ticket, from: CGPoint(x: w.width + 200 * p.grow, y: p.ticket.y), scale: p.ticketScale, tilt: -0.05)
        writeCard(); gull.node.setScale(gullSize / p.boards); ribbon.hang(card.node, at: p.card, scale: 1 / (p.unit * p.ribbonScale), z: 150)
        choice.move(to: p.toppings, width: p.topping, ceiling: p.ceiling); placeDucks()
        writeNote(); showFriend(); remarks.forEach(sayAgain)
        if clock > 1 { props.values.forEach { if $0.isIn { $0.settle() } } }
    }
    /// The paper hangs above the gull. In a low window, where it would cover his tuft and his fries, it is flatter and wider, and if that is not enough he is a little smaller.
    private func writeCard() {
        let p = plan!, hang = (p.ribbon.y + p.card.y * p.ribbonScale - p.post.y) * p.unit, high = FeastGull.top * p.unit, head = story.headline.map(services.say), joke = (flow.advice ?? story.joke(number)).map(services.say)
        gullSize = p.gull; card.write(headline: head, face: story.hero, joke: joke, size: p.cardSize, width: p.cardWidth)
        // only in a window that has no room for him and the usual two lines
        let crest = FeastGull.high * p.unit * p.gull; guard !story.outcome.isDraw, hang < crest + p.cardSize * 3.15, hang < crest + card.size.height else { return }
        card.write(headline: head, face: story.hero, joke: joke, size: p.cardSize, width: p.cardMost, isFlat: true)
        gullSize = min(p.gull, max(p.gull * 0.72, (hang - card.size.height - Self.air) / high))
    }
    /// Points between the paper and the gull.
    private static let air: CGFloat = 5
    /// The friend has gone, or the line for good: what to do about it.
    private var goneWords: Phrase { switch state.line { case .closed(.offline): Say.Net.none; case .closed(.server): Say.Net.server; default: Say.Result.friendLeft } }
    private func writeNote() {
        note.write(services.say(goneWords), size: max(12, 13 * plan.grow), width: plan.noteWidth, height: plan.secondSize.height)
        // a longer text makes the paper grow downwards, never up over the numbers
        let high = note.size.height, low = min((high - plan.secondSize.height) / 2, plan.note.y - plan.secondSize.height / 2 - 3)
        props["note"]?.home = CGPoint(x: plan.note.x, y: plan.note.y - max(0, low)); props["note"]?.outside = CGPoint(x: plan.note.x, y: -30 - high)
    }

    // MARK: Rematch

    var isFriendGone: Bool { if case .closed = state.line { return true }; return state.friend == nil }
    /// The friend is not in this picture: he has gone for good, or he is in the room already.
    var hasLeft: Bool { state.friend == nil || isNextDoor }
    /// Practice, and no friend has been asked yet: the second board leads to one. The big one is always "again".
    private var isAlone: Bool { story.isPractice && flow.client == nil }
    /// He has beaten the computer: its cook sends him to a friend.
    private(set) lazy var isChampion = isAlone && story.outcome == .win
    private static let challenge = Phrase("叫朋友来打！", "Challenge a friend!")
    private var secondWord: Phrase { isAlone ? Self.challenge : story.isPractice ? Say.Practice.title : Say.Result.chef }
    /// Practice while my own room waits for a friend: the way back leads there.
    private var homeWord: Phrase { story.isPractice && flow.client != nil ? Say.Net.toRoom : Say.Result.home }
    private func goOn() { if isAlone { flow.openRoom() } else if story.isPractice { flow.choosePractice() } else { flow.backToRoom() } }
    private func ask(_ on: Bool) {
        guard state.line == .fine else { return rematch.waiting.face.run(.wiggle(0.03, times: 2)) }
        if preview != nil { preview?.me.isReady = on } else { flow.ready(on) }
    }
    /// The thumb was faster than the board: it counts all the same.
    func askEarly() { guard isOver, rematch.again.isListening, !rematch.again.isHidden else { return }; services.play("ui_tap", volume: 0.8, rate: 1, pan: 0); ask(true) }

    /// Boards and words that depend on the friend and on the line.
    func refresh() {
        guard isOver else { return }
        let isOpen = !isFriendGone && !state.isStarting                                              // when the next match starts the boards leave first
        props["again"]?.show(isOpen); props["second"]?.show(isOpen, after: 0.06); props["ticket"]?.show(true, after: 0.05); props["home"]?.show(!state.isStarting, after: 0.1); props["note"]?.show(isFriendGone); props["leave"]?.show(isFriendGone, after: 0.08)
        short?.set(services.say(secondWord)); home.set(services.say(homeWord))
        rematch.turn(to: state.line == .lost ? .lost : !state.me.isReady || story.isPractice ? .ask : isNextDoor && state.friend?.isHere == true ? .changing : .waiting, calm: calm); showFriend(); buildDucks(); showDucks()
    }
    static let changing = Phrase("朋友在换厨师", "Friend is changing chef")
    /// He has said yes and waits for me.
    func wants(_ s: RoomState) -> Bool { !story.isPractice && s.line == .fine && s.friend?.isReady == true && s.friend?.isHere == true && !s.me.isReady }
    /// What VoiceOver hears then: the words of the board he has just pressed if he has lost, else he dares me.
    private var words: Phrase { story.outcome == .win && state.wins[0] > 0 ? Say.Loser.again(mine: state.wins[1], his: state.wins[0]) : story.call }
    /// At the place of the friend: his question in a balloon, or a strip of paper that says where he is and what he wants.
    private func showFriend() {
        let f = state.friend, isFine = isOver && state.line == .fine && f != nil, isAway = isFine && f?.isHere == false, hasWon = story.outcome == .win, g = plan.grow
        if isOver { if story.outcome == .win { soaked?.leave(hasLeft, calm: calm) } else if let dancer { dancer.leave(hasLeft, from: (plan.winner.x - plan.edge) / plan.winnerScale, calm: calm) } else { duel.last?.distance = hasLeft ? 1000 : plan.apart } }
        dancer?.isAway = isAway && story.outcome != .win; soaked?.isAway = isAway && story.outcome == .win; if let d = duel.last { d.isAsleep = isAway; d.become(story.rival, isShape: isAway) }
        // whoever is away says nothing, and nobody chooses for him
        if isAway || hasLeft { if hasWon { hush() } else { closeBoast(); if hasLeft { choice.clear() } } }
        if hasWon, wants(state) { hush() }                                                              // he asks: the strip below his chin has the place to itself
        let strip: Phrase? = !isFine ? nil : isAway ? f?.isElsewhere == true ? Say.Room.friendAway : Say.Net.friendLost : wants(state) && (hasWon || isNextDoor) ? Say.Result.friendWants : isNextDoor && !state.me.isReady ? Self.changing : nil
        if let strip {
            let words = services.say(strip); if props["tag"]?.isIn == true, words != tag.text { tag.hop() }
            tag.write(words, size: max(12, 13 * g), width: plan.chin.x > window.width / 2 ? min(168 * g, plan.right - plan.fence - 6) : 168 * g, isTall: true)
            let q = props["tag"], half = tag.size.width / 2, x = plan.chin.x > window.width / 2 ? max(plan.fence + 6 + half, min(plan.chin.x, plan.right - half)) : plan.chin.x; q?.home = CGPoint(x: x, y: plan.chin.y - 44 * g); q?.outside = CGPoint(x: x, y: -60 * g)
        }
        props["tag"]?.show(strip != nil)
        let next = isOver && wants(state) && !hasWon && !isNextDoor ? story.call : nil
        guard next != call?.words else { return }
        if let c = call { call = nil; burst(c) }
        guard let next else { return }
        // he has one mouth only
        closeBoast(); call = speak(next, at: { $0.plan.chin }, width: 104)
    }
    /// Somebody says something: the words, where his chin is in the window of the moment, and the longest line for a window of normal size.
    final class Remark {
        let words: Phrase, chin: @MainActor (ResultScreen) -> CGPoint, width: CGFloat; fileprivate(set) var bubble: Bubble
        fileprivate init(_ p: Phrase, _ c: @escaping @MainActor (ResultScreen) -> CGPoint, _ w: CGFloat, _ b: Bubble) { words = p; chin = c; width = w; bubble = b }
    }
    /// `voice` = what is heard with the punch line.
    func speak(_ p: Phrase, at chin: @escaping @MainActor (ResultScreen) -> CGPoint, width: CGFloat, voice: (@MainActor () -> Void)? = nil) -> Remark {
        let r = Remark(p, chin, width, balloon(p, at: chin(self), width: width)); addChild(r.bubble.node); r.bubble.pop(calm: calm, punch: voice); remarks.append(r); return r
    }
    /// The window has changed, for example because the phone has been folded: the same words hang from the same chin.
    private func sayAgain(_ r: Remark) { let old = r.bubble; r.bubble = balloon(r.words, at: r.chin(self), width: r.width); addChild(r.bubble.node); r.bubble.follow(old) }
    /// A balloon that hangs from a chin. `width` = its longest line for a window of normal size.
    private func balloon(_ p: Phrase, at chin: CGPoint, width: CGFloat) -> Bubble {
        // his ducks wait for a finger: he speaks beside them, and where that leaves little room in smaller letters and shorter lines
        let g = plan.grow, left = duckEdge(right: chin.x) + 4, right = plan.right - 2, free = right - left, isTight = free < (width + 40) * g
        /// All of its paper lies between the ducks and the edge of the window. The tail pushes a narrow one to its own side: then it turns to the other one, and the rest it moves over.
        func make(_ size: CGFloat, _ wide: CGFloat) -> Bubble {
            func bubble(_ shift: CGFloat) -> (Bubble, CGFloat) {
                let b = Bubble(beats: services.beats(p), size: size, width: wide, up: false, shift: shift), half = b.size.width / 2, lies = chin.x + b.middle
                // no room for all of it: in the middle of the gap, and its words end before the camera
                return (b, left + half > right - half ? min((left + right) / 2, plan.right + 8 + size * 1.1 - half) - lies : max(left + half, min(lies, right - half)) - lies)
            }
            let half = wide / 2, wish = min(max(0, left + half + 14 * g - chin.x), right - half - 20 * g - chin.x); var (b, off) = bubble(wish)
            if abs(off) > 0.5 { let other = bubble(wish < 0 ? 0 : -0.01); if abs(other.1) < abs(off) { (b, off) = other } }
            b.node.position = CGPoint(x: chin.x + off, y: chin.y); return b
        }
        func beside(_ size: CGFloat) -> Bubble { make(size, max(size * 4.6, free - size * 2.2)) }
        // it ends above the boards: a wider one needs a line less, small letters need less of everything, and the last points it moves up
        let size = max(13, 15 * g), ground = plan.second.y + plan.secondSize.height / 2 + 6; var b = isTight ? beside(max(14, 12 * g)) : make(size, width * g)
        let isAbove = chin.x + b.size.width / 2 > plan.again.x - plan.againSize.width / 2
        if isTight { let n = beside(max(13, 11 * g)); if b.size.width > free || isAbove && chin.y + 8 * g - b.size.height < ground || n.size.height < b.size.height - 14 * g { b = n } }
        if isAbove, !isTight { for k in [1.25, 1.5] where chin.y - b.size.height < ground && width * k * g < free - 40 * g { let n = make(size, width * k * g); if n.size.height < b.size.height - 1 { b = n } } }
        if isAbove { b.node.position.y += min(12 * g, max(0, ground - chin.y + b.size.height)) }
        b.node.zPosition = 230; return b
    }
    func burst(_ r: Remark) { remarks.removeAll { $0 === r }; r.bubble.hide(calm: calm); r.bubble.node.run(.sequence([.wait(forDuration: 0.3), .removeFromParent()])) }
    /// Where the numbers have been: below the card, between the two cooks.
    private var lane: (at: CGPoint, room: CGRect) {
        let x = plan.post.x * plan.unit + window.width / 2, half = 300 * plan.boards * plan.unit, low = plan.again.y + plan.againSize.height / 2, top = convert(CGPoint(x: 0, y: -card.size.height), from: card.node).y - 4
        return (CGPoint(x: x, y: window.height * 0.46), CGRect(x: x - half, y: low, width: half * 2, height: max(80, top - low)))
    }
    private func change(from old: RoomState, to new: RoomState) {
        state = new; if isFriendGone { writeNote() }; if let a = old.friend, let b = new.friend, b.ducks > a.ducks { hasTakenDucks = true }
        refresh()
        if isFriendGone || new.isStarting { choice.clear(); closeBoast() }
        guard isOver else { return }
        if new.isStarting, !old.isStarting {
            [rematch.again, rematch.waiting, second, home].forEach { $0?.isListening = false }
            services.play("ui_stamp", volume: 1, rate: 1, pan: 0); services.feel(.heavy); dancer?.isStill = false; dancer?.isOffering = false; dancer?.cheer(); soaked?.poke(); hush()
            clearStage()
            let last = services.say(new.battleCry)
            // the next match against the computer begins at once: the word would be gone before anybody has read it
            if !story.isPractice { fx.hush(.good); fx.shout(last, .great, hold: 1) { [weak self] in self.map { ($0.lane.at, [$0.lane.room]) } } }; services.announce(last)
        } else if wants(new), !wants(old) {
            rematch.beckon(); services.play("ui_join", volume: 0.9, rate: 1, pan: story.outcome == .win ? 0.4 : -0.4); services.feel(.success)
            if story.outcome == .win { soaked?.poke() } else if let dancer { dancer.cheer() } else { duel.last?.hit(0.8) }
            services.announce("\(services.say(story.outcome == .win && new.wins[0] > 0 ? Say.Loser.says(words) : words)) \(services.say(Say.Result.friendWants))")
        } else if new.me.isReady, !old.me.isReady { if story.outcome == .win { dancer?.cheer() } else if let soaked { soaked.poke() } else { duel.first?.puff() } }
        if new.line == .lost, old.line != .lost { services.announce(services.say(RoomWords.lostLong)) }
        if isFriendGone, old.friend != nil { services.play("ui_back", volume: 0.8, rate: 0.85, pan: 0); services.announce(services.say(goneWords)) }
        if new.friend?.isHere == false, old.friend?.isHere == true { services.announce(services.say(new.friend?.isElsewhere == true ? Say.Room.friendAway : Say.Net.friendLost)) }
    }

    // MARK: Time and fingers

    public override func appeared() {
        let count = tally.map { services.say(Say.Result.tally.with(["a": String($0.me), "b": String($0.friend)])) } ?? ""
        services.announce("\(services.say(story.spoken(number))) \(count)")
    }
    private var newest: RoomState? { preview ?? flow.arena.map { RoomState($0, mine: story.me) } }
    public override func update(_ dt: Double) {
        clock += dt
        while let c = cues.first, clock >= c.at { cues.removeFirst(); c.play() }
        if let now = newest, now != state { change(from: state, to: now) }
        // each phone tells the other one where its player is: whoever says that he is back in the room leaves this picture, and stays away until the next match
        if preview == nil, !story.isPractice, let c = flow.client {
            c.stand(.result)
            if !isNextDoor, !state.isStarting, Wire.Place(rawValue: c.friendPose.a) == .room { isNextDoor = true; refresh(); if state.friend?.isHere == true { services.announce(services.say(Self.changing)) } }
        }
        stepPile(dt); stepWords(dt); sag.step(dt); props["again"]?.tilt = calm ? 0 : CGFloat(sag.value)
        backdrop.update(dt); ribbon.step(dt, calm: calm); dancer?.step(dt, calm: calm); soaked?.step(dt, calm: calm); gull.step(dt, calm: calm)
        rows.forEach { $0.step(dt, calm: calm) }; heads?.step(dt, calm: calm); rematch.step(dt, calm: calm); choice.step(dt, calm: calm, left: deadline.map { $0 - clock } ?? flow.client?.choiceTime)
        stepDuel(dt); props.values.forEach { $0.step(dt, calm: calm) }; ducks?.step(dt, calm: calm); fx.update(dt); rain.update(dt); glass.step(dt, calm: calm)
        nudge -= dt; if nudge <= 0 { nudge = 7; if isOver, !state.me.isReady, !calm, !choice.isOpen { rematch.beckon() } }
        // Nobody can decide: after three minutes both go back to the room.
        if clock > 180, !story.isPractice, preview == nil, flow.client != nil { clock = -1e6; flow.backToRoom() }
    }
    public override func touch(_ f: Finger) { feel(f) }
    /// He has shaken his phone: the water flies. The winner throws his paper into the air.
    public override func shaken() { if isLoserMe { shakeDry(by: .me) } else if clock > 1.3 { dancer?.cheer(); rain.burst(.confetti, at: .zero) } }
    public override func room(_ e: RoomClient.Event) { if case .teased(let k) = e, k == Self.shake, !isLoserMe { shakeDry(by: .friend) } }
    /// The wave that changes the screens sets out: the gull is the only one who notices it, he gets away every time.
    public override func swept() { guard gull.isThere else { return }; gull.flee(isUp: false); services.play("gull_call_1", volume: 0.6, rate: 1.25, pan: 0) }
    public override func back() -> Bool { flow.leave(); return true }
}

extension Bubble {
    /// How far the middle of its paper lies to the right of the mouth: the paper is the first thing in it.
    var middle: CGFloat { node.children.first?.children.first?.position.x ?? 0 }
}

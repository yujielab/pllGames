import CuvenCore
import SpriteKit

/// "Enter the room code": six boxes and a keypad of our own. The code sends itself after the sixth digit.
/// The sheet asks `flow.join` and watches `flow.client`; when the room lets me in, `Flow` brings the room screen.
public final class JoinSheet: Screen {
    private var state = JoinState.typing, digits: [Character] = []
    /// For pictures and tests: what the server answers, without a server.
    private let preview: JoinState?
    private var sheet: Sheet!, words: Lettering?, keys: [PadKey] = [], wait = SKNode(), glass = Sprite.iconWait[0].node()
    private let fields = CodeFields()
    private var picture: TicketPicture!
    private var action: SignButton!, clock = 0.0, asked = 0.0, lastCount = -1
    /// Moments of wrong codes, kept while the app runs: five in a minute and the pad rests for half a minute.
    private static var misses: [Double] = [], restsUntil = 0.0
    /// Pasted digits that still have to drop in, seconds until the next one, and a word about the last try, for a moment.
    private var pasted: [Character] = [], pause = 0.0, note: (text: Phrase, left: Double)?

    public init(preview: JoinState? = nil) { self.preview = preview; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }

    public override func build() {
        sheet = Sheet(self, title: services.say(Say.Join.title)); addChild(sheet.node)
        picture = TicketPicture(services); sheet.content.addChild(picture.node); sheet.content.addChild(fields.node); sheet.content.addChild(glass); glass.isHidden = true
        keys = (1 ... 9).map { key(String($0)) } + [key("0"), PadKey(.iconDelete, label: services.say(Phrase("删掉一个数字", "Delete one digit"))) { [weak self] in self?.delete() }, PadKey(word: services.say(Phrase("粘贴", "Paste"))) { [weak self] in self?.paste() }]
        keys.forEach { add($0, to: sheet.content) }
        action = SignButton("", .coral) { [weak self] in self?.answer() }; add(action, to: sheet.content); action.isHidden = true
        if stage.now < Self.restsUntil { state = .resting(until: Self.restsUntil) }
        refresh()
    }
    private func key(_ d: String) -> PadKey { PadKey(digit: d, label: d) { [weak self] in self?.type(Character(d)) } }

    public override func layout() {
        let g = window.grow
        sheet.layout(width: 590 * g, height: 310 * g)
        let W = sheet.size.width, H = sheet.size.height, across = 66 * g, down = min(62 * g, (H - 50 * g) / 4), size = max(60, min(60 * g, down))
        let right = W / 2 - 28 * g - size / 2, top = 1.5 * down - 10 * g                 // a finger on the 3 keeps off the cross
        for (i, k) in keys.enumerated() {
            let column = i < 9 ? i % 3 : [1, 2, 0][i - 9], row = i < 9 ? i / 3 : 3
            k.resize(size, pitch: CGSize(width: across, height: down)); k.position = CGPoint(x: right - CGFloat(2 - column) * across, y: top - CGFloat(row) * down)
        }
        // the left side: boxes, a sentence, sometimes a board
        let from = -W / 2 + 24 * g, to = right - 2 * across - size / 2 - 14 * g, k = min((to - from) / (CodeFields.width + 30), 0.5 * g)
        center = (from + to) / 2; column = to - from
        fields.node.setScale(k); fields.node.position = CGPoint(x: center, y: 48 * g)
        action.resize(width: 190 * g, height: 54 * g); action.position = CGPoint(x: center, y: -H / 2 + 50 * g)
        picture.node.setScale(0.4 * g); picture.node.position = CGPoint(x: center, y: -H / 2 + 112 * g); glass.setScale(0.42 * g); write()
    }
    private var center: CGFloat = 0, column: CGFloat = 300

    // MARK: Typing

    private func type(_ d: Character) {
        switch state {
        case .looking, .found, .resting: return
        case .failed: digits = []; state = .typing
        case .typing: break
        }
        guard digits.count < 6, d != "0" || !digits.isEmpty else { return }
        note = nil; digits.append(d); refresh()
        if digits.count == 6 { look() }
    }
    /// The invitation that was copied in another app: its six digits drop in one after the other.
    private func paste() {
        guard state.isOpen, pasted.isEmpty else { return }
        if let code = JoinState.code(in: services.pasted() ?? "") { digits = []; state = .typing; refresh(); pasted = code; pause = 0; return }
        note = (Phrase("没有复制到房间号", "No room code copied"), 2.5); keys.last?.face.run(.wiggle(0.12, times: 3)); services.play("ui_error", volume: 0.6, rate: 1.1, pan: 0); write(); services.announce(services.say(note?.text ?? state.words))
    }
    private func delete() {
        if case .failed = state { state = .typing } else if state != .typing { return }
        guard !digits.isEmpty else { return }
        digits.removeLast(); refresh()
    }
    private func look() { state = .looking; asked = clock; refresh(); if preview == nil { flow.join(String(digits)) } }

    // MARK: Answers

    /// What the server says; nil = nothing yet.
    private var answerOfServer: JoinState? {
        if let preview { return clock - asked > 1.4 ? preview : nil }
        switch flow.client?.state {
        case .online: return .found
        case .closed(let r): return .failed(r)
        default: return nil
        }
    }
    private func hear(_ new: JoinState) {
        state = new
        if case .failed(let r) = new {
            if preview == nil, r != .updateFriend { flow.client = nil }                                  // with an old friend it goes on knocking and enters by itself
            Self.misses = r == .noRoom ? Self.misses.filter { stage.now - $0 < 60 } + [stage.now] : Self.misses
            if case .slow(let s) = r { rest(Double(s)) } else if Self.misses.count >= 5 { rest(30) }
            if new.isKnocking { services.play("ui_page", volume: 0.7, rate: 1, pan: 0) } else { fields.refuse(calm: services.reduceMotion); services.play("ui_error", volume: 1, rate: 1, pan: 0); services.feel(.error) }
        } else if new == .found { fields.cheer(); services.play("ui_join", volume: 1, rate: 1, pan: 0); services.feel(.success) }
        refresh(); services.announce(services.say(state.words.with(["n": String(lastCount)])))
    }
    private func rest(_ seconds: Double) { Self.misses = []; Self.restsUntil = stage.now + seconds; state = .resting(until: Self.restsUntil) }
    /// The board under the sentence: the way on.
    private func answer() {
        guard case .failed(let r) = state else { return }
        switch r {
        case .full: sheet.close { [flow] in flow.openRoom() }
        case .updateMine: flow.openStore()
        default: look()
        }
    }
    private var way: Phrase? {
        guard case .failed(let r) = state else { return nil }
        switch r { case .full: return Say.Join.own; case .offline, .server: return Say.Net.retry; case .updateMine: return Say.Version.update; default: return nil }
    }

    // MARK: Showing it

    private func refresh() {
        let isResting = { if case .resting = self.state { true } else { false } }(), isFresh = digits.isEmpty || state.isBad || state.isKnocking
        fields.isBusy = state == .looking && !services.reduceMotion; if !state.isBad || isResting { fields.forget() }
        fields.show(isResting ? [] : digits, color: state.isBad ? CodeFields.red : state == .found ? CodeFields.green : CodeFields.ink, isOpen: !isResting, calm: services.reduceMotion)
        for (i, k) in keys.enumerated() { k.isUseful = !isResting && (i != 9 || !isFresh) && (i != 10 || !digits.isEmpty) && (i != 11 || state.isOpen) }
        picture.show(state.isBad ? [] : digits, isFound: state == .found, calm: services.reduceMotion); picture.appear(way == nil, calm: services.reduceMotion)
        if let way { if action.isHidden { action.isHidden = false; action.face.run(.pop(duration: 0.34)) }; action.set(services.say(way), .coral) } else { action.isHidden = true }
        glass.isHidden = state != .looking; write()
    }
    private func write() {
        words?.node.removeFromParent(); let g = window.grow
        if case .resting(let end) = state { lastCount = max(0, Int((end - stage.now).rounded(.up))) }
        // two lines at most: the ticket hangs below them
        let text = services.say(note?.text ?? state.words.with(["n": String(lastCount)])), color = state.isBad ? CodeFields.red : Palette.navy
        func line(_ size: CGFloat) -> Lettering { Lettering(text, size: size * g, color: color, face: .text, wrap: column - 6 * g) }
        var l = line(17), size: CGFloat = 17; while l.lineCount > 2, size > 12.5 { size -= 0.5; l = line(size) }
        l.node.position = CGPoint(x: center + (state == .looking ? 12 * g : 0), y: -g); sheet.content.addChild(l.node); words = l
        glass.position = CGPoint(x: center - l.width / 2 - 8 * g, y: 6 * g - 10 * g)
    }
    public override func update(_ dt: Double) {
        clock += dt; sheet.update(dt); fields.step(dt); picture.step(dt, calm: services.reduceMotion)
        if let n = note { note = n.left > dt ? (n.text, n.left - dt) : nil; if note == nil { write() } }
        if !pasted.isEmpty { pause -= dt; if pause <= 0 { pause = 0.06; services.play("ui_key", volume: 0.8, rate: 1 + Double(digits.count) * 0.05, pan: 0); type(pasted.removeFirst()) } }
        if state == .looking {
            glass.show(Sprite.iconWait[Int(clock * 3.5) % 4])
            if clock - asked > 0.4, let a = answerOfServer { hear(a) }
        }
        if case .resting(let end) = state {
            if stage.now >= end { digits = []; state = .typing; refresh() } else if Int((end - stage.now).rounded(.up)) != lastCount { write() }
        }
    }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { sheet.close(); return true }
    public override func retire() { sheet.close() }
    /// Closed while a room was being looked for, or while my friend updates his game: nobody knocks any more.
    public override func disappeared() { if state == .looking || state == .failed(.updateFriend), preview == nil, let c = flow.client, c.state != .online { c.leave(); flow.client = nil } }

    /// join <state>: the keypad with six digits that lead to a state of `JoinState.sample`; join empty: nothing typed yet, and six digits lead to "wrong".
    public static func debug(_ words: [String], _ stage: Stage) {
        misses = []; restsUntil = 0
        let name = words.first ?? "empty", s = JoinSheet(preview: name == "empty" ? .failed(.noRoom) : .sample(name)); stage.present(s)
        switch name {
        case "empty": break
        case "typing": s.digits = Array("482"); s.refresh()
        default: s.digits = Array("482913"); s.look()
        }
    }
}

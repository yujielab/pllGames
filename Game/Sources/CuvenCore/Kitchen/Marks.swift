/// How good each layer of the burger is. The ticket, the slip after the bell, the sounds and the fingers all tell it in these four words.
extension Kitchen {
    /// `gold` = it costs nothing, `good` = a few points at most, `flaw` = more, `wrong` = it is not on the order.
    public enum Mark: Int, CaseIterable, Sendable { case gold, good, flaw, wrong }
    /// What cost most.
    public struct Reason: Sendable, Equatable { public var mark: Mark, food: Food; public init(mark: Mark, food: Food) { self.mark = mark; self.food = food } }

    /// One for every row of the order that lies on the bun, from the bottom up; and `wrong` for the next row as long as something lies there that does not belong.
    public var marks: [Mark] { layers.filter(\.isRight).map(mark) + (layers.last?.isRight == false ? [.wrong] : []) }
    public func mark(_ l: Layer) -> Mark { !l.isRight ? .wrong : l.beef.map { mark(loss: $0.loss) } ?? mark(costs: cost(l)) }
    /// Of one side of a patty, or of a whole one: `loss` as it stands in the events.
    public func mark(loss: Int) -> Mark { mark(costs: Double(loss)) }
    private func mark(costs c: Double) -> Mark { c <= 0 ? .gold : c <= Double(rules.quality.flaw) ? .good : .flaw }

    /// Points that this layer takes off the whole burger. Meat and everything else have a part of the hundred of their own, and all layers of a kind share it.
    func cost(_ l: Layer) -> Double {
        let q = rules.quality, all = order?.layers ?? layers.map(\.food), beefs = all.count { $0 == .patty }
        guard l.isRight else { return Double(q.mistake) }
        if let b = l.beef { return Double(b.loss) / Double(max(1, beefs)) }
        return neatLoss(l) * Double(q.neatLoss) / Double(max(1, all.count - beefs))
    }
    /// 0...1: how crooked it lies, or how much sauce is missing.
    func neatLoss(_ l: Layer) -> Double {
        let q = rules.quality
        return l.food.isSauce ? 1 - l.amount : min(1, max(0, (abs(l.offset) - Double(q.neatFree)) / Double(q.neatZero - q.neatFree)))
    }
}

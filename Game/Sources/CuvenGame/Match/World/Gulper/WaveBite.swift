/// A burger on its way always wins. Whatever the wave is doing goes on behind it, with all its sounds and at its own time; what one sees is a mouth that opens for the burger, snaps and swallows.
struct WaveBite {
    /// Seconds until each of them is in, the next one first.
    private var comes: [Double] = []
    /// Seconds since the last one came in, and whether the act behind shows the gulp by itself.
    private var age = 9.0, isShown = true
    /// It has eyes for nothing else: it neither turns round nor ducks.
    var isBusy: Bool { !comes.isEmpty || age < 0.4 }

    mutating func expect(in seconds: Double) { comes.append(seconds); comes.sort() }
    mutating func lands(isShown s: Bool) { if !comes.isEmpty { comes.removeFirst() }; age = 0; isShown = s }
    /// What has to be seen now, nil = what it is doing anyway. `isReady` = it has waited for this one and opens its mouth by itself.
    mutating func update(_ dt: Double, isReady: Bool) -> Gulper.Pose? {
        age += dt; for i in comes.indices { comes[i] -= dt }; comes.removeAll { $0 < -0.4 }
        if let next = comes.first, next < (isReady ? 0.3 : 0.45) { return next < (isReady ? 0.14 : 0.16) ? .open : .gape }
        return isShown ? nil : age < 0.1 ? .gulp : age < 0.25 ? .swallow : nil
    }
}

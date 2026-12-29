import CoreHaptics
import CuvenGame
import UIKit

/// The kitchen in the fingers. Every `Haptic` of the game is written down here as taps and a hum, and the small motor of the phone plays it.
/// Power says how strong, edge how sharp (0 = the thump of a drum, 1 = the click of a key); both 0 to 1, times in seconds.
/// An iPad has no such motor: nothing happens there. Whenever the engine is not running, the phone's simple clicks stand in at once, because a late answer is worse than a plain one.
final class Haptics {
    private struct Tap { let at: Double, power, edge: Float }
    /// `line`: how strong it is at which second, counted from `at`. In between it moves on straight.
    private struct Hum { let at: Double, edge: Float, line: [(at: Double, power: Float)] }
    private struct Score { var taps: [Tap] = [], hum: Hum? }

    // MARK: What it feels like
    // To be tuned with a real phone in both hands: only the numbers below, nothing else has to change.

    private static func tap(_ power: Float, _ edge: Float, _ at: Double = 0) -> Tap { Tap(at: at, power: power, edge: edge) }
    private static func row(_ powers: [Float], _ edge: Float, every step: Double, from start: Double = 0) -> [Tap] { powers.enumerated().map { tap($1, edge, start + Double($0) * step) } }
    private static func hum(_ edge: Float, at: Double = 0, _ line: (Double, Float)...) -> Hum { Hum(at: at, edge: edge, line: line.map { (at: $0.0, power: $0.1) }) }

    private static func score(_ h: Haptic) -> Score {
        switch h {
        case .tap: Score(taps: [tap(0.55, 0.6)])
        case .tick: Score(taps: [tap(0.35, 0.95)])
        case .soft: Score(taps: [tap(0.5, 0.2)])
        case .thud: Score(taps: [tap(0.75, 0.3)])
        case .heavy: Score(taps: [tap(1, 0.4)])
        case .success, .warning, .error: Score()                                                       // the phone has its own for these, see `feel`

        case .smash: Score(taps: [tap(1, 0.25)] + [0.2, 0.26, 0.33, 0.41, 0.5].map { tap(0.3, 0.9, $0) }, hum: hum(0.1, (0, 0.55), (0.16, 0)))
        case .gold: Score(taps: [tap(0.6, 0.5), tap(1, 0.9, 0.07)])
        case .good: Score(taps: [tap(0.55, 0.3)], hum: hum(0.05, (0, 0.35), (0.07, 0)))                // gold is two bright taps, this one plops, a flaw only hums
        case .flaw: Score(hum: hum(0.05, (0, 0.6), (0.17, 0)))
        case .wrong: Score(hum: hum(0.15, (0, 0.65), (0.07, 0.65), (0.075, 0), (0.125, 0), (0.13, 0.65), (0.2, 0.65), (0.205, 0)))
        case .star: Score(taps: [tap(0.3, 1), tap(0.45, 1, 0.045)])
        case .beat: Score(taps: [tap(0.3, 0.8)])
        case .release: Score(taps: [tap(0.4, 0.7)], hum: hum(0.3, at: 0.015, (0, 0.3), (0.09, 0)))
        case .sauce: Score(hum: hum(0.15, (0, 0.28), (0.2, 0.28)))
        case .sauceFull: Score(taps: [tap(0.8, 0.9)])
        case .lid: Score(taps: [tap(1, 0.35), tap(0.35, 0.1, 0.13)], hum: hum(0.1, (0, 0.4), (0.1, 0)))
        case .bell: Score(taps: [tap(1, 1)], hum: hum(0.9, (0, 0.45), (0.12, 0.25), (0.35, 0)))

        case .gulp: Score(taps: [tap(0.5, 0.1, 0.1)], hum: hum(0.1, (0, 0.1), (0.085, 0.7), (0.1, 0)))
        case .burp: Score(taps: row([0.4, 0.4, 0.4, 0.35, 0.3], 0, every: 0.045), hum: hum(0.05, (0, 0.5), (0.16, 0.45), (0.24, 0)))
        case .bigBurp: Score(taps: [tap(1, 0.1, 0.31)] + row([0.6, 0.6, 0.55, 0.5, 0.45, 0.4, 0.3, 0.2], 0, every: 0.055, from: 0.365), hum: hum(0.05, (0, 0), (0.25, 0.5), (0.255, 0), (0.305, 0), (0.31, 0.9), (0.56, 0.7), (0.86, 0)))
        case .blow: Score(taps: row([1, 0.5, 0.33, 0.2], 0.2, every: 0.09))
        case .heart: Score(taps: [tap(0.55, 0.05), tap(0.4, 0.05, 0.15)])
        case .bite: Score(taps: [tap(1, 0.8), tap(1, 0.1, 0.05)], hum: hum(0.1, (0, 0.6), (0.05, 1), (0.3, 1), (0.8, 0)))

        case .throw: Score(taps: [tap(0.7, 0.9)], hum: hum(0.4, at: 0.015, (0, 0.55), (0.22, 0)))
        case .coming: Score(hum: hum(0.1, (0, 0.08), (0.6, 0.8), (0.605, 0)))
        case .strike: Score(taps: row([0.5, 0.5, 0.5], 0.5, every: 0.08))
        case .stunned: Score(taps: [tap(1, 0.2)], hum: hum(0, (0, 0.6), (0.18, 0.08), (0.34, 0.5), (0.5, 0.06), (0.66, 0.35), (0.82, 0.04), (0.92, 0.18), (1.02, 0)))
        case .floatFull: Score(taps: [tap(0.8, 0.8, 0.19)], hum: hum(0.45, (0, 0.1), (0.175, 0.55), (0.18, 0)))

        case .golden: Score(taps: row([0.2, 0.3, 0.4, 0.5, 0.6, 0.7], 0.8, every: 0.05))
        case .second: Score(taps: [tap(0.4, 0)], hum: hum(0, (0, 0.4), (0.09, 0)))                        // the little brother of lastSecond
        case .lastSecond: Score(taps: [tap(0.85, 0.1)], hum: hum(0, (0, 0.5), (0.13, 0.4), (0.16, 0)))
        case .knock: Score(taps: row([0.55, 0.55], 0.6, every: 0.11))
        }
    }
    /// The hums that last: how sharp, and how strong at the beginning and at the end of the way.
    private static func grip(_ h: Haptic) -> (edge: Float, from: Float, to: Float) { h == .sauce ? (0.15, 0.28, 0.55) : (0.1, 0.12, 0.85) }

    // MARK: The engine

    /// False on an iPad and in the simulator.
    private let canFeel = CHHapticEngine.capabilitiesForHardware().supportsHaptics
    private var engine: CHHapticEngine?
    private var isRunning = false, isActive = true, tried = -1.0
    /// Ready to play, one set for every strength in steps of a tenth.
    private var players: [Haptic: [Int: [any CHHapticPatternPlayer]]] = [:]
    private var last: [Haptic: Double] = [:]

    init() {
        guard canFeel, let e = try? CHHapticEngine() else { return }
        e.playsHapticsOnly = true; e.isAutoShutdownEnabled = true                                       // sleeps after two minutes without a touch
        // The system calls both from a thread of its own: a phone call or another app has stopped the engine; its server has started anew and has forgotten all players.
        e.stoppedHandler = { @Sendable _ in Task { @MainActor in self.isRunning = false; self.held = nil } }
        e.resetHandler = { @Sendable in Task { @MainActor in self.isRunning = false; self.held = nil; self.players = [:]; self.grips = [:]; self.wake() } }
        engine = e
    }
    /// Before a room and a match, and whenever something is felt while it sleeps.
    func wake() {
        guard isActive, !isRunning, let engine, CACurrentMediaTime() - tried > 0.5 else { return }
        tried = CACurrentMediaTime()
        engine.start { @Sendable problem in
            let isFine = problem == nil
            Task { @MainActor in
                guard isFine else { return }
                guard self.isActive else { return self.halt() }                                 // the app went to the back while the engine was starting
                self.isRunning = true; self.rehearse()
            }
        }
    }
    func active(_ on: Bool) {
        isActive = on; end()
        if on { tried = -1 } else if isRunning { halt() }
    }
    private func halt() { isRunning = false; engine?.stop() }
    /// Makes the players one after another, so that no picture has to wait for them.
    private func rehearse() {
        Task {
            for h in Haptic.allCases where isRunning { if players[h] == nil { _ = made(h, 10) }; try? await Task.sleep(for: .milliseconds(20)) }
        }
    }
    private func made(_ h: Haptic, _ level: Int) -> [any CHHapticPatternPlayer]? {
        if let p = players[h]?[level] { return p }
        guard let engine else { return nil }
        let s = Self.score(h), f = Float(level) / 10
        var list: [any CHHapticPatternPlayer] = []
        do {
            if !s.taps.isEmpty { list.append(try engine.makePlayer(with: CHHapticPattern(events: s.taps.map { Self.event(.hapticTransient, $0.power * f, $0.edge, at: $0.at) }, parameters: []))) }
            if let hum = s.hum {                                                                        // a line bends everything in its pattern, therefore the taps have one of their own
                let line = CHHapticParameterCurve(parameterID: .hapticIntensityControl, controlPoints: hum.line.map { CHHapticParameterCurve.ControlPoint(relativeTime: $0.at, value: $0.power) }, relativeTime: hum.at)
                list.append(try engine.makePlayer(with: CHHapticPattern(events: [Self.event(.hapticContinuous, f, hum.edge, at: hum.at, for: hum.line.last?.at ?? 0.1)], parameterCurves: [line])))
            }
        } catch { return nil }
        players[h, default: [:]][level] = list
        return list
    }
    private static func event(_ kind: CHHapticEvent.EventType, _ power: Float, _ edge: Float, at: Double, for length: Double = 0) -> CHHapticEvent {
        let p = [CHHapticEventParameter(parameterID: .hapticIntensity, value: power), CHHapticEventParameter(parameterID: .hapticSharpness, value: edge)]
        return length > 0 ? CHHapticEvent(eventType: kind, parameters: p, relativeTime: at, duration: length) : CHHapticEvent(eventType: kind, parameters: p, relativeTime: at)
    }

    // MARK: Playing

    func feel(_ h: Haptic, strength: Double) {
        let now = CACurrentMediaTime()
        guard canFeel, isActive, strength > 0.04, now - (last[h] ?? -1) > 0.03 else { return }          // two things in one frame are one feeling
        last[h] = now
        switch h {
        case .success: return notice.notificationOccurred(.success)
        case .warning: return notice.notificationOccurred(.warning)
        case .error: return notice.notificationOccurred(.error)
        default: break
        }
        guard isRunning, let list = made(h, max(1, min(10, Int((strength * 10).rounded())))) else { wake(); return click(h, strength) }
        do { for p in list { try p.start(atTime: CHHapticTimeImmediate) } } catch { isRunning = false; wake(); click(h, strength) }
    }

    /// The hum of a finger that holds. It ends when nobody has said anything for a moment, whatever has become of the finger.
    private var held: (h: Haptic, player: any CHHapticAdvancedPatternPlayer, power: Float, seen: Double)?
    private var grips: [Haptic: any CHHapticAdvancedPatternPlayer] = [:]
    func hold(_ h: Haptic?, strength: Double) {
        guard let h, isActive, let engine else { return end() }
        guard isRunning else { return wake() }
        let g = Self.grip(h), now = CACurrentMediaTime(), power = g.from + (g.to - g.from) * Float(max(0, min(1, strength)))
        if let old = held, old.h == h {
            held?.seen = now
            guard abs(old.power - power) > 0.015 else { return }
            held?.power = power; try? old.player.sendParameters([Self.power(power)], atTime: CHHapticTimeImmediate)
            return
        }
        end()
        do {
            let p = try grips[h] ?? engine.makeAdvancedPlayer(with: CHHapticPattern(events: [Self.event(.hapticContinuous, 1, g.edge, at: 0, for: 20)], parameters: [Self.power(g.from)]))
            grips[h] = p; try p.start(atTime: CHHapticTimeImmediate); try p.sendParameters([Self.power(power)], atTime: CHHapticTimeImmediate)
            let isFirst = held == nil; held = (h, p, power, now); if isFirst { watch() }
        } catch { grips[h] = nil }
    }
    private static func power(_ x: Float) -> CHHapticDynamicParameter { CHHapticDynamicParameter(parameterID: .hapticIntensityControl, value: x, relativeTime: 0) }
    private func watch() {
        Task { while let h = held { if CACurrentMediaTime() - h.seen > 0.2 { end() } else { try? await Task.sleep(for: .milliseconds(50)) } } }
    }
    private func end() { try? held?.player.stop(atTime: CHHapticTimeImmediate); held = nil }

    // MARK: Without the engine

    private let light = UIImpactFeedbackGenerator(style: .light), soft = UIImpactFeedbackGenerator(style: .soft), medium = UIImpactFeedbackGenerator(style: .medium), heavy = UIImpactFeedbackGenerator(style: .heavy), rigid = UIImpactFeedbackGenerator(style: .rigid), notice = UINotificationFeedbackGenerator()
    /// Only the strongest blow of a pattern; a knock stays a knock.
    private func click(_ h: Haptic, _ strength: Double) {
        let s = Self.score(h), t = s.taps.max { $0.power < $1.power } ?? s.hum.map { Tap(at: 0, power: $0.line.map(\.power).max() ?? 0.5, edge: $0.edge) } ?? Self.tap(0.5, 0.5)
        let g = t.edge > 0.7 ? rigid : t.power > 0.85 ? heavy : t.edge < 0.25 ? soft : t.power > 0.6 ? medium : light, power = CGFloat(t.power) * strength
        g.impactOccurred(intensity: power); g.prepare()
        if h == .knock { Task { try? await Task.sleep(for: .milliseconds(110)); g.impactOccurred(intensity: power) } }
    }
}

import CuvenCore

/// Connects the room client to the internet of the device.
final class DeviceNetwork: Network {
    private let services: any Services
    init(_ s: any Services) { services = s }
    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) { services.post(url, token: token, answer: answer) }
    func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line {
        DeviceLine(services.socket(url, token: token) { e in
            switch e { case .open: event(.open); case .text(let t): event(.text(t)); case .closed(let status, let code, _): event(.closed(status: status, code: code)) }
        })
    }
}
private final class DeviceLine: Line {
    private let line: any SocketLine
    init(_ l: any SocketLine) { line = l }
    func send(_ text: String) { line.send(text) }
    func close() { line.close() }
}

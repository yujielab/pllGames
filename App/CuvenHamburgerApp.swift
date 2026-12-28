import SwiftUI

@main
struct CuvenHamburgerApp: App {
    @Environment(\.scenePhase) private var phase
    @State private var device = DeviceServices()

    var body: some Scene {
        WindowGroup {
            GameView(services: device)
                .ignoresSafeArea()
                .statusBarHidden()
                // In a match both thumbs work near the bottom edge: the first swipe there must not leave the game. iOS grants that only while the home bar is shown (dimmed).
                .persistentSystemOverlays(device.screen.attention == .playing ? .visible : .hidden)
                .defersSystemGestures(on: device.screen.attention == .playing ? .all : [])
                .onOpenURL { device.host?.open($0) }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { if let url = $0.webpageURL { device.host?.open(url) } }
                .onChange(of: phase) { _, now in device.host?.active(now == .active) }
        }
    }
}

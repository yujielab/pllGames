import SwiftUI

@main
struct CuvenHamburgerApp: App {
    @Environment(\.scenePhase) private var phase
    @State private var device = DeviceServices()

    var body: some Scene {
        WindowGroup {
            GameView(services: device)
                .ignoresSafeArea()
                .persistentSystemOverlays(.hidden)
                .statusBarHidden()
                .onOpenURL { device.host?.open($0) }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { if let url = $0.webpageURL { device.host?.open(url) } }
                .onChange(of: phase) { _, now in device.host?.active(now == .active) }
        }
    }
}

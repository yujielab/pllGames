import SwiftUI

@main
struct CuvenHamburgerApp: App {
    #if DEBUG
    @UIApplicationDelegateAdaptor(Allowance.self) private var allowance
    #endif
    @Environment(\.scenePhase) private var phase
    @State private var device = DeviceServices()
    @State private var isAsleep = false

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
                .onChange(of: phase) { _, now in
                    if now == .background { isAsleep = true; device.host?.asleep(true) }
                    if now == .active, isAsleep { isAsleep = false; device.host?.asleep(false) }
                    device.host?.active(now == .active)
                }
        }
    }
}
#if DEBUG
/// Part of the experiment with the turned device, see `GameController.follow`.
final class Allowance: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask {
        GameController.allowed ?? (UIDevice.current.userInterfaceIdiom == .pad ? .all : .landscape)
    }
}
#endif

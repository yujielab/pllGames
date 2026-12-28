import CuvenGame
import SpriteKit
import SwiftUI

@main
struct CuvenHamburgerApp: App {
    var body: some Scene {
        WindowGroup {
            GeometryReader { window in
                SpriteView(scene: ProbeScene(size: window.size))
                    .overlay(alignment: .bottom) { Text("safe \(String(describing: window.safeAreaInsets))").font(.caption) }
            }
            .ignoresSafeArea()
            .persistentSystemOverlays(.hidden)
            .statusBarHidden()
        }
    }
}

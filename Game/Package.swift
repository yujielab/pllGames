// swift-tools-version: 6.2
import PackageDescription

// CuvenCore = rules, protocol, texts: pure Swift, tested on any system. CuvenGame = the picture, needs SpriteKit.
var products: [Product] = [.library(name: "CuvenCore", targets: ["CuvenCore"])]
var targets: [Target] = [.target(name: "CuvenCore"), .testTarget(name: "CuvenCoreTests", dependencies: ["CuvenCore"])]
#if !os(Linux)
if Context.environment["RULES_ONLY"] == nil {                                  // CI tests the rules on a Mac, where the game itself (UIKit) does not build
    products.append(.library(name: "CuvenGame", targets: ["CuvenGame"]))
    targets.append(.target(name: "CuvenGame", dependencies: ["CuvenCore"], swiftSettings: [.defaultIsolation(MainActor.self)]))
}
#endif

let package = Package(name: "Game", platforms: [.iOS(.v17), .macOS(.v14)], products: products, targets: targets)

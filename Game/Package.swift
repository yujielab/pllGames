// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "Game",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "CuvenCore", targets: ["CuvenCore"]),
        .library(name: "CuvenGame", targets: ["CuvenGame"]),
    ],
    targets: [
        .target(name: "CuvenCore"),
        .target(name: "CuvenGame", dependencies: ["CuvenCore"], swiftSettings: [.defaultIsolation(MainActor.self)]),
        .testTarget(name: "CuvenCoreTests", dependencies: ["CuvenCore"]),
    ]
)

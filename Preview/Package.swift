// swift-tools-version: 6.2
// Development tool: runs the screens of the game in a browser, without a Mac. The app itself never uses this package.
import PackageDescription

let main: [SwiftSetting] = [.defaultIsolation(MainActor.self)]
let package = Package(
    name: "Preview",
    targets: [
        .target(name: "SpriteKit"),
        .target(name: "CuvenCore"),
        .target(name: "CuvenGame", dependencies: ["CuvenCore", "SpriteKit"], swiftSettings: main),
        .executableTarget(
            name: "PreviewHost", dependencies: ["CuvenGame", "CuvenCore", "SpriteKit"], swiftSettings: main + [.enableExperimentalFeature("Extern")],
            linkerSettings: [.unsafeFlags(["-Xclang-linker", "-mexec-model=reactor", "-Xlinker", "--gc-sections"] + ["boot", "tick", "paint", "pointer", "resize", "receive", "command", "alloc", "probe", "brought"].flatMap { ["-Xlinker", "--export=\($0)"] }, .when(platforms: [.wasi]))]
        ),
    ]
)

// swift-tools-version:5.10
import PackageDescription

let package = Package(
    name: "tenxbrain-apple-helper",
    platforms: [.macOS(.v13)],
    products: [.executable(name: "tenxbrain-apple-helper", targets: ["tenxbrain-apple-helper"])],
    targets: [
        .target(name: "HelperCore", linkerSettings: [.linkedLibrary("sqlite3")]),
        .executableTarget(name: "tenxbrain-apple-helper", dependencies: ["HelperCore"]),
        .testTarget(name: "HelperCoreTests", dependencies: ["HelperCore"]),
    ]
)

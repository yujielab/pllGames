import Testing
@testable import CuvenCore

@Test func rulesVersionIsSet() { #expect(rulesVersion >= 1) }

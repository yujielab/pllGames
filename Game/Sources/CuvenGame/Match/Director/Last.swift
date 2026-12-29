import CuvenCore

/// What happens when after a knock-out, in seconds. The bay, the camera and the mouth of the big wave follow it.
enum Last {
    /// Everything stands still for a blink. Then the big wave makes up its mind.
    static let still = 0.1
    /// The mouth is shut round his shop. With the burp it gives everything back, his things as well as my own shop. Then the winner's cook comes up, and laughs.
    static let shut = still + TideWave.bite.rival, burp = still + TideWave.belch, comes = burp + 0.2, laughs = burp + 0.45
    /// My own shop is swallowed: from here on we are in the mouth and look out of it, and then its jaws are shut.
    static let inside = dark - 0.3, dark = still + TideWave.bite.me
}

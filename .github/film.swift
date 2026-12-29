// film <movie> <folder> [seconds between two pictures]: what a film of the game shows, small enough to look at. Sheets of small pictures with their time, and how evenly the pictures came:
// a simulator writes a picture into its film whenever its display has got a new one, so the times in the film are those of the display.
import AppKit
import AVFoundation

let file = URL(fileURLWithPath: CommandLine.arguments[1]), folder = CommandLine.arguments[2], name = file.deletingPathExtension().lastPathComponent
let every = CommandLine.arguments.count > 3 ? Double(CommandLine.arguments[3]) ?? 1.5 : 1.5
let film = AVURLAsset(url: file)
guard let track = film.tracks(withMediaType: .video).first else { print("no picture in \(name)"); exit(1) }
let length = film.duration.seconds; print("\(name): \(Int(length)) s, \(Int(track.naturalSize.width)) x \(Int(track.naturalSize.height))")

// how evenly they came, ten seconds in one line
var times: [Double] = []
if let reader = try? AVAssetReader(asset: film) {
    let out = AVAssetReaderTrackOutput(track: track, outputSettings: nil); reader.add(out); reader.startReading()
    while let b = out.copyNextSampleBuffer() { let t = CMSampleBufferGetPresentationTimeStamp(b).seconds; if t.isFinite, CMSampleBufferGetNumSamples(b) > 0 { times.append(t) } }
}
times.sort(); let first = times.first ?? 0
for from in stride(from: 0.0, to: length, by: 10) {
    let here = zip(times.dropFirst(), times).filter { $0.0 - first >= from && $0.0 - first < from + 10 }.map { $0.0 - $0.1 }
    print("PICTURES \(Int(from)) s: \(here.count), later than 25 ms \(here.filter { $0 > 0.025 }.count), than 60 ms \(here.filter { $0 > 0.06 }.count), longest \(Int((here.max() ?? 0) * 1000)) ms")
}

// the sheets
let maker = AVAssetImageGenerator(asset: film); maker.appliesPreferredTrackTransform = true; maker.maximumSize = CGSize(width: 420, height: 420)
maker.requestedTimeToleranceBefore = CMTime(seconds: 0.2, preferredTimescale: 600); maker.requestedTimeToleranceAfter = CMTime(seconds: 0.2, preferredTimescale: 600)
var pictures: [(at: Double, image: CGImage)] = []
for t in stride(from: 0.0, to: length, by: every) { if let i = try? maker.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 600), actualTime: nil) { pictures.append((t, i)) } }
let columns = 6, rows = 7
for (number, from) in stride(from: 0, to: pictures.count, by: columns * rows).enumerated() {
    let part = pictures[from ..< min(pictures.count, from + columns * rows)], w = part[from].image.width + 6, h = part[from].image.height + 6, lines = (part.count + columns - 1) / columns
    guard let c = CGContext(data: nil, width: w * columns, height: h * lines, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { continue }
    NSGraphicsContext.current = NSGraphicsContext(cgContext: c, flipped: false)
    for (i, p) in part.enumerated() {
        let x = i % columns * w, y = (lines - 1 - i / columns) * h
        c.draw(p.image, in: CGRect(x: x + 3, y: y + 3, width: p.image.width, height: p.image.height))
        NSAttributedString(string: " \(Int(p.at / 60)):\(Int(p.at) % 60 < 10 ? "0" : "")\(Int(p.at) % 60).\(Int(p.at * 10) % 10) ", attributes: [.font: NSFont.boldSystemFont(ofSize: 17), .foregroundColor: NSColor.white, .backgroundColor: NSColor.black]).draw(at: NSPoint(x: x + 3, y: y + 3))
    }
    if let sheet = c.makeImage(), let data = NSBitmapImageRep(cgImage: sheet).representation(using: .jpeg, properties: [.compressionFactor: 0.75]) { try? data.write(to: URL(fileURLWithPath: "\(folder)/\(name)-sheet\(number + 1).jpg")) }
}
print("\(pictures.count) pictures on sheets")

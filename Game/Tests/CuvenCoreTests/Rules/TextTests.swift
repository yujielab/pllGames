import Foundation
import Testing
@testable import CuvenCore

/// The texts of the whole game are read from the source files, so that a new one can not be forgotten here.
@Suite struct TextTests {
    struct Text { let file: String, line: Int, zh: String, en: String }
    static let game = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()

    /// Every `Phrase("…", "…")` below `Sources`. A 0 stands for a value that the code puts in; what consists of nothing else is no text.
    static let (texts, unreadable): ([Text], [String]) = {
        let folder = game.appendingPathComponent("Sources"), files = FileManager.default.enumerator(atPath: folder.path)?.compactMap { $0 as? String } ?? []
        var out: [Text] = [], odd: [String] = []
        for f in files.sorted() where f.hasSuffix(".swift") {
            guard let source = try? String(contentsOf: folder.appendingPathComponent(f), encoding: .utf8) else { continue }
            for (i, line) in source.split(separator: "\n", omittingEmptySubsequences: false).enumerated() {
                let found = line.matches(of: /Phrase\("((?:\\\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|[^"\\]|\\[^(])*)",\s*"((?:\\\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|[^"\\]|\\[^(])*)"\)/)
                if found.count != line.matches(of: /Phrase\("/).count { odd.append("\(f):\(i + 1)") }
                for m in found {
                    let zh = withoutValues(m.1), en = withoutValues(m.2)
                    if zh == String(m.1) || (zh + en).contains(where: \.isLetter) { out.append(Text(file: f, line: i + 1, zh: zh, en: en)) }
                }
            }
        }
        return (out, odd)
    }()
    private static func withoutValues(_ s: Substring) -> String { String(s.replacing(/\\\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/, with: "0")) }
    private func isChinese(_ c: Unicode.Scalar) -> Bool { 0x4E00 ... 0x9FFF ~= c.value || 0x3400 ... 0x4DBF ~= c.value }
    private func holes(_ s: String) -> Set<String> { Set(s.matches(of: /\{(\w+)\}/).map { String($0.1) }) }

    @Test func everyTextWasFound() { #expect(Self.texts.count > 150 && Self.unreadable.isEmpty, "\(Self.texts.count) texts, not understood: \(Self.unreadable)") }
    @Test func everyTextExistsInBothLanguages() {
        for t in Self.texts {
            let place: Comment = "\(t.file):\(t.line) \(t.zh) | \(t.en)"
            #expect(!t.zh.isEmpty && !t.en.isEmpty, place)
            #expect(!t.en.unicodeScalars.contains(where: isChinese), place)
            #expect(t.zh.unicodeScalars.contains(where: isChinese) || t.zh == t.en, place)                       // names, digits and signs may be the same
            #expect(holes(t.zh) == holes(t.en), place)
            let en = t.zh.hasSuffix("。") && t.en.hasSuffix(". ") ? String(t.en.dropLast()) : t.en             // another sentence follows
            #expect(t.zh == t.zh.trimmingCharacters(in: .whitespaces) && en == en.trimmingCharacters(in: .whitespaces), place)
        }
    }
    @Test func signsBelongToTheirLanguage() {
        for t in Self.texts {
            let place: Comment = "\(t.file):\(t.line) \(t.zh) | \(t.en)"
            #expect(!t.en.contains { "，。！？：；（）「」".contains($0) }, place)
            #expect(!t.zh.contains { ",!?;".contains($0) } , place)
            #expect(!t.en.contains("  ") && !t.en.contains("...") && !t.zh.contains("..."), place)
            #expect(!(t.zh + t.en).unicodeScalars.contains { $0.properties.isEmojiPresentation }, place)
        }
    }
    @Test func valuesAreFilledIn() {
        let p = Phrase("还差{n}秒，{n}秒", "{n} s, {who}").with(["n": "3"])
        #expect(p.zh == "还差3秒，3秒" && p.en == "3 s, {who}")
        #expect(Phrase("{", "}").with(["n": "3"]) == Phrase("{", "}"))
    }
}

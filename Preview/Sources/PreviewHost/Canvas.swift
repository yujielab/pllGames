// Runs the game inside a web page: the page calls tick, pointer and resize, this file paints through imported functions.
import CuvenCore
import CuvenGame
import SpriteKit

@_extern(wasm, module: "env", name: "js_begin") func js_begin(_ w: Double, _ h: Double, _ r: Double, _ g: Double, _ b: Double)
@_extern(wasm, module: "env", name: "js_texture") func js_texture(_ p: UnsafePointer<UInt8>, _ n: Int32) -> Int32
@_extern(wasm, module: "env", name: "js_texture_width") func js_texture_width(_ id: Int32) -> Double
@_extern(wasm, module: "env", name: "js_texture_height") func js_texture_height(_ id: Int32) -> Double
@_extern(wasm, module: "env", name: "js_image") func js_image(_ id: Int32, _ a: Double, _ b: Double, _ c: Double, _ d: Double, _ tx: Double, _ ty: Double, _ x: Double, _ y: Double, _ w: Double, _ h: Double, _ px: Double, _ py: Double, _ pw: Double, _ ph: Double, _ alpha: Double, _ tint: Int32, _ blend: Int32)
@_extern(wasm, module: "env", name: "js_slice") func js_slice(_ id: Int32, _ a: Double, _ b: Double, _ c: Double, _ d: Double, _ tx: Double, _ ty: Double, _ x: Double, _ y: Double, _ w: Double, _ h: Double, _ sx: Double, _ sy: Double, _ l: Double, _ bo: Double, _ r: Double, _ t: Double, _ alpha: Double, _ tint: Int32)
@_extern(wasm, module: "env", name: "js_box") func js_box(_ a: Double, _ b: Double, _ c: Double, _ d: Double, _ tx: Double, _ ty: Double, _ x: Double, _ y: Double, _ w: Double, _ h: Double, _ radius: Double, _ fr: Double, _ fg: Double, _ fb: Double, _ fa: Double, _ sr: Double, _ sg: Double, _ sb: Double, _ sa: Double, _ line: Double, _ alpha: Double, _ blend: Int32)
@_extern(wasm, module: "env", name: "js_text") func js_text(_ p: UnsafePointer<UInt8>, _ n: Int32, _ f: UnsafePointer<UInt8>, _ fn: Int32, _ size: Double, _ a: Double, _ b: Double, _ c: Double, _ d: Double, _ tx: Double, _ ty: Double, _ x: Double, _ y: Double, _ r: Double, _ g: Double, _ bl: Double, _ or: Double, _ og: Double, _ ob: Double, _ ow: Double, _ alpha: Double)
@_extern(wasm, module: "env", name: "js_text_width") func js_text_width(_ p: UnsafePointer<UInt8>, _ n: Int32, _ f: UnsafePointer<UInt8>, _ fn: Int32, _ size: Double) -> Double
@_extern(wasm, module: "env", name: "js_crop") func js_crop(_ step: Int32)
/// Brings the pictures of a sheet: 0 = they are there, otherwise the page calls `brought` with this number.
@_extern(wasm, module: "env", name: "js_bring") func js_bring(_ p: UnsafePointer<UInt8>, _ n: Int32) -> Int32
@_extern(wasm, module: "env", name: "js_drop") func js_drop(_ p: UnsafePointer<UInt8>, _ n: Int32)
/// Anything that is not painting: sounds, haptics, storage, sockets. kind + UTF-8 text.
@_extern(wasm, module: "env", name: "js_service") func js_service(_ kind: Int32, _ p: UnsafePointer<UInt8>, _ n: Int32)

func withText<T>(_ s: String, _ f: (UnsafePointer<UInt8>, Int32) -> T) -> T { var s = s; return s.withUTF8 { b in b.isEmpty ? f(UnsafePointer(bitPattern: 1)!, 0) : f(b.baseAddress!, Int32(b.count)) } }

final class WebCanvas: SKCanvas {
    private var ids: [String: Int32] = [:]
    private func id(_ name: String) -> Int32 { if let i = ids[name] { return i }; let i = withText(name) { js_texture($0, $1) }; ids[name] = i; return i }
    private func pack(_ c: UIColor?) -> Int32 { guard let c else { return -1 }; func b(_ v: Double) -> Int32 { Int32(max(0, min(31, (v * 31).rounded()))) }; return b(c.r) << 10 | b(c.g) << 5 | b(c.b) }
    func begin(size: CGSize, background c: UIColor) { js_begin(size.width, size.height, c.r, c.g, c.b) }
    func image(_ name: String, _ m: SKMatrix, rect r: CGRect, part p: CGRect, slice: UIEdgeInsets?, own: CGSize, alpha: Double, tint: UIColor?, blend: SKBlendMode) {
        if let s = slice {
            // the edges keep their size against the sprite's own scale only; a larger parent makes them larger
            js_slice(id(name), m.a, m.b, m.c, m.d, m.tx, m.ty, r.minX, r.minY, r.width, r.height, own.width, own.height, s.left, s.bottom, s.right, s.top, alpha, pack(tint))
        } else { js_image(id(name), m.a, m.b, m.c, m.d, m.tx, m.ty, r.minX, r.minY, r.width, r.height, p.minX, p.minY, p.width, p.height, alpha, pack(tint), Int32(blend.rawValue)) }
    }
    func box(_ m: SKMatrix, rect r: CGRect, radius: Double, fill f: UIColor, stroke: UIColor?, line: Double, alpha: Double, blend: SKBlendMode) {
        let s = stroke ?? .clear
        js_box(m.a, m.b, m.c, m.d, m.tx, m.ty, r.minX, r.minY, r.width, r.height, radius, f.r, f.g, f.b, f.a, s.r, s.g, s.b, s.a, line, alpha, Int32(blend.rawValue))
    }
    func text(_ s: String, _ m: SKMatrix, x: Double, y: Double, font: String, size: Double, color c: UIColor, outline: UIColor?, width: Double, alpha: Double) {
        let o = outline ?? .clear
        withText(s) { p, n in withText(font) { f, fn in js_text(p, n, f, fn, size, m.a, m.b, m.c, m.d, m.tx, m.ty, x, y, c.r, c.g, c.b, o.r, o.g, o.b, outline == nil ? 0 : width, alpha * c.a) } }
    }
    func beginCrop() { js_crop(0) }
    func beginMask() { js_crop(1) }
    func endMask() { js_crop(2) }
    func endCrop() { js_crop(3) }
    func textureSize(_ name: String) -> CGSize { let i = id(name); return CGSize(width: js_texture_width(i), height: js_texture_height(i)) }
    func textWidth(_ s: String, font: String, size: Double) -> Double { withText(s) { p, n in withText(font) { f, fn in js_text_width(p, n, f, fn, size) } } }
    func end() {}
}

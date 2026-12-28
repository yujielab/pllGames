// Looks at every line of text in the last painted picture: is it inside the window, big enough, readable against what lies behind it, covered by something?
const lum = ([r, g, b]) => { const f = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f(r) + .7152 * f(g) + .0722 * f(b) }
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
const box = (t) => { const c = Math.cos(t.turn), s = Math.sin(t.turn), p = [[0, -t.up], [t.w, -t.up], [0, t.down], [t.w, t.down]].map(([x, y]) => [t.x + x * c - y * s, t.y + x * s + y * c]); const X = p.map((q) => q[0]), Y = p.map((q) => q[1]); return { x: Math.min(...X), y: Math.min(...Y), X: Math.max(...X), Y: Math.max(...Y) } }

/** The game draws an outlined word as several copies on top of each other: the last one is the letter, the ones below are its outline. */
function merge(texts) {
  const out = []
  for (const t of texts) {
    const i = out.findIndex((o) => o.s === t.s && Math.abs(o.size - t.size) < 1 && Math.abs(o.x - t.x) < 9 && Math.abs(o.y - t.y) < 9)
    if (i < 0) { out.push(t); continue }
    const o = out[i], lower = o.outline ?? [...o.color, Math.hypot(o.x - t.x, o.y - t.y)]; out.splice(i, 1); out.push({ ...t, outline: t.outline ?? lower })
  }
  return out
}

/** texts as recorded by host.js (points, y down). safe = [top, left, bottom, right]. Returns [{ text, problem, box }] */
export function audit(canvas, texts, safe = [0, 0, 0, 0]) {
  const k = canvas.width / parseFloat(canvas.style.width), W = canvas.width / k, H = canvas.height / k, g = canvas.getContext('2d'), out = [], all = merge(texts.filter((t) => t.s.trim() && t.alpha > .35 && t.size > 3)).map((t) => ({ ...t, b: box(t) }))
  for (const [i, t] of all.entries()) {
    const { b } = t, say = (problem) => out.push({ text: t.s, problem, box: [b.x, b.y, b.X, b.Y].map(Math.round) })
    if (b.X < 0 || b.Y < 0 || b.x > W || b.y > H) continue                                               // completely outside: on its way in or out
    if (b.x < -1 || b.y < -1 || b.X > W + 1 || b.Y > H + 1) say(`cut off by the window (${Math.round(Math.max(-b.x, -b.y, b.X - W, b.Y - H))} pt)`)
    else if (b.x < safe[1] - 1 || b.X > W - safe[3] + 1) say('under the camera or the round corner')
    if (t.size < 10.9) say(`only ${t.size.toFixed(1)} pt`)
    const x = Math.max(0, Math.floor(b.x * k) - 3), y = Math.max(0, Math.floor(b.y * k) - 3), w = Math.min(canvas.width, Math.ceil(b.X * k) + 3) - x, h = Math.min(canvas.height, Math.ceil(b.Y * k) + 3) - y; if (w < 4 || h < 4) continue
    const seen = g.getImageData(x, y, w, h).data, c = new OffscreenCanvas(w, h), q = c.getContext('2d'); q.setTransform(k, 0, 0, k, -x, -y); q.translate(t.x, t.y); q.rotate(t.turn); q.font = `${t.size}px "${t.font}"`; q.fillText(t.s, 0, 0)
    const shape = q.getImageData(0, 0, w, h).data, back = []; let ink = 0, there = 0
    for (let p = 0; p < shape.length; p += 4) {
      if (shape[p + 3] > 230) { ink++; if (Math.abs(seen[p] - t.color[0] * 255) + Math.abs(seen[p + 1] - t.color[1] * 255) + Math.abs(seen[p + 2] - t.color[2] * 255) < 70) there++ }
      else if (shape[p + 3] === 0) back.push([seen[p], seen[p + 1], seen[p + 2]])
    }
    if (t.alpha > .97 && ink > 20 && there / ink < .8) say(`${Math.round(100 - there / ink * 100)} % of it is covered`)
    if (t.outline && t.outline[3] >= t.size * .045) { const c = contrast(t.color, t.outline); if (c < 4.5) say(`contrast to its outline ${c.toFixed(1)}`) }
    else if (back.length > 20 && t.alpha > .97) { const m = [0, 1, 2].map((j) => back.map((v) => v[j]).sort((a, b) => a - b)[back.length >> 1] / 255), c = contrast(t.color, m), need = t.size >= 24 ? 3 : 4.5; if (c < need) say(`contrast ${c.toFixed(1)}, needs ${need}`) }
    for (const u of all.slice(i + 1)) { const X = Math.min(b.X, u.b.X) - Math.max(b.x, u.b.x), Y = Math.min(b.Y, u.b.Y) - Math.max(b.y, u.b.y); if (X > 2 && Y > 2 && u.s !== t.s && X * Y > .15 * Math.min((b.X - b.x) * (b.Y - b.y), (u.b.X - u.b.x) * (u.b.Y - u.b.y))) say(`runs into „${u.s}“`) }
  }
  return out
}

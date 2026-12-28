"""Score reader, humaniser, mixer and mastering for music.py (numpy + ffmpeg)."""
import re
import subprocess
import zlib
from pathlib import Path

import numpy as np

import instruments as I
from instruments import SR

OUT = Path(__file__).resolve().parent.parent / 'App' / 'Sounds'
QUAL = {'6': (0, 4, 7, 9), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'm6': (0, 3, 7, 9), 'm': (0, 3, 7),
        '': (0, 4, 7), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), '9': (0, 4, 10, 14), '7b9': (0, 4, 10, 13),
        '+7': (0, 4, 8, 10), 'maj7': (0, 4, 7, 11)}


# ------------------------------------------------------------------- loudness

def k_weight(f):
    z = np.exp(-2j * np.pi * f / 48000)
    a = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z ** 2) / (1 - 1.69065929318241 * z + 0.73248077421585 * z ** 2)
    b = (1 - 2 * z + z ** 2) / (1 - 1.99004745483398 * z + 0.99007225036621 * z ** 2)
    return np.abs(a * b)


def loudness(x):
    """Integrated loudness after ITU-R BS.1770 (x: channels by samples)."""
    x = np.atleast_2d(x)
    n = x.shape[1]
    y = np.fft.irfft(np.fft.rfft(x, axis=1) * k_weight(np.fft.rfftfreq(n, 1 / SR)), n, axis=1)
    c = np.concatenate([[0], np.cumsum((y ** 2).sum(axis=0))])
    w, h = int(.4 * SR), int(.1 * SR)
    s = np.arange(0, max(1, n - w + 1), h)
    p = (c[np.minimum(s + w, n)] - c[s]) / w
    p = p[p > 10 ** ((-70 + 0.691) / 10)]
    if not len(p):
        return -99.0
    p = p[p > p.mean() * 0.1]
    return float(-0.691 + 10 * np.log10(p.mean()))


def oversampled_peak(x):
    n = x.shape[1]
    y = np.fft.irfft(np.fft.rfft(x, axis=1), 4 * n, axis=1) * 4
    return np.abs(y).max(axis=0).reshape(n, 4).max(axis=1)


def limiter(x, ceiling):
    """Look-ahead peak limiter; works in a circle, so loops stay seamless."""
    p = oversampled_peak(x)
    p = np.maximum(p, np.maximum(np.roll(p, 1), np.roll(p, -1)))
    g = np.minimum(1.0, ceiling / np.maximum(p, 1e-9))
    half = int(.006 * SR)
    m, w = g.copy(), 1
    while w < 2 * half + 1:                              # sliding minimum by doubling
        s = min(w, 2 * half + 1 - w)
        m = np.minimum(m, np.roll(m, s))
        w += s
    m = np.roll(m, -half)
    ker = np.hanning(2 * half + 1)
    ker /= ker.sum()
    n = len(m)
    k = np.zeros(n)
    k[:len(ker)] = ker
    sm = np.fft.irfft(np.fft.rfft(m) * np.fft.rfft(np.roll(k, -half)), n)
    return x * np.minimum(sm, 1.0)


# ----------------------------------------------------------------------- notes

TOKEN = re.compile(r"^(r|(?:[A-G][#b]*\d\+?)+):([0-9./]+)([>'~_^vuwg%<\-]*)$")


def parse(text, per_bar):
    """'A4:1.5 C5:.5> | r:4' -> [(beat, beats, [midi], mods)], bar lines checked."""
    out, pos = [], 0.0
    for tok in text.split():
        if tok == '|':
            assert abs(pos / per_bar - round(pos / per_bar)) < 1e-6, f'bar line at beat {pos}: {text}'
            continue
        m = TOKEN.match(tok)
        assert m, f'bad token {tok}'
        num, _, den = m[2].partition('/')
        d = float(num) / float(den or 1)
        if m[1] != 'r':
            out.append((pos, d, [I.midi(p) for p in m[1].split('+')], m[3]))
        pos += d
    assert abs(pos / per_bar - round(pos / per_bar)) < 1e-6, f'{pos} beats: {text}'
    return out


def chords(text, per_bar):
    """'F6 | Gm7 C7' -> [(beat, beats, root pitch class, tones, bass pitch class)]"""
    out = []
    for b, bar in enumerate(text.split('|')):
        names = bar.split()
        sp = [per_bar] if len(names) == 1 else ([2, 1] if per_bar == 3 else [per_bar / len(names)] * len(names))
        pos = b * per_bar
        for nm, d in zip(names, sp):
            head, _, bass = nm.partition('/')
            r = 2 if len(head) > 1 and head[1] in '#b' else 1
            root = I.midi(head[:r] + '4') % 12
            out.append((pos, d, root, QUAL[head[r:]], I.midi(bass + '4') % 12 if bass else root))
            pos += d
    return out


class Part:
    def __init__(self, track, name, kind, level, pan, send, legato, lag, tr):
        self.__dict__.update(track=track, name=name, kind=kind, level=level, pan=pan, send=send,
                             legato=legato, lag=lag, tr=tr, notes=[], raw=[])
        self.rng = np.random.default_rng(zlib.crc32(f'{track.name}/{name}'.encode()))

    def at(self, bar, text, vel=0.75, tr=0):
        b0 = (bar - 1) * self.track.per_bar
        for pos, d, ms, mods in parse(text, self.track.per_bar):
            self.notes.append((b0 + pos, d, [m + tr + self.tr for m in ms], vel, mods))
        return self

    def hits(self, bar, grid, vel=0.75, step=0.5, times=1):
        """Drum grid: X accent, x normal, o soft, . rest."""
        g = [c for c in grid if c in 'Xxo.']
        assert abs(len(g) * step / self.track.per_bar % 1) < 1e-6, grid
        for i, c in enumerate(g * times):
            if c != '.':
                self.notes.append(((bar - 1) * self.track.per_bar + i * step, step, [60 + self.tr],
                                   vel * {'X': 1.25, 'x': 1.0, 'o': 0.6}[c], ''))
        return self

    def comp(self, bar, prog, grid, dur=0.4, centre=60, voices=3, vel=0.65, step=0.5, mods=''):
        """Chords on a rhythm grid, voiced close to the voicing before."""
        g = [c for c in grid if c in 'Xxo.']
        prev = centre
        for pos, d, root, tones, _ in chords(prog, self.track.per_bar):
            pcs = [(root + q) % 12 for q in tones]
            if voices < len(pcs):
                pcs = pcs[1:] if len(pcs) == 4 and voices == 3 else pcs[:voices]
            best = None
            for low in range(centre - 9, centre + 6):
                if low % 12 in pcs:
                    v = [low]
                    while len(v) < voices:
                        q = v[-1] + 1
                        while q % 12 not in pcs:
                            q += 1
                        v.append(q)
                    c = abs(np.mean(v) - prev) + 0.25 * abs(np.mean(v) - centre)
                    if best is None or c < best[0]:
                        best = (c, v)
            prev = float(np.mean(best[1]))
            i = round(pos / step)
            while i * step < pos + d - 1e-6:
                c = g[i % len(g)]
                if c != '.':
                    self.notes.append(((bar - 1) * self.track.per_bar + i * step, dur, [m + self.tr for m in best[1]],
                                       vel * {'X': 1.25, 'x': 1.0, 'o': 0.65}[c], mods))
                i += 1
        return self

    def bass(self, bar, prog, style='two', low=29, vel=0.75):
        """'two': root and fifth with a chromatic lead-in; 'walk': four in the bar."""
        pb = self.track.per_bar
        cs = chords(prog, pb)
        near = lambda pc, m: min((q for q in range(low, low + 20) if q % 12 == pc), key=lambda q: abs(q - m))
        last = low + 7
        for i, (pos, d, root, tones, bpc) in enumerate(cs):
            r = near(bpc, last)
            fifth = near((root + tones[2]) % 12, r - 4 if r > low + 6 else r + 6)
            third = near((root + tones[1]) % 12, r + 3)
            nxt = near(cs[i + 1][4], fifth) if i + 1 < len(cs) else r
            lead = nxt + (1 if nxt < fifth else -1)
            if style == 'two':
                line = {1: [(0, 1, r)], 2: [(0, 1, r), (1, 1, lead if i % 2 else fifth)], 3: [(0, 1, r)],
                        4: [(0, 1.4, r), (2, 1.0, fifth)] + ([(3, .9, lead)] if i % 2 else [])}[int(d)]
            else:
                line = [(0, .95, r), (1, .95, third), (2, .95, fifth), (3, .95, lead)][:int(d)]
                if d == 2:
                    line = [(0, .95, r), (1, .95, fifth if nxt == r else lead)]
            for p, l, m in line:
                self.notes.append(((bar - 1) * pb + pos + p, l, [m + self.tr], vel * (1.08 if p == 0 else 0.95), ''))
            last = line[-1][2]
        return self

    # -- rendering -----------------------------------------------------------

    def _events(self):
        T, rng, out = self.track, self.rng, []
        for beat, d, ms, vel, mods in sorted(self.notes, key=lambda q: q[0]):
            t0, t1 = T.time(beat), T.time(beat + d)
            jitter = float(np.clip(rng.normal(0, T.loose), -2.2 * T.loose, 2.2 * T.loose))
            v = vel * (1 + rng.normal(0, .055)) * (1.05 if abs(beat % 2) < 1e-6 else 0.98)
            v *= 1.28 if '>' in mods else 1
            v *= 0.62 if '-' in mods else 1
            out.append([max(0.001, t0 + jitter + self.lag), t1, ms, float(np.clip(v, .05, 1.15)), mods, t0, d])
        return out

    def render(self, buf):
        """Mix the part, mono, into buf (circular when the track loops)."""
        ev, n = self._events(), len(buf)

        def put(t, y):
            a = int(t * SR)
            if self.track.loop:
                idx = (a + np.arange(len(y))) % n
                np.add.at(buf, idx, y) if len(y) > n else buf.__setitem__(idx, buf[idx] + y)
            else:
                m = min(len(y), n - a)
                buf[a:a + m] += y[:m]

        if isinstance(self.kind, I.Wind):
            groups, g = [], []
            for i, e in enumerate(ev):
                nxt = ev[i + 1] if i + 1 < len(ev) else None
                joined = nxt is not None and nxt[5] - e[1] < 0.004
                slur = joined and "'" not in e[4] and '>' not in nxt[4] and (self.legato or '_' in e[4] or 'g' in nxt[4])
                span = e[1] - e[5]
                stop = nxt[0] if slur else e[0] + span * (.45 if "'" in e[4] else .90)
                if joined and not slur:
                    stop = min(stop, nxt[0] - 0.012)
                g.append((e[0], stop, e[2][0], e[3], e[4]))
                if not joined:
                    groups.append(g)
                    g = []
            for g in groups:
                t0 = g[0][0]
                put(t0, self.kind.phrase([(s - t0, e - t0, m, v, k) for s, e, m, v, k in g], self.rng))
            return
        cache = {}
        for t, t1, ms, v, mods, t0, d in ev:
            dur = max(.05, (t1 - t0) * (.45 if "'" in mods else .92))
            for j, m in enumerate(ms):
                key = (m, round(v * 8), round(dur, 2), int(self.rng.integers(3)))
                if key not in cache:
                    cache[key] = self.kind(m, max(key[1], 1) / 8, dur, self.rng)
                put(t + j * (.007 if len(ms) > 1 else 0) + (self.rng.uniform(0, .003) if j else 0), cache[key] * v ** 1.3)
        for beat, y in self.raw:
            put(self.track.time(beat), y)


def friendly(n):
    """Nearest length without a large prime factor (a few samples away): fast transforms."""
    def worst(k):
        p, w = 2, 1
        while p * p <= k:
            while k % p == 0:
                k, w = k // p, p
            p += 1
        return max(k, w)
    return min(range(n - 6, n + 7), key=lambda k: (worst(k) > 150, abs(k - n), worst(k)))


class Track:
    def __init__(self, name, bpm, bars, per_bar=4, swing=.62, loop=True, key='', tail=0.0, loose=.0045,
                 dip=-3.0, wet=1.0, target=-18.0):
        self.__dict__.update(name=name, bpm=bpm, bars=bars, per_bar=per_bar, swing=swing, loop=loop, key=key,
                             tail=tail, loose=loose, dip=dip, wet=wet, target=target, parts=[], stems=None)

    def time(self, beat):
        b = np.floor(beat + 1e-9)
        x = beat - b
        if min(abs(x - 1 / 3), abs(x - 2 / 3), abs(x - 1 / 6), abs(x - 5 / 6)) > 1e-3:       # triplets stay exact
            x = x / .5 * self.swing if x < .5 else self.swing + (x - .5) / .5 * (1 - self.swing)
        return float((b + x) * 60 / self.bpm)

    def part(self, name, kind, level, pan=0.0, send=.25, legato=False, lag=0.0, tr=0):
        p = Part(self, name, kind, level, pan, send, legato, lag, tr)
        self.parts.append(p)
        return p

    def render(self):
        n = friendly(round((self.bars * self.per_bar * 60 / self.bpm + self.tail) * SR))
        if self.loop:                                            # a loop is exactly its bars, to the sample
            self.bpm = self.bars * self.per_bar * 60 * SR / n
        dry, wet = np.zeros((2, n)), np.zeros((2, n))
        for p in self.parts:
            b = np.zeros(n)
            p.render(b)
            b *= 10 ** ((p.level - loudness(b)) / 20)
            if self.stems is not None:
                self.stems[p.name] = b.astype(np.float32)
            ang = (p.pan + 1) * np.pi / 4
            l, r = np.cos(ang) * b * 2 ** .5, np.sin(ang) * b * 2 ** .5
            dry += (l, r)
            wet += np.stack([l, r]) * p.send
        ir = I.room(1.0, np.random.default_rng(77))
        m = n if self.loop else n + ir.shape[1]                  # circular for loops: the last tail starts the loop
        cross = np.stack([.8 * wet[0] + .35 * wet[1], .35 * wet[0] + .8 * wet[1]])
        rev = np.fft.irfft(np.fft.rfft(cross, m, axis=1) * np.fft.rfft(ir, m, axis=1), m, axis=1)[:, :n]
        x = dry + self.wet * rev

        size = n if self.loop else n + 4096
        f = np.maximum(np.fft.rfftfreq(size, 1 / SR), 1)
        eq = 1 / np.sqrt(1 + (38 / f) ** 6) / np.sqrt(1 + (f / 9600) ** 36)
        eq *= 10 ** ((self.dip * I.bell(f, 3300, .75) - 1.0 * I.bell(f, 700, .7)) / 20)
        eq[0] = 0
        X = np.fft.rfft(np.stack([x[0] + x[1], x[0] - x[1]]) / 2, size, axis=1) * eq
        X[1] /= np.sqrt(1 + (f / 5000) ** 12)                    # the top octave sits in the middle: smaller files, same picture
        mid, side = np.fft.irfft(X, size, axis=1)[:, :n]
        x = np.stack([mid + side, mid - side])
        if not self.loop:
            a, r = int(.002 * SR), int(min(.35, self.tail * .5) * SR)
            x[:, :a] *= I.smooth(np.arange(a) / a)
            x[:, -r:] *= I.smooth(np.arange(r, 0, -1) / r - 1 / r)
        for _ in range(4):
            x *= 10 ** ((self.target - loudness(x)) / 20)
            x = limiter(x, 10 ** (-2.6 / 20))
        self.write(x)
        return x

    def write(self, x):
        OUT.mkdir(parents=True, exist_ok=True)
        pcm = np.clip(np.round(x.T * 32767), -32768, 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1',
                        '-fflags', '+bitexact', '-flags', '+bitexact', '-c:a', 'flac', '-sample_fmt', 's16',
                        '-compression_level', '12', str(OUT / f'{self.name}.flac')], input=pcm, check=True)

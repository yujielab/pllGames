"""Shared synthesis helpers for Cuven Hamburger. Python 3 and numpy only, deterministic.

Conventions: mono float arrays at SR, times in seconds, frequencies in hertz, random things take a seed.
Everything that filters or places sound has a circular form (circular=True / wrap=True): the buffer is
then treated as a ring, so a loop made only of circular steps has no seam at all.
"""
import struct
import wave
import zlib

import numpy as np

SR = 44100
TAU = 2 * np.pi
CEILING = 10 ** (-3 / 20)          # no file peaks above -3 dBFS
TAKE = 0                           # 1, 2, ... = the same thing recorded once more, see `another`
LOOSE = 1.0                        # how far a take may be away from the first one: 1 = wood and meat, 0.5 = an instrument, whose pitch never moves


# ---------------------------------------------------------------- time, random, envelopes

def samples(dur):
    return int(round(dur * SR))


def clock(dur):
    return np.arange(samples(dur)) / SR


def rng(seed):
    return np.random.default_rng((seed, TAKE) if TAKE else seed)


def another(spread, seed, shape=None):
    """1 in the first take; in every other one a factor at most `spread` away from it: nobody hits the same thing twice
    in the same spot, so its parts ring in another balance."""
    return rng(seed).uniform(1 - spread, 1 + spread, shape) if TAKE else 1.0


def curve(dur, *points, power=1.0):
    """Line through (time, value) points; power > 1 bends every segment (slow start)."""
    t = clock(dur)
    xs = np.array([p[0] for p in points], float)
    ys = np.array([p[1] for p in points], float)
    if power == 1.0:
        return np.interp(t, xs, ys)
    i = np.clip(np.searchsorted(xs, t, "right") - 1, 0, len(xs) - 2)
    u = np.clip((t - xs[i]) / np.maximum(xs[i + 1] - xs[i], 1e-9), 0, 1) ** power
    return ys[i] + (ys[i + 1] - ys[i]) * u


def glide(dur, *points):
    """Like curve, but straight in pitch (octaves) instead of hertz."""
    return 2 ** curve(dur, *[(t, np.log2(f)) for t, f in points])


def decay(dur, t60, attack=0.001):
    t = clock(dur)
    return np.minimum(1, t / max(attack, 1e-6)) * 10 ** (-3 * np.maximum(0, t - attack) / t60)


def swell(dur, peak, rise=1.6, fall=1.6):
    """Smooth hump that reaches 1 at `peak` seconds and 0 at both ends."""
    t = clock(dur)
    up = np.clip(t / max(peak, 1e-6), 0, 1)
    down = np.clip((dur - t) / max(dur - peak, 1e-6), 0, 1)
    return np.sin(up * np.pi / 2) ** (2 * rise) * np.sin(down * np.pi / 2) ** (2 * fall)


def drift(dur, rate, seed, circular=False):
    """Smooth random movement between about -1 and 1, `rate` new values a second."""
    n = samples(dur)
    k = max(2, int(round(dur * rate)))
    v = rng(seed).uniform(-1, 1, k + (0 if circular else 3))
    x = np.arange(n) * k / n
    i = x.astype(int)
    u = (1 - np.cos((x - i) * np.pi)) / 2
    m = len(v)
    return v[i % m] * (1 - u) + v[(i + 1) % m] * u


# ---------------------------------------------------------------- mixing

def place(buf, x, at, gain=1.0, wrap=False):
    i = int(round(at * SR))
    if wrap:
        np.add.at(buf, (np.arange(len(x)) + i) % len(buf), x * gain)
        return buf
    x = x[max(0, -i):]
    i = max(0, i)
    m = min(len(x), len(buf) - i)
    if m > 0:
        buf[i:i + m] += x[:m] * gain
    return buf


def mix(dur, *layers):
    """layers: (signal, at, gain)"""
    buf = np.zeros(samples(dur))
    for x, at, gain in layers:
        place(buf, x, at, gain)
    return buf


def unit(x):
    p = np.max(np.abs(x))
    return x / p if p > 0 else x


def fade(x, start=0.001, end=0.01):
    x = x.copy()
    a, b = min(samples(start), len(x)), min(samples(end), len(x))
    if a:
        x[:a] *= (1 - np.cos(np.arange(a) / a * np.pi)) / 2
    if b:
        x[-b:] *= (1 + np.cos((np.arange(b) + 1) / b * np.pi)) / 2
    return x


# ---------------------------------------------------------------- filters

def _biquad(kind, f, q=0.707, gain=0.0):
    w = TAU * min(f, SR * 0.49) / SR
    c, al, a_ = np.cos(w), np.sin(w) / (2 * q), 10 ** (gain / 40)
    if kind == "lp":
        b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == "hp":
        b, a = [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == "bp":
        b, a = [al, 0, -al], [1 + al, -2 * c, 1 - al]
    elif kind == "peak":
        b, a = [1 + al * a_, -2 * c, 1 - al * a_], [1 + al / a_, -2 * c, 1 - al / a_]
    else:
        s = 2 * np.sqrt(a_) * al
        k = 1 if kind == "low" else -1
        b = [a_ * (a_ + 1 - k * (a_ - 1) * c + s), k * 2 * a_ * (a_ - 1 - k * (a_ + 1) * c),
             a_ * (a_ + 1 - k * (a_ - 1) * c - s)]
        a = [a_ + 1 + k * (a_ - 1) * c + s, -k * 2 * (a_ - 1 + k * (a_ + 1) * c),
             a_ + 1 + k * (a_ - 1) * c - s]
    return np.array(b), np.array(a)


def _size(n):
    """A length that is quick for the FFT."""
    k = 1 << max(0, int(np.ceil(np.log2(max(n, 1)))))
    for m in (k * 9 // 16, k * 5 // 8, k * 3 // 4, k * 27 // 32):
        if m >= n:
            return m
    return k


def filt(x, *stages, circular=False):
    """Causal second order filters, computed through the FFT. stages: (kind, hertz, q, gain dB);
    kind is lp, hp, bp, peak, low (shelf) or high (shelf)."""
    n = len(x)
    m = n if circular else _size(n + samples(0.4))
    z = np.exp(-1j * TAU * np.arange(m // 2 + 1) / m)
    h = np.ones(len(z), complex)
    for s in stages:
        b, a = _biquad(*s)
        h *= (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.fft.irfft(np.fft.rfft(x, m) * h, m)[:n]


def sculpt(x, gain, size=1024, circular=False):
    """Filter that moves in time: gain(f, t) gives the level for a grid of hertz and seconds."""
    hop = size // 4
    n = len(x)
    win = np.sin(np.pi * (np.arange(size) + 0.5) / size)
    if circular:
        count = int(round(n / hop))
        starts = np.round(np.arange(count) * n / count).astype(int) - size // 2
    else:
        starts = np.arange(-size // 2, n + size // 2, hop) - size // 2
    idx = starts[:, None] + np.arange(size)
    if circular:
        frames = x[idx % n]
    else:
        frames = np.where((idx >= 0) & (idx < n), x[np.clip(idx, 0, n - 1)], 0)
    f = np.fft.rfftfreq(size, 1 / SR)[None, :]
    t = ((starts + size / 2) / SR)[:, None]
    if circular:
        t = t % (n / SR)
    spec = np.fft.rfft(frames * win, axis=1) * gain(np.maximum(f, 1.0), t)
    out = np.fft.irfft(spec, size, axis=1) * win
    if circular:
        w2 = np.bincount((idx % n).ravel(), np.tile(win ** 2, len(starts)), n)
        return np.bincount((idx % n).ravel(), out.ravel(), n) / w2
    ok = (idx >= 0) & (idx < n)
    return np.bincount(idx[ok], out[ok], n) / 2


def hump(f, centre, octaves):
    """Bell curve on a pitch axis, the building block for `sculpt` gains."""
    return np.exp(-0.5 * (np.log2(f / centre) / octaves) ** 2)


# ---------------------------------------------------------------- sources

def white(dur, seed):
    return rng(seed).standard_normal(samples(dur))


def band_noise(dur, centre, octaves, seed, size=1024, circular=False):
    """Noise in a moving band. centre and octaves: a number, or an array from curve / glide."""
    t_axis = clock(dur)

    def at(v, t):
        return v if np.isscalar(v) else np.interp(t, t_axis, v)
    # divided by the square root of frequency: equal energy in each octave before the band is cut
    x = sculpt(white(dur, seed), lambda f, t: hump(f, at(centre, t), at(octaves, t))
               * np.sqrt(1000 / f), size, circular)
    return x


def tone(freq, dur=None, phase=0.0):
    """Sine; freq is a number (with dur) or an array."""
    f = np.full(samples(dur), float(freq)) if np.isscalar(freq) else freq
    return np.sin(TAU * np.cumsum(f) / SR - TAU * f[0] / SR + phase)


def harmonics(freq, level, count=40, seed=None):
    """Band limited tone built from sines. level(hertz, k) gives the strength of harmonic k, and
    may return an array, so formants stay in place while the pitch moves."""
    ph = TAU * np.cumsum(freq) / SR
    out = np.zeros(len(freq))
    start = rng(seed).uniform(0, TAU, count) if seed is not None else np.zeros(count)
    for k in range(1, count + 1):
        fk = freq * k
        if fk.min() > 15000:
            break
        out += np.sin(k * ph + start[k - 1]) * level(fk, k) * np.clip((16000 - fk) / 2000, 0, 1)
    return out


def formants(*peaks, tilt=1.0, floor=0.02):
    """Level function for `harmonics`: peaks are (hertz, octaves wide, strength)."""
    def level(f, k):
        g = floor
        for c, w, a in peaks:
            g = g + a * hump(f, c, w)
        return g / k ** tilt
    return level


def modes(freqs, amps, t60s, dur, attack=0.0006, seed=0):
    """A struck body: decaying sines, high ones dying first when t60s says so."""
    t = clock(dur)
    f, a, d = (np.asarray(v, float)[:, None] for v in (freqs, amps, t60s))
    if TAKE:
        if LOOSE == 1.0:
            f = f * another(0.03, seed) * another(0.006, seed + 1, f.shape)
        a, d = a * another(0.45 * LOOSE, seed + 2, a.shape), d * another(0.2 * LOOSE, seed + 3)
    keep = f[:, 0] < 17000
    # phases near zero so that the strike starts from silence; a little scatter keeps the peak low
    ph = rng(seed).uniform(-0.3, 0.3, len(freqs))[:, None]
    x = np.sum((a * 10 ** (-3 * t / d) * np.sin(TAU * f * t + ph))[keep], axis=0)
    return fade(x * np.minimum(1, t / attack), 0, min(0.03, dur / 4))


def thump(f0, f1, dur, bend=0.03, drive=2.0, t60=None):
    """Soft low hit whose pitch drops. The drive adds the harmonics a phone speaker can play."""
    t = clock(dur)
    f = (f1 + (f0 - f1) * np.exp(-t / bend)) * another(0.06, int(f0))
    x = tone(f) * decay(dur, t60 or dur, 0.002)
    return np.tanh(drive * x) / np.tanh(drive)


def wood(f, dur=0.18, t60=0.09, hard=0.5, seed=1):
    """Struck wooden bar: free bar modes that die quickly, plus the noise of the contact."""
    x = modes([f, f * 2.71, f * 5.15, f * 8.1], [1, 0.45 * hard + 0.12, 0.25 * hard, 0.12 * hard],
              [t60, t60 * 0.55, t60 * 0.32, t60 * 0.2], dur, seed=seed)
    tick = band_noise(dur, min(f * 3.2, 4200), 0.8, seed + 77, 256) * decay(dur, 0.018, 0.0004)
    return x + tick * 0.30 * hard


def smack(dur, centre, octaves, t60, seed, attack=0.0008, drop=0.6, edge=0.8):
    """Short noise hit; its colour falls as it dies, like a wet or flat slap. edge is the bright
    front of the contact, over in a few milliseconds. Peak is 1."""
    centre, t60 = centre * another(0.12, seed + 1), t60 * another(0.2, seed + 2)
    c = centre * (drop + (1 - drop) * np.exp(-clock(dur) / (t60 / 4)))
    x = band_noise(dur, c, octaves, seed, 256) * decay(dur, t60, attack)
    front = band_noise(dur, min(centre * 2.8, 3600), 0.7, seed + 900, 256) * decay(dur, t60 * 0.55, attack)
    return unit(unit(x) + edge * unit(front))


def bubble(f, rise=1.0, amp=1.0, slow=1.0):
    """One air bubble in water (Minnaert ring): small ones are high and brief, pitch rises."""
    f = f * another(0.14, int(f))
    r = 3.0 / f                                  # radius in metres
    damp = (0.13 / r + 0.0072 * r ** -1.5) / slow
    dur = min(0.35, 5.5 / damp)
    t = clock(dur)
    freq = f * (1 + rise * damp * 0.1 * t * 3)
    x = tone(np.minimum(freq, f * 2.5)) * np.exp(-damp * t) * np.minimum(1, t / 0.002)
    return fade(x, 0.0005, 0.004) * amp


def bubbles(dur, rate, low, high, seed, wrap=False, rise=0.18):
    """A cloud of bubbles. rate: number a second, or array over time."""
    r = rng(seed)
    n = samples(dur)
    rate = np.full(n, float(rate)) if np.isscalar(rate) else np.maximum(rate, 0)
    total = rate.sum() / SR
    count = int(round(total))
    buf = np.zeros(n)
    if count == 0:
        return buf
    cum = np.cumsum(rate) / SR
    at = np.interp((np.arange(count) + r.uniform(0, 1, count)) / count * total, cum, np.arange(n)) / SR
    fs = low * (high / low) ** (r.uniform(0, 1, count) ** 0.8)
    for a, f in zip(at, fs):
        place(buf, bubble(f, rise * r.uniform(0.3, 1.4)), a,
              (low / f) ** 0.35 * r.uniform(0.2, 1) ** 1.6, wrap)
    return buf


def crackle(dur, rate, low, high, seed, wrap=False, heavy=1.0, ring=0.004):
    """Random tiny pops, each a short ringing at its own pitch: frying fat, paper, leaves, foam.
    rate as in `bubbles`; heavy sets how rare and how loud the big pops are."""
    r = rng(seed)
    n = samples(dur)
    rate = np.full(n, float(rate)) if np.isscalar(rate) else np.maximum(rate, 0)
    cum = np.cumsum(rate) / SR
    count = int(round(cum[-1]))
    if count == 0:
        return np.zeros(n)
    at = np.interp(np.sort(r.uniform(0, cum[-1], count)), cum, np.arange(n))
    amp = np.exp(heavy * r.standard_normal(count)) * r.choice([-1, 1], count)
    kinds = 12                                   # pops share twelve ring pitches: fast and enough
    kind = r.integers(0, kinds, count)
    out = np.zeros(n)
    m = samples(ring * 6)
    size = n if wrap else _size(n + m)
    for k in range(kinds):
        train = np.zeros(size)
        np.add.at(train, at[kind == k].astype(int) % size, amp[kind == k])
        f = low * (high / low) ** ((k + r.uniform(0, 1)) / kinds)
        t = np.arange(min(m, size)) / SR
        body = np.sin(TAU * f * t) * np.exp(-t / (ring * (low / f) ** 0.5)) * np.minimum(1, t / 0.0002)
        out += np.fft.irfft(np.fft.rfft(train) * np.fft.rfft(body, size), size)[:n]
    return out


def creak(dur, rate, body, seed, wrap=False, rough=0.25):
    """Stick and slip (rope, plank, hinge): a train of small releases, `rate` a second, that rings
    the wooden body, given as (hertz, amp, t60)."""
    r = rng(seed)
    n = samples(dur)
    ph = np.cumsum(np.full(n, float(rate)) if np.isscalar(rate) else rate) / SR
    if wrap:
        ph *= max(1, round(ph[-1])) / ph[-1]
    marks = np.interp(np.arange(1, int(ph[-1])) + r.uniform(-rough, rough, max(0, int(ph[-1]) - 1)),
                      ph, np.arange(n)).astype(int)
    ir = modes([b[0] for b in body], [b[1] for b in body], [b[2] for b in body], 0.12, 0.0008, seed)
    size = n if wrap else _size(n + len(ir))
    train = np.zeros(size)
    np.add.at(train, marks % size, r.uniform(0.45, 1, len(marks)))
    return np.fft.irfft(np.fft.rfft(train) * np.fft.rfft(ir, size), size)[:n]


# ---------------------------------------------------------------- pitched instruments

def mallet(f, dur=0.7, warm=1.0, seed=3):
    """Round marimba-like bar (tuned overtones 1, 4, 9.9) with a soft yarn attack."""
    x = modes([f, f * 2.001, f * 3.99, f * 9.9], [1, 0.16, 0.26 / warm, 0.05 / warm],
              [0.62, 0.4, 0.16, 0.05], dur, 0.002, seed)
    return x + band_noise(dur, 900, 0.8, seed + 5, 256) * decay(dur, 0.03, 0.001) * 0.10


def bar(f, dur=0.55, seed=3):
    """Xylophone: a hard stick on rosewood. Its second tone is tuned to the twelfth; that tells it from everything that
    is a bell."""
    x = modes([f, f * 3.0, f * 6.05, f * 10.1], [1, 0.42, 0.17, 0.05], [0.46, 0.17, 0.07, 0.03], dur, 0.0007, seed)
    return x + band_noise(dur, 2300, 0.8, seed + 5, 256) * decay(dur, 0.012, 0.0004) * 0.12


def ding(f, dur=0.8, t60=0.7, bright=0.5, seed=4):
    """Small warm bell: slightly stretched partials, each a close pair, so that it shimmers."""
    fs, am, ts = [], [], []
    for ratio, a, d in ((1, 1, 1), (2.0, 0.35, 0.8), (2.76, 0.45 * bright, 0.5),
                        (4.07, 0.25 * bright, 0.32), (5.4, 0.30 * bright, 0.25), (8.9, 0.08 * bright, 0.12)):
        fs += [f * ratio * 0.9993, f * ratio * 1.0007 + 0.7]
        am += [a * 0.6, a * 0.4]
        ts += [d * t60, d * t60 * 0.9]
    return modes(fs, am, ts, dur, 0.0012, seed)


def pluck(f, dur=1.0, t60=1.0, soft=1.0, seed=5):
    """Harp string: plucked a third of the way along, high partials die first."""
    k = np.arange(1, 13)
    return modes(f * k * np.sqrt(1 + 0.00012 * k * k), np.abs(np.sin(k * np.pi * 0.31)) / k ** (0.9 + 0.5 * soft),
                 t60 / k ** 0.75, dur, 0.0015, seed)


def whistle(freq, breath=0.05, seed=6):
    """Slide whistle: stopped pipe, mostly pure tone, a trace of odd partials and air."""
    x = tone(freq) + 0.05 * tone(freq * 2) + 0.07 * tone(freq * 3)
    dur = len(freq) / SR
    return x + band_noise(dur, freq, 0.18, seed, 1024) * breath * 4


# ---------------------------------------------------------------- room, level, files

def _room_ir(length, seed=11):
    r = rng(seed)
    n = samples(length)
    t = np.arange(n) / SR
    tail = r.standard_normal(n) * 10 ** (-3 * t / length) * np.clip((t - 0.008) / 0.02, 0, 1) * 0.05
    for at, g in ((0.0061, .5), (0.0093, -.36), (0.0137, .33), (0.0191, .25), (0.0263, -.2), (0.0347, .15)):
        tail[samples(at)] += g
    return filt(tail, ("lp", 4200), ("hp", 220))


def room(x, wet=0.15, length=0.28, circular=False):
    """Open wooden stall by the water: a few early reflections, a short dull tail."""
    if wet <= 0:
        return x
    ir = _room_ir(length)
    if circular:
        return x + wet * np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, len(x)), len(x))
    n = len(x) + len(ir)
    m = _size(n)
    out = wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]
    out[:len(x)] += x
    return out


def loudness(x, window=0.2):
    """Loudest `window` seconds, weighted as in ITU-R BS.1770, in LUFS. Short sounds never fill the
    0.4 s block of the standard meter; 0.2 s is about how long the ear gathers a brief sound."""
    y = filt(x, ("high", 1500, 0.71, 4.0), ("hp", 38, 0.5))
    c = np.concatenate([[0], np.cumsum(y * y)])
    w = samples(window)
    e = (c[w:] - c[:-w]).max() / w if len(x) > w else c[-1] / w
    return -0.691 + 10 * np.log10(max(e, 1e-12))


def limit(x, ceiling=CEILING, reach=0.002):
    """Peak limiter that looks ahead and behind, so that it never clips or clicks."""
    if np.max(np.abs(x)) <= ceiling:
        return x
    w = samples(reach) | 1
    pad = np.pad(np.abs(x), w - 1)
    top = np.lib.stride_tricks.sliding_window_view(pad, 2 * w - 1).max(axis=1)
    g = np.pad(np.minimum(1, ceiling / np.maximum(top, 1e-9)), w // 2, mode="edge")
    h = np.hanning(w + 2)[1:-1]
    return x * np.convolve(g, h / h.sum(), "valid")


def level(x, target, circular=False):
    """Bring to a loudness (see `loudness`) and keep below the ceiling."""
    m = np.concatenate([x, x]) if circular else x
    x = x * 10 ** ((target - loudness(m)) / 20)
    return limit(x) if not circular else x * min(1, CEILING / np.max(np.abs(x)))


def settle(x, floor=-60, end=0.015):
    """Cuts what nobody hears any more, because a player of the app stays busy as long as the file is, and takes out the
    constant part with one slow breath that is zero at both ends, so that short knocks begin and end at zero."""
    w = samples(0.010)
    c = np.concatenate([[0], np.cumsum(x * x)])
    e = (c[w:] - c[:-w]) / w
    last = np.nonzero(e > e.max() * 10 ** (floor / 10))[0][-1] + w
    x = fade(x[:last + samples(end)], 0, end)
    hump = np.hanning(len(x) + 2)[1:-1]
    return x - x.sum() * hump / hump.sum()


def write_wav(path, x, seed=0):
    """16 bit mono with triangular dither."""
    r = rng(seed)
    d = r.uniform(-0.5, 0.5, len(x)) + r.uniform(-0.5, 0.5, len(x))
    d[:8] = d[-8:] = 0
    y = np.clip(np.round(x * 32767 + d), -32767, 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


def read_wav(path):
    with wave.open(str(path), "rb") as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
        return x.reshape(-1, w.getnchannels()).mean(axis=1), w.getframerate()


def write_png(path, rgb):
    """rgb: height x width x 3, uint8"""
    h, w, _ = rgb.shape
    raw = np.concatenate([np.zeros((h, 1), np.uint8), rgb.reshape(h, w * 3)], axis=1).tobytes()

    def part(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + part(b"IDAT", zlib.compress(raw, 6)) + part(b"IEND", b""))

"""The Cuven pit band: every instrument of the score, synthesised with numpy.

Struck bars and drums are modal (sums of damped partials), plucked strings are
Karplus-Strong loops, winds are additive with a spectrum that opens as the note
gets louder.  Nothing here reads a sample.  All functions return mono float
arrays at SR; `rng` is always passed in, so a render is repeatable.
"""
import numpy as np

SR = 32000
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    """'Bb4' -> 70"""
    p, i = NAMES[name[0]], 1
    while i < len(name) and name[i] in '#b':
        p += 1 if name[i] == '#' else -1
        i += 1
    return p + 12 * (int(name[i:]) + 1)


def hz(m):
    return 440.0 * 2.0 ** ((np.asarray(m, float) - 69) / 12)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def edges(x, a=0.0005, r=0.004):
    """Fade both edges so that no note can click."""
    na, nr = max(2, int(a * SR)), max(2, int(r * SR))
    na, nr = min(na, len(x) // 2), min(nr, len(x) // 2)
    x[:na] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na)
    x[-nr:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(1, nr + 1) / nr)
    return x


def shape(x, gain):
    """Zero-phase filter: `gain` maps frequency in Hz to a linear factor."""
    n = len(x) + 2048
    n += n & 1
    f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, n) * gain(np.maximum(f, 1.0)), n)[:len(x)]


def bell(f, fc, octaves):
    return np.exp(-(np.log2(f / fc) / octaves) ** 2)


def band(f, lo, hi, order=4):
    return 1 / np.sqrt((1 + (lo / f) ** (2 * order)) * (1 + (f / hi) ** (2 * order)))


# ---------------------------------------------------------------- struck bars

def modal(freqs, amps, t60s, dur, rng):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f, a, d in zip(freqs, amps, t60s):
        if f < 0.46 * SR and a > 1e-5:
            y += a * np.exp(-6.91 * t / d) * np.sin(2 * np.pi * f * t + rng.uniform(0, 0.4))
    return y


def knock(rng, lo, hi, t60, dur=0.03):
    n = int(dur * SR)
    x = shape(rng.standard_normal(n), lambda f: band(f, lo, hi, 2))
    return x * np.exp(-6.91 * np.arange(n) / SR / t60) / (np.std(x) + 1e-9)


def xylophone(m, vel, rng, hard=0.6):
    """Quint-tuned rosewood bar (1 : 3 : 6.1), hard mallet, short and dry."""
    f = float(hz(m))
    t = 0.75 * (f / 523.0) ** -0.55
    h = hard * (0.55 + 0.6 * vel)
    y = modal([f, 3.0 * f, 6.1 * f, 9.8 * f], [1, 0.30 * h, 0.12 * h * h, 0.03 * h],
              [t, t * 0.26, t * 0.11, t * 0.06], t * 1.05, rng)
    k = knock(rng, 500, 2600, 0.012)
    y[:len(k)] += 0.10 * h * k
    return edges(y, 0.0006, 0.01)


def marimba(m, vel, rng):
    """Deep-arched bar (1 : 4 : 9.4) over a tube resonator, yarn mallet."""
    f = float(hz(m))
    t = 1.5 * (f / 262.0) ** -0.65
    y = modal([f, 2 * f, 4.0 * f, 9.4 * f], [1, 0.05, 0.20 * (0.4 + 0.8 * vel), 0.03 * vel],
              [t, t * 0.5, t * 0.22, t * 0.08], min(t, 1.6), rng)
    k = knock(rng, 200, 1300, 0.016)
    y[:len(k)] += 0.08 * k
    return edges(y, 0.0012, 0.02)


def ship_bell(m, vel, rng):
    f = float(hz(m))
    r = np.array([0.5, 1.0, 1.003, 1.2, 1.5, 2.0, 2.66, 3.2])
    a = np.array([0.35, 1.0, 0.7, 0.55, 0.30, 0.45, 0.16 * vel, 0.08 * vel])
    d = np.array([2.6, 2.0, 1.9, 1.5, 1.1, 0.9, 0.5, 0.35])
    return edges(modal(f * r, a, d, 2.4, rng), 0.0008, 0.2)


def wood_block(m, vel, rng):
    """Slit block: two close cavity modes, gone in a tenth of a second."""
    f = float(hz(m))
    y = modal([f, 1.47 * f, 2.6 * f], [1, 0.45, 0.10 * vel], [0.13, 0.07, 0.03], 0.16, rng)
    k = knock(rng, 600, 2400, 0.008)
    y[:len(k)] += 0.12 * k
    return edges(y, 0.0005, 0.01)


# ------------------------------------------------------------- plucked strings

def karplus(f, t60, dur, rng, soft, position, bright):
    """Karplus-Strong string, a whole period per step, then retuned exactly.

    soft: lowpass of the pick (Hz); position: pluck point along the string;
    bright: 0..1, share of the undamped sample in the loop filter.
    """
    os = 1 if f < 180 else 2
    sr = SR * os
    s = 0.5 * (1 - bright) + 0.02
    n = max(8, int(sr / f - s))
    f0 = sr / (n + s)
    ex = np.fft.rfft(rng.uniform(-1, 1, n))
    k = np.arange(len(ex))
    fk = np.maximum(k * f0, 1)
    ex = np.exp(1j * np.angle(ex)) / np.maximum(k, 1) ** 0.55
    ex *= np.abs(np.sin(np.pi * k * position)) / np.sqrt(1 + (fk / soft) ** 4)
    ex[0] = 0
    p = np.fft.irfft(ex, n)
    p /= np.sqrt(np.mean(p ** 2)) + 1e-12
    g = 10 ** (-3 * (n + s) / sr / t60)
    blocks = int(dur * sr / n) + 3
    out = np.empty((blocks, n))
    last = p[-1]
    for b in range(blocks):
        out[b] = p
        q = np.empty(n)
        q[1:] = p[:-1]
        q[0] = last
        last = p[-1]
        p = g * ((1 - s) * p + s * q)
    y = out.ravel()
    m = int(dur * SR)
    return np.interp(np.arange(m) * os * f / f0, np.arange(len(y)), y)


def double_bass(m, vel, rng, dur=0.6):
    f = float(hz(m))
    d = min(max(dur, 0.18) + 0.12, 1.6)
    y = karplus(f, 1.7, d, rng, 700 + 700 * vel, 0.17, 0.35)
    # wooden body: air and plate resonances, plus a presence lift that lets a
    # phone speaker hear the line through its harmonics
    y = shape(y, lambda q: band(q, 34, 2300, 2) * (0.75 + 0.5 * bell(q, 105, .5) + 0.9 * bell(q, 420, 1.0)))
    k = knock(rng, 150, 1100, 0.02)
    y[:len(k)] += 0.16 * vel * k
    rel = max(0.0, d - 0.13)
    t = np.arange(len(y)) / SR
    y *= np.where(t > rel, np.exp(-(t - rel) / 0.03), 1)
    return edges(y, 0.0025, 0.02)


def pizzicato(m, vel, rng):
    """A desk of three players, never quite together."""
    f = float(hz(m))
    t60 = 0.62 * (f / 300) ** -0.35
    n = int(0.6 * SR)
    y = np.zeros(n + 800)
    for cents, lag in ((0, 0), (rng.uniform(3, 8), rng.integers(60, 260)), (-rng.uniform(3, 8), rng.integers(120, 420))):
        y[lag:lag + n] += karplus(f * 2 ** (cents / 1200), t60, 0.6, rng, 1300 + 900 * vel, 0.21, 0.25)
    y = shape(y, lambda q: band(q, 150, 3000, 2) * (0.6 + 0.8 * bell(q, 290, .4) + 0.7 * bell(q, 520, .5) + 0.4 * bell(q, 1100, .6)))
    return edges(y / 2, 0.0015, 0.05)


def guitar(m, vel, rng, dur=0.16):
    """Arch-top rhythm guitar; the left hand lets go early for the chop."""
    f = float(hz(m))
    d = min(dur + 0.12, 1.2)
    y = karplus(f, 1.3, d, rng, 1500 + 900 * vel, 0.14, 0.45)
    y = shape(y, lambda q: band(q, 110, 4500, 2) * (0.6 + 0.6 * bell(q, 230, .5) + 0.7 * bell(q, 800, .8)))
    t = np.arange(len(y)) / SR
    y *= np.where(t > dur, np.exp(-(t - dur) / 0.022), 1)
    return edges(y, 0.001, 0.02)


# ------------------------------------------------------------------------ winds

class Wind:
    """A monophonic wind player.

    A phrase is one breath: phase runs through slurs, the pitch bends between
    notes, every tongued note dips the air.  `tone(k, f, b, w)` gives the level
    of partial k at frequency f for breath pressure b and mute opening w.
    """
    def __init__(self, tone, partials, attack, release, glide, vib, vib_rate, breath, breath_band,
                 sustain=0.82, scoop=0.25, slur_dip=0.72, power=1.2):
        self.__dict__.update(locals())

    def phrase(self, notes, rng):
        """notes: (start, sounding end, midi, vel, mods), seconds from 0."""
        end = notes[-1][1] + self.release * 3 + 0.02
        n = int(end * SR)
        t = np.arange(n) / SR
        pitch = np.full(n, float(notes[0][2]))
        env, vel, wah, vib = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
        prev_end, prev_lvl = -1.0, 0.0
        for i, (s, e, m, v, mods) in enumerate(notes):
            nxt = notes[i + 1] if i + 1 < len(notes) else None
            a, b = int(s * SR), int((nxt[0] if nxt else end) * SR)
            u = t[a:b] - s
            d = max(e - s, 0.03)
            p = np.full(b - a, float(m))
            slurred = prev_end >= s - 0.004 and prev_lvl > 0
            if slurred and 'g' not in mods:
                p += (notes[i - 1][2] - m) * (1 - smooth(u / self.glide))
            if '*' in mods:                                  # grace note, a semitone below
                p -= 1 - smooth((u - 0.042) / 0.012)
            if 't' in mods:                                  # trill, a whole tone above
                p += 1 + np.tanh(6 * np.sin(2 * np.pi * 11.5 * u - np.pi / 2))
            if '^' in mods:
                p -= 1.7 * np.exp(-u / 0.045)
            elif not slurred:
                p -= self.scoop * np.exp(-u / 0.022)
            if 'v' in mods:                                  # fall off the end
                p -= 6.0 * np.clip((u - 0.45 * d) / (0.75 * d), 0, 1.3) ** 1.7
            if 'u' in mods:                                  # doit: rip upwards
                p += 7.0 * np.clip((u - 0.4 * d) / (0.7 * d), 0, 1.2) ** 1.6
            if nxt and 'g' in nxt[4]:                        # slide into the next note
                p += (nxt[2] - m) * smooth((u - 0.35 * d) / (0.65 * d))
            pitch[a:b] = p
            att = self.attack * (1.25 - 0.5 * v)
            lead = np.where(u < att, prev_lvl * (self.slur_dip if slurred else 0.0)
                            + (1 - prev_lvl * (self.slur_dip if slurred else 0.0)) * smooth(u / att), 1.0)
            body = self.sustain + (1 - self.sustain) * np.exp(-np.maximum(u - att, 0) / 0.09)
            if '<' in mods:
                body = 0.35 + 0.65 * np.clip(u / d, 0, 1) ** 1.3
            lvl = lead * body
            hold = nxt is not None and e >= nxt[0] - 0.004
            if not hold:
                lvl = lvl * np.where(u > d, np.exp(-(u - d) / self.release), 1)
            if '%' in mods:                                  # flutter / growl
                lvl = lvl * (1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * u)))
            env[a:b], vel[a:b] = lvl, v
            prev_end, prev_lvl = (e if hold else -1.0), (float(lvl[-1]) if len(lvl) else 0.0)
            depth = self.vib * (3.0 if '~' in mods else 1.0)
            vib[a:b] = depth * smooth((u - 0.16) / 0.25)
            if 'w' in mods:                                  # plunger opens and closes
                wah[a:b] = np.sin(np.pi * np.clip(u / (d + 0.03), 0, 1) ** 0.75) ** 1.3
            else:
                wah[a:b] = 0.35
        rate = self.vib_rate * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * t + rng.uniform(0, 6)))
        lfo = np.sin(2 * np.pi * np.cumsum(rate) / SR + rng.uniform(0, 6))
        drift = 0.035 * np.sin(2 * np.pi * rng.uniform(.4, 1.1) * t + rng.uniform(0, 6))
        f = hz(pitch + vib * lfo + drift)
        ph = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6)
        # smooth the joins of velocity and mute, then evaluate the tone at 500 Hz
        ker = np.hanning(192)
        ker /= ker.sum()
        vel, wah = np.convolve(vel, ker, 'same'), np.convolve(wah, ker, 'same')
        amp = env ** self.power * vel ** 1.1 * (1 + 0.25 * vib * lfo)
        c = np.arange(0, n + 63, 64)
        ci = np.minimum(c, n - 1)
        fc, bc, wc = f[ci], (env * vel)[ci], wah[ci]
        y = np.zeros(n)
        for k in range(1, self.partials + 1):
            fk = k * fc
            if fk.min() > 0.45 * SR:
                break
            g = self.tone(k, fk, bc, wc) * (fk < 0.45 * SR)
            if g.max() < 1e-4:
                continue
            y += np.interp(np.arange(n), c, g) * np.sin(k * ph)
        y *= amp
        if self.breath:
            lo, hi = self.breath_band
            air = shape(rng.standard_normal(n), lambda q: band(q, lo, hi, 2))
            y += self.breath * air / (np.std(air) + 1e-9) * env ** 0.7 * vel
        return edges(y, 0.002, 0.01)


def _tuba(k, f, b, w):
    a = 0.50 + 0.30 * b
    return a ** (k - 1) * (0.55 + 0.9 * bell(f, 330, 1.1)) / (1 + (f / 1500) ** 4)


def _trombone(k, f, b, w):
    a = 0.62 + 0.30 * b
    fc = 480 + 700 * w
    return a ** (k - 1) * (0.25 + 1.0 * bell(f, fc, 0.75) + 0.3 * bell(f, 1700, 0.5)) / (1 + (f / 3000) ** 4)


def _trumpet(k, f, b, w):
    a = 0.66 + 0.30 * b
    fc = 750 + 850 * w
    mute = 0.24 + 1.0 * bell(f, fc, 0.65) + (0.25 + 0.55 * w) * bell(f, 2300, 0.45)
    return a ** ((k - 1) * 0.8) * mute * (0.55 + 0.75 * w) / (1 + (f / 4200) ** 6)


def _clarinet(k, f, b, w):
    odd = 1.0 if k % 2 else min(0.6, 0.05 + 0.05 * k)
    a = 0.74 + 0.2 * b
    return odd * a ** ((k - 1) * 0.85) / k ** 0.65 / (1 + (f / 3600) ** 4)


def _whistle(k, f, b, w):
    return {1: 1.0, 2: 0.07 + 0.05 * b, 3: 0.03}[k]


TUBA = Wind(_tuba, 24, 0.030, 0.030, 0.030, 0.05, 4.5, 0.010, (150, 900), scoop=0.45, slur_dip=.8)
TROMBONE = Wind(_trombone, 26, 0.028, 0.035, 0.070, 0.16, 5.2, 0.008, (400, 2000), scoop=0.5, slur_dip=.8)
TRUMPET = Wind(_trumpet, 18, 0.018, 0.024, 0.022, 0.13, 5.6, 0.008, (600, 2600), scoop=0.4)
CLARINET = Wind(_clarinet, 21, 0.028, 0.030, 0.020, 0.07, 5.0, 0.014, (500, 2600), sustain=.9, scoop=0.15)
WHISTLE = Wind(_whistle, 3, 0.040, 0.040, 0.050, 0.22, 5.4, 0.030, (900, 2600), sustain=.93, scoop=0.5, power=1.0)


def slide_whistle(m0, m1, dur, vel, rng, curve=1.0, wobble=0.25):
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / dur, 0, 1)
    p = m0 + (m1 - m0) * smooth(u ** curve) + wobble * np.sin(2 * np.pi * 7 * t) * u
    ph = 2 * np.pi * np.cumsum(hz(p)) / SR
    env = smooth(t / 0.03) * smooth((dur + 0.06 - t) / 0.07) * (0.75 + 0.25 * u)
    air = shape(rng.standard_normal(n), lambda q: band(q, 700, 2600, 2))
    y = np.sin(ph) + 0.10 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph) + 0.05 * air / np.std(air)
    return edges(y * env * vel, 0.003, 0.02)


def concertina(m, dur, vel, rng):
    """Two reeds a few cents apart, bellows swell."""
    f = float(hz(m))
    n = int((dur + 0.15) * SR)
    t = np.arange(n) / SR
    env = smooth(t / 0.07) * np.where(t > dur, np.exp(-(t - dur) / 0.035), 1) * (0.85 + 0.15 * np.sin(np.pi * np.clip(t / dur, 0, 1)))
    y = np.zeros(n)
    for c in (-4.5, 4.5):
        ph = 2 * np.pi * f * 2 ** (c / 1200) * t + rng.uniform(0, 6)
        for k in range(1, 15):
            if k * f < 5000:
                g = k ** -0.7 / (1 + (k * f / 1300) ** 3) * (0.5 + bell(k * f, 700, 1.0))
                y += g * np.sin(k * ph + 0.7 * k * k)
    return edges(y * env * vel, 0.004, 0.02)


# ------------------------------------------------------------------- percussion

def _noise(n, rng, lo, hi, order=2):
    x = shape(rng.standard_normal(n), lambda f: band(f, lo, hi, order))
    return x / (np.std(x) + 1e-9)


def _t(d):
    return np.arange(int(d * SR)) / SR


def kick(vel, rng):
    t = _t(0.28)
    f = 58 + 75 * np.exp(-t / 0.022)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.075)
    x = np.tanh(2.2 * x) * 0.8                                 # felt beater: odd harmonics for small speakers
    x += 0.10 * _noise(len(t), rng, 200, 1500) * np.exp(-t / 0.007)
    return edges(x * vel, 0.0015, 0.03)


def snare(vel, rng, wires=1.0, length=0.075):
    t = _t(0.30)
    x = 0.55 * np.sin(2 * np.pi * (188 + 30 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.045)
    x += 0.35 * np.sin(2 * np.pi * 332 * t + 1) * np.exp(-t / 0.030)
    w = shape(rng.standard_normal(len(t)), lambda f: band(f, 700, 7500, 2) * (1 - 0.6 * bell(f, 3300, .7)))
    x += 0.32 * wires * w / np.std(w) * np.exp(-t / (length * (0.6 + 0.6 * vel)))
    return edges(x * vel, 0.0006, 0.03)


def snare_roll(dur, v0, v1, rng):
    """Buzzed double strokes that thicken as they get louder."""
    n = int((dur + 0.3) * SR)
    y, t, hand = np.zeros(n + 100), 0.0, 0
    while t < dur - 0.01:
        v = v0 + (v1 - v0) * (t / dur) ** 1.4
        s = snare(v * (1.0 if hand % 2 else 0.86) * rng.uniform(.9, 1.1), rng, 0.8, 0.05)
        a = int(t * SR)
        m = min(len(s), len(y) - a)
        y[a:a + m] += 0.7 * s[:m]
        t += 0.047 * rng.uniform(0.93, 1.07)
        hand += 1
    return y


def brush_tap(vel, rng):
    t = _t(0.22)
    x = 0.45 * _noise(len(t), rng, 450, 6500, 1) * (np.exp(-t / 0.030) + 0.35 * np.exp(-((t - 0.018) / 0.012) ** 2))
    x += 0.35 * np.sin(2 * np.pi * 196 * t) * np.exp(-t / 0.035)
    return edges(x * vel, 0.0012, 0.03)


def brush_swish(dur, vel, rng):
    t = _t(dur + 0.04)
    x = _noise(len(t), rng, 700, 7000, 1)
    x *= np.sin(np.pi * np.clip(t / dur, 0, 1) ** 0.7) ** 1.6 * (1 + 0.18 * np.sin(2 * np.pi * 19 * t))
    return edges(0.30 * x * vel, 0.01, 0.03)


def hat(vel, rng, open_=0.022):
    t = _t(0.02 + 6 * open_)
    x = _noise(len(t), rng, 6200, 12500, 3)
    return edges(0.35 * x * np.exp(-t / open_) * vel, 0.0008, 0.01)


def cymbal(vel, rng, t60=1.3):
    t = _t(t60)
    x = _noise(len(t), rng, 5200, 12500, 2) * np.exp(-t / (t60 / 5.5))
    for f in rng.uniform(420, 3000, 14):
        x += 0.10 * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / (t60 / 9))
    return edges(0.3 * x * vel, 0.002, 0.15)


def finger_snap(vel, rng):
    t = _t(0.12)
    f = rng.uniform(1550, 1750)
    x = 0.9 * _noise(len(t), rng, f * .75, f * 1.25, 3) * np.exp(-t / 0.011)
    x += 0.5 * np.sin(2 * np.pi * f * 0.62 * t) * np.exp(-t / 0.012)
    return edges(x * vel, 0.0008, 0.02)


def hand_clap(vel, rng):
    t = _t(0.20)
    x = np.zeros(len(t))
    for d in (0, rng.uniform(.007, .011), rng.uniform(.015, .021), rng.uniform(.022, .030)):
        u = t - d
        x += np.where(u > 0, np.exp(-np.maximum(u, 0) / 0.006), 0) * rng.uniform(.7, 1)
    x += 0.45 * np.where(t > .024, np.exp(-(t - .024) / 0.035), 0)
    return edges(0.6 * x * _noise(len(t), rng, 700, 2000, 2) * vel, 0.001, 0.03)


# ------------------------------------------------------------------------- room

def room(seconds, rng):
    """Stereo impulse response of a small wooden theatre pit."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for lo, hi, t60 in ((120, 400, .75), (400, 1200, .68), (1200, 3000, .50), (3000, 8000, .24)):
        for ch in range(2):
            ir[ch] += shape(rng.standard_normal(n), lambda f: band(f, lo, hi, 2)) * np.exp(-6.91 * t / t60)
    ir *= smooth((t - 0.008) / 0.02)
    for d, g in ((.011, .9), (.017, -.7), (.023, .6), (.031, -.45), (.041, .35)):
        for ch in range(2):
            ir[ch, int((d + rng.uniform(-.002, .002)) * SR)] += g * 6 * np.std(ir)
    ir = np.stack([shape(c, lambda f: band(f, 170, 5500, 2)) for c in ir])
    ir *= smooth((seconds - t) / 0.1)
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))

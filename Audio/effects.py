"""All sound effects of Cuven Hamburger. `python3 Audio/effects.py` writes App/Sounds/*.wav;
names after the command render only those. See README-effects.md."""
import sys
import zlib
from pathlib import Path

import numpy as np

from synth import *

OUT = Path(__file__).resolve().parent.parent / "App" / "Sounds"
SOUNDS = {}

# The score is in F, B flat and C major. The five notes F G A C D belong to all three keys, so tuned
# effects keep to them and fit whatever is playing. Exceptions: the horn (C and G, it opens the last
# thirty seconds, in C) and count_go (B flat major, the key of the match that starts there).
TONIC = 349.23                                  # F4


def note(semitones):
    return TONIC * 2 ** (semitones / 12)


def sound(name, loud, wet=0.12, loop=False, end=0.02, tail=0.12):
    """Register a maker. loud: LUFS of the loudest 0.2 s. A name with n variants, 'pick_0..2',
    calls the maker with 0, 1, 2. loop: the maker returns a ring and gets no fades."""
    def register(make):
        if ".." in name:
            stem, last = name.split("..")
            for i in range(int(stem[-1]), int(last) + 1):
                target = loud[i] if isinstance(loud, (list, tuple)) else loud
                SOUNDS[stem[:-1] + str(i)] = (make, (i,), target, wet, loop, end, tail)
        else:
            SOUNDS[name] = (make, (), loud, wet, loop, end, tail)
        return make
    return register


def render(name):
    make, args, loud, wet, loop, end, tail = SOUNDS[name]
    x = make(*args)
    if loop:
        x = room(x, wet, circular=True)
        return level(x - x.mean(), loud, circular=True)
    n = len(x)
    x = room(x, wet)[:n + samples(tail)]
    x = filt(x, ("hp", 60), ("peak", 3300, 0.8, -2.0))     # no DC; a little less of the harsh region
    x = fade(x, 0.0008, max(end, tail * 0.8))
    return fade(level(x, loud), 0.0004, 0.004)


# ================================================================ interface

@sound("ui_tap", -25, 0.06, tail=0.05)
def ui_tap():
    return wood(690, 0.07, 0.045, 0.35, 21) + 0.35 * thump(330, 220, 0.07, 0.01, 1.5, 0.05)


@sound("ui_back", -25, 0.06, tail=0.05)
def ui_back():
    return mix(0.14, (wood(610, 0.07, 0.045, 0.3, 22), 0, 0.7), (wood(430, 0.09, 0.06, 0.3, 23), 0.055, 1))


@sound("ui_toggle", -25, 0.06, tail=0.05)
def ui_toggle():
    return mix(0.12, (wood(930, 0.05, 0.022, 0.8, 24), 0, 0.55), (wood(560, 0.08, 0.045, 0.6, 25), 0.042, 1))


@sound("ui_key", -25, 0.06, tail=0.05)
def ui_key():
    # a fat typewriter key: the lever, then the pad it lands on
    x = mix(0.13, (wood(1250, 0.03, 0.014, 0.9, 26), 0, 0.3), (wood(520, 0.1, 0.055, 0.35, 27), 0.016, 1),
            (thump(260, 180, 0.08, 0.012, 2, 0.06), 0.016, 0.5))
    return x


@sound("ui_error", -22)
def ui_error():
    def knock(f, s):
        return wood(f, 0.16, 0.10, 0.12, s) + 0.5 * thump(f * 1.1, f * 0.8, 0.16, 0.02, 2.2, 0.10)
    return mix(0.36, (knock(note(3), 28), 0, 1), (knock(note(0), 29), 0.145, 0.95))


@sound("ui_join", -20, 0.2, tail=0.25)
def ui_join():
    a, b = note(9), note(14)
    return mix(0.95, (mallet(a, 0.5), 0, 0.8), (mallet(b, 0.75), 0.13, 1.0),
               (ding(a * 2, 0.5, 0.4, 0.2), 0, 0.10), (ding(b * 2, 0.8, 0.7, 0.2), 0.13, 0.16))


@sound("ui_stamp", -18, 0.12)
def ui_stamp():
    rubber = harmonics(glide(0.10, (0, 240), (0.10, 420)), formants((700, 0.6, 1), tilt=0.8), 10) * swell(0.10, 0.04)
    return mix(0.40, (smack(0.2, 850, 0.9, 0.13, 31), 0, 1.3), (thump(340, 165, 0.16, 0.02, 3.5, 0.08), 0, 0.45),
               (wood(280, 0.2, 0.11, 0.6, 32), 0.002, 0.5), (crackle(0.16, 700, 1200, 3800, 33) * decay(0.16, 0.12), 0.01, 0.05),
               (rubber, 0.13, 0.10), (wood(480, 0.1, 0.05, 0.5, 34), 0.215, 0.14))


@sound("ui_page", -26, 0.08)
def ui_page():
    d = 0.38
    env = curve(d, (0, 0), (0.09, 0.55), (0.17, 0.35), (0.25, 1), (0.30, 0.5), (0.38, 0))
    air = band_noise(d, glide(d, (0, 1100), (0.2, 2400), (0.27, 3000), (0.38, 1300)), 0.75, 35, 512)
    flutter = 1 + 0.5 * drift(d, 70, 36)
    x = air * env * flutter + crackle(d, 500 * env, 1500, 5200, 37, ring=0.002) * 0.06 * env
    return x + mix(d, (smack(0.08, 900, 0.8, 0.05, 38), 0.27, 0.45))


@sound("ui_whoosh", -20, 0.12)
def ui_whoosh():
    d = 1.0
    env = swell(d, 0.42, 1.3, 0.9)
    body = band_noise(d, glide(d, (0, 280), (0.42, 1250), (1.0, 420)), 1.1, 41) * env
    foam = band_noise(d, 4200, 0.7, 42, 512) * swell(d, 0.52, 2.5, 1.0) * (1 + 0.3 * drift(d, 40, 43)) * 0.8
    return body + foam + bubbles(d, 130 * swell(d, 0.6, 1, 0.8), 380, 1900, 44) * 0.75


# ================================================================ kitchen

def frying(d, seed, wrap=True, pops=1.0):
    """Fat on a hot iron: steady steam hiss, thousands of tiny pops, a few fat ones, and the low
    bubbling under the meat. Steam noise is broad; measured pans fall off below 1 kHz and above 9."""
    hiss = sculpt(white(d, seed), lambda f, t: (0.30 * hump(f, 1100, 1.1) + 0.55 * hump(f, 6200, 0.75)
                                               + 0.20 * hump(f, 2600, 0.9)), 1024, wrap)
    hiss *= 1 + 0.16 * drift(d, 9, seed + 1, wrap) + 0.14 * drift(d, 30, seed + 2, wrap)
    boil = band_noise(d, 430, 0.8, seed + 3, circular=wrap) * (1 + 0.6 * drift(d, 24, seed + 4, wrap)) * 0.42
    fine = crackle(d, 420 * pops, 1800, 8500, seed + 5, wrap, 0.7, 0.0016)
    fat = crackle(d, 11 * pops, 700, 3000, seed + 6, wrap, 0.7, 0.0045)
    hiss = filt(hiss, ("lp", 11000), circular=wrap)
    return hiss * 0.62 + boil + fine * 0.17 + fat * 0.42


@sound("sizzle_loop", -30, 0.05, loop=True)
def sizzle_loop():
    return frying(4.0, 100)


@sound("sizzle_start", -21, 0.08)
def sizzle_start():
    d = 1.5
    x = frying(d, 110, False, 1.5) * curve(d, (0, 0), (0.012, 0.5), (0.07, 1.5), (0.25, 1.0), (0.7, 0.45), (1.5, 0.0))
    burst = band_noise(d, glide(d, (0, 1500), (0.08, 4200), (0.5, 2600), (1.5, 2600)), 1.0, 111, 512) * decay(d, 0.75, 0.05)
    return x + burst * 0.4 + mix(d, (smack(0.15, 620, 0.9, 0.09, 112), 0, 1.0), (thump(230, 130, 0.14, 0.02, 2.5, 0.1), 0, 0.6))


@sound("press_0..1", -19, 0.08)
def press(i):
    d = 0.75
    hiss = frying(d, 120 + 10 * i, False, 2.0) * curve(d, (0, 0), (0.03, 0.3), (0.10 + 0.03 * i, 1.35), (0.28, 0.8), (0.75, 0))
    squash = band_noise(d, glide(d, (0, 520), (0.12, 950 - 150 * i), (0.75, 500)), 0.7, 125 + i, 512) * decay(d, 0.22, 0.03)
    iron = modes([590 - 40 * i, 1430, 2310, 3170], [1, 0.6, 0.35, 0.15], [0.16, 0.11, 0.08, 0.05], 0.25, seed=126)
    return hiss + squash * 1.1 + mix(d, (thump(260, 135 + 10 * i, 0.14, 0.02, 3, 0.09), 0, 0.55), (iron, 0.004, 0.18))


@sound("flip_0..1", -18, 0.12)
def flip(i):
    d = 0.78
    scrape_env = swell(0.13, 0.08, 0.7, 0.5)
    scrape = (band_noise(0.13, glide(0.13, (0, 1500), (0.13, 2900 + 300 * i)), 0.55, 130 + i, 256) * 0.9
              + creak(0.13, 210 + 30 * i, [(1320, 1, 0.03), (2150, 0.6, 0.02), (3300, 0.25, 0.015)], 132 + i) * 0.5) * scrape_env
    air = glide(0.27, (0, 560 + 60 * i), (0.13, 1180 + 120 * i), (0.27, 760))
    toss = whistle(air, 0.09, 134 + i) * swell(0.27, 0.12, 0.7, 0.7)
    fall = mix(0.3, (smack(0.2, 900 - 120 * i, 1.0, 0.10, 136 + i), 0, 1.3), (thump(300 - 25 * i, 140, 0.16, 0.018, 3, 0.09), 0, 0.7),
               (frying(0.3, 138 + i, False, 2) * decay(0.3, 0.30, 0.03), 0, 0.55))
    edge = modes([1180, 2050, 3240], [1, 0.45, 0.15], [0.055, 0.035, 0.02], 0.09, 0.0005, 145 + i)                          # the spatula meets the plate
    return mix(d, (edge, 0, 0.30), (scrape, 0, 0.9), (toss, 0.115, 0.26), (fall, 0.415, 0.8))


@sound("cue_flip", -21, 0.18, tail=0.2)
def cue_flip():
    return ding(note(19), 0.55, 0.5, 0.35, 140) + 0.4 * mallet(note(7), 0.55)


@sound("ting_0..2", -23, 0.22, tail=0.16)
def ting(i):
    """A flip exactly on the star: a fingernail on a thin glass, with a tiny note in front of it that makes it smile."""
    top = [21, 24, 26][i]                      # D6 F6 G6: at home in the music of the match and above cue_flip
    f = note(top)
    glass = modes([f, f * 2.32, f * 4.25, f * 6.63], [1, 0.30, 0.16, 0.06], [0.20, 0.12, 0.07, 0.04], 0.30, 0.001, 1420 + i)
    return mix(0.36, (ding(note(top - 5), 0.12, 0.10, 0.2, 1424 + i), 0, 0.35), (glass, 0.042, 1), (band_noise(0.03, 5200, 0.7, 1428 + i, 128) * decay(0.03, 0.01, 0.0005), 0.042, 0.10))


@sound("cue_done", -20, 0.18, tail=0.25)
def cue_done():
    return mix(0.8, (ding(note(19), 0.3, 0.35, 0.55, 141), 0, 0.75), (ding(note(24), 0.7, 0.6, 0.6, 142), 0.115, 1),
               (mallet(note(7), 0.3), 0, 0.3), (mallet(note(12), 0.5), 0.115, 0.4))


def sad_horn(points, d, seed, vib=0.02):
    """Muted trombone: harmonics under a cup mute, opening and closing like a hand over the bell."""
    f = glide(d, *points) * (1 + vib * np.sin(TAU * 6.2 * clock(d)) * np.clip(clock(d) / d * 1.6, 0, 1))
    env = curve(d, (0, 0), (0.035, 1), (d * 0.6, 0.8), (d, 0))
    mouth = curve(d, (0, 0.2), (0.08, 1), (d * 0.5, 0.7), (d, 0.1))

    def lev(fh, k):
        return (hump(fh, 520, 0.7) + (0.15 + mouth) * 0.8 * hump(fh, 1150, 0.55) + 0.1 * mouth * hump(fh, 2300, 0.4)) / k ** 0.5
    return harmonics(f, lev, 24, seed) * env


@sound("burn", -20, 0.12)
def burn():
    d = 1.15
    hiss = frying(d, 150, False, 0.6) * curve(d, (0, 0), (0.05, 1), (0.4, 0.5), (1.15, 0))
    puff = band_noise(d, glide(d, (0, 1700), (1.15, 380)), 0.9, 151) * curve(d, (0, 0), (0.04, 1), (1.15, 0), power=1.0)
    horn = sad_horn([(0, note(0)), (0.16, note(-0.2)), (0.85, note(-6.5))], 0.85, 152, 0.035)
    return hiss * 0.9 + puff * 0.8 + mix(d, (unit(horn), 0.16, 0.42))


@sound("pick_0..2", -22, 0.08, tail=0.06)
def pick(i):
    # lips-like pop: a small cavity opens, so the pitch jumps up; then the straw rustles
    f = [330, 390, 290][i]
    pop = tone(glide(0.085, (0, f), (0.03, f * 1.9), (0.085, f * 2.35))) * decay(0.085, 0.085, 0.004)
    straw = crackle(0.14, 900, 1300, 4200, 160 + i, ring=0.002) * swell(0.14, 0.04)
    return mix(0.18, (np.tanh(1.6 * pop), 0.012, 0.9), (straw, 0.0, 0.055),
               (smack(0.05, 700, 0.8, 0.03, 163 + i), 0.0, 0.35))


@sound("crane_loop", -33, 0.10, loop=True)
def crane_loop():
    d = 1.5
    x = np.zeros(samples(d))
    r = rng(170)
    for k in range(6):                          # pawl over six teeth: a click and its smaller rebound
        at = k * d / 6 + r.uniform(-0.006, 0.006)
        w = wood([600, 545, 625, 560, 590, 530][k], 0.12, 0.05, 0.45, 171 + k)
        place(x, w, at + 0.02, 0.8 + 0.2 * r.uniform(), True)
        place(x, w, at + 0.052, 0.28, True)
    rate = 46 + 17 * np.sin(TAU * clock(d) / d) + 6 * np.sin(TAU * 3 * clock(d) / d + 1)
    rope = creak(d, rate, [(410, 1, 0.03), (770, 0.8, 0.022), (1240, 0.35, 0.015)], 178, True)
    pull = 0.25 + 0.75 * (0.5 - 0.5 * np.cos(TAU * 2 * clock(d) / d)) ** 1.5
    return x + rope * pull * 0.30 + band_noise(d, 420, 0.8, 179, circular=True) * 0.05


@sound("drop_leaf", -24, 0.08)
def drop_leaf():
    d = 0.26
    env = curve(d, (0, 0), (0.008, 1), (0.05, 0.45), (0.075, 0.8), (0.26, 0))
    crunch = crackle(d, 1500 * env, 1000, 4600, 181, heavy=0.9, ring=0.003) * env
    return crunch * 0.3 + band_noise(d, 1900, 0.9, 182, 256) * env * 0.42 + mix(d, (thump(300, 200, 0.08, 0.02, 1.5, 0.07), 0.004, 0.35))


@sound("drop_wet", -21, 0.08)
def drop_wet():
    d = 0.32
    x = mix(d, (smack(0.2, 1050, 0.75, 0.10, 183), 0, 1.0), (thump(270, 150, 0.14, 0.02, 2.5, 0.1), 0, 0.7),
            (bubble(420, 1.4, slow=0.8), 0.035, 0.55), (bubble(640, 1.6), 0.085, 0.35), (bubble(890, 1.2), 0.13, 0.2))
    return x + band_noise(d, glide(d, (0, 1700), (0.32, 700)), 0.5, 184, 256) * swell(d, 0.05, 1, 1.8) * 0.35


@sound("drop_soft", -22, 0.08)
def drop_soft():
    d = 0.24
    return (thump(430, 235, d, 0.03, 2.4, 0.11) * 0.55 + unit(band_noise(d, 680, 0.7, 185, 512) * decay(d, 0.15, 0.006)) * 0.9
            + band_noise(d, 1600, 0.6, 186, 256) * decay(d, 0.09, 0.01) * 0.5)


@sound("drop_meat", -19, 0.08)
def drop_meat():
    d = 0.34
    return mix(d, (smack(0.24, 700, 0.9, 0.15, 187), 0, 1.2), (thump(330, 150, 0.18, 0.025, 3.5, 0.10), 0, 0.5),
               (smack(0.1, 1300, 0.6, 0.05, 188), 0.028, 0.4), (bubble(330, 1.2), 0.04, 0.3))


@sound("squirt", -20, 0.08)
def squirt():
    # a soft bottle: air and sauce take turns at the nozzle, first fast, then the last flabby drops
    d = 0.52
    rate = glide(d, (0, 78), (0.25, 60), (0.40, 34), (0.52, 24))
    ph = np.cumsum(rate) / SR % 1
    flap = np.clip(1 - ph * 1.6, 0, 1) ** 1.3 * np.minimum(1, ph / 0.05)
    env = curve(d, (0, 0), (0.02, 1), (0.28, 0.8), (0.42, 0.5), (0.52, 0))
    f = glide(d, (0, 480), (0.10, 760), (0.30, 640), (0.52, 340))
    wet = band_noise(d, f * 1.9, 0.38, 190, 256) + 0.8 * band_noise(d, f * 4.1, 0.35, 191, 256)
    lips = harmonics(rate * 2, lambda fh, k: hump(fh, f, 0.35) + 0.4 * hump(fh, f * 2.6, 0.3), 40, 192)
    return (wet * (0.25 + 0.75 * flap) * 1.0 + 0.35 * lips) * env * (1 + 0.2 * drift(d, 40, 193))


@sound("land_0..4", -18, 0.20, tail=0.35)
def land(i):
    """Five steps up: G4 A4 C5 D5 F5, so that the fifth in a row comes home."""
    f = note([2, 4, 7, 9, 12][i])
    d = 0.85
    x = mallet(f, d) + 0.22 * mallet(f * 2, d, 1.2)
    r = rng(200 + i)
    ring = [note(12 + s) for s in (7, 12, 16, 19, 24)]
    for k in range(3 + i):                      # sparkle: more grains on every step
        g = ring[r.integers(0, len(ring))]
        place(x, ding(g, 0.35, 0.28, 0.25, 205 + k), 0.03 + 0.045 * k + r.uniform(0, 0.012), 0.14 * 0.88 ** k)
    return x + mix(d, (thump(230, 160, 0.10, 0.02, 2, 0.08), 0, 0.35))


@sound("wobble", -20, 0.12)
def wobble():
    # a steel ruler on a table edge: pitch swings around a note, faster and smaller as it dies
    d = 0.95
    swing = np.sin(TAU * np.cumsum(glide(d, (0, 7.5), (0.95, 15))) / SR)
    f = 205 * 2 ** (curve(d, (0, 0.55), (0.6, 0.22), (0.95, 0.05)) * swing + curve(d, (0, 0), (0.95, 0.35)))
    body = harmonics(f, formants((480, 0.7, 1), (1050, 0.5, 0.55), (1900, 0.4, 0.15), tilt=0.45), 24, 210)
    env = decay(d, 1.0, 0.004) * (0.72 + 0.28 * swing)
    return body * env + mix(d, (wood(420, 0.1, 0.05, 0.4, 211), 0, 0.7))


@sound("slip", -20, 0.10)
def slip():
    d = 0.62
    f = glide(0.26, (0, 980), (0.26, 390))
    skid = harmonics(f, formants((900, 0.7, 1), (1900, 0.4, 0.3), tilt=0.9), 12, 212) * (1 + 0.35 * drift(0.26, 45, 213)) * swell(0.26, 0.07, 0.6, 0.6)
    return mix(d, (unit(skid), 0, 0.5), (band_noise(0.26, f * 1.6, 0.5, 214, 512) * swell(0.26, 0.1), 0, 0.35),
               (smack(0.2, 640, 0.8, 0.13, 215), 0.245, 1.0), (thump(260, 130, 0.18, 0.03, 3, 0.10), 0.245, 0.6),
               (bubble(300, 0.8), 0.30, 0.4), (smack(0.12, 520, 0.7, 0.07, 216), 0.40, 0.45), (thump(180, 120, 0.1, 0.02, 2, 0.08), 0.40, 0.4))


@sound("undo", -23, 0.06, tail=0.05)
def undo():
    d = 0.24
    suck = band_noise(d, glide(d, (0, 500), (0.17, 1700), (0.24, 1500)), 0.6, 217, 512) * curve(d, (0, 0), (0.17, 1), (0.185, 0), (0.24, 0), power=2)
    lift = tone(glide(0.19, (0, 700), (0.19, 330))) * curve(0.19, (0, 0), (0.17, 1), (0.19, 0), power=1.7)
    return suck * 0.8 + mix(d, (lift, 0, 0.55), (wood(620, 0.05, 0.022, 0.4, 219), 0, 0.42), (wood(470, 0.05, 0.03, 0.4, 218), 0.18, 0.6))


def ship_bell(f, d, t60, seed, bright=1.0):
    """Cast bronze: hum, prime, minor third, fifth, nominal and the partials above, each split in
    two by the slight unevenness of the casting, which gives the slow beat of a real bell."""
    parts = [(0.5, 0.35, 1.0), (1.0, 0.75, 0.75), (1.19, 0.60, 0.62), (1.51, 0.22, 0.45), (2.0, 1.0, 0.60), (2.52, 0.28 * bright, 0.36),
             (2.66, 0.25 * bright, 0.32), (3.01, 0.38 * bright, 0.30), (4.17, 0.30 * bright, 0.20), (5.43, 0.18 * bright, 0.14), (6.8, 0.09 * bright, 0.09)]
    fs, am, ts = [], [], []
    for k, (q, a, s) in enumerate(parts):
        for side, share in ((-1, 0.58), (1, 0.42)):
            fs.append(f * q * (1 + side * 0.0011 * (1 + 0.3 * k % 1)))
            am.append(a * share)
            ts.append(s * t60)
    return modes(fs, am, ts, d, 0.0008, seed) + band_noise(d, 2300, 0.7, seed + 1, 256) * decay(d, 0.02, 0.0005) * 0.25


@sound("bell", -15, 0.16, end=0.25, tail=0.0)
def bell():
    # ship's bells are struck in pairs
    f = note(9)
    return mix(1.6, (ship_bell(f, 1.6, 1.9, 220), 0, 0.72), (ship_bell(f, 1.36, 2.1, 222), 0.235, 1.0))


@sound("bell_dull", -20, 0.10)
def bell_dull():
    # the same bell with a hand on it: the high partials choke at once, wood and wool take the blow
    f = note(9) * 0.94
    return mix(0.45, (ship_bell(f, 0.45, 0.20, 224, 0.25), 0, 0.7), (thump(260, 170, 0.18, 0.02, 2.5, 0.12), 0, 0.8),
               (band_noise(0.2, 520, 0.7, 225, 256) * decay(0.2, 0.09), 0, 0.7), (wood(300, 0.12, 0.08, 0.2, 226), 0.13, 0.35))


@sound("ticket", -23, 0.08)
def ticket():
    d = 0.30
    env = curve(d, (0, 0), (0.03, 0.4), (0.14, 1), (0.17, 0.15), (0.30, 0))
    rip = band_noise(d, glide(d, (0, 1200), (0.14, 3100), (0.30, 1900)), 0.6, 230, 256) * env * (1 + 0.5 * drift(d, 110, 231))
    return rip * 0.8 + mix(d, (crackle(0.14, 700, 1300, 4000, 232, ring=0.002), 0, 0.05), (wood(840, 0.08, 0.035, 0.7, 233), 0.145, 0.9),
                           (wood(1010, 0.05, 0.02, 0.6, 234), 0.185, 0.3))


@sound("plate", -22, 0.12)
def plate():
    def china(f, dur, s):
        return modes([f, f * 1.53, f * 2.35, f * 3.62, f * 5.1], [1, 0.75, 0.5, 0.22, 0.10], [0.20, 0.16, 0.10, 0.06, 0.04], dur, 0.0006, s)
    x = mix(0.42, (china(1040, 0.3, 235), 0, 0.8), (china(1065, 0.25, 236), 0.075, 0.38), (china(1050, 0.2, 237), 0.125, 0.2),
            (china(1070, 0.2, 238), 0.16, 0.10))
    return x + mix(0.42, (wood(290, 0.15, 0.09, 0.2, 239), 0, 0.8), (wood(310, 0.12, 0.07, 0.2, 240), 0.075, 0.3))


# ================================================================ match

def surf(d, colour, env, foam_env, seed, bub=70, low=300, high=1500):
    """A wave: broad noise with moving colour, foam that hisses later, bubbles, slow lumps."""
    env, foam_env = env ** 1.3, np.maximum(foam_env, 0) ** 1.7       # water dies away, it does not stop
    lumps = 1 + 0.28 * drift(d, 11, seed)
    body = band_noise(d, colour, 1.05, seed + 1) * env * lumps
    under = band_noise(d, 270, 0.6, seed + 2) * env ** 1.3 * 0.55
    foam = (band_noise(d, 4600, 0.8, seed + 3, 512) * (1 + 0.35 * drift(d, 45, seed + 4)) * 0.5
            + crackle(d, 900 * foam_env, 2200, 6500, seed + 5, ring=0.0015) * 0.05) * foam_env
    return body + under + foam * 1.25 + bubbles(d, bub * env, low, high, seed + 6) * 0.65


@sound("tide_0..2", [-21, -19, -17], 0.12)
def tide(i):
    """Rolls away: starts here, then the air takes the treble first and it sinks into the distance."""
    d = [1.1, 1.6, 2.3][i]
    top = [1300, 1200, 1100][i]
    env = curve(d, (0, 0), (0.09 + 0.05 * i, 1), (d * 0.35, 0.62), (d * 0.7, 0.2), (d, 0))
    foam = curve(d, (0, 0), (0.14 + 0.06 * i, 0.9), (d * 0.45, 0.25), (d * 0.8, 0.0), (d, 0))
    x = surf(d, glide(d, (0, top * 0.6), (0.12 + 0.05 * i, top), (d, 300)), env, foam, 300 + 10 * i, 60 + 25 * i, 380 - 60 * i, 1600)
    push = thump(210 - 25 * i, 105 - 10 * i, 0.35 + 0.1 * i, 0.06, 3, 0.3 + 0.1 * i)
    return x + mix(d, (push, 0.02, 0.22 + 0.10 * i))


@sound("tide_back_0..1", [-20, -18], 0.12)
def tide_back(i):
    """Rolls in: far and dull first, bright at the end, then slaps the piles of the pier."""
    d = [1.45, 2.0][i]
    hit = d * 0.72
    env = curve(d, (0, 0), (hit * 0.6, 0.30), (hit, 1), (hit + 0.12, 0.55), (d, 0))
    foam = curve(d, (0, 0), (hit * 0.7, 0.05), (hit + 0.05, 1), (d, 0))
    x = surf(d, glide(d, (0, 300), (hit * 0.7, 520), (hit, 1350), (d, 600)), env, foam, 340 + 10 * i, 75, 320, 1500)
    return x + mix(d, (thump(220 - 30 * i, 100, 0.3, 0.04, 3, 0.18), hit - 0.02, 0.25 + 0.08 * i), (smack(0.3, 700, 0.8, 0.25, 348, 0.01, edge=0.2), hit - 0.01, 0.45), (wood(250, 0.2, 0.12, 0.2, 349), hit + 0.03, 0.2))


def brass(f, d, seed, gain=1.0, fall=0.0):
    """Small cheerful cornet with a cup mute, tongue on the front, light vibrato on long notes."""
    t = clock(d)
    pitch = f * (1 - 0.035 * np.exp(-t / 0.018)) * (1 + 0.007 * np.sin(TAU * 5.6 * t) * np.clip((t - 0.15) / 0.2, 0, 1))
    pitch = pitch * 2 ** (-fall / 12 * np.clip((t - d * 0.35) / (d * 0.65), 0, 1) ** 1.4)
    env = curve(d, (0, 0), (0.022, 1), (0.09, 0.75), (max(0.1, d - 0.07), 0.62), (d, 0))
    lev = formants((700, 0.8, 1), (1250, 0.55, 0.9), (2200, 0.45, 0.22), tilt=0.55, floor=0.01)
    dull = 0.9 + 0.5 * (1 - env)
    return harmonics(pitch, lambda fh, k: lev(fh, k) * np.exp(-fh * dull / 3200), 20, seed) * env * gain


def chime(notes, at, d, soft=1.0):
    x = np.zeros(samples(d))
    for k, (s, a) in enumerate(zip(notes, at)):
        place(x, mallet(note(s), min(0.8, d - a), soft, 350 + k), a, 1)
    return x


@sound("lead_up", -17, 0.18, tail=0.25)
def lead_up():
    # short, long, short, long: hops over the third and lands on the sixth
    at = [0, 0.15, 0.33, 0.44]
    ns = [0, 7, 4, 9]
    x = chime([n + 12 for n in ns], at, 1.0) * 0.45
    for n, a, l in zip(ns, at, [0.12, 0.15, 0.09, 0.42]):
        place(x, brass(note(n), l, 360 + n), a, 0.40)
        place(x, brass(note({0: -5, 7: 4, 4: 0, 9: 4}[n]), l, 370 + n), a, 0.20)
    return x + mix(1.0, (ding(note(21), 0.5, 0.45, 0.3), 0.44, 0.16), (thump(200, 130, 0.12, 0.02, 2.5, 0.1), 0.44, 0.5))


@sound("lead_down", -19, 0.16, tail=0.2)
def lead_down():
    # two short steps and one long note that loses its footing
    x = mix(1.0, (unit(brass(note(4), 0.12, 375)), 0, 0.6), (unit(brass(note(3), 0.12, 376)), 0.17, 0.6),
            (unit(sad_horn([(0, note(0)), (0.2, note(-0.1)), (0.62, note(-5))], 0.62, 377, 0.03)), 0.34, 0.75))
    return x + 0.35 * chime([4, 3, 0], [0, 0.17, 0.34], 1.0) + mix(1.0, (thump(170, 95, 0.2, 0.04, 3, 0.16), 0.86, 0.35))


@sound("golden", -19, 0.25, tail=0.4)
def golden():
    # harp sweep up the five notes from C4, then the top keeps glittering
    steps = [-5, -3, 0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    x = np.zeros(samples(1.7))
    at = 0.0
    for k, s in enumerate(steps):
        place(x, pluck(note(s), 1.1, 1.0, 1.0, 380 + k), at, 0.62 + 0.03 * k)
        at += 0.062 - 0.0022 * k
    r = rng(395)
    for k in range(16):
        place(x, ding(note(12 + [4, 7, 9, 12, 14, 16][r.integers(0, 6)]), 0.5, 0.4, 0.2, 396 + k), 0.5 + 0.05 * k, 0.15 * 0.92 ** k)
    return x


@sound("golden_won", -16, 0.22, tail=0.4)
def golden_won():
    x = np.zeros(samples(1.8))
    for k, (s, a) in enumerate(zip([2, 9, 7, 12], [0, 0.10, 0.20, 0.32])):
        place(x, pluck(note(s), 1.0, 0.9, 0.7, 410 + k), a, 0.7)
        place(x, brass(note(s), [0.09, 0.09, 0.10, 0.62][k], 414 + k), a, 0.40)
    for k, s in enumerate((0, 4, 7, 12, 19)):
        place(x, pluck(note(s), 1.4, 1.3, 0.8, 420 + k), 0.32 + 0.012 * k, 0.55)
    for s, g in ((0, 0.22), (4, 0.22), (7, 0.22)):
        place(x, brass(note(s), 0.62, 425 + s), 0.32, g)
    r = rng(430)
    for k in range(14):                         # gold pieces on the counter
        place(x, ding(note(19 + [0, 5, 9, 12, 14][r.integers(0, 5)]), 0.3, 0.22, 0.8, 431 + k), 0.42 + 0.06 * k + r.uniform(0, 0.02), 0.13 * 0.93 ** k)
    return x


@sound("horn", -16, 0.30, tail=0.45)
def horn():
    # two reeds a fifth apart. The note C3 itself is faint on a phone; its overtones carry it
    d = 2.0
    t = clock(d)
    x = np.zeros(len(t))
    for f, g, s in ((note(-17), 1, 440), (note(-10), 0.7, 441), (note(-17) * 1.004, 0.4, 442)):
        p = f * (1 - 0.09 * np.exp(-t / 0.05)) * 2 ** (-2.6 / 12 * np.clip((t - 1.62) / 0.38, 0, 1) ** 1.5)
        lev = formants((330, 0.8, 1), (760, 0.5, 0.6), (1300, 0.4, 0.25), tilt=0.35, floor=0.01)
        x += g * harmonics(p, lambda fh, k: lev(fh, k) * np.exp(-fh / 1900), 24, s)
    env = curve(d, (0, 0), (0.07, 0.9), (0.16, 1), (1.6, 0.93), (1.78, 0.6), (2.0, 0))
    x = unit(x) * env + band_noise(d, 700, 0.7, 443) * env * 0.05
    out = mix(2.6, (x, 0, 1))
    far = filt(x, ("lp", 900))
    return place(place(out, far, 0.26, 0.16), far, 0.47, 0.10)     # the other shore answers


@sound("tick_0..1", -24, 0.10, tail=0.06)
def tick(i):
    f = [880, 640][i]
    return wood(f, 0.12, 0.06, 0.55, 450 + i) + 0.4 * wood(f / 2.4, 0.12, 0.08, 0.2, 452 + i)


def pea_whistle(d, seed, pitch=1.0, end_drop=0.0):
    """A wooden whistle with a cork pea: two close tones, chopped about 30 times a second.
    Kept near 1.3 kHz, an octave below a referee's, so that it calls and never pierces."""
    t = clock(d)
    f = 1240 * pitch * (1 - 0.12 * np.exp(-t / 0.02)) * 2 ** (-end_drop / 12 * np.clip((t - d + 0.18) / 0.18, 0, 1) ** 1.5)
    roll = np.sin(TAU * np.cumsum(29 + 3 * drift(d, 8, seed)) / SR)
    f = f * (1 + 0.022 * roll)
    x = tone(f) + 0.55 * tone(f * 1.19, phase=1) + 0.10 * tone(f * 2) + 0.04 * tone(f * 3)
    env = curve(d, (0, 0), (0.02, 1), (max(d - 0.05, 0.03), 0.85), (d, 0))
    return (x * (0.70 + 0.30 * roll) + band_noise(d, 1700, 0.5, seed + 1, 512) * 0.35) * env


@sound("whistle_start", -18, 0.2)
def whistle_start():
    return mix(0.85, (pea_whistle(0.13, 460), 0, 0.85), (pea_whistle(0.60, 462, 1.06), 0.20, 1))


@sound("whistle_end", -17, 0.2)
def whistle_end():
    return mix(1.55, (pea_whistle(0.22, 464), 0, 0.9), (pea_whistle(0.22, 466), 0.31, 0.9), (pea_whistle(0.85, 468, 1.06, 5), 0.62, 1))


@sound("count_0..2", -18, 0.15, tail=0.15)
def count(i):
    f = note([0, 2, 4][i])
    return mix(0.6, (mallet(f, 0.6), 0, 0.9), (wood(f * 2, 0.12, 0.06, 0.6, 470 + i), 0, 0.65), (thump(260, 160, 0.10, 0.02, 2.5, 0.07), 0, 0.3))


@sound("count_go", -15, 0.18, tail=0.25)
def count_go():
    x = mix(1.0, (ship_bell(note(5), 0.9, 0.9, 474, 0.6), 0, 0.42), (thump(230, 120, 0.2, 0.02, 3, 0.15), 0, 0.6))
    for s, g in ((-7, 0.6), (0, 0.6), (5, 0.9), (9, 0.7)):
        place(x, mallet(note(s), 0.9, 1, 475 + s), 0.0, g * 0.6)
        place(x, brass(note(s), 0.34, 480 + s), 0.0, g * 0.32)
    return x


def glug(f, d, seed, up=1.9):
    """Air leaves a big bottle: the neck sings lower for more air, and rises as the bubble breaks off."""
    p = glide(d, (0, f), (d * 0.55, f * up * 0.8), (d, f * up))
    x = np.tanh(2.4 * tone(p) * swell(d, d * 0.3, 0.6, 0.8)) * 0.9
    lap = band_noise(d, p * 3.2, 0.35, seed, 512) * swell(d, d * 0.35)
    return x + lap * 0.5


@sound("sink", -17, 0.16)
def sink():
    d = 2.5
    x = np.zeros(samples(d))
    f, at = 300.0, 0.0
    for k in range(8):                          # slower and lower: the last air is hard to press out
        l = 0.17 + 0.014 * k
        place(x, glug(f, l, 500 + k), at, 1 - 0.055 * k)
        at += 0.185 + 0.030 * k
        f *= 0.925
    water = surf(d, glide(d, (0, 900), (0.5, 600), (2.5, 330)), curve(d, (0, 0), (0.12, 0.8), (1.4, 0.45), (2.1, 0.12), (2.5, 0)),
                 curve(d, (0, 0), (0.2, 0.4), (1.3, 0), (2.5, 0)), 510, 70, 260, 1100)
    small = bubbles(d, curve(d, (0, 10), (1.2, 45), (2.1, 30), (2.4, 0), (2.5, 0)), 320, 1200, 518)
    last = tone(glide(0.12, (0, 300), (0.12, 760))) * swell(0.12, 0.05, 0.5, 0.8)      # one late, silly bubble
    return x + water * 0.42 + small * 0.8 + mix(d, (last, 2.22, 0.55))


@sound("stun", -21, 0.2, tail=0.15)
def stun():
    # four little birds go round the head: each chirp is a quick arch, loud when it passes in front
    d = 1.0
    x = np.zeros(samples(d))
    r = rng(520)
    for k in range(8):
        base = [1500, 1750, 1620, 1880][k % 4] * r.uniform(0.97, 1.03)
        c = glide(0.095, (0, base * 0.85), (0.035, base * 1.28), (0.095, base * 0.92))
        chirp = (tone(c) + 0.12 * tone(c * 2)) * swell(0.095, 0.035, 0.7, 0.8) * (1 + 0.4 * np.sin(TAU * 55 * clock(0.095)))
        place(x, chirp, 0.02 + 0.115 * k, 0.42 * (0.65 + 0.35 * np.cos(TAU * k / 4)))
    for k, s in enumerate((14, 12, 16, 12, 14)):
        place(x, ding(note(s), 0.5, 0.4, 0.2, 522 + k), 0.18 * k, 0.32)
    return x


# ================================================================ pranks

@sound("float_full", -18, 0.22, tail=0.3)
def float_full():
    glass = modes([note(14), note(14) * 2.32, note(14) * 4.25, note(14) * 6.63], [1, 0.45, 0.2, 0.06], [0.8, 0.5, 0.25, 0.12], 0.77, 0.0008, 530)
    return mix(0.95, (bubble(430, 1.5, slow=0.6), 0, 0.6), (bubble(620, 1.5, slow=0.7), 0.075, 0.6), (bubble(860, 1.4), 0.135, 0.45),
               (glass, 0.18, 0.8), (ding(note(19), 0.6, 0.6, 0.3, 531), 0.27, 0.35))


@sound("throw", -21, 0.10)
def throw():
    d = 0.42
    env = swell(d, 0.16, 1.0, 1.0)
    air = band_noise(d, glide(d, (0, 420), (0.16, 1500), (0.42, 700)), 0.6, 540, 512) * env
    glass = modes([note(14), note(14) * 2.32, note(14) * 4.25], [1, 0.45, 0.18], [0.14, 0.09, 0.05], 0.2, 0.0006, 542)      # the finger on the float
    return mix(d, (air, 0, 1), (0.16 * whistle(glide(d, (0, 420), (0.42, 1050)), 0.05, 541) * swell(d, 0.22, 0.8, 0.8), 0, 1), (glass, 0, 0.34))


@sound("incoming", -20, 0.18, end=0.03, tail=0.1)
def incoming():
    # slide whistle, falls faster and faster and comes nearer; cut off short, the hit sound follows
    d = 1.5
    t = clock(d)
    u = t / d
    f = 1480 * 2 ** (-1.75 * u ** 1.7) * (1 + 0.014 * np.sin(TAU * 7.5 * t) * np.clip(u * 3, 0, 1))
    env = curve(d, (0, 0), (0.12, 0.35), (1.0, 0.75), (1.44, 1), (1.5, 0))
    return whistle(f, 0.07, 545) * env + band_noise(d, f * 1.4, 0.5, 546) * env ** 3 * 0.18


def gull(syllables, seed, size=1.0):
    """Herring gull: a rough, nasal, harmonic voice. Each syllable jumps up, holds, and falls. Natural
    calls lie near 1 kHz with strong overtones at 2 to 4; here the throat is larger and the top softer.
    syllables: (at, length, start, peak, end in hertz, gain)"""
    d = syllables[-1][0] + syllables[-1][1] + 0.02
    x = np.zeros(samples(d))
    for k, (at, l, a, p, b, g) in enumerate(syllables):
        f = glide(l, (0, a), (l * 0.22, p), (l * 0.55, p * 0.93), (l, b)) / size
        f = f * (1 + 0.012 * drift(l, 90, seed + k))
        mouth = curve(l, (0, 0.3), (l * 0.3, 1), (l, 0.35))
        voice = harmonics(f, lambda fh, h: (0.5 * hump(fh, 850 / size, 0.5) + mouth * hump(fh, 1550 / size, 0.38)
                                           + 0.42 * mouth * hump(fh, 2700 / size, 0.28) + 0.03) / h ** 0.35, 10, seed)
        rasp = 1 - 0.38 * (0.5 + 0.5 * np.sin(TAU * np.cumsum(62 + 14 * drift(l, 30, seed + 20 + k)) / SR)) * mouth
        breath = band_noise(l, 1700 / size, 0.6, seed + 40 + k, 512) * 0.13
        place(x, (voice * rasp + breath) * swell(l, l * 0.25, 0.45, 0.6), at, g)
    return x


@sound("gull_call_0..1", -18, 0.18)
def gull_call(i):
    if i == 0:                                  # one long "kyaaa", then it laughs at you
        return gull([(0, 0.34, 560, 960, 640, 0.9), (0.40, 0.15, 640, 930, 600, 1), (0.57, 0.14, 640, 890, 580, 0.95),
                     (0.73, 0.13, 610, 840, 540, 0.85), (0.88, 0.13, 580, 780, 500, 0.7), (1.03, 0.16, 540, 720, 420, 0.55)], 550)
    return gull([(0, 0.12, 520, 760, 560, 0.8), (0.15, 0.12, 560, 820, 580, 0.9), (0.30, 0.12, 600, 900, 600, 1),
                 (0.47, 0.40, 620, 1010, 480, 1)], 560, 1.04)


def flap(seed, d=0.15, f=520):
    """One wing beat: a soft push of air and the flick of the feathers at the end of it."""
    air = band_noise(d, glide(d, (0, f * 0.7), (d * 0.4, f * 1.4), (d, f * 0.8)), 0.75, seed, 512) * swell(d, d * 0.35, 0.8, 1.0)
    return air + mix(d, (smack(0.05, 1500, 0.8, 0.03, seed + 1), d * 0.42, 0.28), (thump(210, 140, 0.08, 0.02, 2, 0.07), d * 0.2, 0.3))


@sound("gull_flap", -22, 0.10)
def gull_flap():
    return mix(0.72, *[(flap(570 + 2 * k, 0.15, 500 + 40 * (k % 2)), at, g) for k, (at, g) in
                       enumerate(((0, 0.8), (0.155, 1), (0.31, 0.9), (0.475, 0.7)))])


@sound("gull_steal", -18, 0.12)
def gull_steal():
    snatch = tone(glide(0.09, (0, 420), (0.09, 1050))) * decay(0.09, 0.09, 0.004)
    kek = gull([(0, 0.11, 600, 900, 600, 0.9), (0.14, 0.17, 640, 1000, 560, 1)], 580)
    return mix(0.85, (flap(582, 0.14), 0, 0.9), (smack(0.08, 1200, 0.7, 0.05, 584), 0.13, 0.7), (np.tanh(1.5 * snatch), 0.13, 0.6),
               (unit(kek), 0.27, 0.62), (flap(585, 0.14, 560), 0.40, 0.5), (flap(587, 0.14, 520), 0.55, 0.4), (flap(589, 0.13, 480), 0.69, 0.25))


def toy_squeak(d, a, b, c, seed):
    """Rubber toy: a reed driven by squeezed air, up fast, then a sagging breath back in."""
    f = glide(d, (0, a), (d * 0.3, b), (d * 0.6, b * 0.94), (d, c)) * (1 + 0.01 * drift(d, 60, seed))
    return harmonics(f, formants((1000, 0.6, 1), (2000, 0.4, 0.35), tilt=0.7, floor=0.03), 10, seed) * swell(d, d * 0.3, 0.5, 0.7)


def slapstick(f, seed):
    """Two hinged boards: the crack of wood on wood over a fat padded body."""
    return mix(0.35, (smack(0.16, 1500, 1.0, 0.09, seed, edge=1.3), 0, 1.5), (wood(f, 0.2, 0.09, 0.8, seed + 1), 0, 0.8), (wood(f * 1.13, 0.2, 0.08, 0.8, seed + 2), 0.007, 0.6),
               (thump(330, 130, 0.24, 0.025, 4, 0.14), 0.002, 0.85))


@sound("gull_swat", -15.5, 0.16)
def gull_swat():
    return mix(0.62, (slapstick(430, 590), 0, 1), (unit(toy_squeak(0.24, 560, 1080, 520, 593)), 0.15, 0.5))


@sound("octopus", -18, 0.12)
def octopus():
    d = 0.78
    f = glide(0.34, (0, 170), (0.20, 330), (0.34, 520))
    rub = harmonics(f, formants((560, 0.5, 1), (1250, 0.4, 0.5), tilt=0.5), 16, 600) * (1 + 0.3 * np.sin(TAU * 23 * clock(0.34))) * swell(0.34, 0.2, 0.7, 0.4)
    jet = band_noise(0.42, glide(0.42, (0, 1900), (0.12, 1300), (0.42, 520)), 0.6, 601, 512) * curve(0.42, (0, 0), (0.015, 1), (0.16, 0.6), (0.42, 0)) * (1 + 0.45 * drift(0.42, 60, 602))
    return mix(d, (unit(rub), 0, 0.6), (np.tanh(1.8 * tone(glide(0.08, (0, 300), (0.08, 620))) * decay(0.08, 0.08, 0.004)), 0.325, 0.7),
               (unit(jet), 0.335, 0.75), (bubbles(0.42, 60, 380, 1300, 603), 0.34, 0.7))


@sound("ink_hit", -16.5, 0.10)
def ink_hit():
    d = 0.85
    x = mix(d, (smack(0.35, 1000, 1.0, 0.24, 610, drop=0.35, edge=1.1), 0, 1.4), (thump(320, 115, 0.24, 0.03, 4, 0.14), 0, 0.75),
            (band_noise(0.4, glide(0.4, (0, 1100), (0.4, 330)), 0.45, 611, 512) * swell(0.4, 0.07, 0.8, 1.6) * (1 + 0.5 * drift(0.4, 50, 612)), 0.02, 1.7))
    for at, f, g in ((0.10, 340, 0.6), (0.19, 470, 0.45), (0.33, 300, 0.4), (0.47, 560, 0.3), (0.66, 390, 0.28)):
        place(x, bubble(f, 1.3, slow=0.7), at, g)      # drops run down
    return x


@sound("ink_wipe_0..2", -22, 0.08, tail=0.06)
def ink_wipe(i):
    # wet cloth on glass: sticks and slips fast enough to sing
    d = [0.24, 0.28, 0.22][i]
    a, b, c = [(520, 830, 700), (780, 560, 640), (600, 940, 760)][i]
    f = glide(d, (0, a), (d * 0.55, b), (d, c)) * (1 + 0.02 * drift(d, 70, 620 + i))
    sing = harmonics(f, formants((800, 0.55, 1), (1700, 0.4, 0.35), tilt=0.8), 10, 623 + i) * np.clip(0.75 + 0.5 * drift(d, 38, 626 + i), 0, 1.2)
    cloth = band_noise(d, 1300, 0.8, 629 + i, 512)
    return (unit(sing) * 0.6 + cloth * 0.22) * swell(d, d * 0.4, 0.6, 0.6)


@sound("ink_clear", -20, 0.2, tail=0.25)
def ink_clear():
    x = mix(0.85, (ink_wipe(2), 0, 1.0))
    for k, s in enumerate((7, 12, 14, 19)):
        place(x, ding(note(s), 0.6, 0.45, 0.35, 632 + k), 0.20 + 0.055 * k, 0.30)
    return x


def slats(d, times, seed, up=False):
    """A roller shutter: wooden slats fold over the drum one by one, tin rattles in the rails."""
    r = rng(seed)
    x = np.zeros(samples(d))
    for k, at in enumerate(times):
        u = k / max(1, len(times) - 1)
        f = (430 + 170 * u if up else 610 - 200 * u) * r.uniform(0.94, 1.06)
        place(x, wood(f, 0.10, 0.045, 0.75, seed + k), at, (0.45 + 0.55 * (1 - u if up else u)) * r.uniform(0.8, 1.0))
        place(x, smack(0.05, 2600 * r.uniform(0.9, 1.15), 0.7, 0.022, seed + 40 + k), at + 0.006, 0.22)
    return x


@sound("shutter_down", -19, 0.14, tail=0.12)
def shutter_down():
    # it falls faster and faster, the bar hits the sill, the rails answer
    d = 0.98
    times = [0.62 * (k / 13) ** 0.68 for k in range(13)]
    roll = band_noise(0.62, glide(0.62, (0, 700), (0.62, 1250)), 1.0, 802, 256) * curve(0.62, (0, 0), (0.06, 0.35), (0.55, 1), (0.62, 0.2))
    return mix(d, (slats(0.72, times, 803), 0, 0.9), (roll, 0, 0.3), (thump(300, 140, 0.24, 0.03, 4, 0.14), 0.62, 0.4),
               (wood(335, 0.25, 0.15, 0.7, 830), 0.62, 1.0), (wood(455, 0.2, 0.1, 0.7, 829), 0.624, 0.5), (smack(0.12, 1500, 1.0, 0.07, 831), 0.62, 0.6), (wood(420, 0.14, 0.08, 0.5, 832), 0.715, 0.3))


@sound("shutter_up", -21, 0.12, tail=0.1)
def shutter_up():
    # somebody pulls the rope: a jerk, the slats run up, a small knock at the drum
    d = 0.56
    times = [0.04 + 0.38 * (k / 11) ** 1.25 for k in range(11)]
    roll = band_noise(0.42, glide(0.42, (0, 800), (0.42, 1700)), 1.0, 841, 256) * curve(0.42, (0, 0), (0.05, 0.8), (0.36, 1), (0.42, 0.1))
    return mix(d, (slats(0.5, times, 842, True), 0, 0.8), (roll, 0.02, 0.22), (wood(420, 0.14, 0.07, 0.6, 870), 0.43, 0.8), (thump(260, 150, 0.12, 0.02, 2.5, 0.08), 0.43, 0.4))


@sound("roller", -17, 0.14, end=0.05, tail=0.1)
def roller():
    # climbs in level and brightness for the whole time; roller_hit is the break
    d = 1.6
    env = curve(d, (0, 0), (0.5, 0.22), (1.1, 0.6), (1.46, 1), (1.6, 0), power=1.25)
    x = surf(d, glide(d, (0, 210), (0.8, 380), (1.5, 1000), (1.6, 900)), env, curve(d, (0, 0), (0.9, 0.05), (1.48, 0.7), (1.6, 0)), 640, 45, 260, 900)
    f = glide(d, (0, 62), (1.5, 118), (1.6, 118))
    roar = harmonics(f, formants((300, 0.8, 1), (640, 0.6, 0.45), tilt=0.3, floor=0), 16, 648) * (1 + 0.55 * drift(d, 28, 649)) * env
    return x + unit(roar) * 0.42


@sound("roller_hit", -14, 0.16)
def roller_hit():
    d = 1.75
    env = curve(d, (0, 0), (0.012, 1), (0.10, 0.8), (0.35, 0.42), (0.9, 0.13), (1.75, 0))
    x = surf(d, glide(d, (0, 1700), (0.15, 1150), (1.75, 420)), env, curve(d, (0, 0), (0.05, 0.6), (0.3, 0.8), (1.2, 0.12), (1.75, 0)), 650, 110, 280, 1500)
    drops = bubbles(d, curve(d, (0, 0), (0.4, 0), (0.6, 55), (1.4, 14), (1.6, 0), (1.75, 0)), 500, 2000, 658)
    return x + drops * 0.6 + mix(d, (smack(0.5, 800, 1.1, 0.45, 661, drop=0.45), 0, 1.2), (thump(300, 95, 0.4, 0.06, 4.5, 0.28), 0, 0.75), (wood(190, 0.3, 0.2, 0.5, 659), 0.02, 0.6), (wood(260, 0.2, 0.14, 0.4, 660), 0.11, 0.3))


@sound("hold", -20, 0.12)
def hold():
    # rope around a wooden cleat: the creak climbs as it takes the load, then everything stands still
    d = 0.82
    env = curve(0.62, (0, 0), (0.05, 0.6), (0.5, 1), (0.62, 0))
    body = [(470, 1, 0.035), (820, 0.8, 0.028), (1330, 0.4, 0.02), (2100, 0.12, 0.012)]
    rope = creak(0.62, glide(0.62, (0, 34), (0.35, 74), (0.62, 128)), body, 670, rough=0.12) * env
    return mix(d, (smack(0.08, 620, 0.7, 0.045, 673), 0, 0.5), (unit(rope), 0, 0.75), (band_noise(0.62, 700, 0.8, 671) * env, 0, 0.12),
               (wood(285, 0.2, 0.11, 0.45, 672), 0.60, 0.7), (thump(260, 140, 0.15, 0.02, 3, 0.09), 0.60, 0.4))


def tail_beat(d, rate, seed, f=900):
    """A wet tail beating the air: short puffs, each with a slappy front."""
    x = np.zeros(samples(d))
    at, k = 0.0, 0
    while at < d - 0.05:
        place(x, smack(0.07, f * (1 + 0.15 * (-1) ** k), 0.7, 0.05, seed + k, 0.004), at, 0.8 + 0.2 * (-1) ** k)
        at += 1 / rate
        k += 1
    return x


@sound("fish_fly", -20, 0.12)
def fish_fly():
    d = 0.85
    env = swell(d, 0.40, 0.8, 0.9)
    f = glide(d, (0, 480), (0.5, 980), (0.85, 800)) * (1 + 0.055 * np.sin(TAU * 13 * clock(d)))
    return (0.30 * whistle(f, 0.06, 680) + 0.55 * tail_beat(d, 13, 681)) * env + band_noise(d, glide(d, (0, 500), (0.42, 1250), (0.85, 600)), 0.6, 699, 512) * env * 0.5


@sound("fish_flop_0..1", -19.5, 0.10)
def fish_flop(i):
    a, b = [(0.0, 0.135), (0.0, 0.10)][i]
    f = [820, 980][i]
    return mix(0.40, (smack(0.2, f, 0.9, 0.11, 700 + i, edge=1.1), a, 1.2), (thump(300, 160, 0.14, 0.02, 3, 0.08), a, 0.5), (bubble(430 + 90 * i, 1.4), a + 0.03, 0.35),
               (smack(0.18, f * 1.3, 0.8, 0.07, 702 + i), b, 0.8), (thump(320, 180, 0.12, 0.02, 2.5, 0.08), b, 0.45), (bubble(610 + 80 * i, 1.4), b + 0.03, 0.25),
               (smack(0.1, f * 1.1, 0.7, 0.05, 704 + i), b + [0.12, 0.09][i], 0.25))


@sound("fish_throw", -19, 0.10)
def fish_throw():
    # it slips out of the hands, then flies
    zip_ = harmonics(glide(0.13, (0, 330), (0.13, 1150)), formants((800, 0.7, 1), (1700, 0.4, 0.3), tilt=1), 8, 710) * swell(0.13, 0.08, 0.6, 0.5)
    d = 0.55
    return mix(d, (smack(0.1, 900, 0.7, 0.06, 711), 0, 0.8), (unit(zip_), 0.02, 0.55), (bubble(520, 1.5), 0.05, 0.3),
               (band_noise(0.42, glide(0.42, (0, 700), (0.12, 1600), (0.42, 700)), 0.6, 712, 512) * swell(0.42, 0.12), 0.10, 0.9),
               (tail_beat(0.36, 15, 713) * swell(0.36, 0.12), 0.16, 0.5))


@sound("fish_slap", -16, 0.14)
def fish_slap():
    # flat of a wet fish on a cheek: loud, short, meaty, and a drip of dignity afterwards
    return mix(0.62, (smack(0.22, 1300, 1.0, 0.12, 720, 0.0005, 0.5, 1.3), 0, 1.6), (smack(0.12, 750, 0.7, 0.07, 721), 0.011, 0.9),
               (thump(360, 150, 0.18, 0.02, 4, 0.10), 0, 0.7), (bubble(400, 1.4, slow=0.7), 0.05, 0.4),
               (unit(toy_squeak(0.17, 480, 720, 400, 722)), 0.17, 0.20), (bubble(700, 1.5), 0.40, 0.28))


@sound("puff", -19, 0.12)
def puff():
    # three quick breaths, the skin squeaks a little higher each time
    d = 0.80
    x = np.zeros(samples(d))
    for k, (at, l) in enumerate(((0, 0.15), (0.18, 0.15), (0.36, 0.24))):
        f = 330 * 1.33 ** k
        place(x, band_noise(l, glide(l, (0, 600 + 120 * k), (l, 1200 + 250 * k)), 0.6, 730 + k, 512) * swell(l, l * 0.4, 0.6, 0.6), at, 0.75)
        rub = harmonics(glide(l, (0, f), (l, f * 1.5)), formants((750, 0.7, 1), (1500, 0.4, 0.4), tilt=0.8), 10, 733 + k)
        place(x, unit(rub) * (1 + 0.35 * drift(l, 60, 736 + k)) * swell(l, l * 0.6, 0.7, 0.5), at, 0.42)
    return place(x, np.tanh(2 * tone(glide(0.12, (0, 260), (0.03, 520), (0.12, 480))) * decay(0.12, 0.12, 0.003)), 0.60, 0.9)


@sound("clash", -16, 0.2, tail=0.2)
def clash():
    # frying pan against crate, stars fly, a puff of dust
    pan = modes([523, 1187, 1493, 2210, 2960, 4120], [1, 0.8, 0.6, 0.35, 0.18, 0.08], [0.42, 0.34, 0.28, 0.18, 0.10, 0.06], 0.6, 0.0006, 740)
    x = mix(0.95, (slapstick(360, 741), 0, 0.9), (pan, 0.003, 0.42),
            (band_noise(0.6, glide(0.6, (0, 1300), (0.6, 350)), 0.8, 744, 512) * decay(0.6, 0.45, 0.02), 0.02, 0.6))
    for k, s in enumerate((24, 19, 26, 21, 16)):
        place(x, ding(note(s), 0.4, 0.32, 0.3, 745 + k), 0.09 + 0.075 * k, 0.24 * 0.88 ** k)
    return x


# ================================================================ harbour

@sound("harbour_loop", -39, 0.0, loop=True)
def harbour_loop():
    d = 12.0
    t = clock(d)
    x = np.zeros(len(t))
    # laps against the piles come in uneven groups, never on a beat
    r = rng(800)
    lap = np.zeros(len(t))
    for k, at in enumerate((0.3, 1.9, 3.0, 4.9, 6.4, 7.2, 9.1, 10.5)):
        l = r.uniform(1.0, 1.7)
        place(lap, swell(l, l * r.uniform(0.25, 0.4), 0.9, 1.2), at, r.uniform(0.5, 1), True)
    sea = sculpt(white(d, 801), lambda f, tt: hump(f, 480 + 260 * np.interp(tt, t, lap), 1.0) * np.sqrt(1000 / f), 2048, True)
    x += sea * (0.20 + 0.55 * lap)
    x += band_noise(d, 260, 0.6, 802, circular=True) * 0.22 * (1 + 0.5 * np.sin(TAU * 2 * t / d + 1))
    x += band_noise(d, 3000, 0.8, 803, circular=True) * 0.11 * (0.3 + lap)
    x += bubbles(d, 9 * lap, 330, 1100, 804, True) * 0.55
    # gulls across the bay: only the middle of the voice survives the distance
    for at, seed, g in ((2.3, 0, 0.055), (8.0, 1, 0.045)):
        far = filt(unit(gull_call(seed)), ("lp", 1500, 0.6), ("hp", 600))
        far = mix(2.2, (far, 0, 1), (far, 0.19, 0.4), (far, 0.37, 0.25), (far, 0.58, 0.14))
        place(x, far, at, g * 3.0, True)
    return x


# ================================================================ the glutton: the big wave that eats burgers


def belch(d, rate, first, second, seed, rough=0.28, breath=0.012):
    """Air out of a very big belly. A ragged train of pulses, far below a voice, shakes the throat; every
    second one is weaker, which gives the double beat; the opening mouth moves the two resonances.
    rate (pulses a second), first, second (hertz): arrays over time."""
    r = rng(seed)
    n = samples(d)
    ph = np.cumsum(rate) / SR
    count = int(ph[-1]) - 1
    at = np.interp(np.arange(1, count + 1) + r.uniform(-rough, rough, count), ph, np.arange(n)).astype(int)
    amp = r.uniform(0.55, 1, count)
    amp[1::2] *= 0.62
    train = np.zeros(n)
    np.add.at(train, at, amp)
    train = train - 0.72 * np.roll(train, 1) + breath * white(d, seed + 1)
    axis = clock(d)

    def mouth(f, t):
        a, b = np.interp(t, axis, first), np.interp(t, axis, second)
        return 1.0 * hump(f, a, 0.34) + 0.75 * hump(f, b, 0.26) + 0.30 * hump(f, 2700, 0.30) + 0.35 * hump(f, 230, 0.6)
    x = unit(sculpt(train, mouth, 1024))
    return np.tanh(2.2 * x)


def canyon(x, d, gain=0.34, at=0.27):
    """The other side of the bay answers twice, each time duller."""
    y = np.zeros(samples(d))
    place(y, x, 0)
    for k in (1, 2):
        place(y, filt(x, ("lp", 1500 / k), ("hp", 260)), at * k, gain ** k)
    return y


@sound("gulp_0..2", -16.5, 0.14, tail=0.12)
def gulp(i):
    # the lip slams down on it, the lump goes down the throat, one bubble comes up again
    f = [760, 670, 850][i]
    down = glug(f, 0.17, 900 + i, 0.46)
    low = harmonics(glide(0.2, (0, f * 0.55), (0.2, f * 0.27)), formants((420, 0.6, 1), (840, 0.4, 0.5), tilt=0.5), 8, 906 + i) * swell(0.2, 0.05, 0.6, 1.0)
    return mix(0.62, (smack(0.13, 820, 0.9, 0.08, 903 + i, edge=0.7), 0, 0.8), (thump(330, 150, 0.16, 0.03, 4, 0.1), 0.004, 0.35),
               (down, 0.075, 1.0), (unit(low), 0.12, 0.5), (bubble(f * 0.8, 1.6, slow=1.8), 0.36, 0.55))


@sound("chew", -22, 0.08)
def chew():
    x = np.zeros(samples(0.66))
    for k in range(3):
        at = 0.21 * k
        place(x, smack(0.09, [620, 540, 580][k], 0.8, 0.055, 910 + k, edge=0.5), at, 0.9)
        place(x, crackle(0.11, 320, 900, 3600, 914 + k, ring=0.003) * swell(0.11, 0.03), at + 0.02, 0.10)
        place(x, bubble([360, 410, 330][k], 1.2), at + 0.05, 0.5)
    return x


@sound("burp_big_0..1", -13.5, 0.10, end=0.05, tail=0.1)
def burp_big(i):
    # a thunderclap of happiness: the valve gives way, the mouth opens wide, the last air rattles out, the bay echoes
    d = [1.15, 1.35][i]
    rate = glide(d, (0, [62, 54][i]), (0.10, [104, 92][i]), (0.45 * d, [84, 98][i]), (0.8 * d, [58, 62][i]), (d, 30))
    a = glide(d, (0, 330), (0.09, 560), (0.30, 780), (0.75 * d, 640), (d, 380))
    b = glide(d, (0, 820), (0.09, 1050), (0.30, 1240), (0.75 * d, 1010), (d, 760))
    env = curve(d, (0, 0), (0.018, 0.9), (0.12, 0.8), (0.34 * d, 1), (0.72 * d, 0.72), (0.93 * d, 0.4), (d, 0))
    voice = belch(d, rate, a, b, 920 + 7 * i) * env
    wind = band_noise(0.7, glide(0.7, (0, 420), (0.16, 1500), (0.7, 520)), 0.8, 923 + i, 512) * curve(0.7, (0, 0), (0.05, 1), (0.25, 0.6), (0.7, 0))
    full = mix(d, (voice, 0, 1), (unit(wind), 0.03, 0.34), (thump(170, 70, 0.4, 0.06, 4, 0.3), 0, 0.6), (bubbles(0.7, 34, 300, 1100, 926 + i), 0.15, 0.5))
    return canyon(full, d + 0.62)


@sound("burp_0..2", -16.5, 0.12, end=0.04, tail=0.12)
def burp(i):
    d = [0.52, 0.62, 0.44][i]
    k = [1.0, 0.88, 1.15][i]
    rate = glide(d, (0, 70 * k), (0.06, 112 * k), (0.6 * d, 88 * k), (d, 46 * k))
    a = glide(d, (0, 360), (0.07, 640), (0.6 * d, 700), (d, 430))
    b = glide(d, (0, 880), (0.07, 1180), (0.6 * d, 1090), (d, 800))
    voice = belch(d, rate, a, b, 930 + 5 * i) * curve(d, (0, 0), (0.014, 1), (0.6 * d, 0.85), (0.9 * d, 0.4), (d, 0))
    return canyon(mix(d, (voice, 0, 1), (thump(210, 90, 0.24, 0.04, 3, 0.18), 0, 0.45)), d + 0.4, 0.22, 0.2)


@sound("hic_0..1", -18.5, 0.14, tail=0.12)
def hic(i):
    # air goes IN with a squeak and is cut off; a moment later one bubble comes out
    f = [330, 392][i]
    up = glide(0.085, (0, f), (0.05, f * 2.3), (0.085, f * 2.9))
    squeak = harmonics(up, formants((900, 0.5, 1), (2100, 0.4, 0.5), tilt=0.7), 10, 945 + i) * curve(0.085, (0, 0), (0.012, 1), (0.07, 0.8), (0.085, 0))
    return mix(0.62, (unit(squeak), 0, 1), (thump(260, 180, 0.07, 0.01, 3, 0.05), 0.078, 0.8), (wood(300, 0.08, 0.04, 0.3, 947), 0.08, 0.3),
               (bubble(f * 1.7, 2.0, slow=2.2), 0.36 + 0.05 * i, 0.55), (smack(0.03, 1900, 0.6, 0.015, 948), 0.47 + 0.05 * i, 0.25))


@sound("bleh", -16.5, 0.12, tail=0.15)
def bleh():
    # the tongue flaps, then it flies out in a high arc
    d = 0.5
    rate = glide(d, (0, 34), (0.2, 29), (d, 21))
    a = glide(d, (0, 420), (0.08, 720), (d, 520))
    b = glide(d, (0, 1300), (0.08, 1850), (d, 1350))
    flap = belch(d, rate, a, b, 950, 0.12, 0.03) * curve(d, (0, 0), (0.03, 1), (0.38, 0.8), (d, 0))
    moan = harmonics(glide(d, (0, 205), (0.12, 176), (d, 128)), formants((620, 0.4, 1), (1750, 0.3, 0.6), tilt=0.6), 18, 952) * curve(d, (0, 0), (0.04, 0.9), (0.4, 0.7), (d, 0))
    spit = band_noise(0.3, glide(0.3, (0, 2300), (0.3, 800)), 0.8, 953, 256) * curve(0.3, (0, 0), (0.01, 1), (0.3, 0), power=1.5)
    fly = whistle(glide(0.34, (0, 620), (0.2, 1040), (0.34, 980)), 0.06, 954) * swell(0.34, 0.12)
    return mix(1.05, (unit(moan), 0, 0.75), (flap, 0.02, 0.7), (unit(spit), 0.50, 0.6), (thump(300, 170, 0.12, 0.02, 3, 0.08), 0.50, 0.6), (fly, 0.56, 0.22))


@sound("rumble", -22, 0.12, tail=0.2)
def rumble():
    # an empty belly complains: a growl that climbs, turns over and ends in bubbles
    d = 1.35
    f = glide(d, (0, 74), (0.35, 118), (0.62, 86), (0.95, 132), (d, 70)) * (1 + 0.05 * drift(d, 18, 960))
    growl = harmonics(f, formants((330, 0.5, 1), (690, 0.4, 0.7), (1150, 0.3, 0.25), tilt=0.35), 18, 961)
    env = curve(d, (0, 0), (0.18, 0.7), (0.38, 1), (0.6, 0.35), (0.92, 0.95), (1.2, 0.3), (d, 0)) * (1 + 0.45 * np.sin(TAU * np.cumsum(glide(d, (0, 11), (d, 17))) / SR))
    x = unit(growl) * env
    for k, (at, h) in enumerate(((0.50, 260), (0.60, 330), (1.02, 290), (1.12, 370), (1.2, 450))):
        place(x, glug(h, 0.1, 962 + k, 1.5), at, 0.42)
    return x


@sound("slurp", -20, 0.10)
def slurp():
    d = 0.52
    env = curve(d, (0, 0), (0.08, 0.5), (0.40, 1), (0.46, 0.2), (d, 0))
    air = band_noise(d, glide(d, (0, 620), (0.45, 2500), (d, 2700)), 0.35, 970, 512) * env
    wet = bubbles(d, curve(d, (0, 40), (0.4, 130), (0.46, 0), (d, 0)), 700, 2600, 971)
    pop = tone(glide(0.07, (0, 520), (0.07, 1250))) * decay(0.07, 0.07, 0.003)
    return mix(d + 0.06, (unit(air), 0, 0.8), (wet, 0, 0.8), (np.tanh(2 * pop), 0.45, 0.7))


# ================================================================ teasing: four cooks and their voices


def sung(d, pitch, first, second, seed, rough=0.0, growl=27, breath=0.10, third=2850):
    """A cartoon throat: harmonics of pitch (hertz over time) through a mouth whose two resonances move.
    rough: how deeply the false folds flutter (0..1), growl times a second."""
    f = pitch * (1 + 0.010 * drift(d, 28, seed))
    air = np.asarray(first) * 0 + 1
    x = harmonics(f, lambda fh, k: (hump(fh, first, 0.36) + 0.62 * hump(fh, second, 0.24) + 0.24 * hump(fh, third * air, 0.22) + 0.02) / k ** 0.35, 24, seed)
    if rough:
        x = x * (1 - rough * (0.5 + 0.5 * np.sin(TAU * np.cumsum(growl * (1 + 0.2 * drift(d, 9, seed + 1))) / SR)))
    return unit(x) + breath * unit(band_noise(d, second, 0.7, seed + 2, 512))


def laugh(notes, step, vowel, seed, length=0.115, rough=0.0, fall=0.86, hush=0.35, slow=1.0):
    """Ha ha ha: each syllable is a puff of air and a vowel whose pitch drops. notes: pitch of each in hertz;
    step: seconds to the next, slow: how much longer every following pause is; vowel: first and second resonance."""
    at, parts = 0.0, []
    for k, f in enumerate(notes):
        l = length * (1.35 if k == len(notes) - 1 else 1)
        a, b = vowel
        voice = sung(l, glide(l, (0, f * 0.93), (l * 0.25, f * 1.06), (l, f * fall)), glide(l, (0, a * 0.8), (l * 0.3, a), (l, a * 0.85)),
                     glide(l, (0, b), (l, b * 0.94)), seed + 5 * k, rough) * curve(l, (0, 0), (0.018, 1), (l * 0.55, 0.75), (l, 0))
        parts.append((voice, at + 0.022, 0.96 ** k))
        parts.append((unit(band_noise(0.05, b * 0.9, 0.8, seed + 5 * k + 3, 256)) * swell(0.05, 0.02), at, hush))
        at += step * slow ** k
    return mix(at + length + 0.1, *parts)


def razz(d, rate, size, seed):
    """Tongue between the lips: the air makes it flap. size: 1 for a big dog, more for smaller mouths."""
    flap = belch(d, glide(d, (0, rate), (0.3 * d, rate * 1.25), (d, rate * 0.7)), glide(d, (0, 480 * size), (0.2, 700 * size), (d, 460 * size)),
                 glide(d, (0, 1250 * size), (0.2, 1600 * size), (d, 1150 * size)), seed, 0.10, 0.05)
    spray = unit(band_noise(d, 2300 * size ** 0.5, 0.7, seed + 3, 256)) * (0.6 + 0.4 * np.sin(TAU * np.cumsum(glide(d, (0, rate), (d, rate * 0.7))) / SR))
    return (flap + 0.16 * spray) * curve(d, (0, 0), (0.025, 1), (0.75 * d, 0.85), (d, 0))


def nyah(base, vowel, seed, beat=0.115, rough=0.0):
    """The oldest teasing song of all playgrounds: high, low, higher, high, low."""
    tune = [(0, 1), (-3, 1), (2, 0.8), (0, 1), (-3, 1.9)]
    x, at = np.zeros(samples(beat * 6.2)), 0.0
    for k, (s, n) in enumerate(tune):
        l = beat * n * 0.96
        f = base * 2 ** (s / 12)
        a, b = vowel
        place(x, sung(l, glide(l, (0, f * 0.95), (min(0.03, l / 2), f), (l, f * 0.985)), glide(l, (0, a * 0.5), (min(0.05, l * 0.45), a), (l, a * 0.9)),
                      glide(l, (0, b * 1.35), (min(0.05, l * 0.45), b), (l, b)), seed + 4 * k, rough, breath=0.06) * curve(l, (0, 0), (0.014, 1), (0.8 * l, 0.75), (l, 0)), at)
        at += beat * n
    return x


# 0 sticks his tongue out, 1 laughs at you, 2 shows off, 3 was poked

@sound("voice_cuven_0..3", [-18, -18, -17.5, -18], 0.12, tail=0.12)
def voice_cuven(i):
    if i == 0:                                  # a big wet dog's tongue, and a happy pant after it
        return mix(0.78, (razz(0.5, 27, 1.0, 1000), 0, 1), *[(unit(band_noise(0.08, 950 + 250 * (k % 2), 0.6, 1006 + k, 256)) * swell(0.08, 0.03), 0.54 + 0.10 * k, 0.4) for k in range(2)])
    if i == 1:                                  # huh huh huh hyuck
        return laugh([196, 188, 176, 232], 0.165, (640, 1180), 1010, 0.13, 0.25)
    if i == 2:                                  # chest out, nose up: a-woooo
        d = 0.78
        howl = sung(d, glide(d, (0, 210), (0.10, 262), (0.22, 392), (0.55, 408), (d, 330)) * (1 + 0.012 * np.sin(TAU * 6 * clock(d))),
                    glide(d, (0, 760), (0.14, 640), (0.24, 420), (d, 370)), glide(d, (0, 1250), (0.14, 1050), (0.26, 800), (d, 720)), 1040, breath=0.05)
        return howl * curve(d, (0, 0), (0.03, 0.8), (0.25, 1), (0.6, 0.75), (d, 0))
    d = 0.24                                    # yip!
    return sung(d, glide(d, (0, 380), (0.06, 840), (d, 430)), glide(d, (0, 500), (0.06, 900), (d, 560)), glide(d, (0, 1300), (0.06, 1750), (d, 1200)), 1050) * curve(d, (0, 0), (0.012, 1), (0.10, 0.8), (d, 0))


@sound("voice_keel_0..3", [-18, -18.5, -18, -18], 0.12, tail=0.12)
def voice_keel(i):
    if i == 0:                                  # through the nose, as only a captain can
        return nyah(330, (720, 1750), 1060)
    if i == 1:                                  # heh heh heh, slow and sly, he has seen your burger
        return laugh([262, 247, 233, 220, 208], 0.135, (540, 1720), 1080, 0.095, 0.15, hush=0.5, slow=1.05)
    if i == 2:                                  # brrrr-miaow
        d = 0.74
        pitch = glide(d, (0, 250), (0.16, 330), (0.24, 420), (0.44, 520), (d, 300))
        x = sung(d, pitch, glide(d, (0, 380), (0.20, 420), (0.36, 860), (0.55, 760), (d, 400)), glide(d, (0, 1500), (0.20, 2150), (0.36, 1700), (0.55, 1250), (d, 820)), 1110)
        roll = 1 - 0.75 * (0.5 + 0.5 * np.sin(TAU * 29 * clock(d))) * curve(d, (0, 1), (0.16, 1), (0.21, 0), (d, 0))
        return x * roll * curve(d, (0, 0), (0.02, 0.6), (0.18, 0.7), (0.36, 1), (0.6, 0.6), (d, 0))
    d = 0.27                                    # mrao!, with a hiss at the end
    x = sung(d, glide(d, (0, 420), (0.07, 690), (d, 350)), glide(d, (0, 420), (0.08, 940), (d, 600)), glide(d, (0, 2000), (0.08, 1650), (d, 1100)), 1120, 0.35, 48) * curve(d, (0, 0), (0.015, 1), (0.13, 0.8), (d, 0))
    return mix(0.40, (x, 0, 1), (unit(band_noise(0.24, 2900, 0.7, 1125, 256)) * swell(0.24, 0.05, 0.6, 1.2), 0.14, 0.28))


@sound("voice_granny_0..3", [-18, -18.5, -18, -18], 0.12, tail=0.12)
def voice_granny(i):
    if i == 0:                                  # she does it with the gold tooth: a raspberry that ends in a whistle
        return mix(0.74, (razz(0.42, 36, 1.22, 1130), 0, 1), (whistle(glide(0.24, (0, 1250), (0.12, 1980), (0.24, 1500)), 0.08, 1136) * swell(0.24, 0.10), 0.42, 0.5))
    if i == 1:                                  # the cackle that is heard on both sides of the bay
        return laugh([415, 466, 440, 415, 370, 330], 0.118, (780, 1520), 1140, 0.10, 0.45)
    if i == 2:                                  # yoo-hoo!
        x = np.zeros(samples(0.72))
        for at, l, a, b, k in ((0, 0.24, 392, 523, 0), (0.25, 0.42, 523, 415, 1)):
            place(x, sung(l, glide(l, (0, a * 0.96), (l * 0.3, a * 1.02), (l * (0.8 if k == 0 else 0.35), b if k == 0 else a), (l, b)) * (1 + (0.014 if k else 0) * np.sin(TAU * 6.5 * clock(l))),
                          glide(l, (0, 330), (l, 400)), glide(l, (0, 1900 if k == 0 else 900), (l * 0.4, 850), (l, 820)), 1170 + 5 * k, breath=0.07) * curve(l, (0, 0), (0.02, 1), (l * 0.7, 0.8), (l, 0)), at)
        return x
    d = 0.26                                    # ooh!
    return sung(d, glide(d, (0, 440), (0.07, 720), (d, 480)), glide(d, (0, 380), (0.08, 520), (d, 400)), glide(d, (0, 900), (0.08, 1050), (d, 820)), 1180, 0.2) * curve(d, (0, 0), (0.02, 1), (0.14, 0.8), (d, 0))


@sound("voice_cook_0..3", [-18.5, -19, -18.5, -18.5], 0.12, tail=0.12)
def voice_cook(i):
    if i == 0:                                  # nana-na-nana, quick, she has a brother
        return nyah(523, (900, 1650), 1190, 0.100)
    if i == 1:                                  # hee hee hee hee
        return laugh([622, 659, 622, 587, 554, 523], 0.098, (430, 2350), 1220, 0.082, 0.0, 0.92)
    if i == 2:                                  # ta-daa!
        x = np.zeros(samples(0.66))
        for at, l, f, k in ((0, 0.10, 440, 0), (0.13, 0.50, 587, 1)):
            place(x, sung(l, glide(l, (0, f * 0.94), (0.03, f), (l, f * (1.0 if k == 0 else 0.99))) * (1 + (0.012 if k else 0) * np.sin(TAU * 6.8 * clock(l))), glide(l, (0, 500), (0.04, 930), (l, 860)),
                          glide(l, (0, 1900), (0.04, 1500), (l, 1430)), 1250 + 5 * k, breath=0.05) * curve(l, (0, 0), (0.012, 1), (l * 0.6, 0.75), (l, 0)), at)
            place(x, smack(0.03, 2100, 0.7, 0.015, 1260 + k), at, 0.35)
        return x
    d = 0.22                                    # eek!
    return sung(d, glide(d, (0, 620), (0.05, 1050), (d, 760)), glide(d, (0, 400), (0.05, 520), (d, 420)), glide(d, (0, 2300), (0.05, 2500), (d, 2200)), 1265, breath=0.08) * curve(d, (0, 0), (0.012, 1), (0.12, 0.8), (d, 0))


# ================================================================ ducks, hats, streaks, crown


@sound("duck_0..1", -18.5, 0.10, tail=0.08)
def duck(i):
    # squeezed and let go: the reed speaks twice, up and back
    f = [620, 740][i]
    return mix(0.36, (unit(toy_squeak(0.15, f, f * 1.9, f * 1.35, 1300 + i)), 0, 1), (unit(toy_squeak(0.13, f * 1.25, f * 1.45, f * 0.8, 1303 + i)), 0.165, 0.55),
               (band_noise(0.12, 1500, 0.8, 1306 + i, 256) * swell(0.12, 0.05), 0.15, 0.25))


@sound("duck_falls", -17.5, 0.14, tail=0.15)
def duck_falls():
    # from the sky: the whistle of all things that fall in cartoons, then it sits round the belly
    drop = whistle(glide(0.52, (0, 1950), (0.52, 620)), 0.05, 1310) * curve(0.52, (0, 0), (0.06, 0.6), (0.46, 1), (0.52, 0))
    return mix(1.05, (drop, 0, 0.42), (thump(300, 140, 0.2, 0.025, 4, 0.12), 0.52, 0.8), (unit(duck(0)), 0.535, 0.9), (unit(duck(1)), 0.80, 0.28))


def boing(d, f, seed, wag=11.0):
    """A long steel spring with something heavy on it: the pitch swings around, slower and slower."""
    t = clock(d)
    swing = np.exp(-t * 5.0) * np.sin(TAU * wag * t * (1 - 0.18 * t / d))
    return harmonics(f * (1 + 0.42 * swing), formants((620, 0.7, 1), (1500, 0.5, 0.5), (2600, 0.4, 0.2), tilt=0.5), 14, seed) * decay(d, d * 0.9, 0.003)


@sound("hat_on", -16, 0.14, tail=0.12)
def hat_on():
    # bonk: a hollow head, and what sits on it wobbles
    bonk = modes([392, 612, 940, 1380], [1, 0.7, 0.35, 0.15], [0.16, 0.12, 0.08, 0.05], 0.3, 0.0008, 1320)
    return mix(0.78, (bonk, 0, 1), (thump(320, 180, 0.12, 0.015, 4, 0.08), 0, 0.7), (unit(boing(0.62, 205, 1321)), 0.05, 0.42))


@sound("hat_0..7", [-19, -19.5, -19, -20, -19, -19, -19, -19], 0.12, tail=0.10)
def hat(i):
    # what each of the eight says when somebody taps it
    if i == 0:                                  # bucket
        return mix(0.5, (modes([466, 1010, 1420, 2120, 2890], [1, 0.8, 0.5, 0.3, 0.12], [0.34, 0.26, 0.2, 0.12, 0.08], 0.5, 0.0006, 1330), 0, 0.8), (thump(260, 180, 0.1, 0.02, 3, 0.07), 0, 0.4),
                   (modes([620, 1330, 2210], [1, 0.5, 0.2], [0.12, 0.08, 0.05], 0.2, 0.0006, 1331), 0.13, 0.3), (modes([600, 1300, 2160], [1, 0.5, 0.2], [0.1, 0.07, 0.04], 0.2, 0.0006, 1332), 0.21, 0.2))
    if i == 1:                                  # wig of seaweed
        return mix(0.42, (smack(0.16, 700, 0.9, 0.09, 1335, edge=0.6), 0, 1.0), (bubbles(0.3, 60, 420, 1500, 1336), 0.03, 0.8), (smack(0.12, 520, 0.8, 0.07, 1337, edge=0.5), 0.14, 0.6), (bubble(520, 1.5), 0.24, 0.4))
    if i == 2:                                  # frying pan with an egg
        pan = modes([587, 1240, 1610, 2480, 3350], [1, 0.7, 0.55, 0.3, 0.12], [0.55, 0.42, 0.34, 0.2, 0.1], 0.6, 0.0006, 1340)
        return mix(0.62, (pan, 0, 0.8), (wood(420, 0.1, 0.05, 0.6, 1341), 0, 0.5), (crackle(0.5, 420, 1400, 4600, 1342, ring=0.003) * swell(0.5, 0.08), 0.05, 0.10))
    if i == 3:                                  # nest: two peeps
        x = np.zeros(samples(0.44))
        for k, (at, f) in enumerate(((0, 1), (0.10, 1.12), (0.24, 1.2))):
            l = 0.075
            place(x, unit(tone(glide(l, (0, 1750 * f), (l * 0.4, 2350 * f), (l, 1650 * f))) + 0.25 * tone(glide(l, (0, 3500 * f), (l * 0.4, 4700 * f), (l, 3300 * f)))) * swell(l, l * 0.35, 0.6, 0.8), at, 0.9 - 0.12 * k)
        return x + mix(0.44, (crackle(0.12, 260, 900, 3000, 1345, ring=0.003), 0.02, 0.06))
    if i == 4:                                  # old boot: leather, a sole that has come loose
        return mix(0.42, (thump(420, 250, 0.14, 0.02, 4, 0.08), 0, 0.5), (smack(0.12, 720, 0.9, 0.06, 1350, edge=0.7), 0, 1.0), (unit(creak(0.2, glide(0.2, (0, 50), (0.2, 110)), [(420, 1, 0.05), (980, 0.5, 0.03), (1650, 0.2, 0.02)], 1351)) * swell(0.2, 0.1), 0.07, 0.4),
                   (smack(0.09, 980, 0.8, 0.045, 1352), 0.21, 0.9), (wood(520, 0.08, 0.04, 0.4, 1353), 0.21, 0.35))
    if i == 5:                                  # octopus: suckers let go one after the other
        return mix(0.46, *[(np.tanh(2 * tone(glide(0.05, (0, 300 + 70 * k), (0.05, 760 + 150 * k))) * decay(0.05, 0.06, 0.003)), at, g) for k, (at, g) in enumerate(((0, 1), (0.085, 0.8), (0.155, 0.7), (0.215, 0.6)))],
                   (unit(sung(0.2, glide(0.2, (0, 300), (0.1, 420), (0.2, 280)), glide(0.2, (0, 380), (0.2, 420)), glide(0.2, (0, 800), (0.2, 760)), 1355)) * swell(0.2, 0.08), 0.24, 0.35))
    if i == 6:                                  # head of a fish: it still has an opinion
        return mix(0.42, (smack(0.14, 900, 0.8, 0.07, 1360, edge=0.8), 0, 0.9), (glug(560, 0.12, 1361, 0.7), 0.09, 0.9), (glug(470, 0.12, 1362, 0.7), 0.22, 0.6))
    return mix(0.9, (ship_bell(note(16), 0.9, 0.9, 1365, 0.7), 0, 0.8), (ship_bell(note(16), 0.6, 0.7, 1366, 0.6), 0.26, 0.35), (bubbles(0.5, 26, 300, 900, 1367), 0.1, 0.35))   # bell buoy


@sound("hat_off", -17.5, 0.14, tail=0.15)
def hat_off():
    # free at last: a cork leaves the bottle, it whirls away and falls into the sea
    pop = np.tanh(2.2 * tone(glide(0.07, (0, 330), (0.07, 900))) * decay(0.07, 0.07, 0.002))
    whirl = band_noise(0.6, glide(0.6, (0, 700), (0.2, 1500), (0.6, 600)), 0.5, 1370, 512) * swell(0.6, 0.16) * (1 + 0.6 * np.sin(TAU * np.cumsum(glide(0.6, (0, 16), (0.6, 8))) / SR))
    return mix(1.15, (pop, 0, 0.9), (whirl, 0.04, 0.7), (smack(0.2, 620, 0.9, 0.11, 1371, edge=0.6), 0.72, 0.8), (thump(240, 110, 0.16, 0.03, 3, 0.1), 0.72, 0.3), (bubbles(0.35, 40, 320, 1100, 1372), 0.76, 0.8), (bubble(420, 1.5), 0.98, 0.35))


@sound("streak_0..3", [-19, -18.5, -18, -17], 0.18, tail=0.25)
def streak(i):
    # every superb burger in a row adds a rung to the ladder; the fourth is a small triumph
    rungs = [0, 4, 7, 12, 16, 19][:3 + i]
    step = 0.062
    x = chime([r + 12 for r in rungs], [step * k for k in range(len(rungs))], 0.95) * 0.6
    for k, r in enumerate(rungs):
        place(x, pluck(note(r + 12), 0.4, 0.35, 0.6, 1380 + k), step * k, 0.30)
    end = step * (len(rungs) - 1)
    place(x, ding(note(rungs[-1] + 12), 0.5, 0.45, 0.4, 1390), end, 0.24)
    if i >= 2:
        for r in (0, 4, 7):
            place(x, brass(note(r), 0.34, 1392 + r, 1), end, 0.16 + 0.05 * (i - 2))
    if i == 3:
        for k in range(6):
            place(x, ding(note([24, 28, 31, 24, 28, 31][k] - 12), 0.35, 0.3, 0.25, 1400 + k), end + 0.10 + 0.05 * k, 0.12 * 0.9 ** k)
    return x


@sound("flame", -19, 0.10, tail=0.12)
def flame():
    # the gas catches: a soft breath in, a deep fwoomp, the ring of flames settles
    d = 0.72
    f = glide(d, (0, 420), (0.07, 300), (0.16, 900), (0.4, 620), (d, 520))
    roar = band_noise(d, f, 0.9, 1410, 512) * curve(d, (0, 0), (0.05, 0.25), (0.07, 0.15), (0.12, 1), (0.3, 0.5), (d, 0)) * (1 + 0.35 * drift(d, 32, 1411))
    return mix(d, (unit(roar), 0, 0.9), (thump(210, 85, 0.3, 0.05, 3, 0.2), 0.075, 0.7), (crackle(0.4, 160, 900, 3000, 1412, ring=0.003), 0.14, 0.05))


@sound("crown", -17, 0.22, tail=0.35)
def crown():
    # three heralds with very small trumpets
    x = np.zeros(samples(1.15))
    for at, l, chord, g in ((0, 0.10, (0, 4), 0.8), (0.12, 0.10, (0, 4), 0.8), (0.24, 0.12, (4, 7), 0.9), (0.40, 0.55, (7, 12, 16), 1)):
        for k, s in enumerate(chord):
            place(x, brass(note(s), l, 1420 + 7 * k + int(at * 100)), at, g * 0.45)
    for k, s in enumerate((24, 28, 31, 36, 31)):
        place(x, ding(note(s - 12), 0.5, 0.4, 0.3, 1440 + k), 0.44 + 0.07 * k, 0.16 * 0.93 ** k)
    return x + mix(1.15, (thump(190, 110, 0.16, 0.03, 3, 0.12), 0.40, 0.45))


@sound("air_crash", -15.5, 0.16, tail=0.2)
def air_crash():
    # two pranks meet in the middle: they whistle towards each other, crack, feathers and stars, both fall into the sea
    a = whistle(glide(0.24, (0, 700), (0.24, 1500)), 0.05, 1450) * swell(0.24, 0.2, 0.8, 0.3)
    b = whistle(glide(0.24, (0, 1750), (0.24, 1120)), 0.05, 1451) * swell(0.24, 0.2, 0.8, 0.3)
    x = mix(1.35, (a, 0, 0.35), (b, 0, 0.3), (slapstick(390, 1452), 0.235, 1.05), (unit(gull([(0, 0.13, 700, 1020, 520, 1)], 1455)), 0.29, 0.42), (unit(toy_squeak(0.16, 520, 980, 460, 1456)), 0.40, 0.25),
            (whistle(glide(0.34, (0, 1500), (0.34, 560)), 0.05, 1457) * swell(0.34, 0.1), 0.52, 0.30), (smack(0.22, 560, 0.9, 0.12, 1458, edge=0.6), 0.88, 0.9), (thump(230, 100, 0.2, 0.03, 3, 0.12), 0.88, 0.4), (bubbles(0.4, 46, 300, 1100, 1459), 0.92, 0.8))
    for k, s in enumerate((24, 19, 26, 21)):
        place(x, ding(note(s), 0.35, 0.3, 0.3, 1462 + k), 0.31 + 0.07 * k, 0.2 * 0.88 ** k)
    return x


@sound("buoy", -20, 0.14, tail=0.2)
def buoy():
    # somebody nudged the clock: the little bell inside, water slaps against the cork
    return mix(0.95, (ship_bell(note(12), 0.9, 1.0, 1470, 0.5), 0.02, 0.8), (smack(0.12, 640, 0.8, 0.07, 1471, edge=0.5), 0, 0.5), (ship_bell(note(12), 0.6, 0.8, 1472, 0.4), 0.38, 0.3),
               (bubble(430, 1.4), 0.16, 0.35), (bubble(560, 1.4), 0.52, 0.22))


@sound("poke_0..1", -21, 0.08, tail=0.06)
def poke(i):
    # a finger in a soft belly
    f = [470, 540][i]
    return mix(0.2, (np.tanh(1.8 * tone(glide(0.13, (0, f), (0.04, f * 0.76), (0.13, f * 1.5))) * swell(0.13, 0.025, 0.6, 1.0)), 0, 0.9), (smack(0.05, 700, 0.6, 0.03, 1480 + i, edge=0.4), 0, 0.35))


# ================================================================ the hands: one ladder for both thumbs

@sound("rung_0..9", [-19.5, -19.5, -19.5, -19.5, -20, -20, -20.5, -20.5, -21, -21], 0.16, tail=0.22)
def rung(i):
    """F G A C D over two octaves. Every perfect touch, left or right, is the next one; the higher, the more it glitters."""
    s = [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5)
    f = note(s)
    x = mallet(f, 0.55, seed=1500 + i) + 0.26 * mallet(f * 2, 0.55, 1.2, 1510 + i)
    place(x, pluck(note(s + 12), 0.3, 0.22, 0.7, 1520 + i), 0.004, 0.22)
    for k in range(i // 3):                      # one more spark on every third rung
        place(x, ding(note(s + [12, 19, 24][k]), 0.22, 0.18, 0.3, 1530 + 7 * i + k), 0.05 + 0.045 * k, 0.16)
    return mix(0.55, (x, 0, 1), (wood(f * 2.02, 0.05, 0.02, 0.6, 1540 + i), 0, 0.22))


@sound("fill_0..2", [-17, -16.5, -18], 0.16, tail=0.2)
def fill(i):
    # ba - dum - tss: the layers that waited for the beef land one after the other
    if i < 2:
        f = [349, 233][i]                        # F and B flat, high little toms: a phone cannot play deep ones
        skin = modes([f, f * 1.59, f * 2.14, f * 2.65, f * 3.6], [1, 0.75, 0.6, 0.4, 0.25], [0.22, 0.13, 0.10, 0.07, 0.05], 0.34, 0.0008, 1550 + i)
        return mix(0.36, (np.tanh(2.2 * skin), 0, 0.8), (thump(f * 1.7, f * 0.8, 0.16, 0.02, 4, 0.11), 0, 0.4), (smack(0.05, 1900, 0.9, 0.028, 1552 + i), 0, 0.55))
    air = band_noise(0.62, glide(0.62, (0, 7200), (0.62, 5600)), 0.7, 1555, 256) * decay(0.62, 0.42, 0.0015)
    metal = modes([2960, 4170, 5480, 6830, 8120], [0.5, 0.7, 1, 0.8, 0.5], [0.5, 0.44, 0.38, 0.3, 0.24], 0.62, 0.0012, 1556)
    return mix(0.64, (unit(air), 0, 0.8), (unit(metal), 0, 0.36), (thump(330, 200, 0.12, 0.02, 4, 0.08), 0, 0.3))


# ================================================================ last laughs

@sound("drumroll", -20, 0.12, end=0.01, tail=0.06)
def drumroll():
    """Two sticks, faster than one can count, louder and louder; it stops in the middle of the air."""
    d, r = 1.6, rng(1560)
    x = np.zeros(samples(d + 0.1))
    t, k = 0.0, 0
    while t < d - 0.02:
        a = 0.25 + 0.75 * (t / d) ** 1.4
        hit = smack(0.07, 2100 + 260 * (k % 2) + r.uniform(-90, 90), 1.1, 0.045, 1561 + k % 23, edge=0.5)
        place(x, hit, t, a * r.uniform(0.8, 1) * (1 if k % 2 else 0.86))
        place(x, thump(230, 185, 0.07, 0.01, 2, 0.05), t, 0.55 * a)
        t += 0.038 + r.uniform(-0.003, 0.003)
        k += 1
    return x


@sound("whistle_0..1", -23, 0.16, tail=0.2)
def innocent(i):
    # nobody here has thrown anything: hands on the back, eyes on the sky
    tune = [[(19, 0.17), (21, 0.13), (16, 0.24), (None, 0.10), (14, 0.15), (12, 0.34)],
            [(16, 0.14), (19, 0.14), (21, 0.24), (None, 0.08), (19, 0.14), (16, 0.12), (14, 0.36)]][i]
    x = np.zeros(samples(1.35))
    at, last = 0.0, tune[0][0] - 3
    for k, (n, d) in enumerate(tune):
        if n is None:
            at += d
            last = 9
            continue
        t = clock(d)
        f = glide(d, (0, note(last)), (min(0.055, d * 0.4), note(n)), (d, note(n))) * (1 + 0.012 * np.sin(TAU * 6.1 * t) * np.minimum(1, t / 0.12))
        place(x, whistle(f, 0.07, 1570 + 10 * i + k) * curve(d, (0, 0), (0.02, 1), (d - 0.03, 0.85), (d, 0)), at, 1)
        at += d - 0.012
        last = n
    return x


@sound("smack", -19, 0.12, tail=0.12)
def big_kiss():
    # lips press, stretch and let go like a plunger
    pull = harmonics(glide(0.2, (0, 210), (0.2, 330)), formants((520, 0.5, 1), (1250, 0.3, 0.5), tilt=0.6), 10, 1590) * swell(0.2, 0.16)
    let = tone(glide(0.05, (0, 460), (0.05, 1500))) * decay(0.05, 0.05, 0.002)
    return mix(0.42, (unit(pull), 0, 0.35), (bubbles(0.2, 60, 900, 2300, 1591) * swell(0.2, 0.17), 0, 0.25), (np.tanh(3 * let), 0.2, 0.9),
               (smack(0.06, 1500, 0.8, 0.03, 1592), 0.2, 0.7), (bubble(620, 1.7), 0.235, 0.3))


@sound("bone", -21, 0.16, tail=0.18)
def bone():
    # a fish bone on the counter, laid down like a coin
    x = np.zeros(samples(0.5))
    for k, (at, g) in enumerate(((0, 1), (0.105, 0.62), (0.175, 0.42), (0.222, 0.28), (0.252, 0.18))):
        f = 1720 * (1 + 0.035 * k)
        place(x, modes([f, f * 1.86, f * 3.1], [1, 0.5, 0.25], [0.09, 0.06, 0.035], 0.14, 0.0006, 1600 + k), at, g)
        place(x, wood(620, 0.06, 0.03, 0.5, 1606 + k), at, 0.35 * g)
    return x


@sound("fizz", -20, 0.14, tail=0.2)
def fizz():
    # glowing feet, cold sea, bliss
    d = 1.0
    steam = band_noise(d, glide(d, (0, 5200), (0.25, 4300), (d, 3000)), 0.9, 1610, 256) * curve(d, (0, 0), (0.02, 1), (0.3, 0.6), (d, 0), power=1.3)
    boil = bubbles(d, curve(d, (0, 150), (0.4, 70), (d, 10)), 380, 1700, 1611) * curve(d, (0, 0.6), (0.2, 1), (d, 0.1))
    aah = sung(0.5, glide(0.5, (0, 300), (0.12, 360), (0.5, 236)), glide(0.5, (0, 640), (0.5, 760)), glide(0.5, (0, 1180), (0.5, 1080)), 1612, 0.2, breath=0.3) * swell(0.5, 0.14)
    return mix(1.35, (thump(260, 120, 0.12, 0.02, 3, 0.09), 0, 0.5), (unit(steam), 0, 0.75), (unit(boil), 0.03, 0.6), (unit(aah), 0.72, 0.42))


@sound("splat_cloth", -17.5, 0.12, tail=0.12)
def splat_cloth():
    # a wet cloth meets a face, hangs there for a moment and slides off
    slide = band_noise(0.36, glide(0.36, (0, 1500), (0.36, 520)), 0.5, 1620, 256) * curve(0.36, (0, 0), (0.1, 0.8), (0.3, 0.6), (0.36, 0))
    return mix(0.9, (smack(0.14, 900, 1.0, 0.09, 1621, edge=0.6), 0, 1), (thump(280, 130, 0.14, 0.02, 4, 0.1), 0, 0.7), (bubbles(0.2, 90, 500, 1900, 1622), 0.02, 0.4),
               (unit(slide), 0.30, 0.28), (bubble(540, 1.3), 0.70, 0.35), (bubble(700, 1.5), 0.80, 0.22))


@sound("gurgle", -20.5, 0.14, tail=0.2)
def gurgle():
    # the water runs off through the gaps in the planks, and the last of it with a long swallow
    d = 1.3
    run = band_noise(d, glide(d, (0, 1500), (0.8, 900), (d, 600)), 0.8, 1630, 512) * curve(d, (0, 0), (0.05, 0.8), (0.6, 0.5), (d, 0))
    x = mix(d + 0.25, (unit(run), 0, 0.4), (bubbles(d, curve(d, (0, 110), (0.8, 50), (d, 6)), 300, 1300, 1631), 0, 0.7))
    for k, (at, h, g) in enumerate(((0.18, 620, 0.4), (0.42, 540, 0.5), (0.62, 480, 0.55), (0.80, 430, 0.7), (0.95, 385, 0.8), (1.10, 330, 1.0))):
        place(x, glug(h, 0.13, 1632 + k, 0.7), at, g)
    return x


@sound("soul", -21.5, 0.3, tail=0.45)
def soul():
    # the burnt patty goes to heaven: a very small harp, and somebody sighs for it
    x = np.zeros(samples(1.25))
    for k, n in enumerate((12, 16, 19, 24, 28)):
        place(x, pluck(note(n), 0.9, 0.9, 0.9, 1640 + k), 0.085 * k, 0.8 - 0.05 * k)
        place(x, ding(note(n + 12), 0.4, 0.35, 0.2, 1646 + k), 0.085 * k + 0.004, 0.10)
    d = 0.95
    aah = sung(d, glide(d, (0, note(4)), (0.3, note(7)), (d, note(7) * 0.985)), glide(d, (0, 700), (0.3, 860), (d, 760)), glide(d, (0, 1150), (0.3, 1320), (d, 1180)), 1652, 0.0, breath=0.7) * swell(d, 0.34)
    return mix(1.35, (x, 0, 1), (unit(aah), 0.16, 0.34))


@sound("jelly", -19.5, 0.12, tail=0.15)
def jelly():
    # the whole kitchen wobbles like a pudding
    d = 0.95
    t = clock(d)
    wag = np.sin(TAU * np.cumsum(glide(d, (0, 11.5), (d, 6.5))) / SR)
    f = glide(d, (0, 330), (d, 210)) * (1 + 0.24 * wag * np.exp(-2.2 * t))
    x = harmonics(f, formants((520, 0.7, 1), (1400, 0.4, 0.35), tilt=0.8), 12, 1660) * curve(d, (0, 0), (0.012, 1), (0.5, 0.45), (d, 0)) * (0.65 + 0.35 * wag)
    return mix(d, (unit(x), 0, 0.8), (thump(240, 120, 0.2, 0.03, 3, 0.14), 0, 0.6), (smack(0.06, 1100, 0.9, 0.03, 1661), 0, 0.35))


@sound("pop", -21, 0.10, tail=0.10)
def pop():
    # the bubble at a sleeping nose
    snap = tone(glide(0.045, (0, 900), (0.045, 2300))) * decay(0.045, 0.045, 0.0012)
    return mix(0.2, (np.tanh(3 * snap), 0, 1), (smack(0.03, 3200, 0.8, 0.014, 1670), 0, 0.5), (bubble(1250, 1.5), 0.05, 0.25), (bubble(1700, 1.6), 0.10, 0.18))


@sound("snore", -27, 0.16, tail=0.2)
def snore():
    # the sea is asleep: in with a growl, out with a whistle
    d = 0.85
    pull = belch(d, glide(d, (0, 24), (0.5, 33), (d, 27)), glide(d, (0, 300), (d, 430)), glide(d, (0, 760), (d, 900)), 1680, 0.15, 0.05) * curve(d, (0, 0), (0.45, 1), (0.8, 0.7), (d, 0))
    out = 0.85
    blow = whistle(glide(out, (0, 620), (0.35, 880), (out, 560)), 0.3, 1682) * swell(out, 0.3)
    return mix(1.95, (pull, 0, 1), (blow, 0.98, 0.34), (bubbles(0.7, 14, 500, 900, 1684), 1.05, 0.3))


@sound("sniff", -23, 0.10, tail=0.08)
def sniff():
    x = np.zeros(samples(0.42))
    for k, (at, g) in enumerate(((0, 0.8), (0.18, 1.0))):
        place(x, unit(band_noise(0.15, glide(0.15, (0, 1500), (0.15, 3300)), 0.45, 1690 + k, 256)) * curve(0.15, (0, 0), (0.09, 1), (0.13, 0.8), (0.15, 0)), at, g)
    return x


@sound("crunch", -20, 0.10, tail=0.08)
def crunch():
    x = np.zeros(samples(0.4))
    for k, at in enumerate((0, 0.17)):
        place(x, crackle(0.15, 520, 900, 5200, 1700 + k, ring=0.004) * swell(0.15, 0.02), at, 1.0 - 0.2 * k)
        place(x, smack(0.07, 1300, 0.9, 0.035, 1702 + k), at, 0.5)
        place(x, thump(230, 150, 0.07, 0.01, 2, 0.05), at, 0.4)
    return x


def main(names):
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names or SOUNDS:
        write_wav(OUT / f"{name}.wav", render(name), seed=zlib.crc32(name.encode()))
    print(f"{len(names or SOUNDS)} sounds in {OUT}")


if __name__ == "__main__":
    main(sys.argv[1:])

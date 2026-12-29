#!/usr/bin/env python3
"""Measures the finished music (we check with numbers and pictures, not ears).

`python3 Audio/music_check.py [--pictures DIR]`  levels, spectrum, loop seams
`python3 Audio/music_check.py --notes`           clashing held notes in the score
"""
import re
import struct
import subprocess
import sys
import zlib

import numpy as np

import music
from music_engine import OUT, SR, loudness, oversampled_peak

BANDS = (0, 200, 500, 1000, 2000, 2500, 5000, 8000, 16000)


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2).T.astype(float)


def ebur(path):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    e = e[e.rindex('Summary'):]
    return [float(re.search(k + r':\s+(-?[\d.]+)', e)[1]) for k in ('I', 'LRA', 'Peak')]


def spectrum(x):
    p = np.abs(np.fft.rfft(x * 1.0, axis=1)) ** 2
    f = np.fft.rfftfreq(x.shape[1], 1 / SR)
    tot = p.sum()
    return [10 * np.log10(p[:, (f >= a) & (f < b)].sum() / tot + 1e-12) for a, b in zip(BANDS, BANDS[1:])]


def seam(x):
    """Largest sample step and curvature across the join, against the rest of the file."""
    y = np.concatenate([x[:, -800:], x[:, :800]], axis=1)
    d2 = np.abs(np.diff(y, 2, axis=1)).max(axis=0)
    ref = np.percentile(np.abs(np.diff(x, 2, axis=1)).max(axis=0), 99)
    lev = lambda z: 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-9)
    return d2[796:802].max() / ref, lev(x[:, -640:]), lev(x[:, :640])


def png(path, img):
    """8-bit RGB PNG from a height x width x 3 array."""
    h, w, _ = img.shape
    raw = b''.join(b'\0' + r.tobytes() for r in img.astype(np.uint8))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))


def picture(x, path, bar=None, width=1500, lo=40, hi=15000, span=75):
    """Log-frequency spectrogram (three FFT sizes) over a waveform.  Lines: 100, 200, 500, 1k, 2k, 5k, 10k Hz."""
    rows, img = 460, np.zeros((460 + 130, width, 3))
    f = np.geomspace(hi, lo, rows)
    c = np.linspace(0, len(x) - 1, width).astype(int)
    S = np.zeros((rows, width))
    for n, a, b in ((8192, 0, 300), (4096, 300, 1200), (1024, 1200, 1e9)):
        pad = np.pad(x, n // 2)
        fr = np.stack([pad[i:i + n] for i in c]) * np.hanning(n)
        P = np.abs(np.fft.rfft(fr, axis=1)).T / n * 4
        sel = (f >= a) & (f < b)
        S[sel] = P[np.clip(np.round(f[sel] * n / SR).astype(int), 0, n // 2)]
    v = np.clip(1 + (20 * np.log10(S + 1e-9) - 20 * np.log10(S.max())) / span, 0, 1)
    img[:rows] = 255 * np.stack([np.clip(v * 1.6 - .1, 0, 1), np.clip(v * 2.2 - 1.1, 0, 1), np.clip(np.where(v < .5, v * 1.4, 1.3 - v * 1.3) + np.clip(v * 5 - 4.2, 0, 1), 0, 1)], axis=2)
    for g in (100, 200, 500, 1000, 2000, 5000, 10000):
        img[np.argmin(abs(f - g)), ::6] = 170
    e = np.linspace(0, len(x), width + 1).astype(int)
    for i in range(width):
        s = x[e[i]:e[i + 1]]
        if len(s):
            img[rows + 65 - int(64 * min(1, s.max())):rows + 66 - int(64 * max(-1, s.min())), i] = (120, 200, 255)
    if bar:
        for k in range(int(len(x) / SR / bar) + 1):
            q = min(width - 1, int(k * bar * SR / len(x) * width))
            img[rows:rows + (130 if k % 4 == 0 else 12), q] = 255
    png(path, img)


def report(pictures=None):
    print('file               seconds    LUFS   LRA  dBTP   DC      kB   ' + ' '.join(f'{b:>6}' for b in BANDS[:-1]) + '   edges / seam')
    size = 0
    for name in music.SCORES:
        path = OUT / f'music_{name}.flac'
        x = decode(path)
        i, lra, pk = ebur(path)
        kb = path.stat().st_size / 1024
        size += kb
        T = music.SCORES[name]()
        end = ('seam %.2f of p99, %.0f > %.0f dB' % seam(x)) if T.loop else f'first {abs(x[:, 0]).max():.5f} last {abs(x[:, -1]).max():.5f}'
        print(f'music_{name:12s} {x.shape[1] / SR:8.4f}  {i:6.1f} {lra:5.1f} {pk:5.1f}  {x.mean():+.5f} {kb:6.0f} ' + ' '.join(f'{b:6.1f}' for b in spectrum(x)) + '   ' + end)
        if pictures:
            picture(x.mean(axis=0), f'{pictures}/music_{name}.png', bar=T.per_bar * 60 / T.bpm)
    print(f'total {size / 1024:.2f} MB')


def clashes():
    """Semitones and minor ninths between pitched parts that sound together for a third of a beat or more."""
    pitched = ('whistle', 'clarinet', 'xylophone', 'trumpet', 'trombone', 'tuba', 'bass', 'guitar', 'pizz', 'concertina', 'marimba')
    names = 'C Db D Eb E F Gb G Ab A Bb B'.split()
    for name, f in music.SCORES.items():
        T = f()
        T.listen()
        ev = [(b, b + min(d * (.45 if "'" in k else 1), .6 if p.name in ('guitar', 'pizz', 'xylophone') else 99), m, p.name)
              for p in T.parts if p.name in pitched for b, d, ms, v, k in p.notes for m in ms]
        ev.sort()
        for i, a in enumerate(ev):
            for c in ev[i + 1:]:
                if c[0] >= a[1]:
                    break
                o = min(a[1], c[1]) - c[0]
                if a[3] != c[3] and o >= .45 and (abs(a[2] - c[2]) in (1, 13) or (abs(a[2] - c[2]) > 13 and abs(a[2] - c[2]) % 12 == 1 and o > .9)):
                    lo, hi = sorted((a, c), key=lambda q: q[2])
                    n = lambda q: f'{q[3]} {names[q[2] % 12]}{q[2] // 12 - 1}'
                    print(f'{name} bar {int(c[0] // T.per_bar) + 1} beat {c[0] % T.per_bar + 1:.2f}: {n(lo)} / {n(hi)} for {o:.2f}')


if __name__ == '__main__':
    if '--notes' in sys.argv:
        clashes()
    else:
        report(sys.argv[sys.argv.index('--pictures') + 1] if '--pictures' in sys.argv else None)

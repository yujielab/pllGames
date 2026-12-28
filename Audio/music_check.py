#!/usr/bin/env python3
"""Measures the finished music (we check with numbers and pictures, not ears).

`python3 Audio/music_check.py [--pictures DIR]`  levels, spectrum, loop seams
`python3 Audio/music_check.py --notes`           clashing held notes in the score
"""
import re
import subprocess
import sys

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
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-filter_complex',
                            '[0]asplit[a][b];[a]showspectrumpic=s=1500x520:legend=0:scale=log:fscale=log:start=60:stop=12000:drange=80[s];'
                            '[b]aformat=channel_layouts=mono,showwavespic=s=1500x140[w];[s][w]vstack', '-frames:v', '1',
                            f'{pictures}/music_{name}.png'], check=True)
    print(f'total {size / 1024:.2f} MB')


def clashes():
    """Semitones and minor ninths between pitched parts that sound together for a third of a beat or more."""
    pitched = ('whistle', 'clarinet', 'xylophone', 'trumpet', 'trombone', 'tuba', 'bass', 'guitar', 'pizz', 'concertina', 'marimba')
    names = 'C Db D Eb E F Gb G Ab A Bb B'.split()
    for name, f in music.SCORES.items():
        T = f()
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

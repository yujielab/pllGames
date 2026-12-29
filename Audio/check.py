"""Measures finished sounds: `python3 Audio/check.py [names] [--sheet out.png] [--strict]`.

Table: seconds, peak dBFS, loudest 0.2 s and whole file in LUFS, DC, share of the energy (percent)
below 200 Hz, in 200..2000, 2000..5000, above; what a phone speaker loses (loudness after a steep
cut at 300 Hz, in dB: more than about 4 means that the sound lives on bass it cannot play); first
and last sample; seam for loops.
The sheet shows, for each sound, its waveform above a spectrogram on a pitch axis (60 Hz to 16 kHz,
lines at 200, 1000 and 5000 Hz, 80 dB range)."""
import sys
from pathlib import Path

import numpy as np

from effects import SOUNDS
from synth import SR, filt, loudness, read_wav, write_png

FOLDER = Path(__file__).resolve().parent.parent / "App" / "Sounds"
GLYPH = {  # 3 x 5 letters, one octal digit a row
    "a": "25755", "b": "65656", "c": "34443", "d": "65556", "e": "74647", "f": "74644", "g": "34553", "h": "55755", "i": "72227",
    "j": "11152", "k": "55655", "l": "44447", "m": "57755", "n": "65555", "o": "25552", "p": "65644", "q": "25573", "r": "65655",
    "s": "34216", "t": "72222", "u": "55557", "v": "55552", "w": "55775", "x": "55255", "y": "55222", "z": "71247", "0": "75557",
    "1": "26227", "2": "71747", "3": "71717", "4": "55711", "5": "74717", "6": "74757", "7": "71122", "8": "75757", "9": "75717",
    "_": "00007", ".": "00002", "-": "00700", " ": "00000"}


def label(img, text, x, y, scale=2):
    for c in text:
        for r, row in enumerate(GLYPH.get(c, "00000")):
            for b in range(3):
                if int(row) >> (2 - b) & 1:
                    img[y + r * scale:y + (r + 1) * scale, x + b * scale:x + (b + 1) * scale] = 255
        x += 4 * scale


def tile(name, x, w=300, wave_h=46, spec_h=130):
    img = np.full((wave_h + spec_h + 16, w + 6, 3), 24, np.uint8)
    label(img, f"{name} {len(x) / SR:.2f}", 2, 2)
    cols = np.linspace(0, len(x), w + 1).astype(int)
    for i in range(w):
        part = x[cols[i]:max(cols[i + 1], cols[i] + 1)]
        a = int((1 - np.clip(part.max(), -1, 1)) * (wave_h - 1) / 2)
        b = int((1 - np.clip(part.min(), -1, 1)) * (wave_h - 1) / 2)
        img[14 + a:15 + b, i] = (120, 200, 255)
    size = 1024
    pad = np.pad(x, size // 2)
    mid = np.linspace(0, len(x) - 1, w).astype(int)
    s = np.abs(np.fft.rfft(pad[mid[:, None] + np.arange(size)] * np.hanning(size), axis=1)) / (size / 4)
    f = np.geomspace(60, 16000, spec_h)
    db = 20 * np.log10(np.maximum(s[:, np.clip((f * size / SR).round().astype(int), 1, size // 2)], 1e-6)).T[::-1]
    v = np.clip((db + 90) / 80, 0, 1)
    img[14 + wave_h:14 + wave_h + spec_h, :w] = np.stack([255 * np.clip(v * 2.2 - 0.6, 0, 1), 255 * np.clip(v * 1.8 - 0.8, 0, 1) + 40 * v,
                                                        255 * np.clip(np.sin(v * np.pi * 0.95), 0, 1) * 0.75], -1)
    for g in (200, 1000, 5000):
        r = 14 + wave_h + spec_h - 1 - int(np.log(g / 60) / np.log(16000 / 60) * (spec_h - 1))
        img[r, :w:4] = 150
    return img


def shares(x):
    p = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return [100 * p[(f >= a) & (f < b)].sum() / p.sum() for a, b in ((0, 200), (200, 2000), (2000, 5000), (5000, 3e4))]


def main(args):
    sheet = strict = None
    if "--sheet" in args:
        i = args.index("--sheet")
        sheet = args[i + 1]
        del args[i:i + 2]
    if "--strict" in args:
        args.remove("--strict")
        strict = True
    names = args or sorted(p.stem for p in FOLDER.glob("*.wav") if not p.stem.startswith("music"))
    tiles, bad = [], []
    print(f"{'name':16}{'sec':>6}{'peak':>7}{'S200':>7}{'whole':>7}{'dc':>9}  <200 -2k -5k  >5k  phone  first/last  seam")
    for name in names:
        x, sr = read_wav(FOLDER / f"{name}.wav")
        ring = SOUNDS[name][4] if name in SOUNDS else name.endswith("_loop")
        peak = 20 * np.log10(np.abs(x).max())
        w = filt(np.concatenate([x, x]) if ring else x, ("high", 1500, 0.71, 4.0), ("hp", 38, 0.5))
        whole = -0.691 + 10 * np.log10(np.mean(w ** 2))
        dc = x.mean()
        seam = ""
        if ring:
            step = np.abs(np.diff(x))
            a, b = (np.sqrt(np.mean(v ** 2)) for v in (x[:4410], x[-4410:]))
            seam = f"jump {abs(x[0] - x[-1]) / step.std():.1f} sd, level {20 * np.log10(a / b):+.1f} dB"
        elif max(abs(x[0]), abs(x[-1])) > 2e-4:
            bad.append(f"{name}: edge")
        if peak > -2.98 or abs(dc) > 1e-3 or sr != SR:
            bad.append(f"{name}: peak, dc or rate")
        s = shares(x)
        print(f"{name:16}{len(x) / SR:6.2f}{peak:7.1f}{loudness(x):7.1f}{whole:7.1f}{dc:9.5f} "
              + " ".join(f"{v:4.0f}" for v in s) + f"  {loudness(filt(x, ('hp', 300), ('hp', 300))) - loudness(x):5.1f}  {x[0]:+.4f} {x[-1]:+.4f}  {seam}")
        if sheet:
            tiles.append(tile(name, x))
    if sheet:
        per = 5
        blank = np.zeros_like(tiles[0])
        tiles += [blank] * (-len(tiles) % per)
        write_png(sheet, np.concatenate([np.concatenate(tiles[i:i + per], 1) for i in range(0, len(tiles), per)], 0))
    print("problems:", bad or "none")
    if strict and bad:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1:])

# Music

A small cartoon pit band, written and synthesised in this folder. No samples, no
network, only Python 3 and numpy; `ffmpeg` encodes. All tunes are original: one hook
(scale steps 3 5 6, a breath, 5) runs through every piece.

    python3 Audio/music.py                 # everything, about 80 s
    python3 Audio/music.py match rush      # single pieces
    python3 Audio/music_check.py           # loudness, true peak, spectrum, seams
    python3 Audio/music_check.py --pictures DIR   # also spectrograms with bar lines
    python3 Audio/music_check.py --notes   # long semitone clashes in the score

`music.py` is the score, `music_engine.py` reads, humanises, mixes and masters it,
`instruments.py` holds the instruments. Seeds come from track and part names, so a
render gives the same files every time.

| file (`App/Sounds/*.flac`) | tempo | key | bars | seconds | form |
|---|---|---|---|---|---|
| music_title | 112 | F | 32 x 4/4 | 68.57 loop | intro 4, A 8, A' 8, B 4, A'' 8 |
| music_match | 153.6 | B flat | 48 x 4/4 | 75.000 loop | intro 4, A 8, A' 8, B 8 (G minor), C 8 stop time, A'' 8, tag 4 |
| music_rush | 176 | C | 22 x 4/4 | 30.000 loop | alarm 2, A 8, A' 8, tag 4 |
| music_room | 96 | D minor | 16 x 4/4 | 40.000 loop | intro 2, A 4, A' 4, B 4, tag 2 |
| music_win | 144 | F | 5 x 4/4 + tail | 9.43 once | fanfare 4, two hits 1 |
| music_win_loop | 108 | F | 12 x 4/4 | 26.67 loop | A 4, B 4, A' 4 |
| music_lose | 104 | F to D minor | 3.5 x 4/4 + tail | 8.83 once | stride 1, slip 1, sulk 1, plink |
| music_lose_loop | 120 | D minor | 16 x 3/4 | 24.000 loop | clarinet 8, trombone 4, clarinet 4 |
| music_draw | 126 | F, left open | 2.75 x 4/4 + tail | 6.09 once | question, answer, quarrel, shrug |

The match tempo is 153.6 so that two passes last 150 s; the rush then fills the
last 30 s and lands on its final chord 0.68 s before time is up.

Format: FLAC, 32 kHz, 16 bit, stereo. Targets: -18 LUFS integrated (+-1), true peak
under -2 dBTP (limiter at -2.6), under 14 MB together. Loops are mixed in a circle: notes, room,
equaliser and limiter all wrap, so the last sample runs into the first. The match and
the rush are dipped around 3.3 kHz to leave room for the effects. Content above about
5 kHz is mono and stops near 10 kHz, which keeps the files small.

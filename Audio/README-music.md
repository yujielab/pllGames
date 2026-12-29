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
| music_title | 112 | F | 30 x 4/4 | 64.29 loop | intro 2 (the tune begins at 4.29 s), A 8, A' 8, B 4 (its last bar stops: the tuba burps, the clarinet begs your pardon), A'' 8 |
| music_match | 153.6 | B flat | 96 x 4/4 | 150.000 once | intro 4, A 8, A' 8, B 8 (G minor), C 8 stop time, A'' 8, tag 4; D 8 brass march (F), E 8 pizzicato thieves (D minor, the breath), F 8 canon of four (F), G 8 shout (B flat), H 8 the tune handed round, I 8 the water rises over a low G |
| music_rush | 180 | C | 15 x 4/4 + 10 x 3/4 | 30.0 once | alarm 2, A 8, brass 5; from 20.0 s a waltz of one bar a second, every ONE on a tick of the clock, last chord 29.33 s |
| music_room | 96 | D minor | 16 x 4/4 | 40.000 loop | intro 2, A 4, A' 4, B 4, tag 2 |
| music_win | 144 | F | 5 x 4/4 + tail | 9.43 once | fanfare 4, two hits 1 (6.67, 7.33, 7.50 s) |
| music_win_loop | 108 | F | 12 x 4/4 | 26.67 loop | clarinet 4, whistle 4, clarinet 4 |
| music_lose | 144 | F to D minor | 5 x 4/4 + tail | 9.43 once | the first two bars of music_win, slip 3.33 s, splat 3.75 s, four sighs from 5.00 s, sits down 7.50 s, a drip |
| music_lose_loop | 108 | D minor | 12 x 4/4 | 26.67 loop | clarinet 4, trombone 4, clarinet 4 |
| music_draw | 126 | F, left open | 2.75 x 4/4 + tail | 6.09 once | question, answer, quarrel, shrug |

The match piece begins on the opening bell and is played once: its last bar is the
dominant of the rush, which follows without a gap at high tide (150 s) and is played
once as well.  The tune is heard five times in a match, not eight.

The tuned sounds of the game (tings, ladder, bells) are made of F G A C D.  Every section of
every piece stands in a key that owns all five: F, B flat, C major, D or G minor.  A phrase
in E flat or A flat would make each reward a wrong note.

Two phones lie on one table, so pieces that sound at the same time belong together:

* `music_match`, `music_rush` and `music_room` follow the clock of the room (`at:` in
  `Services.music`), both phones are in the same bar.
* `music_lose` borrows its first two bars from `music_win`, sample for sample
  (`Track.borrow`): both phones set off as one band, then one of them falls over.  Its
  sighs F E Eb D are an inner voice of the winner's cadence.
* `music_win_loop` and `music_lose_loop` have the same length, tempo and swing, and the
  chords of every bar are made of the same notes (F6 = Dm7, C7 = Em7b5/A, F7 = Am7b5,
  Bbm6 = Gm7b5): side by side they are a duet.  Whoever changes one changes the other;
  `WIN_GAIN` in `music.py` is the mastering gain that a render of `music_win` prints.

How the players play: a written line grows towards its highest note and lets go
(`arches`), weak eighths get the tongue, a player drifts in slow waves instead of
throwing dice (`_events`), `Track.arc` says how hard the band plays in which bar, and
the bass player steps aside when his chromatic lead would rub against a held note
(`Track.listen`).

Format: FLAC, 32 kHz, stereo, 16 bit of which 14 are used (match and rush 13): what is
left out lies at -89 (-83) dBFS and was a third of the size. Targets: -18 LUFS integrated (+-1), true peak
under -2 dBTP (limiter at -2.6), under 14 MB together. Loops are mixed in a circle: notes, room,
equaliser and limiter all wrap, so the last sample runs into the first. The match and
the rush are dipped around 3.3 kHz to leave room for the effects. Content above about
5 kHz is mono and stops near 10 kHz, which keeps the files small.

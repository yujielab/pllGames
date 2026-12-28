# Effects

Render all: `python3 Audio/effects.py` (about 4 s, numpy only, same bytes on every run). Render some: `python3 Audio/effects.py bell sink`.
Measure: `python3 Audio/check.py [names] [--sheet out.png] [--strict]`. It prints length, peak, loudness, DC, spectral shares, phone loss, edges and loop seams, and can draw waveforms with spectrograms.

- `synth.py`: shared sources, filters, struck bodies, water, room, level, WAV and PNG writers.
- `effects.py`: one function for each sound; the decorator holds name, loudness and room. The files go to `App/Sounds`, 44.1 kHz, 16 bit, mono.

## Rules

- Loudness is that of the loudest 0.2 s, weighted as in BS.1770 (`synth.loudness`), because most sounds are shorter than the 0.4 s block of a normal meter. Targets in LUFS: interface -25 (ui_error, ui_join, ui_stamp, ui_whoosh -22 to -18), kitchen -24 to -18, tide -21 to -17, stings -20 to -15, prank movements -22 to -17, hits -17 to -14, loops -30 (sizzle), -33 (crane), -39 (harbour).
- No peak above -3 dBFS. Very short knocks meet that limit first and then stay 0.5 to 2 dB under their target.
- Phone speakers: low hits carry overtones. `phone` in the table is the change after a steep cut at 300 Hz; keep it above about -5 dB.
- Tuned sounds use F G A C D, which belong to all keys of the score (F, B flat, C major). The horn is C and G, count_go is B flat major.
- Loops are made on a ring (every filter and event wraps), so there is no crossfade and no seam. Play the whole file, sample exact.

## Files

Interface: ui_tap, ui_back, ui_toggle, ui_key wooden clicks; ui_error double knock; ui_join two notes, D5 and G5; ui_stamp press and lift of a rubber stamp; ui_page; ui_whoosh wave across the screen, densest at 0.45 s.

Kitchen: sizzle_loop, sizzle_start (overlaps the loop), press_0..1, flip_0..1 (scrape 0, whistle 0.12, slap 0.42 s), cue_flip, cue_done, burn, pick_0..2, crane_loop, drop_leaf, drop_wet, drop_soft, drop_meat, squirt, land_0..4 (G4 A4 C5 D5 F5), wobble, slip (layer lands at 0.25 s), undo, bell (struck twice), bell_dull, ticket (leaves the peg at 0.15 s), plate.

Match: tide_0..2 away from you, small to big; tide_back_0..1 towards you, reaches the pier at 1.04 and 1.44 s; lead_up, lead_down, golden, golden_won, horn, tick_0..1, whistle_start, whistle_end, count_0..2 (played in this order for 3, 2, 1), count_go, sink, stun.

Pranks: float_full, throw, incoming (whistle falls until 1.5 s), gull_call_0..1, gull_flap, gull_steal (snatch at 0.13 s), gull_swat, octopus (jet at 0.33 s), ink_hit, ink_wipe_0..2, ink_clear, roller (crest at 1.5 s), roller_hit, hold (rope is tight at 0.60 s), fish_fly, fish_flop_0..1, fish_throw, fish_slap, puff (round at 0.60 s), clash.

Weather: harbour_loop, 12 s.

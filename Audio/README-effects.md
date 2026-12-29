# Effects

Render all: `python3 Audio/effects.py` (about 7 s, numpy only, same bytes on every run). Render some: `python3 Audio/effects.py bell sink`.
Measure: `python3 Audio/check.py [names] [--sheet out.png] [--strict]`. It prints length, peak, loudness, DC, spectral shares, phone loss, edges and loop seams, and can draw waveforms with spectrograms.

- `synth.py`: shared sources, filters, struck bodies, water, room, level, WAV and PNG writers.
- `effects.py`: one function for each sound; the decorator holds name, loudness, room and the number of takes. The files go to `App/Sounds`, 44.1 kHz, 16 bit, mono.
- Takes: what is heard very often (more than about 15 times in a match) is recorded several times. `throw.wav`, `throw-1.wav`, `throw-2.wav` are takes of one sound: the game asks for `throw`, and `SoundBox.swift`, `audio.js` and `mix.js` use them in turns. A take is hit in another spot: other balance of the tones, other splashes, same length and loudness. Instruments (`cue_flip`, `cue_done`, `bell`: `loose=0.5`) keep their pitch in every take.

## Rules

- Loudness is that of the loudest 0.2 s, weighted as in BS.1770 (`synth.loudness`), because most sounds are shorter than the 0.4 s block of a normal meter. Targets in LUFS: interface -25 (ui_error, ui_join, ui_stamp, ui_whoosh -22 to -18), kitchen -24 to -18, tide -21 to -17, stings -20 to -15, prank movements -22 to -17, hits -17 to -14, loops -30 (sizzle), -33 (crane), -39 (harbour).
- No peak above -3 dBFS. Very short knocks meet that limit first and then stay 0.5 to 2 dB under their target.
- Phone speakers: low hits carry overtones. `phone` in the table is the change after a steep cut at 300 Hz; keep it above about -5 dB.
- Tuned sounds use F G A C D, which belong to all keys of the score (F, B flat, C major). The horn is C and G, count_go is B flat major.
- The first 10 ms belong to the finger: whatever answers a touch has its hit at 0 s. `synth.settle` cuts the end of a file where nobody hears it any more, because a voice of the player is busy as long as the file is.
- Who may sound like what: bells of brass mean the meat (`cue_flip` ting = turn me, `cue_done` ting ting = take me off), the big ship's bell means served, the xylophone is the ladder of good hands, drum and band count the seconds, harp and coin mean gold, a whistle that falls means that something flies at me. New sounds keep out of these.
- Loops are made on a ring (every filter and event wraps), so there is no crossfade and no seam. Play the whole file, sample exact.

## Files

Interface: ui_tap, ui_back, ui_toggle, ui_key wooden clicks; ui_error double knock; ui_join two notes, D5 and G5; ui_stamp press and lift of a rubber stamp; ui_page; ui_whoosh wave across the screen, densest at 0.45 s.

Kitchen: sizzle_loop, sizzle_start (overlaps the loop), press_0..2 (iron on meat; not for soft landings), flip_0..2 (scrape 0, whistle 0.12, slap 0.42 s), cue_flip (ting: turn me), cue_done (ting ting: take me off), ting_0..2 (a fingernail on a glass; only where no meat is frying), burn (hiss, then a sorry trombone from 0.12 s), tock (the hook passes the middle), pick_0..2, crane_loop, drop_leaf, drop_wet, drop_soft, drop_meat, squirt (a ring of 0.9 s, played as a loop while the bottle is squeezed), land_0..4 (G4 A4 C5 D5 F5), wobble, slip (layer lands at 0.25 s), undo, bell (struck twice), bell_dull, ticket (leaves the peg at 0.15 s), plate.

Match: tide_0..2 away from you, small to big; tide_back_0..1 towards you, reaches the pier at 1.04 and 1.44 s; lead_up, lead_down, coin (the golden order is near: a coin sings while it turns), golden, golden_won, horn, tick_0..1, whistle_start, whistle_end (0 s, 0.30 s and a third that is cut off at 0.95 s: the drum roll begins under it), count_0..2 (played in this order for 3, 2, 1: a knock on the boards and one short note of the band, F G A), count_go, sink, stun.

Pranks: float_full, throw, call (two fingers in the mouth: a cook sends his gull, 0.35 s), incoming (strong from the first moment, the whistle falls until 1.5 s), gull_call_0..1, gull_fake (a gull of cardboard: from 0.12 s one hears the kazoo behind it), gull_flap, gull_steal (snatch at 0.13 s), gull_swat, octopus (jet at 0.33 s), ink_hit, ink_wipe_0..2, ink_clear, roller (0 s: the sea draws back and the pier groans, crest at 1.5 s), roller_hit, hold (rope is tight at 0.60 s), fish_fly, fish_flop_0..1, fish_throw, fish_slap, puff (round at 0.60 s), clash, shutter_down (the bar hits the sill at 0.62 s), shutter_up (open at 0.43 s).

The glutton (the big wave that eats burgers): gulp_0..2 (the lump goes down at 0.08 s, a bubble at 0.36 s), chew (three bites, 0.21 s apart), burp_big_0..2 (mouth wide open from 0.09 s, echo of the bay at 0.27 s and 0.54 s; 1 climbs a second time, 2 falls into the cellar), burp_0..2, hic_0..1 (squeak in, bubble at 0.36 s), bleh (the tongue flaps, spits at 0.50 s, then the burger flies), rumble (an empty belly), slurp (ends with a pop at 0.45 s), chomp (the giant mouth shuts around a shop: the loudest sound of the game, everything within 20 ms, nothing left after 0.29 s; give it silence before and after).

Weather: harbour_loop, 12 s.

## Teasing, ducks, hats, streaks

| Sound | When | What it is |
|---|---|---|
| `voice_cuven_0..3`, `voice_keel_0..3`, `voice_granny_0..3`, `voice_cook_0..3` | a cook makes a face, laughs, shows off, is poked | 0 tongue out (dog and granny blow a raspberry, captain and Minnow sing the old playground song), 1 a laugh of their own (hyuck, heh heh, cackle, giggle), 2 showing off (howl, miaow, yoo-hoo, ta-daa), 3 poked (yip, mrao, ooh, eek). All shorter than 1 s, so that two a second never pile up |
| `duck_0..1` | a duck is tapped, a ring swings | squeezed and let go, the reed speaks twice |
| `duck_falls` | a duck comes from the sky | falling whistle, lands at 0.52 s, squeaks |
| `hat_on` | a silly hat lands on a head | bonk at 0 s, what sits on it wobbles for half a second |
| `hat_0..7` | a hat is tapped | bucket, seaweed, pan with egg, nest, boot, octopus, fish head, bell buoy |
| `hat_off` | the wearer has won and throws it away | cork, whirl, falls into the sea at 0.72 s |
| `streak_0..3` | the 2nd, 3rd, 4th, 5th superb burger in a row | the ladder of the bell grows by one rung each time |
| `flame` | the burners turn blue | the gas catches at 0.12 s |
| `crown` | somebody takes over the lead of the evening | three heralds with very small trumpets, long note at 0.40 s |
| `air_crash` | two pranks meet in the middle | they meet at 0.24 s, both fall into the sea at 0.88 s |
| `buoy` | the clock is poked | the little bell in it, water slaps |
| `poke_0..1` | a finger pokes something soft | belly |

## The ladder and the last laughs

| Sound | When | What it is |
|---|---|---|
| `rung_0..9` | every perfect touch, left or right thumb | F G A C D over two octaves on a xylophone; one more spark on every third rung. A good one plays the same rung softer |
| `fill_0..2` | layers that waited for the beef land one after the other | ba, dum, tss |
| `drumroll` | the wave looks from side to side at the end | 1.6 s, growing, stops in the air |
| `whistle_0..1` | the sender of a prank looks at the sky | innocent whistling, 1.3 s |
| `soul` | a burnt patty goes to heaven | small harp upwards, a sigh from 0.16 s |
| `jelly` | the kitchen is stunned | wobbles 11 times a second, slower and slower |
| `bone` | the gull pays with a fish bone | five clicks, 0 to 0.25 s |
| `fizz` | hot feet in the cold sea | steam at once, a sigh of bliss at 0.72 s |
| `splat_cloth` | a wet cloth hits a face | hit at 0 s, slides from 0.30 s, two drops at 0.70 and 0.80 s |
| `smack` | a big wet kiss | the plunger lets go at 0.20 s |
| `gurgle` | the water runs off my pier | last swallow at 1.10 s |
| `pop`, `snore`, `sniff`, `crunch` | the sleeping wave, a hungry nose, a bite | snore: in 0 to 0.85 s, out with a whistle from 0.98 s |

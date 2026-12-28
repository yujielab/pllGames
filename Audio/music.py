#!/usr/bin/env python3
"""The score of Cuven Hamburger.  `python3 Audio/music.py [name ...]` renders to App/Sounds.

One small tune runs through everything: the "pier hook", scale steps 3 5 6, a
breath, 5.  The title whistles it, the match runs with it, the rush panics over
it, the loser trips on it.  Notation: note:beats with > accent, ' short, ~ wide
vibrato, _ slur, ^ scoop from below, v fall off, u rip up, w plunger mute, g
glide into this note, % growl, < swell, - soft.  All eighths are swung.
"""
import sys
import time

import numpy as np

import instruments as I
from music_engine import Track

XYLO = lambda m, v, d, r: I.xylophone(m, v, r)
XYLO_SOFT = lambda m, v, d, r: I.xylophone(m, v, r, 0.32)
MARIMBA = lambda m, v, d, r: I.marimba(m, v, r)
BELL = lambda m, v, d, r: I.ship_bell(m, v, r)
BASS = lambda m, v, d, r: I.double_bass(m, v, r, d)
PIZZ = lambda m, v, d, r: I.pizzicato(m, v, r)
GUITAR = lambda m, v, d, r: I.guitar(m, v, r, min(d, .5))
REEDS = lambda m, v, d, r: I.concertina(m, d, v, r)
BLOCK = lambda m, v, d, r: I.wood_block(m, v, r)
KICK = lambda m, v, d, r: I.kick(v, r)
SNARE = lambda m, v, d, r: I.snare(v, r)
ROLL = lambda m, v, d, r: I.snare_roll(d, .25 * v, v, r)
TAP = lambda m, v, d, r: I.brush_tap(v, r)
SWISH = lambda m, v, d, r: I.brush_swish(min(d, .5), v, r)
HAT = lambda m, v, d, r: I.hat(v, r)
CYMBAL = lambda m, v, d, r: I.cymbal(v, r)
SNAP = lambda m, v, d, r: I.finger_snap(v, r)
CLAP = lambda m, v, d, r: I.hand_clap(v, r)


def slide(track, part, beat, beats, m0, m1, vel=.8, curve=1.0):
    d = track.time(beat + beats) - track.time(beat)
    part.raw.append((beat, I.slide_whistle(m0, m1, d, vel, part.rng, curve)))


# ----------------------------------------------------------------------- title

def title():
    """F major.  intro 4, A 8 clarinet, A' 8 xylophone, B 4 trumpet, A'' 8 all."""
    T = Track('music_title', 112, 32, swing=.64, key='F major', loose=.006)
    whistle = T.part('whistle', I.WHISTLE, -21.5, .10, .40, legato=True, lag=.010)
    clar = T.part('clarinet', I.CLARINET, -20.5, -.25, .30, legato=True, lag=.012)
    xylo = T.part('xylophone', XYLO, -21, .35, .22)
    trp = T.part('trumpet', I.TRUMPET, -22, .45, .30, lag=.008)
    tuba = T.part('tuba', I.TUBA, -25, -.10, .20)
    bass = T.part('bass', BASS, -22, 0, .08)
    gtr = T.part('guitar', GUITAR, -27, -.45, .15)
    pizz = T.part('pizz', PIZZ, -26, .55, .30)
    reeds = T.part('concertina', REEDS, -29.5, -.55, .30)
    bell = T.part('bell', BELL, -28, .60, .45)
    block = T.part('block', BLOCK, -29, .30, .25)
    clap = T.part('clap', CLAP, -28, -.30, .30)
    kick = T.part('kick', KICK, -27, 0, .08)
    tap = T.part('brush', TAP, -28.5, .15, .15)
    swish = T.part('swish', SWISH, -32, .15, .12)
    sw = T.part('slide', lambda *a: None, -27, .50, .35)

    intro = 'F6 | F6 D7 | Gm7 | C7'
    a = 'F6 | F#dim7 | Gm7 | C7 | F6 | D7 | Gm7 C7 | F6 C7'
    a2 = 'F6 | F#dim7 | Gm7 | C7 | F6 | D7 | Gm7 C7 | F6 F7'
    b = 'Bb6 | Bdim7 | F6/C D7 | G7 C7'

    # intro: ship's bell, a tuba that thinks it is a fog horn, two yawning winds
    bell.at(1, "E5:.5 E5:1.5 r:2 | r:4 | E5:.5 E5:1.5 r:2 | r:4", .7)
    tuba.at(1, "F2:3^ r:1 | r:4 | r:4 | r:2 C2:1' r:1", .75)
    clar.at(1, "r:4 | r:1 C5:.5 D5:.5 F5:1.5 D5:.5 | C5:1 Bb4:1 r:2 | r:4", .65)
    trp.at(1, "r:4 | r:4 | r:2 D5:1w Bb4:1w | r:.5 G4:.5 Bb4:1w r:2", .65)
    xylo.at(4, "r:2 Bb5:1/3 A5:1/3 G5:1/3 E5:1/3 D5:1/3 C5:1/3", .65)
    reeds.comp(1, intro, 'x.......', dur=2.1, centre=58, vel=.7)
    pizz.comp(3, 'Gm7 | C7', '..x...x.', centre=64, vel=.6)
    bass.bass(2, 'F6 D7 | Gm7 | C7', 'two')

    # A: the clarinet strolls, the xylophone answers in the gaps
    tune = ("A4:1.5 C5:.5 D5:1 r:.5 C5:.5 | Eb5:1.5 D5:.5 C5:1 r:1 | Bb4:1.5 D5:.5 F5:1 r:.5 D5:.5 | "
            "E5:.5 F5:.5 E5:.5 D5:.5 Bb4:1 r:1 | A4:1.5 C5:.5 D5:1 r:.5 F5:.5 | A5:1.5 F#5:.5 D5:1 r:.5 C5:.5 | ")
    end1 = "Bb4:.5 D5:.5 G5:.5 F5:.5 E5:1 C5:.5 D5:.5 | F5:2~ r:2"
    end2 = "Bb4:.5 C5:.5 D5:.5 E5:.5 G5:1 E5:.5 C5:.5 | F5:1 r:.5 C5:.5 F5:1' r:1"
    clar.at(5, tune + end1, .75)
    xylo.at(5, "r:4 | r:3 F#5:.5' A5:.5' | r:4 | r:3 C6:1/3 Bb5:1/3 G5:1/3 | r:4 | r:4 | r:4 | r:2 F5:.5 A5:.5 C6:.5' D6:.5'", .62)
    bass.bass(5, a, 'two')
    gtr.comp(5, a, '..x...x.', dur=.13, centre=56, vel=.7)
    block.at(5, "r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:3 C5:.5 G4:.5", .7)

    # A': xylophone up the octave, clarinet below with a counter-melody, trumpet comments
    xylo.at(13, "A5:1.5 C6:.5 D6:1 r:.5 C6:.5 | Eb6:1.5 D6:.5 C6:.5 A5:.5 F#5:.5 A5:.5 | Bb5:1.5 D6:.5 F6:1 r:.5 D6:.5 | "
                "E6:.5 F6:.5 E6:.5 D6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 | A5:.5' A5:.5 A5:.5 C6:.5 D6:1 r:.5 F5:.5 | "
                "A5:1/3 A5:1/3 A5:1/3 A5:.5 F#5:.5 D5:1 r:.5 C5:.5 | Bb4:.5 C5:.5 D5:.5 E5:.5 G5:1 E5:.5 C5:.5 | "
                "F5:.5 A5:.5 C6:.5 A5:.5 F6:1' r:1", .75)
    clar.at(13, "C4:2 D4:2 | Eb4:3 r:1 | D4:2 F4:2 | E4:2 Bb3:1 r:1 | C4:2 A3:2 | C4:2 F#4:2 | G4:2 E4:2 | F4:2 r:2", .55)
    trp.at(13, "r:4 | r:2 r:.5 C5:.5 Eb5:1w | r:4 | r:4 | r:2.5 C5:.5 A4:1w | r:4 | r:4 | r:2 A4:.5 C5:.5 Eb5:1wu", .62)
    bass.bass(13, a2, 'walk')
    gtr.comp(13, a2, '..x...x.', dur=.13, centre=56, vel=.7)
    pizz.comp(13, a2, '...x...x', centre=66, vel=.55)
    clap.hits(20, '......x.', .8)

    # B: trumpet with the plunger, claps, pizzicato chatter
    trp.at(21, "D5:1' F5:1' G5:1.5w F5:.5 | D5:1' F5:1' Ab5:1.5w F5:.5 | C5:.5 D5:.5 F5:.5 A5:.5 F#5:1w D5:1' | "
               "B4:.5 D5:.5 F5:1w E5:.5 D5:.5 C5:1'", .75)
    clar.at(21, "r:4 | r:4 | r:4 | r:2 G4:1/3 A4:1/3 Bb4:1/3 C5:1/3 D5:1/3 E5:1/3", .7)
    xylo.at(21, "r:3 Bb5:.5' D6:.5' | r:3 B5:.5' D6:.5' | r:4 | r:4", .6)
    tuba.at(21, "Bb1:1' r:1 F2:1' r:1 | B1:1' r:1 F2:1' r:1 | C2:1' r:1 D2:1' A1:1' | G1:1' B1:1' C2:1' E2:1'", .75)
    bass.bass(21, b, 'two')
    pizz.comp(21, b, '.xxx.xxx', centre=62, vel=.55)
    gtr.comp(21, b, '..x...x.', dur=.13, centre=56, vel=.6)
    clap.hits(21, '..x...x.', .7, times=4)

    # A'': somebody whistles along with the clarinet, everyone else decorates
    whistle.at(25, tune + end2, .75, tr=12)
    clar.at(25, tune + end2, .62)
    trp.at(25, "r:4 | r:2.5 A4:.5 C5:1w | r:4 | r:2.5 G4:.5 Bb4:1w | r:4 | r:2.5 F#4:.5 A4:1w | r:4 | r:3 C5:1w", .6)
    xylo.at(25, "r:2 F5:.5 A5:.5 r:1 | r:4 | r:2 D5:.5 G5:.5 r:1 | r:3 C6:1/3 Bb5:1/3 G5:1/3 | r:2 F5:.5 A5:.5 r:1 | r:4 | "
                "r:4 | r:1 A5:.5 C6:.5 r:.5 F6:.5' r:1", .55)
    tuba.at(25, "F2:1' r:1 C2:1' r:1 | F#2:1' r:1 C2:1' r:1 | G2:1' r:1 D2:1' r:1 | C2:1' r:1 G2:1' r:1 | F2:1' r:1 C2:1' r:1 | "
                "D2:1' r:1 A1:1' r:1 | G1:1' r:1 C2:1' r:1 | F2:1' r:.5 C2:.5' F2:1' r:1", .7)
    bass.bass(25, a, 'two')
    gtr.comp(25, a, '..x...x.', dur=.13, centre=56, vel=.7)
    reeds.comp(25, a, 'x.......', dur=1.5, centre=58, vel=.6)
    slide(T, sw, 127, .9, 72, 84, .6)

    for bar in range(3, 33):
        swish.hits(bar, 'x...x...', .6)
        tap.hits(bar, '..x...xo' if bar % 4 else '..x..xxx', .7)
        kick.hits(bar, 'x...o...' if bar < 32 else 'x..xx...', .7)
    return T


# ----------------------------------------------------------- the chase material

CHASE = 'Bb6 | G7 | C7 | F7 | Bb6 | Eb6 Edim7 | Bb6/F G7 | C7 F7'
CHASE2 = 'Bb6 | G7 | C7 | F7 | Bb6 | Eb6 Edim7 | C7 F7 | Bb6'
RUN = ("D5:.5 F5:.5 G5:1 r:.5 F5:.5 D5:.5 F5:.5 | Ab5:1' G5:.5 F5:.5 D5:1' r:.5 B4:.5 | C5:.5 E5:.5 G5:1 r:.5 E5:.5 G5:.5 A5:.5 | "
       "Bb5:.5 A5:.5 G5:.5 F5:.5 Eb5:1' r:1 | D5:.5 F5:.5 G5:1 r:.5 F5:.5 G5:.5 Bb5:.5 | C6:1' Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:1' | ")
RUN_END1 = "F5:.5 D5:.5 F5:.5 Bb5:.5 B5:.5 G5:.5 F5:.5 D5:.5 | E5:.5 C5:.5 E5:.5 G5:.5 F5:1'> r:1"
RUN_END2 = "E5:.5 G5:.5 Bb5:.5 G5:.5 A5:.5 F5:.5 Eb5:.5 C5:.5 | Bb4:1' D5:1' Bb5:1'> r:1"
RUN_COUNTER = ("Bb4:2 D5:2 | F5:3^ r:1 | E5:2 C5:2 | Eb5:1 C5:1 A4:1 r:1 | Bb4:2 F5:2 | G5:2 E5:2 | ")
STABS = ("r:4 | r:2.5 F4:.5'> F4:1w | r:4 | r:2.5 A4:.5'> C5:1w | r:4 | r:1 G4:.5' Bb4:.5'> r:2 | ")


def match():
    """Bb major, 153.6 bpm so that 48 bars last exactly 75 s."""
    T = Track('music_match', 153.6, 48, swing=.585, key='B flat major', loose=.004, dip=-5.5, wet=.8)
    xylo = T.part('xylophone', XYLO_SOFT, -20, .30, .18)
    clar = T.part('clarinet', I.CLARINET, -21.5, -.35, .25, legato=True)
    trp = T.part('trumpet', I.TRUMPET, -22.5, .45, .25)
    tbn = T.part('trombone', I.TROMBONE, -24, -.50, .25)
    tuba = T.part('tuba', I.TUBA, -23, -.05, .15)
    bass = T.part('bass', BASS, -21.5, 0, .06)
    gtr = T.part('guitar', GUITAR, -26, -.40, .12)
    pizz = T.part('pizz', PIZZ, -25, .55, .22)
    block = T.part('block', BLOCK, -28, .20, .2)
    clap = T.part('clap', CLAP, -28, -.25, .25)
    kick = T.part('kick', KICK, -25.5, 0, .05)
    tap = T.part('brush', TAP, -28, .12, .12)
    snare = T.part('snare', SNARE, -28, .12, .18)
    roll = T.part('roll', ROLL, -28, .12, .18)
    cym = T.part('cymbal', CYMBAL, -36, .25, .2)
    sw = T.part('slide', lambda *a: None, -26, .50, .3)

    # intro 1-4: tiptoe before the sprint
    tuba.at(1, "Bb1:1' r:1 F2:1' r:1 | B1:1' r:1 F2:1' r:1 | C2:1' r:1 G2:1' r:1 | F2:1' C2:1' F2:1' r:1", .8)
    pizz.comp(1, 'Bb6 | Bdim7 | Cm7 | F7', '..x...x.', centre=62, vel=.65)
    block.at(1, "r:3 C5:.5 C5:.5 | r:3 G4:.5 C5:.5 | r:3 C5:.5 C5:.5 | r:4", .7)
    trp.at(1, "r:4 | r:4 | r:2 Eb5:.5' D5:.5' C5:1w | r:4", .6)
    clar.at(1, "r:4 | r:2 Ab4:.5' B4:.5' D5:1 | r:4 | r:4", .6)
    roll.at(4, "r:2 C4:1.4 r:.6", .6)
    snare.hits(4, '......xX', .7)

    # A 5-12: xylophone runs, muted trumpet calls after it
    xylo.at(5, RUN + RUN_END1, .75)
    trp.at(5, "r:4 | r:2.5 D5:.5' F5:1w | r:4 | r:3 C5:.5' Eb5:.5' | r:4 | r:4 | r:4 | r:3 A4:.5' C5:.5'", .62)
    bass.bass(5, CHASE, 'two', low=31)
    gtr.comp(5, CHASE, '..x...x.', dur=.09, centre=57, vel=.7)

    # A' 13-20: clarinet takes the tune, xylophone skips on the off-beats, trombone slides
    clar.at(13, RUN + RUN_END2, .78)
    xylo.at(13, "r:2 D6:.5' r:.5 Bb5:.5' r:.5 | r:4 | r:2 C6:.5' r:.5 G5:.5' r:.5 | r:2 Eb6:.5' C6:.5' A5:.5' F5:.5' | "
                "r:2 D6:.5' r:.5 Bb5:.5' r:.5 | r:4 | r:4 | r:1 F5:.5 D5:.5 Bb5:1' r:1", .6)
    tbn.at(13, "r:4 | r:2 G3:1 D4:1g | r:4 | r:2 F3:1 C4:1g | r:4 | r:4 | C3:1' E3:1' F3:1' A3:1' | Bb3:1'> r:1 Bb2:1'> r:1", .7)
    bass.bass(13, CHASE2, 'two', low=31)
    tuba.at(19, "C2:1' r:1 F2:1' r:1 | Bb1:1' F2:1' Bb1:1' r:1", .75)
    gtr.comp(13, CHASE2, '..x...x.', dur=.09, centre=57, vel=.7)

    # B 21-28: G minor, the gull circles
    b = 'Gm | D7/F# | Gm7/F | C7/E | Eb7 | D7 | Gm C7 | F7'
    clar.at(21, "G4:2 Bb4:1 D5:1 | F#5:3 D5:1 | F5:2 D5:1 Bb4:1 | E5:3~ r:1 | Eb5:1.5 Db5:.5 Bb4:1 G4:1 | A4:1 C5:1 F#4:2 | "
                "G4:.5 A4:.5 Bb4:.5 D5:.5 E5:1 C5:1 | Eb5:2^ r:2", .72)
    pizz.at(21, "r:.5 D4:.5 G4:.5 Bb4:.5 r:.5 D4:.5 G4:.5 Bb4:.5 | r:.5 D4:.5 F#4:.5 C5:.5 r:.5 D4:.5 F#4:.5 A4:.5 | "
                "r:.5 D4:.5 G4:.5 Bb4:.5 r:.5 D4:.5 F4:.5 Bb4:.5 | r:.5 C4:.5 E4:.5 Bb4:.5 r:.5 C4:.5 E4:.5 G4:.5 | "
                "r:.5 Db4:.5 G4:.5 Bb4:.5 r:.5 Db4:.5 G4:.5 Bb4:.5 | r:.5 C4:.5 F#4:.5 A4:.5 r:.5 C4:.5 F#4:.5 A4:.5 | "
                "r:.5 Bb3:.5 D4:.5 G4:.5 r:.5 Bb3:.5 E4:.5 G4:.5 | r:.5 A3:.5 C4:.5 Eb4:.5 F4:.5 A4:.5 C5:.5 Eb5:.5", .65)
    trp.at(21, "r:4 | r:4 | r:4 | r:2.5 G4:.5 Bb4:1w | r:4 | r:4 | r:4 | r:2 C5:.5'> r:.5 Eb5:1wv", .68)
    bass.bass(21, b, 'two', low=31)
    block.at(21, "C5:.5 r:3.5 | r:4 | C5:.5 r:3.5 | r:3 G4:.5 C5:.5 | C5:.5 r:3.5 | r:4 | C5:.5 r:1.5 C5:.5 r:1.5 | r:4", .6)

    # C 29-36: stop time, everybody gets two bars alone
    hit = "{0}:.5'> r:3.5 | r:3.5 {1}:.5'> | "
    c = [('D7', 'D2', 'A1'), ('G7', 'G1', 'D2'), ('C7', 'C2', 'G1')]
    for i, (ch, lo, up) in enumerate(c):
        bar = 29 + 2 * i
        bass.at(bar, hit.format(lo, up), .85, tr=12 if lo == 'G1' else 0)
        if i < 2:
            tuba.at(bar, hit.format(lo, up), .8)
        gtr.comp(bar, f'{ch} | {ch}', 'X....... .......x', dur=.09, centre=57, vel=.75)
        kick.hits(bar, 'X....... .......x', .8)
        snare.hits(bar, 'x....... .......x', .6)
        clap.hits(bar, '..x...x. ..x...x.', .7)
    xylo.at(29, "r:1 F#5:.5 A5:.5 C6:.5 A5:.5 F#5:.5 D5:.5 | E5:.5 F#5:.5 A5:.5 F#5:.5 D5:1' r:1", .78)
    trp.at(31, "r:1 B4:.5 D5:.5 F5:1w D5:1' | E5:.5 D5:.5 B4:.5 G4:.5 B4:1w r:1", .72)
    tuba.at(33, "C2:.5'> r:.5 C3:.5 Bb2:.5 G2:1' E2:1' | C2:1' E2:.5 G2:.5 Bb2:1'v r:1", .9)
    block.at(33, "r:4 | r:3 E5:1/3 C5:1/3 G4:1/3", .75)
    clar.at(35, "C5:.5 A4:.5 C5:.5 Eb5:.5 F5:1 Eb5:1 | A4:1' B4:1' C5:1' C#5:1'", .72)
    xylo.at(35, "r:2 A5:.5 C6:.5 Eb6:1' | F5:1' G5:1' A5:1' r:1", .7)
    tbn.at(35, "F3:1'> r:3 | F3:1' G3:1' A3:1' r:1", .8)
    bass.at(35, "F2:1 r:1 A2:1 r:1 | C2:1 D2:1 Eb2:1 E2:1", .8)
    kick.hits(35, 'x...x... x.x.x.x.', .75)
    roll.at(36, "C4:3.6 r:.4", .75)
    slide(T, sw, 35 * 4 + 1, 2.7, 65, 85, .7, 1.4)

    # A'' 37-44: the lot, clarinet sails over in long notes
    xylo.at(37, RUN + RUN_END1, .8)
    trp.at(37, RUN + RUN_END1, .62)
    clar.at(37, RUN_COUNTER + "F5:2 G5:1 F5:1 | E5:1 G5:1 A5:1' r:1", .65)
    tbn.at(37, STABS + "r:4 | r:1 E4:.5' G4:.5'> A4:1'> r:1", .75, tr=-12)
    bass.bass(37, CHASE, 'walk', low=31)
    tuba.at(37, "Bb1:1' r:1 F2:1' r:1 | G1:1' r:1 D2:1' r:1 | C2:1' r:1 G2:1' r:1 | F2:1' r:1 C2:1' r:1 | Bb1:1' r:1 F2:1' r:1 | "
                "Eb2:1' r:1 E2:1' r:1 | F2:1' r:1 G2:1' r:1 | C2:1' r:1 F2:1' r:1", .72)
    gtr.comp(37, CHASE, '..x...x.', dur=.09, centre=57, vel=.75)
    clap.hits(37, '..x...x.', .6, times=8)

    # tag 45-48: they argue in two-beat bites, then tiptoe again
    tag = 'Bb6 Bdim7 | Cm7 F7 | Bb6 Bdim7 | Cm7 F7'
    xylo.at(45, "D5:.5 F5:.5 G5:.5' r:2.5 | Eb5:.5 G5:.5 Bb5:.5' r:2.5 | D5:.5' r:3.5 | r:2 Eb5:.5 C5:.5 A4:.5 F4:.5", .75)
    trp.at(45, "r:2 D5:.5 F5:.5 Ab5:.5'w r:.5 | r:2 C5:.5 Eb5:.5 F5:.5'w r:.5 | r:2 Ab4:1w r:1 | r:4", .68)
    clar.at(45, "r:4 | r:4 | r:1 F5:.5' D5:.5' r:2 | G4:.5' r:3.5", .6)
    bass.bass(45, tag, 'two', low=31)
    gtr.comp(45, tag, '..x...x.', dur=.09, centre=57, vel=.6)
    block.at(47, "r:3 C5:.5 G4:.5 | r:4", .65)

    for bar in [*range(5, 29), *range(37, 48)]:
        grid = ('..x...x.', '..x...xo', '..x...x.', '..x..xxx')[bar % 4 - 1]
        tap.hits(bar, grid, .75)
        kick.hits(bar, 'x...x...', .7)
    for bar in range(37, 45):
        snare.hits(bar, '..x...x.', .55)
    for bar in (5, 13, 37):
        cym.hits(bar, 'x.......', .8)
    return T


def rush():
    """C major, 176 bpm: 22 bars are exactly 30 s, so it ends on the closing horn."""
    T = Track('music_rush', 176, 22, swing=.555, key='C major', loose=.0035, dip=-4.0, wet=.7)
    xylo = T.part('xylophone', XYLO_SOFT, -20, .30, .15, tr=2)
    clar = T.part('clarinet', I.CLARINET, -22, -.35, .2, legato=True, tr=2)
    trp = T.part('trumpet', I.TRUMPET, -20.5, .45, .22, tr=2)
    tbn = T.part('trombone', I.TROMBONE, -21.5, -.45, .22, tr=2)
    tuba = T.part('tuba', I.TUBA, -22.5, -.05, .12, tr=2)
    bass = T.part('bass', BASS, -22, 0, .05, tr=2)
    gtr = T.part('guitar', GUITAR, -27, -.4, .1, tr=2)
    block = T.part('block', BLOCK, -27, .2, .2)
    kick = T.part('kick', KICK, -24.5, 0, .05)
    snare = T.part('snare', SNARE, -25.5, .1, .16)
    roll = T.part('roll', ROLL, -25.5, .1, .16)
    cym = T.part('cymbal', CYMBAL, -34, .25, .2)
    sw = T.part('slide', lambda *a: None, -25, .5, .3)

    # intro: alarm in the brass (written in B flat, the band reads up a tone)
    trp.at(1, "F5:.5'> F5:.5' D5:.5' F5:.5' Ab5:1w> r:1 | F5:.5'> F5:.5' D5:.5' F5:.5' A5:1wu> r:1", .75)
    tbn.at(1, "Bb3:1'> r:1 B3:1> r:1 | C4:1'> r:1 F3:1> C4:1g", .8)
    tuba.at(1, "Bb1:1' F2:1' B1:1' F2:1' | C2:1' G2:1' F2:1' C2:1'", .8)
    roll.at(1, "r:3 C4:1 | C4:3.7 r:.3", .8)

    a = RUN + RUN_END1
    xylo.at(3, a, .8)
    clar.at(3, a, .65)
    stab1 = ("r:1 D5:.5'> r:.5 D5:.5' r:1.5 | r:2.5 B4:.5'> D5:1w | r:1 E5:.5'> r:.5 E5:.5' r:1.5 | r:2.5 C5:.5'> Eb5:1w | "
             "r:1 D5:.5'> r:.5 F5:.5' r:1.5 | Eb5:1'> r:1 E5:1'> r:1 | D5:.5' r:.5 F5:1'> D5:.5' r:.5 F5:1'> | E5:.5' r:.5 C5:.5' r:.5 F5:1w> r:1")
    trp.at(3, stab1, .75)
    tbn.at(3, "r:1 Bb3:.5'> r:.5 Bb3:.5' r:1.5 | r:2 G3:1 D4:1g | r:1 Bb3:.5'> r:.5 Bb3:.5' r:1.5 | r:2 F3:1 C4:1g | "
              "r:1 G3:.5'> r:.5 Bb3:.5' r:1.5 | G3:1'> r:1 G3:1'> r:1 | F3:.5' r:.5 Bb3:1'> G3:.5' r:.5 B3:1'> | Bb3:.5' r:.5 G3:.5' r:.5 A3:1> r:1", .75)

    # second time the brass has the tune and the woodwinds scurry above it
    trp.at(11, RUN + RUN_END2, .8)
    tbn.at(11, RUN + RUN_END2, .62, tr=-12)
    xylo.at(11, "r:2 Bb5:.5 D6:.5 Bb5:.5 F5:.5 | r:2 B5:.5 D6:.5 B5:.5 G5:.5 | r:2 Bb5:.5 C6:.5 Bb5:.5 G5:.5 | "
                "r:2 A5:.5 C6:.5 Eb6:.5 C6:.5 | r:2 Bb5:.5 D6:.5 Bb5:.5 G5:.5 | G5:.5 Bb5:.5 Eb6:.5 Bb5:.5 G5:.5 Bb5:.5 E6:.5 Bb5:.5 | "
                "C6:.5' r:.5 Bb5:.5' r:.5 A5:.5' r:.5 F5:.5' r:.5 | D5:.5 F5:.5 Bb5:.5 D6:.5 F6:1'> r:1", .7)
    clar.at(11, "F5:2 D5:2 | F5:4~ | G5:2 E5:2 | Eb5:3~ r:1 | F5:2 D5:2 | G5:2 Bb5:2 | G5:2 F5:2 | D5:1' F5:1' D5:1' r:1", .6)

    # tag: up the stairs, two at a time
    tag = 'Bb6 Bdim7 | Cm7 C#dim7 | Bb6/D Eb6 | Edim7 F7'
    xylo.at(19, "D5:.5 F5:.5 G5:.5 F5:.5 D5:.5 F5:.5 Ab5:.5 F5:.5 | Eb5:.5 G5:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 G5:.5 | "
                "F5:.5 Bb5:.5 D6:.5 Bb5:.5 G5:.5 Bb5:.5 Eb6:.5 Bb5:.5 | E5:.5 G5:.5 Bb5:.5 C#6:.5 C6:1'> r:1", .8)
    clar.at(19, "D5:.5 F5:.5 G5:.5 F5:.5 D5:.5 F5:.5 Ab5:.5 F5:.5 | Eb5:.5 G5:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 G5:.5 | "
                "Bb5:4~ | Bb5:2 A5:1'> r:1", .65)
    trp.at(19, "F4:1'> F4:1' Ab4:1'> Ab4:1' | G4:1'> G4:1' Bb4:1'> Bb4:1' | Bb4:1'> Bb4:1' C5:1'> C5:1' | C#5:2%< C5:1'> r:1", .8)
    tbn.at(19, "Bb3:1'> r:1 B3:1'> r:1 | C4:1'> r:1 C#4:1'> r:1 | D4:1'> r:1 Eb4:1'> r:1 | E4:2%< F4:1'> r:1", .85)
    slide(T, sw, 21 * 4, 2.0, 67, 88, .8, 1.2)

    for bar, prog in ((3, CHASE), (11, CHASE2), (19, tag)):
        bass.bass(bar, prog, 'walk', low=31)
        gtr.comp(bar, prog, '..x...x.', dur=.08, centre=57, vel=.75)
    tu = ("Bb1:1' r:1 F2:1' r:1 | G1:1' r:1 D2:1' r:1 | C2:1' r:1 G1:1' r:1 | F2:1' r:1 C2:1' r:1 | Bb1:1' r:1 F2:1' r:1 | "
          "Eb2:1' r:1 E2:1' r:1 | ")
    tuba.at(3, tu + "F2:1' r:1 G2:1' r:1 | C2:1' G2:1' F2:1' r:1", .78)
    tuba.at(11, tu + "C2:1' r:1 F2:1' r:1 | Bb1:1' F2:1' Bb1:1' r:1", .78)
    tuba.at(19, "Bb1:1' r:1 B1:1' r:1 | C2:1' r:1 C#2:1' r:1 | D2:1' r:1 Eb2:1' r:1 | E2:1' E2:1' F2:1'> r:1", .85)

    for bar in range(3, 23):
        kick.hits(bar, 'x.x.x.x.' if bar < 22 else 'x.x.X...', .75)
        if bar not in (6, 10, 14, 18, 21, 22):
            snare.hits(bar, '..X..xX.' if bar % 2 else '..X.oxXx', .7)
        block.hits(bar, 'x.o.x.o.', .55) if bar < 19 else None
    for bar in (6, 14):
        roll.at(bar, "r:1 C4:2.8 r:.2", .8)
    for bar in (10, 18):
        snare.hits(bar, 'X.x.X...', .8)
        roll.at(bar, "r:3 C4:.9 r:.1", .75)
    roll.at(21, "C4:4 | C4:2 r:2", .9)
    snare.hits(22, '....X...', .9)
    for bar in (3, 11, 19):
        cym.hits(bar, 'X.......', .8)
    return T


# ------------------------------------------------------------------------ room

def room():
    """D minor, 96 bpm: two cooks circle each other."""
    T = Track('music_room', 96, 16, swing=.65, key='D minor', loose=.007, dip=-3.5, wet=1.15)
    clar = T.part('clarinet', I.CLARINET, -20, -.50, .35, legato=True, lag=.012)
    trp = T.part('trumpet', I.TRUMPET, -20.5, .50, .35, lag=.010)
    bass = T.part('bass', BASS, -19.5, 0, .12)
    tuba = T.part('tuba', I.TUBA, -26, -.10, .2)
    snap = T.part('snap', SNAP, -27, .15, .4)
    pizz = T.part('pizz', PIZZ, -25, .35, .3)
    mar = T.part('marimba', MARIMBA, -25, -.30, .3)
    block = T.part('block', BLOCK, -28, .25, .35)
    swish = T.part('swish', SWISH, -33, .1, .15)
    tap = T.part('tap', TAP, -30, .1, .2)

    dm = "D2:1 r:.5 E2:.5 F2:1' r:.5 C#2:.5 | D2:1 A2:1' G#2:.5 G2:.5 r:1 | "
    gm = "G2:1 r:.5 A2:.5 Bb2:1' r:.5 F#2:.5 | "
    a7 = "A2:1 C#3:.5 A2:.5 G2:1' E2:1' | "
    bass.at(1, dm + dm + gm + a7 + "D2:1 r:.5 E2:.5 F2:1' r:.5 A2:.5 | F#2:1 A2:1' C3:.5 A2:.5 r:1 | G2:1 r:.5 Bb2:.5 Bb1:1' r:.5 B1:.5 | "
               "C#2:1' E2:1' G2:.5 A2:.5 r:1 | Bb1:1' r:3 | A1:1' r:3 | Bb1:1' r:.5 F2:.5 Bb2:1' r:1 | A2:1' G2:1' E2:1' C#2:1' | "
               "E2:1 r:.5 G2:.5 A2:1' A1:1' | D2:1' F2:.5 E2:.5 D2:.5 C#2:.5 r:1", .8)
    # 3-6: clarinet asks, trumpet mocks
    clar.at(3, "r:1.5 A4:.5 D5:.5 F5:.5 E5:1^ | r:4 | r:1.5 Bb4:.5 D5:.5 G5:.5 F5:1^ | r:4", .72)
    trp.at(3, "r:4 | r:1.5 D5:.5w C#5:.5' D5:.5' A4:1w | r:4 | r:1.5 C#5:.5' E5:.5' G5:.5' E5:1w~", .7)
    # 7-10: roles swapped, closer on each other's heels
    trp.at(7, "r:.5 A4:.5 D5:.5 F5:.5 E5:1w r:1 | r:4 | r:.5 Bb4:.5 D5:.5 G5:.5 F5:1w r:1 | r:2 C#5:.5' E5:.5' A5:1wv", .72)
    clar.at(7, "r:3 F5:.5' E5:.5' | D5:.5 C5:.5 A4:.5 F#4:.5 A4:1 r:1 | r:3 G5:.5' F5:.5' | E5:.5 C#5:.5 A4:1 r:2", .7)
    # 11-14: nose to nose, single pokes
    clar.at(11, "r:1 F5:.5' r:1.5 D5:.5' r:.5 | r:1 G5:.5' r:1.5 E5:.5' r:.5 | r:1 Ab5:.5' F5:.5' r:2 | E5:3~ r:1", .75)
    trp.at(11, "r:2 F5:.5' r:1 F5:.5' | r:2 G5:.5' r:1 G5:.5' | r:2 Ab4:.5' B4:.5' D5:1w | C#5:3w~< r:1", .72)
    mar.at(11, "D4:.5- F4:.5- Bb3:.5- F4:.5- D4:.5- F4:.5- Bb3:.5- F4:.5- | C#4:.5- G4:.5- A3:.5- G4:.5- C#4:.5- G4:.5- A3:.5- G4:.5- | "
               "D4:.5- F4:.5- Bb3:.5- Ab4:.5- D4:.5- F4:.5- Bb3:.5- Ab4:.5- | C#4:.5- E4:.5- G4:.5- E4:.5- A4:.5- G4:.5- C#5:1'", .9)
    block.at(11, "r:3 C5:.5 G4:.5 | r:3 C5:.5 G4:.5 | r:3 D5:.5 A4:.5 | r:3 E5:1/3 C5:1/3 G4:1/3", .7)
    # 15-16: they agree for one bar, by accident
    line = "Bb4:.5 A4:.5 G4:.5 E4:.5 C#5:.5 Bb4:.5 A4:1' | D5:1' r:3"
    clar.at(15, line, .72)
    trp.at(15, line, .6)
    mar.at(15, "r:4 | r:1.5 A4:.5' D5:.5' r:1.5", .7)
    pizz.comp(3, 'Dm6 | Dm6 | Gm6 | A7 | Dm6 | D7 | Gm6 Bb7 | A7', '..x.....', centre=62, vel=.6)
    pizz.comp(15, 'Em7b5 A7 | Dm6', '..x...x.', centre=62, vel=.6)
    tuba.at(11, "r:4 | r:4 | r:4 | r:4 | r:4 | r:3 D2:1'^", .7)
    for bar in range(1, 17):
        snap.hits(bar, '..x...x.' if bar % 4 else '..x...xo', .75)
        if bar > 2:
            swish.hits(bar, 'x...x...', .55)
            tap.hits(bar, '.......o' if bar % 2 else '...o....', .8)
    return T


# --------------------------------------------------------------------- results

def win():
    """F major, 144 bpm: the hook as a fanfare, slide up, two hits, bell."""
    T = Track('music_win', 144, 5, swing=.58, loop=False, key='F major', tail=1.1, dip=-3.5)
    trp = T.part('trumpet', I.TRUMPET, -20, .40, .25)
    clar = T.part('clarinet', I.CLARINET, -22, -.35, .25, legato=True)
    tbn = T.part('trombone', I.TROMBONE, -22, -.45, .25)
    xylo = T.part('xylophone', XYLO, -21.5, .25, .2)
    tuba = T.part('tuba', I.TUBA, -22.5, 0, .15)
    bass = T.part('bass', BASS, -24, 0, .08)
    gtr = T.part('guitar', GUITAR, -27, -.4, .12)
    clap = T.part('clap', CLAP, -27, -.2, .3)
    kick = T.part('kick', KICK, -25, 0, .06)
    snare = T.part('snare', SNARE, -27, .1, .2)
    roll = T.part('roll', ROLL, -28, .1, .2)
    cym = T.part('cymbal', CYMBAL, -31, .3, .25)
    bell = T.part('bell', BELL, -28, .6, .4)
    sw = T.part('slide', lambda *a: None, -25, .5, .35)
    prog = 'F6 | Bb6 Bdim7 | F6/C D7 | Gm7 C7'
    lead = ("A4:.5 C5:.5 D5:1> r:.5 C5:.5 D5:.5 F5:.5 | G5:1'> F5:.5 D5:.5 Ab5:1w F5:1' | A5:.5 F5:.5 C5:.5 F5:.5 F#5:.5 A5:.5 D5:1' | "
            "Bb4:.5 D5:.5 G5:.5 Bb5:.5 E5:1<  r:1 | F5:.5'> r:1 C5:.5' F5:1.5w> r:.5").replace('  ', ' ')
    trp.at(1, lead, .8)
    xylo.at(1, "r:2 A5:.5' F5:.5' r:1 | r:1 Bb5:.5 D6:.5 r:1 B5:.5 D6:.5 | A5:.5 F5:.5 C5:.5 F5:.5 F#5:.5 A5:.5 D6:1' | "
               "Bb4:.5 D5:.5 G5:.5 Bb5:.5 C6:.5 Bb5:.5 G5:.5 E5:.5 | F5:.5'> r:1 C6:.5' F6:1'> r:1", .75)
    clar.at(1, "C5:2 A4:2 | D5:2 F5:2 | C5:2 C5:2 | D5:2 Bb4:1 r:1 | A4:.5'> r:1 E5:.5' A5:1.5~ r:.5", .7)
    tbn.at(1, "F3:1'> r:1 C4:1'> r:1 | D4:1'> r:1 D4:1'> r:1 | C4:1'> A3:1' A3:1'> C4:1' | Bb3:1' D4:1' Bb3:1 C4:1g | A3:.5'> r:1 Bb3:.5' C4:1.5> r:.5", .8)
    tuba.at(1, "F2:1' r:1 C2:1' r:1 | Bb1:1' r:1 B1:1' r:1 | C2:1' r:1 D2:1' r:1 | G1:1' r:1 C2:1' E2:1' | F2:.5'> r:1 C2:.5' F1:1.5> r:.5", .85)
    bass.bass(1, prog, 'walk')
    bass.at(5, "F2:.5> r:1 C2:.5 F2:1.8 r:.2", .85)
    gtr.comp(1, prog, '..x...x.', dur=.1, centre=57, vel=.75)
    gtr.comp(5, 'F6', 'X..xX...', dur=.35, centre=57, vel=.75)
    clap.hits(1, '..x...x.', .75, times=4)
    kick.hits(1, 'x...x...', .75, times=4)
    kick.hits(5, 'X..xX...', .85)
    snare.hits(1, '..x...xo', .7, times=3)
    snare.hits(5, 'X..xX...', .85)
    roll.at(4, "C4:3.7 r:.3", .85)
    cym.hits(1, 'x.......', .7)
    cym.hits(5, 'X...X...', .9)
    bell.at(5, "r:2 F5:1 r:1", .8)
    slide(T, sw, 14, 1.8, 65, 89, .8)
    return T


def win_loop():
    """F major, 108 bpm, 12 bars: feet up on the pier."""
    T = Track('music_win_loop', 108, 12, swing=.64, key='F major', loose=.006)
    wh = T.part('whistle', I.WHISTLE, -21.5, .15, .4, legato=True, lag=.012, tr=12)
    clar = T.part('clarinet', I.CLARINET, -21, -.30, .3, legato=True, lag=.012)
    mar = T.part('marimba', MARIMBA, -22, .35, .25)
    trp = T.part('trumpet', I.TRUMPET, -24, .45, .3)
    reeds = T.part('concertina', REEDS, -29, -.5, .3)
    bass = T.part('bass', BASS, -21.5, 0, .08)
    gtr = T.part('guitar', GUITAR, -27, -.4, .15)
    kick = T.part('kick', KICK, -28, 0, .08)
    tap = T.part('brush', TAP, -29.5, .1, .15)
    swish = T.part('swish', SWISH, -32.5, .1, .12)
    bell = T.part('bell', BELL, -31, .6, .45)
    prog = 'F6 | Dm7 | Gm7 | C7 | F6 | F7 | Bb6 | Bbm6 | F6/C | D7 | Gm7 C7 | F6 C7'
    clar.at(1, "A4:2 C5:1 D5:1 | F5:3~ r:1 | D5:2 Bb4:1 D5:1 | C5:3 r:1 | r:4 | r:4 | r:4 | r:4 | "
               "A4:1.5 C5:.5 D5:1 r:.5 C5:.5 | A5:1.5 F#5:.5 D5:1 C5:1 | Bb4:.5 D5:.5 G5:1 E5:1 D5:.5 C5:.5 | F5:2~ r:2", .7)
    wh.at(5, "A4:1.5 C5:.5 D5:1 C5:1 | Eb5:1.5 D5:.5 C5:1 A4:1 | D5:2 F5:1 G5:1 | F5:1 Db5:1 Bb4:1 r:1", .75)
    wh.at(12, "r:2 C5:.5 F5:.5 A5:1^", .6)
    mar.at(1, "F4:.5 A4:.5 r:.5 C5:.5 A4:.5 r:.5 F4:.5 r:.5 | F4:.5 A4:.5 r:.5 D5:.5 C5:.5 r:.5 A4:.5 r:.5 | "
              "F4:.5 Bb4:.5 r:.5 D5:.5 Bb4:.5 r:.5 G4:.5 r:.5 | E4:.5 G4:.5 r:.5 Bb4:.5 C5:.5 D5:.5 E5:.5 G5:.5 | "
              "F4:.5 A4:.5 r:.5 C5:.5 A4:.5 r:.5 F4:.5 r:.5 | Eb4:.5 A4:.5 r:.5 C5:.5 A4:.5 r:.5 F4:.5 r:.5 | "
              "D4:.5 F4:.5 r:.5 Bb4:.5 G4:.5 r:.5 F4:.5 r:.5 | Db4:.5 F4:.5 r:.5 Bb4:.5 G4:.5 r:.5 Db4:.5 r:.5 | "
              "F4:.5 A4:.5 r:.5 C5:.5 A4:.5 r:.5 F4:.5 r:.5 | F#4:.5 A4:.5 r:.5 C5:.5 A4:.5 r:.5 F#4:.5 r:.5 | "
              "D4:.5 G4:.5 r:.5 Bb4:.5 G4:.5 r:.5 E4:.5 r:.5 | F4:.5 A4:.5 C5:.5 D5:.5 C5:1' r:1", .65)
    trp.at(9, "r:4 | r:4 | r:4 | r:1.5 A4:.5 C5:1w r:1", .6)
    trp.at(4, "r:2 E5:.5 D5:.5 Bb4:1w | r:4 | r:3 Eb5:1w", .55)
    reeds.comp(1, prog, 'x.......', dur=1.6, centre=58, vel=.6)
    bass.bass(1, prog, 'two')
    gtr.comp(1, prog, '..x...x.', dur=.16, centre=56, vel=.65)
    bell.at(1, "r:4 | r:4 | r:4 | r:4 | F5:.5 F5:1.5 r:2 | " + "r:4 | " * 6 + "r:4", .6)
    for bar in range(1, 13):
        swish.hits(bar, 'x...x...', .6)
        tap.hits(bar, '..x...xo' if bar % 4 else '..x..xxo', .65)
        kick.hits(bar, 'x...o...', .65)
    return T


def lose():
    """D minor by way of F, 104 bpm: the hook sets off, slips on a fish and sits down."""
    T = Track('music_lose', 104, 3.5, swing=.62, loop=False, key='F major to D minor', tail=.75, dip=-3.0)
    tbn = T.part('trombone', I.TROMBONE, -18.5, -.10, .3)
    clar = T.part('clarinet', I.CLARINET, -23, -.45, .3, legato=True)
    tuba = T.part('tuba', I.TUBA, -22, .10, .2)
    pizz = T.part('pizz', PIZZ, -24, .45, .35)
    block = T.part('block', BLOCK, -26, .35, .35)
    xylo = T.part('xylophone', XYLO_SOFT, -25, .40, .4)
    tap = T.part('brush', TAP, -29, .1, .2)
    kick = T.part('kick', KICK, -25, 0, .1)
    # bar 1 strides out, the top note slips; bar 2 tumbles; bar 3 sits and sulks
    tbn.at(1, "A3:.5 C4:.5 D4:1> r:.5 C4:.5 D4:.5 F4:.5> | Gb4:1 Ab3:1g r:2 | F3:1w E3:.5w r:.5 Eb3:1w D3:1w~ | r:4", .85)
    clar.at(1, "r:4 | r:4 | r:4 | r:4", .6)
    tuba.at(1, "F2:1' r:1 C2:1' r:1 | D2:1'> r:3 | r:4 | r:.5 D2:.5'> r:3", .85)
    pizz.at(1, "r:1 A3+C4+F4:1 r:1 A3+C4+F4:1 | r:4 | r:1.5 G4:.5' r:1.5 F4:.5' | r:4", .7)
    block.at(1, "r:4 | r:2 A5:.25 G5:.25 E5:.25 D5:.25 C5:.25 A4:.25 G4:.5 | r:4 | r:4", .8)
    xylo.at(1, "r:4 | r:4 | r:4 | r:1 C#6:.5' r:2.5", .5)
    tap.hits(1, '..x...xx X....... ........ .x......', .7)
    kick.hits(1, 'x...x... X......x ........ .x......', .8)
    return T


def lose_loop():
    """D minor waltz with a limp, 120 bpm, 16 bars."""
    T = Track('music_lose_loop', 120, 16, per_bar=3, swing=.60, key='D minor', loose=.008)
    clar = T.part('clarinet', I.CLARINET, -20, -.30, .35, legato=True, lag=.015)
    tbn = T.part('trombone', I.TROMBONE, -20.5, .30, .3, lag=.015)
    tuba = T.part('tuba', I.TUBA, -23.5, 0, .2)
    bass = T.part('bass', BASS, -23, 0, .1)
    pizz = T.part('pizz', PIZZ, -24, .45, .3)
    reeds = T.part('concertina', REEDS, -28.5, -.5, .3)
    mar = T.part('marimba', MARIMBA, -25, .35, .35)
    block = T.part('block', BLOCK, -29, .25, .35)
    swish = T.part('swish', SWISH, -32, .1, .15)
    prog = 'Dm6 | Dm6 | Gm6 | Gm6 | A7 | A7 | Dm6 | A7 | F6 | C7/E | D#dim7 | D7 | Gm6 | Dm/A | Em7b5 A7 | Dm A7'
    clar.at(1, "F4:1.5 A4:.5 B4:1 | A4:2^~ r:1 | G4:1.5 Bb4:.5 C5:1 | Bb4:2 r:1 | C#5:1 E5:1 G5:1 | F5:.5 E5:.5 C#5:1 A4:1 | D5:2~v r:1 | r:3 | "
               "r:3 | r:3 | r:3 | r:3 | Bb4:1 D5:1 G5:1 | F5:1.5 E5:.5 D5:1 | Bb4:1 G4:1 C#5:1^ | D5:1' r:2", .72)
    tbn.at(7, "r:3 | E3:1w C#3:1w A2:1w | A3:1.5 C4:.5 D4:1 | C4:2~v r:1 | A3:1.5 C4:.5 Eb4:1g | D4:2~ r:1 | r:3 | r:3 | r:3 | r:1.5 A2:.5' D3:1wv", .75)
    mar.at(1, "r:3 | r:1 D5:.5' F5:.5' A5:1' | r:3 | r:1 G5:.5' D5:.5' Bb4:1' | r:3 | r:3 | r:2 A5:.5' G#5:.5' | r:3 | r:3 | r:1 G5:.5' E5:.5' C5:1' | "
              "r:3 | r:1 F#5:.5' A5:.5' C6:1' | D4:.5 G4:.5 Bb4:.5 D5:.5 Bb4:.5 G4:.5 | D4:.5 F4:.5 A4:.5 D5:.5 A4:.5 F4:.5 | r:3 | r:3", .6)
    bass.bass(1, prog, 'two', low=31)
    tuba.at(1, "D2:1' r:2 | A1:1' r:2 | G1:1' r:2 | D2:1' r:2 | A1:1' r:2 | E2:1' r:2 | D2:1' r:2 | A1:1' r:1.5 A1:.5' | F2:1' r:2 | E2:1' r:2 | "
               "Eb2:1' r:2 | D2:1' r:2 | G1:1' r:2 | A1:1' r:2 | E2:1' r:1 A1:1' | D2:1' r:2", .7)
    # the limp: beat three comes late and soft
    pizz.comp(1, prog, '..x..o', centre=61, vel=.7)
    reeds.comp(9, 'F6 | C7/E | D#dim7 | D7 | Gm6 | Dm/A', 'x.....', dur=1.25, centre=58, vel=.6)
    block.at(8, "r:2 C5:.5 G4:.5 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:1 G4:.5 r:1.5", .6)
    for bar in range(1, 17):
        swish.hits(bar, 'x.o.o.', .6)
    return T


def draw():
    """F major that cannot decide, 126 bpm: question, answer, both at once, a shrug."""
    T = Track('music_draw', 126, 2.75, swing=.60, loop=False, key='F major, open ending', tail=.85, dip=-3.0)
    trp = T.part('trumpet', I.TRUMPET, -20, .50, .3)
    clar = T.part('clarinet', I.CLARINET, -20, -.50, .3, legato=True)
    bass = T.part('bass', BASS, -22, 0, .1)
    tuba = T.part('tuba', I.TUBA, -23, 0, .2)
    pizz = T.part('pizz', PIZZ, -23, .1, .35)
    xylo = T.part('xylophone', XYLO, -23, .2, .3)
    clap = T.part('clap', CLAP, -28, 0, .3)
    roll = T.part('roll', ROLL, -29, .1, .2)
    block = T.part('block', BLOCK, -26, -.2, .35)
    kick = T.part('kick', KICK, -25, 0, .1)
    trp.at(1, "A4:.5 C5:.5 D5:1w> r:2 | A4:.5' r:.5 C5:.5' r:.5 D5:2w<~ | r:4", .8)
    clar.at(1, "r:2 Ab4:.5 B4:.5 C#5:1> | r:.5 Ab4:.5' r:.5 B4:.5' C#5:2<~ | r:4", .8)
    bass.at(1, "F2:1 r:1 C#2:1 r:1 | F2:1 r:.5 B1:.5 Bb1:1 r:1 | r:2 F2:1> r:1", .85)
    tuba.at(1, "F2:1' r:3 | r:4 | r:2 F1:1'^> r:1", .85)
    pizz.at(1, "r:1 A3+C4+F4:1 r:1 G#3+C#4+F4:1 | r:4 | r:.5 E4+Bb4:.5'> F4+A4:1' r:2", .8)
    xylo.at(1, "r:4 | r:4 | r:.5 C6:.5' A5:1' r:2", .6)
    block.at(1, "r:4 | r:4 | r:2 r:.5 G4:.5 r:1", .7)
    roll.at(2, "r:2 C4:2", .75)
    kick.hits(1, 'x...x... x....... X...x...', .8)
    clap.hits(1, '..x...x. ........ x.......', .7)
    return T


SCORES = dict(title=title, match=match, rush=rush, room=room, win=win, win_loop=win_loop,
              lose=lose, lose_loop=lose_loop, draw=draw)

if __name__ == '__main__':
    for name in sys.argv[1:] or SCORES:
        t0 = time.time()
        T = SCORES[name.removeprefix('music_')]()
        x = T.render()
        print(f'{T.name:16s} {T.key:22s} {T.bpm:6} bpm {T.bars:5} bars of {T.per_bar}/4  {x.shape[1] / 32000:8.4f} s  '
              f'crest {20 * np.log10(np.abs(x).max() / np.sqrt((x ** 2).mean())):.1f} dB  rendered in {time.time() - t0:.1f} s')

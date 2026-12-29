#!/usr/bin/env python3
"""The score of Cuven Hamburger.  `python3 Audio/music.py [name ...]` renders to App/Sounds.

One small tune runs through everything: the "pier hook", scale steps 3 5 6, a
breath, 5.  The title whistles it, the match runs with it, the rush panics over
it, the loser trips on it.  Notation: note:beats with > accent, ' short, ~ wide
vibrato, _ slur, ^ scoop from below, v fall off, u rip up, w plunger mute, g
glide into this note, % growl, < swell, - soft, * grace note, t trill, z roll.
All eighths are swung.  Two phones on one table are one band: the loser's first
two bars are the winner's, and their two loops are written over each other.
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
    """F major.  intro 2 (who taps on after five seconds has heard the tune), A 8 clarinet, A' 8 xylophone, B 4 trumpet, A'' 8 all."""
    T = Track('music_title', 112, 30, swing=.64, key='F major', loose=.006, dip=0, wet=1.4)
    T.arc = [(1, .9), (2.9, .86), (3, .86), (10, .91), (10.9, .95), (11, .97), (18.9, 1.03), (19, .88), (22, 1.05), (23, 1.1), (28, 1.12), (29, .98), (31, .8)]
    whistle = T.part('whistle', I.WHISTLE, -21.5, .10, .40, legato=True, lag=.010)
    clar = T.part('clarinet', I.CLARINET, -20.5, -.25, .30, legato=True, lag=.012)
    xylo = T.part('xylophone', XYLO, -20, .35, .22)
    trp = T.part('trumpet', I.TRUMPET, -22, .45, .30, lag=.008)
    tuba = T.part('tuba', I.TUBA, -25, -.10, .20)
    bass = T.part('bass', BASS, -22, 0, .08)
    gtr = T.part('guitar', GUITAR, -27, -.45, .15)
    pizz = T.part('pizz', PIZZ, -26, .55, .30)
    reeds = T.part('concertina', REEDS, -27.5, -.55, .30)
    bell = T.part('bell', BELL, -25, .60, .45)
    block = T.part('block', BLOCK, -29, .30, .25)
    clap = T.part('clap', CLAP, -28, -.30, .30)
    kick = T.part('kick', KICK, -27, 0, .08)
    tap = T.part('brush', TAP, -28.5, .15, .15)
    swish = T.part('swish', SWISH, -32, .15, .12)
    sw = T.part('slide', lambda *a: None, -27, .50, .35)

    intro = 'F6 | Gm7 C7'
    a = 'F6 | F#dim7 | Gm7 | C7 | F6 | D7 | Gm7 C7 | F6 C7'
    a2 = 'F6 | F#dim7 | Gm7 | C7 | F6 | D7 | Gm7 C7 | F6 F7'
    b = 'Bb6 | Bdim7 | F6/C D7 | G7 C7'

    # intro: ship's bell, a tuba that thinks it is a fog horn, two yawning winds
    bell.at(1, "E5:.5 E5:1.5 r:2 | r:4", .7)
    tuba.at(1, "F2:3^ r:1 | r:2 C2:1' r:1", .75)
    clar.at(1, "r:1 C5:.5 D5:.5 F5:1.5 D5:.5 | C5:1 r:3", .68)
    trp.at(1, "r:4 | r:.5 G4:.5 Bb4:1w r:2", .7)
    xylo.at(2, "r:2 Bb5:1/3 A5:1/3 G5:1/3 E5:1/3 D5:1/3 C5:1/3", .65)
    reeds.comp(1, intro, 'x.......', dur=1.9, centre=58, vel=.7)
    pizz.comp(1, intro, '..x...x.', centre=64, vel=.6)
    bass.bass(2, 'Gm7 C7', 'two')

    # A: the clarinet strolls, the xylophone answers in the gaps
    tune = ("A4:1.5 C5:.5 D5:1 r:.5 C5:.5 | Eb5:1.5 D5:.5 C5:1 r:1 | Bb4:1.5 D5:.5 F5:1 r:.5 D5:.5 | "
            "E5:.5 F5:.5 E5:.5 D5:.5 Bb4:1 r:1 | A4:1.5 C5:.5 D5:1 r:.5 F5:.5 | A5:1.5 F#5:.5 D5:1 r:.5 C5:.5 | ")
    end1 = "Bb4:.5 D5:.5 G5:.5 F5:.5 E5:1 C5:.5 D5:.5 | F5:2~ r:2"
    end2 = "Bb4:.5 C5:.5 D5:.5 E5:.5 G5:1 E5:.5 C5:.5 | F5:1 r:.5 C5:.5 F5:1' r:1"
    clar.at(3, tune + end1, .75)
    xylo.at(3, "r:4 | r:3 F#5:.5' A5:.5' | r:4 | r:3 C6:1/3 Bb5:1/3 G5:1/3 | r:4 | r:4 | r:4 | r:2 F5:.5 A5:.5 C6:.5' D6:.5'", .62)
    bass.bass(3, a, 'two')
    gtr.comp(3, a, '..x...x.', dur=.13, centre=56, vel=.7)
    block.at(3, "r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:3 C5:.5 G4:.5", .7)

    # A': xylophone up the octave, clarinet below with a counter-melody, trumpet comments
    xylo.at(11, "A5:1.5 C6:.5 D6:1 r:.5 C6:.5 | Eb6:1.5 D6:.5 C6:.5 A5:.5 F#5:.5 A5:.5 | Bb5:1.5 D6:.5 F6:1 r:.5 D6:.5 | "
                "E6:.5 F6:.5 E6:.5 D6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 | A5:.5' A5:.5 A5:.5 C6:.5 D6:1 r:.5 F5:.5 | "
                "A5:1/3 A5:1/3 A5:1/3 A5:.5 F#5:.5 D5:1 r:.5 C5:.5 | Bb4:.5 C5:.5 D5:.5 E5:.5 G5:1 E5:.5 C5:.5 | "
                "F5:.5 A5:.5 C6:.5 A5:.5 F6:1' r:1", .75)
    clar.at(11, "C4:2 D4:2 | Eb4:3 r:1 | D4:2 F4:2 | E4:2 Bb3:1 r:1 | C4:2 A3:2 | C4:2 F#4:2 | G4:2 E4:2 | F4:2 r:2", .55)
    trp.at(11, "r:4 | r:2 r:.5 C5:.5 Eb5:1w | r:4 | r:4 | r:2.5 C5:.5 A4:1w | r:4 | r:4 | r:2 A4:.5 C5:.5 Eb5:1wu", .62)
    bass.bass(11, a2, 'walk')
    gtr.comp(11, a2, '..x...x.', dur=.13, centre=56, vel=.7)
    pizz.comp(11, a2, '...x...x', centre=66, vel=.55)
    clap.hits(18, '......x.', .8)

    # B: trumpet with the plunger, claps, pizzicato chatter
    trp.at(19, "D5:1' F5:1' G5:1.5w F5:.5 | D5:1' F5:1' Ab5:1.5w F5:.5 | C5:.5 D5:.5 F5:.5 A5:.5 F#5:1w D5:1' | "
               "B4:.5 D5:.5 F5:1w> r:2", .88)
    clar.at(22, "r:3 Bb4:.5'- C5:.5'-", .7)                        # everybody stops, the tuba burps, the clarinet begs your pardon
    xylo.at(19, "r:3 Bb5:.5' D6:.5' | r:3 B5:.5' D6:.5' | r:4 | r:4", .6)
    tuba.at(19, "Bb1:1' r:1 F2:1' r:1 | B1:1' r:1 F2:1' r:1 | C2:1' r:1 D2:1' A1:1' | G1:1' B1:1' C2:1.1%v> r:.9", .8)
    bass.bass(19, b.rsplit('|', 1)[0], 'two')
    bass.at(22, "G1:1 B1:1' r:2", .8)
    pizz.comp(19, b.rsplit('|', 1)[0], '.xxx.xxx', centre=62, vel=.55)
    pizz.comp(22, 'G7', '.xxx....', centre=62, vel=.55)
    gtr.comp(19, b.rsplit('|', 1)[0], '..x...x.', dur=.13, centre=56, vel=.6)
    clap.hits(19, '..x...x. ..x...x. ..x...x. ..X.....', .7)

    # A'': somebody whistles along with the clarinet, everyone else decorates
    whistle.at(23, tune + end2, .75, tr=12)
    clar.at(23, tune + end2, .62)
    trp.at(23, "r:4 | r:2.5 A4:.5 C5:1w | r:4 | r:2.5 G4:.5 Bb4:1w | r:4 | r:2.5 F#4:.5 A4:1w | r:4 | r:3 C5:1w", .6)
    xylo.at(23, "r:2 F5:.5 A5:.5 r:1 | r:4 | r:2 D5:.5 G5:.5 r:1 | r:3 C6:1/3 Bb5:1/3 G5:1/3 | r:2 F5:.5 A5:.5 r:1 | r:4 | "
                "r:4 | r:1 A5:.5 C6:.5 r:.5 F6:.5' r:1", .55)
    tuba.at(23, "F2:1' r:1 C2:1' r:1 | F#2:1' r:1 C2:1' r:1 | G2:1' r:1 D2:1' r:1 | C2:1' r:1 G2:1' r:1 | F2:1' r:1 C2:1' r:1 | "
                "D2:1' r:1 A1:1' r:1 | G1:1' r:1 C2:1' r:1 | F2:1' r:.5 C2:.5' F2:1' r:1", .7)
    bass.bass(23, a, 'two')
    gtr.comp(23, a, '..x...x.', dur=.13, centre=56, vel=.7)
    reeds.comp(23, a, 'x.......', dur=1.5, centre=58, vel=.6)
    slide(T, sw, 119, .9, 72, 84, .6)

    fills = {2: '..x..oxx', 6: '..x..ox.', 10: '..xo.xxx', 14: '..x.x...', 18: '..x.oxxx', 21: '..x...xx', 26: '..x..ox.', 29: '..x...x.', 30: '..x.....'}
    for bar in range(1, 31):
        if bar == 22:                                            # the whole pier holds its breath
            tap.hits(bar, '..x.....', .7)
            kick.hits(bar, 'x...X...', .8)
            continue
        swish.hits(bar, 'x...x...', .6)
        if bar > 1:                                              # the drummer comes last
            tap.hits(bar, fills.get(bar, '..x...xo' if bar % 2 else '..x...x.'), .7)
        if bar > 2:
            kick.hits(bar, 'x...o...' if bar < 11 or bar > 28 else 'x..ox...' if bar % 4 == 1 else 'x...x...', .7)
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
    """B flat major, 153.6 bpm: 96 bars are exactly the 150 s until high tide, played once from the bell to the rush.
    First half: intro 4, A 8 xylophone, A' 8 clarinet, B 8 G minor, C 8 stop time, A'' 8 all, tag 4.
    Second half: D 8 the low brass marches in, E 8 pizzicato thieves (the breath), F 8 a canon of four, G 8 shout,
    H 8 the tune once more, handed round bar by bar, I 8 the water rises over a low G."""
    T = Track('music_match', 153.6, 96, swing=.585, loop=False, key='B flat major', loose=.005, dip=-4.5, wet=1.05, bits=13)
    T.arc = [(1, .78), (4, .85), (5, .92), (12, .95), (13, .97), (20.9, 1.0), (21, .84), (28, .92), (29, 1.0), (36.9, 1.05), (37, 1.07), (44.9, 1.05),
             (45, .86), (48.9, .8), (49, .97), (56.9, 1.0), (57, .64), (63.9, .66), (65, .8), (72.9, 1.03), (73, 1.12), (80.9, 1.1), (81, 1.0), (88.9, .97), (89, .76), (96, 1.15)]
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
    solo = T.part('trombone solo', I.TROMBONE, -20, -.25, .25, lag=.006)
    thief = T.part('pizz solo', PIZZ, -20, .30, .3)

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
    tag = 'Bb6 Bdim7 | Cm7 F7 | Bb6 Bdim7 | Gm7 C7'
    xylo.at(45, "D5:.5 F5:.5 G5:.5' r:2.5 | Eb5:.5 G5:.5 Bb5:.5' r:2.5 | D5:.5' r:3.5 | r:2 E5:.5 C5:.5 Bb4:.5 G4:.5", .75)
    trp.at(45, "r:2 D5:.5 F5:.5 Ab5:.5'w r:.5 | r:2 C5:.5 Eb5:.5 F5:.5'w r:.5 | r:2 Ab4:1w r:1 | r:4", .68)
    clar.at(45, "r:4 | r:4 | r:1 F5:.5' D5:.5' r:2 | G4:.5' r:3.5", .6)
    bass.bass(45, tag, 'two', low=31)
    gtr.comp(45, tag, '..x...x.', dur=.09, centre=57, vel=.6)
    block.at(47, "r:3 C5:.5 G4:.5 | r:4", .65)

    # 49-88 are written a whole tone lower than they sound: F, D minor, F, B flat. The game's own tings (F G A C D) belong to all of them
    band = (xylo, clar, trp, tbn, tuba, bass, gtr, pizz, solo, thief)
    for p in band:
        p.tr = 2

    # D 49-56, F: the low brass marches in with its chest out, the small ones chatter off the beat
    march = 'Eb6 | Eb6 | Bb7/D | Bb7 | Fm7 | Bb7 | Eb6 C7 | F7 Bb7'
    solo.at(49, "Bb2:1'> Eb3:1 G3:1.5g Bb3:.5 | C4:1'> Bb3:.5 G3:.5 Eb3:1' r:1 | D3:1'> F3:1 Ab3:1.5g C4:.5 | Bb3:2~v r:2 | "
                "C4:1'> C4:.5 Ab3:.5 F3:1' Ab3:1' | F3:1'> F3:.5 D3:.5 Bb2:1' D3:1' | Eb3:1' G3:1' E3:1 G3:1g | A3:1' C4:1' Bb3:1'> r:1", .9)
    clar.at(49, "r:.5 G4:.5' r:.5 G4:.5' r:.5 Bb4:.5' r:.5 Bb4:.5' | r:.5 G4:.5' r:.5 G4:.5' r:.5 C5:.5' Bb4:.5' G4:.5' | "
                "r:.5 F4:.5' r:.5 F4:.5' r:.5 Ab4:.5' r:.5 Ab4:.5' | r:1 Bb5:2.5t r:.5 | r:.5 Ab4:.5' r:.5 Ab4:.5' r:.5 C5:.5' r:.5 C5:.5' | "
                "r:.5 F4:.5' r:.5 F4:.5' r:.5 Ab4:.5' r:.5 Ab4:.5' | r:.5 G4:.5' r:.5 Bb4:.5' r:.5 G4:.5' r:.5 Bb4:.5' | r:.5 A4:.5' r:.5 Eb5:.5' D5:1' r:1", .6)
    xylo.at(50, "r:3 Bb5:.5' G5:.5' | r:4 | r:3.5 D6:.5 | r:3 F6:.5' C6:.5' | r:3 D6:.5' F6:.5' | r:4 | r:3 Ab5:1/3 Bb5:1/3 D6:1/3", .68)
    trp.at(52, "r:2.5 F4:.5' Ab4:1w | r:4 | r:4 | r:4 | r:2 D5:.5' D5:.5' D5:1'>", .66)
    bass.bass(49, march, 'two', low=31)
    tuba.at(49, "Eb2:1' r:1 Bb1:1' r:1 | Eb2:1' r:1 Bb1:1' r:1 | D2:1' r:1 F2:1' r:1 | Bb1:1' r:1 D2:1' r:1 | F2:1' r:1 C2:1' r:1 | Bb1:1' r:1 D2:1' r:1 | "
                "Eb2:1' r:1 C2:1' r:1 | F2:1' r:1 Bb1:1' r:1", .85)
    gtr.comp(49, march, '..x...x.', dur=.09, centre=57, vel=.7)

    # E 57-64, D minor: thieves on tiptoe, then nothing at all but a clock
    dark = 'Cm6 | Cm6 | Fm6 | Fm6 | G7 | G7 | Cm6'
    thief.at(57, "r:.5 G4:.5 C5:.5 Eb5:.5 D5:.5 r:.5 C5:.5 r:.5 | r:.5 G4:.5 C5:.5 Eb5:.5 D5:.5 r:1.5 | r:.5 C4:.5 F4:.5 Ab4:.5 G4:.5 r:.5 F4:.5 r:.5 | "
                 "r:.5 C4:.5 F4:.5 Ab4:.5 C5:.5 r:.5 D5:.5 r:.5 | B4:.5 r:.5 D5:.5 r:.5 F5:.5 r:.5 D5:.5 r:.5 | Eb5:.5 D5:.5 B4:.5 G4:.5 Ab4:.5 G4:.5 F4:.5 D4:.5 | "
                 "Eb4:.5 r:.5 G4:.5 r:.5 C5:.5 r:1.5", .95)
    trp.at(58, "r:2.5 Eb5:.5'w C5:1w | r:4 | r:2.5 C5:.5'w Ab4:1w | r:4 | r:4 | r:3 G4:.5'w B4:.5'w", .72)
    bass.at(57, "C2:1' r:1 G2:1' r:1 | C2:1' Eb2:1' E2:1' r:1 | F2:1' r:1 C2:1' r:1 | F2:1' Ab2:1' F2:1' Gb2:1' | G2:1' r:1 D2:1' r:1 | "
                "G2:1' F2:1' Eb2:1' D2:1' | C2:1' r:1 Eb2:1' r:1 | G1:1' r:3", .85)
    gtr.comp(57, dark, '......x.', dur=.07, centre=55, vel=.6)
    block.at(57, "r:3.5 G4:.5 | r:4 | r:3.5 G4:.5 | r:4 | r:4 | r:4 | r:4 | r:1 C5:.5 r:.5 G4:.5 r:.5 C5:.5 r:.5", .8)

    # F 65-72, F: a canon, one more voice every two bars, everybody always in the right by accident
    ring = 'Eb6 C7 | Fm7 Bb7'
    m1 = "G5:.5 Bb5:.5 C6:1' r:.5 Bb5:.5 G5:.5 E5:.5 | F5:1' Ab5:1' D5:1' r:1"
    m2 = "r:.5 Eb5:.5 G5:.5 Bb5:.5 C6:.5' r:.5 E5:.5' r:.5 | r:.5 F5:.5 Ab5:.5 C6:.5 Bb5:.5' r:.5 D5:.5' r:.5"
    m3 = "Eb6:1' r:.5 D6:.5 C6:1' r:.5 Bb5:.5 | Ab5:1' r:.5 G5:.5 F5:1' r:1"
    m4 = "G5:.5 Eb5:.5 G5:.5 Bb5:.5 E5:.5 G5:.5 Bb5:.5 C6:.5 | Ab5:.5 F5:.5 Ab5:.5 C6:.5 Bb5:.5 G5:.5 Db5:.5 Eb5:.5"
    xylo.at(65, f'{m1} | {m2} | {m3} | {m4}', .76)
    clar.at(67, f'{m1} | {m2} | {m3}', .72, tr=-12)
    trp.at(69, f'{m1} | {m2.replace("D5:.5", "Db5:.5")}', .66, tr=-12)
    solo.at(71, "G3:.5 Bb3:.5 C4:1' r:.5 Bb3:.5 G3:.5 E3:.5 | F3:1' Ab3:1' Db4:1'> r:1", .8)
    bass.bass(65, f'{ring} | {ring} | {ring} | Eb6 C7 | Fm7 Eb7', 'two', low=31)
    gtr.comp(65, f'{ring} | {ring} | {ring} | Eb6 C7 | Fm7 Eb7', '..x...x.', dur=.09, centre=57, vel=.7)
    roll.at(71, "r:2 C4:2 | C4:3.8 r:.2", .8)

    # G 73-80, B flat: everybody stands up; brass shouts, woodwind answers
    shout = 'Ab6 | Ab6 | Db6 | Db6 Ddim7 | Ab6/Eb F7 | Bb7 | Eb7 | Ab6 Eb7'
    call = ("r:.5 Eb5:.5'> r:.5 Eb5:.5' F5:.5 Ab5:1.5w> | r:4 | r:.5 F5:.5'> r:.5 F5:.5' Ab5:.5 Bb5:1.5w> | r:4 | "
            "C5:1'> C5:.5' Eb5:.5' Eb5:1w> C5:1' | D5:1'> D5:.5' F5:.5' Ab5:1w> F5:1' | G5:.5'> r:.5 G5:.5'> r:.5 G5:1%< Db5:1' | C5:1'> r:3")
    trp.at(73, call, .84)
    solo.at(73, call, .8, tr=-12)
    reply = ("r:4 | r:.5 C6:.5 Bb5:.5 Ab5:.5 F5:.5 Ab5:.5 Eb5:1' | r:4 | r:.5 Db6:.5 Bb5:.5 Ab5:.5 F5:.5 B5:.5 D6:1' | "
             "Eb6:1' C6:1' A5:.5 C6:.5 Eb6:1' | r:2 D6:.5 F6:.5 D6:.5 Bb5:.5 | Eb5:.5 F5:.5 G5:.5 Ab5:.5 Bb5:.5 C6:.5 Db6:.5 D6:.5 | Eb6:1'> r:3")
    xylo.at(73, reply, .84)
    clar.at(73, reply, .74, tr=-12)
    bass.bass(73, shout.rsplit('|', 1)[0], 'walk', low=31)
    bass.at(80, "Ab1:1' r:1 G2:.5 Eb2:.5 Db2:.5 Bb1:.5", .9)
    tuba.at(73, "Ab1:1' r:1 Eb2:1' r:1 | Ab1:1' r:1 Eb2:1' r:1 | Db2:1' r:1 Ab1:1' r:1 | Db2:1' r:1 D2:1' r:1 | Eb2:1' r:1 F2:1' r:1 | "
                "Bb1:1' r:1 F2:1' r:1 | Eb2:1' r:1 Bb1:1' r:1 | Ab1:1' r:1 G2:.5' Eb2:.5' Db2:.5' Bb1:.5'", .88)
    gtr.comp(73, shout, '..x...x.', dur=.09, centre=57, vel=.8)

    # H 81-88, B flat: home again, the tune once more, open trumpet; then it goes round, one bar each
    tune = [q.strip() for q in (RUN + RUN_END1).split('|')]
    trp.at(81, ' | '.join(tune[:4]), 1.0, tr=-2)
    clar.at(81, "Bb4:2 D5:2 | F5:3^ r:1 | E5:2 C5:2 | Eb5:1 C5:1 A4:1 r:1", .46, tr=-2)
    for bar, p, v, up in ((85, xylo, .8, -2), (86, solo, .85, -14), (87, clar, .82, -2), (88, trp, .98, -2)):
        p.at(bar, tune[bar - 81], v, tr=up)
    bass.bass(81, 'Ab6 | F7 | Bb7 | Eb7 | Ab6 | Db6 Ddim7 | Ab6/Eb F7 | Bb7 Eb7', 'two', low=31)
    tuba.at(81, "Ab1:1' r:1 Eb2:1' r:1 | F2:1' r:1 C2:1' r:1 | Bb1:1' r:1 F2:1' r:1 | Eb2:1' r:1 Bb1:1' r:1", .72)
    gtr.comp(81, 'Ab6 | F7 | Bb7 | Eb7 | Ab6 | Db6 Ddim7 | Ab6/Eb F7 | Bb7 Eb7', '..x...x.', dur=.09, centre=57, vel=.72)

    for p in band:
        p.tr = 0

    # I 89-96: the water rises over a low G, step by step, and breaks into C major with the rush
    xylo.at(89, "D5:.5 F5:.5 Ab5:.5 F5:.5 C5:.5 F5:.5 Ab5:.5 F5:.5 | F5:.5 Ab5:.5 B5:.5 Ab5:.5 F5:.5 Ab5:.5 B5:.5 Ab5:.5 | "
                "G5:.5 C6:.5 Eb6:.5 C6:.5 G5:.5 C6:.5 Eb6:.5 C6:.5 | A5:.5 C6:.5 Eb6:.5 C6:.5 A5:.5 C6:.5 F#6:.5 C6:.5 | "
                "B5:.5 D6:.5 F6:.5 D6:.5 B5:.5 D6:.5 F6:.5 D6:.5 | D6:.5 F6:.5 Ab6:.5 F6:.5 D6:.5 F6:.5 Ab6:.5 F6:.5 | "
                "G6:.5 F6:.5 D6:.5 B5:.5 G5:.5 B5:.5 D6:.5 F6:.5 | G6:.5'> r:.5 B5:.5'> r:.5 G6:1'> r:1", .8)
    clar.at(89, "C5:4 | D5:4 | Eb5:4 | F#5:4 | G5:4t | Ab5:4t | B5:2 D6:2 | B5:.5'> r:.5 D5:.5'> r:.5 B5:1'> r:1", .72)
    trp.at(90, "r:2 B4:1.5w r:.5 | r:4 | r:2 Eb5:1.5w r:.5 | r:2 F5:1'w F5:1'w | F5:1'w F5:1'w Ab5:1'w Ab5:1'w | G5:1'> G5:1'> G5:1'> G5:1'> | "
               "F5:.5'> r:.5 F5:.5'> r:.5 F5:1'> r:1", .8)
    solo.at(89, "C3:1 F3:1g r:2 | D3:1 G3:1g r:2 | Eb3:1 G3:1g r:2 | F#3:1 C4:1g r:2 | G3:1 B3:1g r:2 | Ab3:1 D4:1g r:2 | B3:2% D4:2%g | "
                "D4:.5'> r:.5 G3:.5'> r:.5 D4:1'> r:1", .85)
    bass.at(89, "G2:1' r:1 G1:1' r:1 | G2:1' r:1 G1:1' r:1 | G2:1' G1:1' G2:1' G1:1' | G2:1' G1:1' G2:1' G1:1' | " + "G2:.5' G2:.5' G1:.5' G1:.5' G2:.5' G2:.5' G1:.5' G1:.5' | " * 3
                + "G1:.5'> r:.5 G1:.5'> r:.5 G1:1'> r:1", .9)
    tuba.at(89, "G1:1' r:3 | G1:1' r:3 | G1:1' r:1 G1:1' r:1 | G1:1' r:1 G1:1' r:1 | " + "G1:1' G1:1' G1:1' G1:1' | " * 3 + "G1:.5'> r:.5 G1:.5'> r:.5 G1:1'> r:1", .85)
    gtr.comp(89, 'Fm6/G | G7b9 | Cm6/G | F#dim7/G | G7 | G7b9 | G7', '..x...x.', dur=.09, centre=57, vel=.75)
    roll.at(93, "C4:3.95 r:.05 | C4:3.95 r:.05 | C4:3.95 r:.05", .85)
    slide(T, sw, 94 * 4, 3.9, 67, 91, .9, 1.3)

    for bar in [*range(5, 29), *range(37, 48), *range(65, 73), *range(81, 89)]:
        grid = ('..x...x.', '..x...xo', '..x...x.', '..x..xxx')[bar % 4 - 1] if bar % 8 < 5 else ('..x..ox.', '..x...x.', '..x.o.x.', 'x.xx.xxx')[bar % 4 - 1]
        tap.hits(bar, grid, .75)
        kick.hits(bar, 'x...x...' if bar % 4 else 'x...x.x.', .7)
    for bar in range(37, 45):
        snare.hits(bar, '..x...x.' if bar % 4 else '..x..xxx', .55)
    for bar in range(49, 57):                                    # a parade, one size too large
        snare.hits(bar, ('x.x.x.xx', 'x.x.xxx.', 'x.x.x.xx', 'x.xxx.xx')[bar % 4 - 1], .5)
        kick.hits(bar, 'X...x...', .85)
    for bar in range(57, 64):
        tap.hits(bar, '......x.' if bar % 2 else '...x..x.', .7)
    for bar in range(73, 80):
        snare.hits(bar, '..X...X.' if bar % 2 else '..X..xXx', .75)
        kick.hits(bar, 'x.x.x.x.', .8)
    snare.hits(80, 'X..x.xxX', .7)
    for bar in range(89, 96):
        kick.hits(bar, 'x...x...' if bar < 91 else 'x.x.x.x.', .75 if bar < 93 else .9)
    snare.hits(96, 'X.X.X...', .95)
    kick.hits(96, 'X.X.X...', .95)
    for bar in (5, 13, 37, 49, 73, 77):
        cym.hits(bar, 'x.......', .8)
    cym.hits(96, '....X...', .8)
    return T


def rush():
    """C major, 180 bpm, once, exactly the last 30 s.  Alarm 2, the tune 8, brass 5; at 20.0 s the band ducks and falls into
    three-four: from here a bar is a second and every ONE sits on a tick of the clock.  Ten bars, each a semitone higher,
    from half a voice to everything; the last chord at 29.33 s, then the breath before the whistle."""
    T = Track('music_rush', 180, 22.5, swing=.555, loop=False, key='C major', tail=.6, loose=.0035, dip=-2.5, wet=.9, bits=13)
    T.arc = [(1, 1.0), (3, .96), (10.9, 1.0), (11, 1.04), (15.9, 1.12), (16, .82), (18.25, .86), (21, 1.02), (22.75, 1.2), (24, 1.2)]
    xylo = T.part('xylophone', XYLO_SOFT, -18, .30, .15, tr=2)
    clar = T.part('clarinet', I.CLARINET, -21, -.35, .2, legato=True, tr=2)
    trp = T.part('trumpet', I.TRUMPET, -19, .45, .22, tr=2)
    tbn = T.part('trombone', I.TROMBONE, -21.5, -.45, .22, tr=2)
    tuba = T.part('tuba', I.TUBA, -22.5, -.05, .12, tr=2)
    bass = T.part('bass', BASS, -22, 0, .05, tr=2)
    gtr = T.part('guitar', GUITAR, -26, -.4, .1, tr=2)
    block = T.part('block', BLOCK, -27, .2, .2)
    kick = T.part('kick', KICK, -24.5, 0, .05)
    snare = T.part('snare', SNARE, -24.5, .1, .16)
    roll = T.part('roll', ROLL, -23.5, .1, .16)
    cym = T.part('cymbal', lambda m, v, d, q: I.cymbal(v, q, .7), -34, .25, .2)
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

    # second time the brass has the tune and the woodwinds scurry above it, until everybody stops dead
    brass = ' | '.join(q.strip() for q in RUN.split('|')[:4])
    trp.at(11, brass + " | C5:.5'> r:.5 Eb5:.5'> r:.5 F5:1w> r:1", 1.0)
    tbn.at(11, brass + " | C5:.5'> r:.5 C5:.5'> r:.5 A4:1> r:1", .72, tr=-12)
    xylo.at(11, "r:2 Bb5:.5 D6:.5 Bb5:.5 F5:.5 | r:2 B5:.5 D6:.5 B5:.5 G5:.5 | r:2 Bb5:.5 C6:.5 Bb5:.5 G5:.5 | "
                "r:2 A5:.5 C6:.5 Eb6:.5 C6:.5 | Eb6:.5'> C6:.5 A5:.5'> F5:.5 C6:1'> r:1", .6)
    clar.at(11, "F5:2 D5:2 | F5:4~ | G5:2 E5:2 | Eb5:3~ r:1 | A5:.5'> r:.5 F5:.5'> r:.5 Eb5:1'> r:1", .5)

    # the last ten seconds: a waltz on the ticks (bars of three, counted from beat 60)
    w, steps = 16, 'Bb6 | Bdim7 | Cm7 | C#dim7 | Bb6/D | Eb6 | Edim7 | Bb6/F | F#dim7'
    xylo.at(w, "D5:.5 F5:.5 G5:1' F5:1' | D5:.5 F5:.5 Ab5:1' F5:1' | Eb5:.5 G5:.5 Bb5:1' G5:1' | E5:.5 G5:.5 Bb5:1' C#6:1' | "
               "D6:.5 Bb5:.5 F5:.5 Bb5:.5 D6:.5 F6:.5 | Eb6:.5 C6:.5 G5:.5 C6:.5 Eb6:.5 G6:.5 | E6:.5 C#6:.5 Bb5:.5 C#6:.5 E6:.5 G6:.5 | "
               "F6:.5 D6:.5 Bb5:.5 D6:.5 F6:.5 D6:.5 | F#6:.5 Eb6:.5 C6:.5 Eb6:.5 F#6:.5 A6:.5 | Eb6:.5'> r:.5 F6:1'> r:1", .85, per_bar=3)
    clar.at(w, "D4:.5 F4:.5 G4:1' F4:1' | D4:.5 F4:.5 Ab4:1' F4:1' | Eb4:.5 G4:.5 Bb4:1' G4:1' | E4:.5 G4:.5 Bb4:1' C#5:1' | "
               "F5:3t | G5:3t | Bb5:3t | Bb5:3t | C6:3t | C6:.5'> r:.5 Bb5:1'> r:1", .75, per_bar=3)
    trp.at(w + 3, "r:1 Bb4:1'w Bb4:1'w | r:1 C5:1'w C5:1'w | r:1 C#5:1'w E5:1'w | D5:1' D5:1' F5:1' | Eb5:1'> Eb5:1'> F#5:1'> | "
                  "Eb5:.5'> r:.5 F5:1'> r:1", .8, per_bar=3)
    tbn.at(w + 2.25, "r:1 E3:1 Bb3:1g | r:1 F3:1' F3:1' | r:1 G3:1' G3:1' | r:1 G3:1 Bb3:1g | D4:1' D4:1' D4:1' | Eb4:1'> Eb4:1'> Eb4:1'> | "
                     "C4:.5'> r:.5 D4:1'> r:1", .82, per_bar=3)
    low = ("Bb1:1' r:2 | B1:1' r:2 | C2:1' r:2 | C#2:1' r:2 | D2:1' r:2 | Eb2:1' r:2 | E2:1' r:1 E2:1' | F2:1' F2:1' F2:1' | F#2:1' F#2:1' F#2:1' | "
           "F2:.5'> r:.5 Bb1:1'> r:1")
    bass.at(w, low, .9, per_bar=3)
    tuba.at(w, low, .85, per_bar=3)
    gtr.comp(w, steps, '..x.x.', dur=.08, centre=57, vel=.75, per_bar=3)
    gtr.comp(22.75, 'F7', 'X.....', dur=.08, centre=57, vel=.9, per_bar=3)
    gtr.comp(23, 'Bb6', 'X...', dur=.16, centre=57, vel=.9, per_bar=2)
    slide(T, sw, 81, 6.7, 65, 91, .85, 1.4)

    for bar, prog in ((3, CHASE), (11, 'Bb6 | G7 | C7 | F7')):
        bass.bass(bar, prog, 'walk', low=31)
        gtr.comp(bar, prog, '..x...x.', dur=.08, centre=57, vel=.75)
    bass.at(15, "F2:1' A2:1' C3:1'> r:1", .9)
    gtr.comp(15, 'F7', 'X.X.X...', dur=.08, centre=57, vel=.85)
    tu = ("Bb1:1' r:1 F2:1' r:1 | G1:1' r:1 D2:1' r:1 | C2:1' r:1 G1:1' r:1 | F2:1' r:1 C2:1' r:1 | ")
    tuba.at(3, tu + "Bb1:1' r:1 F2:1' r:1 | Eb2:1' r:1 E2:1' r:1 | F2:1' r:1 G2:1' r:1 | C2:1' G2:1' F2:1' r:1", .78)
    tuba.at(11, tu + "F2:.5'> r:.5 A1:.5'> r:.5 C2:1'> r:1", .78)

    for bar in range(3, 15):
        kick.hits(bar, 'x.x.x.x.', .75)
        if bar not in (6, 10, 14):
            snare.hits(bar, ('..X..xX.', '..X.oxXx')[bar % 2] if bar < 11 else ('..X.oxXx', 'x.X.x.Xx')[bar % 2], .7)
        block.hits(bar, 'x.o.x.o.', .55)
    for bar in (6, 14):
        roll.at(bar, "r:1 C4:2.8 r:.2", .8)
    snare.hits(10, 'X.x.X...', .8)
    roll.at(10, "r:3 C4:.9 r:.1", .75)
    snare.hits(15, 'X.X.X...', .95)
    kick.hits(15, 'X.X.X...', .95)
    block.hits(w, '..x.o.', .8, times=6, per_bar=3)               # tick (the clock in the kitchen), tock, tock
    snare.hits(w + 3, '..x.x.', .7, times=3, per_bar=3)
    kick.hits(w + 3, 'x.....', .75, times=3, per_bar=3)
    kick.hits(w + 5.25, 'x.x.x.', .85, times=2, per_bar=3)
    roll.at(w + 5.25, "C4:5.9 r:.1", 1.0, per_bar=3)
    snare.hits(w + 6.75, 'X.X...', 1.0, per_bar=3)
    kick.hits(w + 6.75, 'X.X...', 1.0, per_bar=3)
    for bar in (3, 11):
        cym.hits(bar, 'X.......', .8)
    cym.hits(23, 'X...', .9, per_bar=2)
    return T


# ------------------------------------------------------------------------ room

def room():
    """D minor, 96 bpm: two cooks circle each other."""
    T = Track('music_room', 96, 16, swing=.65, key='D minor', loose=.007, dip=-1, wet=1.7)
    T.arc = [(1, .88), (3, .9), (10.9, 1.0), (11, .86), (14.9, 1.14), (15, 1.02), (17, .88)]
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
    clar.at(3, "r:1.5 A4:.5 D5:.5 F5:.5 E5:1^ | r:4 | r:1.5 Bb4:.5 D5:.5 G5:.5 F5:1^ | r:4", .86)
    trp.at(3, "r:4 | r:1.5 D5:.5w C#5:.5' D5:.5' A4:1w | r:4 | r:1.5 C#5:.5' E5:.5' G5:.5' E5:1w~", .82)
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

WIN_GAIN = -10.64                                                # what the mastering of music_win comes to, printed by its render: music_lose begins just as loud


def win():
    """F major, 144 bpm: the hook as a fanfare, slide up, two hits, bell."""
    T = Track('music_win', 144, 5, swing=.58, loop=False, key='F major', tail=1.1, dip=-1, wet=2.4)
    T.arc = [(1, 1.0), (2.9, 1.0), (3, .92), (5, 1.08)]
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
    bell = T.part('bell', BELL, -24, .6, .5)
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
    """F major, 108 bpm, 12 bars: feet up on the pier.  Fits bar by bar to music_lose_loop on the other phone."""
    T = Track('music_win_loop', 108, 12, swing=.64, key='F major', loose=.006, dip=0, wet=1.4)
    T.arc = [(1, .9), (4.9, .95), (5, 1.0), (8.9, 1.05), (9, 1.05), (11, 1.1), (12, .95), (13, .88)]
    wh = T.part('whistle', I.WHISTLE, -21.5, .15, .4, legato=True, lag=.012, tr=12)
    clar = T.part('clarinet', I.CLARINET, -21, -.30, .3, legato=True, lag=.012)
    mar = T.part('marimba', MARIMBA, -23.5, .35, .25)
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
               "A4:1.5 C5:.5 D5:1 r:.5 C5:.5 | A5:1.5 F#5:.5 D5:1 C5:1 | Bb4:.5 D5:.5 G5:1* E5:1 D5:.5 C5:.5 | F5:2~ r:2", .7)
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
        tap.hits(bar, {4: '..x.x.xo', 8: '..x..oxo', 12: '..x.....'}.get(bar, '..x...xo' if bar % 2 else '..x...x.'), .65)
        kick.hits(bar, 'x...o...' if bar % 4 else 'x..ox...', .65)
    return T


def lose():
    """The fanfare of music_win, the same band, the same two bars, so two phones side by side set off together; then one
    trumpet steps on a fish.  Slip 3.33 s, splat 3.75 s; the sighs F E Eb D fit under the winner's cadence, he sits down
    on the winner's last chord (7.50 s)."""
    T = Track('music_lose', 144, 5, swing=.58, loop=False, key='F major to D minor', tail=1.1, dip=-1, wet=2.4, gain=WIN_GAIN)
    T.borrow(win(), 8)
    trp = T.part('slipping trumpet', I.TRUMPET, -23, .40, .25)
    tbn = T.part('sad trombone', I.TROMBONE, -20, -.10, .3)
    tuba = T.part('sitting tuba', I.TUBA, -21, .10, .2)
    pizz = T.part('pizz', PIZZ, -24, .45, .35)
    block = T.part('block', BLOCK, -25, .35, .35)
    xylo = T.part('things that fall', XYLO_SOFT, -23, .40, .4)
    snare = T.part('splat snare', SNARE, -22, .1, .3)
    clap = T.part('splat', CLAP, -22, -.1, .35)
    kick = T.part('thud', KICK, -20, 0, .1)
    sw = T.part('slip', lambda *a: None, -22, .30, .35)
    trp.at(3, "A5:.9%v> r:3.1", .85)
    slide(T, sw, 8.12, .82, 91, 55, .9, .8)
    kick.at(3, "r:1 C3:1> r:2", .9)
    snare.at(3, "r:1 C3:1> r:2", .8)
    clap.at(3, "r:1 C3:1> r:2", .9)
    tuba.at(3, "r:1 D2:.8'> r:2.2", .9)
    # his things roll away: hat, spoon, the lid last
    for beat, m, v in ((9.8, 84, .6), (10.0, 81, .62), (10.2, 77, .6), (10.4, 74, .55), (10.65, 72, .5), (10.95, 69, .45), (11.35, 65, .4)):
        xylo.notes.append((beat, .3, [m], v, ''))
        block.notes.append((beat, .3, [m - 3], v, ''))
    tbn.at(4, "F3:1.75w~ r:.25 E3:1.75w~ r:.25 | Eb3:1.75w~ r:.25 D3:3.4w~v r:2.6", .85)
    pizz.at(4, "r:1 Bb3+D4:.5' r:1.5 G3+Bb3:.5' r:.5 | r:1 A3+C4:.5' r:.5 A3+D4+F4:1' r:1", .7)
    tuba.at(5, "r:2 D2:1.4^> r:.6", .8)
    kick.at(5, "r:2 C3:1 r:1", .6)
    xylo.at(6, "r:.5 D6:.5' r:3", .5)
    return T


def lose_loop():
    """D minor, 108 bpm, 12 bars, wet feet: he starts the winner's tune an octave lower and sinks where the other rises.
    Same tempo, same length, chords made of the same notes as music_win_loop: two phones on one table play a duet."""
    T = Track('music_lose_loop', 108, 12, swing=.64, key='D minor', loose=.008, dip=0, wet=1.5)
    T.arc = [(1, .95), (3, 1.0), (5, .95), (8, 1.08), (9, 1.0), (10.5, 1.08), (12, .9), (13, .9)]
    clar = T.part('clarinet', I.CLARINET, -19.5, -.30, .35, legato=True, lag=.018)
    tbn = T.part('trombone', I.TROMBONE, -20, .30, .3, lag=.018)
    tuba = T.part('tuba', I.TUBA, -23.5, 0, .2)
    bass = T.part('bass', BASS, -22.5, 0, .1)
    pizz = T.part('pizz', PIZZ, -24, .45, .3)
    reeds = T.part('concertina', REEDS, -28, -.5, .3)
    mar = T.part('marimba', MARIMBA, -25.5, .35, .35)
    drip = T.part('drip', XYLO_SOFT, -28, .55, .6)
    block = T.part('block', BLOCK, -30, .25, .35)
    swish = T.part('swish', SWISH, -32, .1, .15)
    prog = 'Dm7 | Dm7/C | Gm7/Bb | Em7b5/A | Dm7 | Am7b5 | Gm7 | Gm7b5 | Dm7/A | D7b9/F# | Gm7 Em7b5/A | Dm7 Em7b5/A'
    # 1-4 the clarinet, low: the winner's first bar, and down he goes
    clar.at(1, "A3:2 C4:1 D4:1 | A3:1.5v G3:.5 F3:2~ | Bb3:2 G3:1 Bb3:1 | E3:3~ r:1", .74)
    tbn.at(2, "r:3 A3:.5'w F3:.5'w | r:4 | r:1.5 Bb3:.5w A3:1w~v r:1", .7)
    # 5-8 the trombone complains into its plunger
    tbn.at(5, "r:1 A3:1w F3:1.5w~ r:.5 | r:1 C4:1w A3:.5 G3:.5 Eb3:1w | D3:1.5 Bb3:.5 D4:1.5w~ r:.5 | Db4:1.5w~v Bb3:.5 G3:1w r:1", .76)
    clar.at(5, "r:4 | r:3.5 C4:.5' | r:4 | r:2 F4:1.5v r:.5", .62)
    # 9-12 he tries it once more, half a bar late, and sits down
    clar.at(9, "r:2 A3:.5 C4:.5 D4:1 | r:1 F#4:1.5^ Eb4:.5 C4:1 | Bb3:2 G3:1 E3:1 | F3:1 E3:.5 F3:.5 D3:1~ r:1", .74)
    tbn.at(12, "r:2.5 A2:.5' D3:1wv", .7)
    bass.at(1, "D2:1.4 r:.6 A2:1 r:1 | C2:1.4 r:.6 A2:1 r:1 | Bb1:1.4 r:.6 F2:1 r:1 | A1:1.4 r:.6 E2:1 G1:1 | "
               "D2:1.4 r:.6 A1:1 r:1 | C2:1.4 r:.6 Eb2:1 A1:1 | G1:1.4 r:.6 D2:1 r:1 | G1:1.4 r:.6 Db2:1 G1:1 | "
               "A1:1.4 r:.6 D2:1 r:1 | F#2:1.4 r:.6 D2:1 C2:1 | G1:1 D2:1 A1:1 E2:1 | D2:1' r:1 A1:1' r:1", .78)
    tuba.at(1, "D2:1' r:3 | C2:1' r:3 | Bb1:1' r:3 | A1:1' r:2.5 A1:.5' | D2:1' r:3 | C2:1' r:3 | G1:1' r:3 | G1:1' r:3 | "
               "A1:1' r:3 | F#1:1' r:3 | G1:1' r:1 A1:1' r:1 | D2:1' r:3", .7)
    # the limp: the second chord comes late and soft
    pizz.comp(1, prog, '..x....o', centre=61, vel=.7)
    reeds.comp(5, 'Dm7 | Am7b5 | Gm7 | Gm7b5', 'x.......', dur=2.6, centre=58, vel=.6)
    mar.at(9, "D4:.5 F4:.5 A4:.5 C5:.5 A4:.5 F4:.5 D4:.5 r:.5 | C4:.5 Eb4:.5 F#4:.5 A4:.5 F#4:.5 Eb4:.5 C4:.5 r:.5 | "
              "Bb3:.5 D4:.5 F4:.5 G4:.5 E4:.5 G4:.5 Bb4:.5 r:.5 | A3:.5 D4:.5 A4:1' r:2", .6)
    # it drips from his hat, never where one waits for it
    drip.at(1, "r:4 | r:2.5 D6:.5' r:1 | r:4 | r:3.5 G5:.5' | r:1.5 A5:.5' r:2 | r:4 | r:.5 D6:.5' r:3 | r:4 | r:4 | r:3.5 C6:.5' | r:4 | r:3 D6:.5' r:.5", .6)
    block.at(4, "r:3 C5:.5 G4:.5 | r:4 | r:4 | r:4 | r:3 C5:.5 G4:.5 | r:4 | r:4 | r:4 | r:3.5 G4:.5", .6)
    for bar in range(1, 13):
        swish.hits(bar, 'x...o...', .6)
    return T


def draw():
    """F major that cannot decide, 126 bpm: question, answer, both at once, a shrug."""
    T = Track('music_draw', 126, 2.75, swing=.60, loop=False, key='F major, open ending', tail=.85, dip=-1, wet=2.4)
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
              f'crest {20 * np.log10(np.abs(x).max() / np.sqrt((x ** 2).mean())):.1f} dB  gain {T.applied:.2f} dB  rendered in {time.time() - t0:.1f} s')

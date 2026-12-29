# Notes of the artists

How the exported pictures fit together: anchors, offsets, drawing order, loop speeds. Units are art units; `at` is the anchor of a sprite. The scene code follows these notes.

## hud

Extra pictures beyond the catalogue:
- bar_wave_his_0..3: the border when the rival is ahead (navy pushes left). Do not mirror bar_wave, the colours would swap.
- bar_collar: brass collar, laid over the wave at both tube ends
- bar_rope: rope around the middle of the tube that carries the clock
- porthole_glow: soft light behind the leader's porthole
- star_lead: small star on the leader's porthole
- tag_mine, tag_his: name tags under the portholes, stretchable, end caps 30
- ticket_rope: rope with end knot from which the tickets hang, at = left end
- plate_mine, plate_his: brass name plates for the room, stretchable, end caps 60
- switch_on, switch_off: sliders for the settings

Numbers are units in the 1536 frame, y down. Working example: Art/toon/duelhud/test_hud.mjs rebuilds bar, tickets, dialog and buttons from the exported PNGs.

BAR. Tube middle (804, 67), inside x 500 to 1108. Border b = 804 + 226 * tide (tide -1..1). Draw order, back to front:
1. bar_left, centre (500 + b) / 2, xScale (b - 500) / 200
2. bar_right, centre (b + 1108) / 2, xScale (1108 - b) / 200
3. bar_glass at (804, 67)
4. bar_wave (tide >= 0) or bar_wave_his (tide < 0) at (b, 67)
5. bar_collar at x 518 and 1090
6. bar_rope at (804, 67), yScale 1 to 1.4 while the wave passes under it
7. lifebuoy at (804, 150)
8. portholes
The wave must lie ABOVE the glass: it brings its own bulging piece of glass. Wave loop: 8 fps.

PORTHOLES at (471, 67) and (1137, 67). Order: glow, sea, head, ring, star. Star at x -39 (left) or +39 (right), y -34, turned -12 or 12 degrees. The hole has radius 41, so clip the head at radius 44. Tag centres 66 below. Cog at (1252, 60).

CLOCK. Digits: Lilita 34, baseline 12 below the centre. lifebuoy_red has a yellow face, digits #D92B2B.

TICKETS. at = middle of the upper edge.
- ticket: (144, 134), turned 0.8 degrees. Layer column centre x -10, y 32 to 364; ticks at x +92.
- ticket_gold: column x -17, y 80 to 358; ticks x +76.
- ticket_small: at (316, 138) and (335, 344), turned -2 and 2 degrees. Column x +6, y 24 to 146.
- ticket_rope: (-20, 106).
- Pegs: (80, 129), (212, 133), (322, 128), (335, 330).

BOARDS. Stretch only the middle:
- sign_* and sign_*_down: caps 60 units left and right, horizontal only. The exported picture is about 440 x 152 with thickness and shadow. For a lower board, scale the whole node.
- paper, card: caps 60 on all four sides.
- plates: caps 60.
Middle rows differ by at most 11 of 255 levels (palette dithering), so no streaks.
Sign text: middle 5 above at when up, 5 below at when _down (the pressed face sits 5 right and 10 lower). Text is cream with an ink rim on coral and sea, navy #17355E on cream.
key: digit centre 4 above at; key_down 7 below. Mirror icon_hand for the left hand.

SIZES. Exported at the size they have on their approved screens:
- ribbon: 555 between the poles, text centre at at; ribbon_grey sags, so put its text about 8 lower
- stamps: 213 x 71
Stamps have an uneven rubber edge: scale them whole, do not slice.

SPEEDS. icon_wait: hourglass, 3 to 4 fps, 0-1-2-3; faster flickers. confetti_0..5 are six different bits (two lettuce leaves, sesame, tomato, two papers), not an animation: pick one at random and tumble it.

WEAK SPOTS.
- At tide -1 or 1 the bulge stands about 3 units taller than the collar, as in the approved losing picture.
- ray_burst is plain cream light, so it looks slightly green on strong blue; use alpha 0.6 to 0.8 there.
- icon_close and icon_delete are coral: on coral boards only their outline separates them. Prefer cream or sea.
- Tested in a browser composite, not yet in SpriteKit.

EXPORTER (not edited). Tiles are 768 x 540 units, so k 1.2, 1.4 and 1.6 give fractional pixel edges and pictures wider than 768 can show a hairline there. I saw one in ray_burst at 1.2 and used 1.25 instead. Backgrounds at 1.4 or 1.6 should be checked; 1.25, 1.5 and 1.75 are safe.

## kitchen, food

Extra pictures beyond the catalogue:
- hook_front: front ropes, knots, weight and hook only; same at as hook, draw it over the load so the food hangs between the ropes
- shelf_back: dark inside of the bottle shelf; same at as shelf, draw it behind the bottles

All offsets are in units, y UP, relative to the named sprite's at.

GRIDDLE: griddle and fire_0..3 share one at (middle of the iron), so put them at the same position, fire on top. Patty spots as in the match picture: (-128,77) (112,79) (-128,-91) (114,-97). Poles stand at spot + (116,-34).

FLAG: pole at = foot. Pennant at (0, 24 + 80*level); the star is at level 0.66. star_hit at = star centre = pole + (-25, 77).

PRESSING: spatula_press contains the raw meat, so hide the meat node while it plays, then show meat_raw. 0 touch, 1 give, 2 smash (hold this one), 3 let go. 12 fps.

FLIPPING: spatula_flip contains no meat. The meat in the air is patty_turn_0..11 (group spin), over meat_shadow. 12 fps. Afterwards show meat_turned.

MEAT: ball, raw (all pink), sear (brown ring, pink island = flip now), turned (light, matt crust, pink underneath), done (caramel, shine, twinkles), dark, burnt (embers, two small wisps of its own). steam: spot + (0,36). smoke, sizzle and spark: on the spot.

ONE MEAT: whoever carries, tosses or steals a finished patty draws ready() of toon/food/states.mjs (caramel, golden lace, no grill stripes). cast_meat_turned, cast_meat_done and cast_layer_patty are its plain shapes for the rim of gold.

CRANE: rail at = middle of the bar. trolley at = middle of the bar; the rope leaves it at (0,-70). Draw the rope behind the trolley and start it about 10 higher. rope at = top; stretch it in y only. Rope end = hook at (ring). Load at hook + (0,-152). Order: hook, load, hook_front. Sauce loads use the same point: the bottle hangs head down through the platform, the drop is about 50 below it.

STACK: board at = where the bun touches. Put each layer at the running height, then add: bun_bottom 36, patty 40, patty_dark 38, cheddar 9, lettuce 20, tomato 20, onion 20, pickles 20, egg 14, ketchup 9, house 10, mustard 10, bun_top 92. Layers carry their own soft contact shadow.

OUTLINE: layer_x is the food with thin tinted lines, layer_x_edge its silhouette in ink. The edges of ALL layers lie below ALL layers, so the burger has one bold outline and no black inside. Sauces have no edge; all patties share layer_patty_edge; melting cheese takes melt_edge_0..4. A single layer that flies alone needs its edge too (Food.loose).

BURGER HEAD: pile_lettuce ... pile_egg and pile_lid are caps for a skull 185 wide, origin = the mark crown of the cooks. Stage/BurgerHead.swift stacks them (30 units each, cheddar 26). Every piece has an atlas of its own. node marks.mjs <group> shows them on every head.

SURPRISES, found and never announced: egg_two takes the place of egg_yolk (same origin; white, edge and egg_run stay), load_egg_two hangs on the crane then. caterpillar_0 looks out of the lettuce, caterpillar_1 ducks: origin = the curl of the leaf, (-38, 7) from the base of layer_lettuce; grow it from height 0, change to 1 just before the next layer lands, then take it away.

BELL: bell, bell_arm and bell_ring share one at (hinge). Draw order: bell_ring, bell_arm, bell. Swing only the bell, about 15 degrees. The foot of the arm is 176 below and 82 to the right. Bell body about 116 high, with lanyard 171.

CRATES AND BOTTLES: crate at = middle of its lower front edge, bottle at = foot. The _on twins share the at; show them about 0.12 s. Shelf at = middle of its top edge. Order: shelf_back, bottles, shelf. Bottles stand at x -110, 0, 110 and y -14.

SPEED: fire 10 fps, pennant 8, steam 6, smoke 8, sizzle 12, spark 12 (once), bell_ring 10 (once).

crumb_0..3 (bun, lettuce, sauce, meat) and grease_0..1 are variants, not frames, although Swift gets them as arrays. crumb_2 is ketchup red; tint it for other sauces.

MINIS: about 100 wide, exported at 3 pixels per unit, at = middle. mini_bun_top is about 39 high, the others 28 to 35.

WEAK SPOTS: the glove ends at its cuff, with no arm, so it fits every character. On the left spots the hand covers the steel frame at lower left; on the right spots it touches the rim of the left neighbour. layer_ketchup is a pool with three drips, layer_house broad lobes with herbs, layer_mustard a line of loops, as on the minis; the approved screens do not use them. trolley reaches 45 above the rail. The still sheets were checked in strips and mock-ups, not in the running game.

EXPORTER: no bug found. While cleaning up I deleted all Art/out/.t* files, which are the exporter's temporary pages. If another artist's export failed at that moment, run it again.

## cook

Extra pictures beyond the catalogue:
- cook_giggle_0: laughs behind her hand, eyes shut; play before cook_gloat
- cook_giggle_1: same, one eye peeks over the glove
- cook_spill_0: the part of the flood that runs over the front of the sill; goes with cook_soaked_0, same position, in front of the ledge
- cook_spill_1: the same for cook_soaked_1

Files: Art/sprites/cook.mjs, drawings in Art/toon/chef (window, faces, duel, full, minnow). Existing files there are unchanged. Sheet: Art/out/cook.png.

WINDOW (cook, giggle, gloat, soaked, cheer, ouch, serve, spill)
- Units of windowChef. Origin = middle of the sill, y 0; nothing is drawn below it, so she can sit behind or on the ledge.
- In the match picture place her at x 954, y 376, scale .76. All poses share the origin; swap textures without moving the node.
- Patty, spatula, bell, drops and speed lines are inside the frames; do not add a second patty.
- cook: loop 0,1,2,3 (loaded, fling, patty in the air, falling), 8-10 fps.
- giggle: 0,1 at 8 fps for about 0.8 s, then gloat 0,1 at 6-8 fps.
- soaked: 0,1 at 6-8 fps; the water behind the ledge is in the sprite. Lay cook_spill_0/1 at the same position in front of the ledge and swap both together.
- cheer: 0,1 at 6 fps. ouch and serve: single poses, hold 0.3-0.6 s.

FACES
- About 101-104 wide including hair, origin = middle of the porthole glass. Drawn for the duel bar ring (radius about 46).
- Hat and hair stick out over the ring at the top and left. Either put the ring behind the face, or mask to the glass as the draft bar does; both were tested.
- face_wet carries its own water, clipped to a circle of radius 45.5.

DUEL
- Scale 1 in the 1536 x 1080 face-off frame. Anchor = tip of the nose, at (744,480). Her glove then lies on the bun at (588,736), which is (-156,+256) from the nose. Checked against duel_burger and Captain Keel.
- Faces right; draw order: burger, then her, so the glove covers the bun.
- The apron runs out of the frame at y 1170. The exporter's "cut off by its box" warning for cook_duel_0/1 is intended.
- duel_0 is the stare; duel_1 is a squint with a glint on the lens. Show it about 0.15 s now and then.

WIN and LOSE
- Already at the size of the 1536 x 1080 result picture (the .9 and .765 are built in): place at scale 1.
- win: anchor = ground between the feet, in the draft at (336,1022). Loop 0,1,2,3 at 8 fps. The jump and the ground shadow are inside the frames; do not add your own hop.
- lose: anchor = middle of the seat, faces left. In the draft the seat is about 117 units above the water line, so about (1270,731). 0,1 at 1-2 fps. No raft and no puddle included; drops are.

CHECKS
- Exported without other cut-off warnings. Compared beside Cuven (window, duel, win, lose) and Keel (duel). Window poses were laid over the match shop at the draft's framing, not tried in the running game.

KNOWN WEAK SPOTS
- With arms raised or in cook_1/2 her hat and the patty reach over the awning, so she must be drawn in front of it.
- The small fish in the lens is only an orange spot at bar size.
- The spatula in cheer_0 is partly behind her hair.
- She is slightly smaller than Cuven when standing; intended.
- In lose the apron is mostly hidden by the legs.
- duel_0 and duel_1 differ only in the face and a small turn of the spatula.

## granny

Files: `sprites/granny.mjs` (older list) and `toon/granny/cast.mjs` (lies over it: everything drawn anew, and the marks). Drawings: window.mjs (cook, soaked, cheer, ouch, start, fist), shop.mjs (she talks to you: gloat, tease, whistle, serve, stunned, blown, empty), end.mjs (sunk, hat), room.mjs (body, eleven heads, shadow), poster.mjs, win.mjs, lose.mjs, faces.mjs; head.mjs and moods.mjs = her face, one line per mood. Units, y grows downwards. Look at one picture: `node lib/render.mjs`; all marks: `node marks.mjs granny`.

MARKS: `crown` on every picture with a head (the burger head sits there), `eyes` [x, y, tilt, distance] and `cheek` on all window pictures, `plate` on serve, `neck` on duel_body, `eyes` on duel_shadow, `mouth` on poster_granny.

WINDOW: origin = middle of the sill, she looks LEFT. Nothing is drawn below the sill, except the arms of stunned (down to 84: show it in FRONT of the ledge) and granny_spill_0/1 (minnow's flood, chef/spill.mjs).
- cook: a toss with three patties. 0 = rest, nothing in the air (the game holds it between two rounds and when she stares), 1 up, 2 highest point, 3 down. blink = cook_0 with the eyes shut. blown: 0.6 s, the wind comes from the left. empty: only a feather comes down. gloat 5 to 6 fps, the finger points at the player.
- Strokes of motion are cream with an ink edge (swish in window.mjs): dark ones cannot be seen in the dark shop.
END (atlas granny_end, k 3): end_cheer as cheer; end_sunk_0 (1.4 s: she waters the flowers of her floating cap), end_sunk_1 (0.45 s: hic). The camera cuts everything beyond x 196 on the side of the spatula. end_hat: origin = middle of the lower rim, same units.

FACES: origin = middle of the porthole. The bust is clipped to the glass, only the whole cap lies OVER the brass ring.

DUEL: origin = tip of the nose (748, 480 in the 1536 x 1080 picture), looks RIGHT, mirrored for the friend. duel_body without a head, the heads turn on `neck` by 8 degrees either way at most. The body ends 690 below the nose, that edge stays outside the screen (the exporter's warning is intended).
- duel_burger (faceoff/juicy.mjs) is the burger alone, mark `gull`; duel_gull_0..2 (gull/squeezed.mjs) is the thief between the two noses, origin between his feet, in front of both cooks.

WIN: origin = ground, faces RIGHT, board, burger and contact shadow included; about 445 to the left and 215 to the right. LOSE: origin = the seat, faces LEFT, 2 frames, 3 to 4 fps; she needs something under her.

POSTER: figure alone on the paper of `poster_paper`; blink, talk_0 and talk_1 are patches out of the same drawing with the same origin, the box is the part that changes.

## menus

Extra pictures beyond the catalogue:
- logo_tag: empty wooden sign on two ropes for the game's subtitle; place it below the logo in z order
- post_coral, post_sea, post_cream: the three empty arrow boards of the title signpost at their approved sizes (at = centre)
- headline_coral, headline_cream: long empty arrow boards for screen titles and the ready button (470 and 540 wide, at = centre)
- pier_rival: the winner's dry pier with the rival's teal shop, for when the player loses
- wreck_home: the player's own white shop flooded, with a floating burger sign, for when the player loses
- wreck_front: strip of foaming water to lay over the loser, same at and position as wreck

All positions are x, y in the 1536 x 1080 frame, y down. Rotation is clockwise degrees; SpriteKit needs the opposite sign. Unless noted, scale is 1.

**Backgrounds** (title_bg, roster_bg, room_bg, result_bg): put at 768,540; they cover x -407 to 1943.

**Title, back to front**
- title_shadow 350,1004; again at 840,990 (scale .9)
- title_gull 866,984; title_cuven 334,1004. In frame 2 the spatula reaches 3 units past x = 0, so use x 345 or more on narrow screens.
- post 1270,992; post_coral 1256,508 (-3); post_sea 1268,652 (2.4); post_cream 1256,780 (-2)
- logo_tag 812,512 (1.5), then logo 792,232 above it
- Both runs at 10 to 12 frames a second, gull offset by one frame. The bounce, dust, drops and speed lines are drawn in, so add no hop.

**Roster**
- Posters hang from the middle between their nails (at), so they can swing: cuven 203,182 (-1.8, scale 1.05), cook 553,206 (1.6), keel 891,198 (-1.4), granny 1227,208 (1.2).
- poster_glow goes behind a poster with the same position, turn and scale.
- Text, measured down from at: name band y 443 to 536, middle 490; free paper y 545 to 690, 290 wide.
- headline_cream 712,92 (-1.2)

**Room**
- The barrel is part of room_bg. duel_burger 768,830; duel_spark 768,388 at 12 frames a second.
- headline_coral 772,82 (-1.2)
- ferry_ticket 768,944 (-2). From its centre: free paper x -200 to 114, text middle x -44, label middle y -58, digits y -18 to 51.

**Result, back to front**
- result_bg, wreck 1290,779 (the shop, stands still), raft at the same point (its sign, bobs together with the figure on it), X_lose at the same point, wreck_front at the same point, pier 336,1022, X_win 336,1022, score_post 800,652, three times score_board at 800,698 / 781 / 864 (turned -1, .6, -.6 degrees; label middle 104 left, numbers middle 118 right of the point), scoreboat_gull 800,652 at 3 to 4 frames a second.
- I checked this with the exported keel, cuven and cook losers and the cuven, granny and keel winners; all fit.
- Player wins: pier and wreck. Player loses: pier_rival and wreck_home.
- The three boards have their middles at y 698, 781 and 864, turned -1, .6 and -.6, from x 580 to 1020. The blue label part ends at x 816.
- Buttons at y 930 cover the foot of the post, as approved.
- pier ends exactly at the left and bottom plate edge, so scale it together with result_bg. The exporter's "cut off" warning for pier and pier_rival is therefore intended.

**Help:** 480 x 384, at = middle.

**Differences from the approved pictures**
- The result screen is a warm dusk, as the catalogue asks; the draft was daylight. Pier and wreck are tinted to match.
- poster_cook is slightly smaller so that her raised spatula shows. poster_cuven lost the stray half hand at its edge.
- title_bg is extended at both sides, where the draft had holes.
- Plates use k 1.5 and logo k 2, not 1.4 and 1.2.

**Exporter bug (export.mjs, not edited):** with k 1.4 or 1.6 the 768-unit tiles do not end on whole pixels, which leaves a one-pixel gap line at tile borders. I found it in awning (pixel columns 1228 and 2457) and roller_0 (1179); other k 1.6 sprites may have it too. Setting TW = 770 should fix both densities. The menus group avoids it with k 1.5.

**Weak spots**
- The gull's feet are a whirl, so single frames look scrambled.
- help_4 has a fairly empty upper left.
- The floating chairs and buckets are painted into result_bg and cannot bob.

## cuven, keel

Extra pictures beyond the catalogue:
- cuven_spill_0, cuven_spill_1: water running over the front of the sill. Draw above shop_ledge, together with cuven_soaked_0..1 (same position, scale and frame index).
- keel_spill_0, keel_spill_1: the same for keel_soaked_0..1.

Units are the 1536x1080 frame. Place each sprite by its manifest anchor (ax, ay): trimmed sizes differ between frames, anchors do not.

WINDOW (cook, gloat, soaked, cheer, ouch, serve; anchor = middle of the sill)
- Draw at scale 0.76. In the match picture the anchor goes to (954, 376); in the losing picture (954, 372) at scale 0.78.
- Order: shop, chef, shop_ledge, then X_spill for soaked only.
- Bodies are cut flat at y 0. The ledge must cover that edge, so never show these sprites without it.
- Cuven looks and points right, Keel left.
- Keel's flying patty is on his left, close to the clock (frame x up to 857, y 97-203). Draw the clock on top.
- Hats, the thrown tool and the stars overlap the awning on purpose.

FACES (exported at k 3; anchor = ring centre)
- Draw at scale 1 on top of the 102-wide porthole ring. They are already clipped to a glass of radius 42.5; hat and ears stick out over the ring.
- The wet face has its own water.

DUEL (anchor = tip of the nose; both busts face right)
- Left player: anchor at about (748, 480). Right player: xScale -1, anchor at about (792, 484).
- The burger centre is about (778, 722). Draw busts after the burger so the hands lie on it.
- Bodies reach frame y 1160. Keep the bottom edge off screen.
- The mirrored bust is lit from the other side; this is hardly visible.

WIN (anchor = ground between the feet; faces right; own contact shadow)
- Already at result-picture size: scale 1, at about (336, 1022) for Cuven and (366, 1022) for Keel.
- Frames 0 and 2 are up on one toe, 1 and 3 are the squash. The jump is drawn in, so add no vertical movement.

LOSE (anchor = middle of the seat; faces left)
- Scale 1, no sign and no water, so any seat works. Boots, tail tip and Keel's feet hang about 15-40 below the anchor, so draw the cat or dog in front of the seat.
- Keel is 414 to 420 wide with drops. Cuven is 478 to 482 wide because of the spatula on his right.

SPEEDS
- cook 8 fps, order 0 1 2 3; hold frame 0 for 0.3 s between tosses.
- gloat 5-6 fps, soaked and spill 6 fps, cheer 6 fps.
- ouch: single frame, hold 0.4-0.6 s; a small shake in code helps.
- serve: single frame, hold about 0.6 s; rock it by 2 degrees for the bell.
- duel: hold 0; show 1 for 0.12 s every 2-4 s, at different times for the two players.
- win 8 fps on the beat, 0 1 2 3.
- lose: 0 for 0.8 s, 1 for 0.35 s.

CHECKED
- Exports ran with no warnings. Window poses were checked on the re-rendered bay shop rather than the match draft.
- Old result figures match the earlier render apart from about 200 stray pixels. The rivals sheet and the room picture were re-rendered and looked right by eye, not compared pixel by pixel.
- Animations were judged as side-by-side frames, not played at speed.

WEAK SPOTS
- Keel's cap covers part of the ladle handle in win_2.
- Speed lines appear only in win_0, so they flash once per loop.
- Ouch and serve have one frame each.
- Below frame y 1086 the duel bodies are a stretched strip with no folds.
- The spill is quite opaque compared with the sea.

No bug found in Art/export.mjs. Sheets: Art/out/cuven.png and Art/out/keel.png.

## bay

All bay names are exported. Checked by compositing the exported PNGs with kitchen and HUD, not on a device. Sources: Art/sprites/bay.mjs, Art/toon/bay/{crest,flood,pieces}.mjs. The approved match picture still renders.

COORDINATES: match frame 1536 x 1080, y down.

ORDER: bay_far, clouds, boat, farbird, shop_i, chef, shop_ledge_i, sea_back, buoy, foam, wave, sea_front, counter, splash, kitchen, awning, HUD.

PLATE-WIDE (bay_far, sea_back, sea_front, counter, awning): registration is the frame origin, so place at (0, 0).
- They cover x -407..1943. sea_back and sea_front are 2650 wide with faded ends and can slide 150 either way (tested, no seam).
- sea_front's visible top is about y 462. counter runs from about y 499 to 1160.

SHOP + CHEF: shop_i, chef and shop_ledge_i all at (954, 376); chef scale .76.
- The sill does not move between stages (the house tilts slightly around it), so crossfade stages.
- 0 dry, 1 wet deck, 2 water at sill with floating things, 3 half under with tilted roof, 4 roof and window only.
- From stage 3 the ledge sprite also carries the water in front of the chef; always draw it over him.
- Soaked chefs fit stages 2 to 4. A dry chef also works in 3.

WAVE: gulper_*, a section of its own below. Its path beside the shop is reckoned from the window (WavePath.swift).

SPLASH: one action, 12 fps, at (600, 510), above counter and below kitchen. Peak is frame 2. Frame 5 is a puddle: hold and fade over 0.4 s. Suggested for tide below -0.6, for example started on wave frame 4.

SMALL PIECES (at = water line or middle):
- cloud_0 (330, 190), cloud_1 (1420, 170), cloud_2 (600, 84); drift 4 to 8 units/s.
- boat (150, 352), scale .62. Its reflection is included, so move it without rotating.
- buoy (1330, 452), scale .8, after sea_back; rock it about 6 degrees.
- farbird faces left, 4 to 6 fps, scale .5 to 1.
- foam_0..2 are three different patches, NOT an animation: drift and fade, best at y 440 to 470.
- drop_0 hangs, drop_1 falls, drop_2 lands: three particle shapes, not a loop. Water in the air (these, bubble, and drip_water, plop of the group fx) is painted like foam, without ink: Art/toon/bay/spray.mjs. Only a drop on a face has an outline.

EXPORTER BUG (Art/export.mjs): k 1.6 leaves a one-pixel seam every 768 units, because 768 x 1.6 is not whole; k 1.4 should have the same fault. I used k 1.5 instead of 1.6. Other groups with k 1.6 or 1.4 wider than 768 units need a check, or set TW to 760. The "cut off by its box" warnings for counter and awning are expected.

WEAK SPOTS: at tide -1 the wave is enlarged 1.46 times and slightly soft on the largest phones. Mirrored, its light comes from the right.

## The wave (gulper_*, atlas `bay`)

The big wave is a glutton: huge, greedy, vain, honest about food, on nobody's side, never evil and never disgusting. Its water is PAINTED without a line, everything that lives (eyes, brows, tongue, mouth, gloves) is INKED like the cooks. The barrel of the wave is its mouth. Sources: Art/toon/bay/gulper.mjs (parts), gulper_acts.mjs (poses), gulper_end.mjs (the great mouth, the pat on the belly), crest.mjs (the six rolling crests below it). Swift: Match/World/TideWave.swift and Match/World/Gulper/. Everything has one pixel per unit or little more: broad lines, and nothing stands still (64 pictures, 70 MB in memory).

ONE REGISTRATION: 0, 0 of every body picture = foot of the crest on the water line, drawn rolling to the RIGHT. All of them can replace each other in any frame. Mirrored for the other way; only the light on the pupil is turned back.

ROLLING = LAYERS, from back to front: gulper_roll_i, gulper_tongue_t, gulper_eye_1 (far), gulper_eye_0 (near), on each eye gulper_pupil and gulper_lid_l / gulper_farlid_l, gulper_lip_i, gulper_brow (twice, the near one mirrored). The lip lies over the lower rim of the eyes: they sit IN the water. ACTING = one whole picture instead of all layers. THINKING (gulper_munch_0/1, both cheeks full) has no eyes of its own: the living ones sit in it.

EYES per rolling frame, x y turn in degrees, y up (near | far), the same numbers as `eyesAt` in gulper_acts.mjs and `seats` in WaveFace.swift:
- 0: -52.6 219.9 -2.2 | 30.4 222.1 -9.2
- 1: -59.8 223.7 -0.6 | 23.2 228.3 -7.6
- 2: -66.5 227.6 0.8 | 16.3 234.2 -6.2
- 3: -64.7 225.9 0.4 | 18.2 232.0 -6.6
- 4: -54.4 220.6 -1.8 | 28.6 223.4 -8.8
- 5: -49.5 217.3 -2.8 | 33.6 218.7 -9.8
- thinking 0: -66 250 3 | 20 255 -5, thinking 1: -66 256 -1 | 20 261 -9
The near eye is 88 x 128, the far one 74 x 114. The pupil moves a quarter of the width and 0.22 of the height from the middle. Great mouth: near -92 436 7, far 70 446 -5, the same eyes 1.8 times as broad and 1.36 times as tall.
LIDS: 0 a little, 1 half, 2 nearly shut, 3 shut (blink, sleep), 4 sad, 5 cross, 6 joy, 7 pressed shut. Blink = 1, 3, 2 in 0.17 s.
TONGUE: 0 inside, 1 the tip, 2 all of it, 3 licks the upper lip.

HEIGHTS above the foot, top of the brows / lowest line of the mouth (`head` in Gulper.swift, measured in the pictures): rolling 322 / 150 (its eyes), gape 369, open 404, gulp 246 / 7, swallow 406 / 42, chew 316 / 24, munch 358 / 57, bliss 317 / 26, grin 332 / 24, full 439 / 66, hic 447 / 60, burp 370, bleh 327, pat 416. Middle of the mouth: open 72 94, burp 168 132, full 142 92, pat 104 200.
ONE RULE for every pose, every mood and every window (WaveFit.swift): the brows end 4 points below bar, name plates and clock, the mouth ends above the water in front of my pier, and neither leaves the window at the side. The wave moves aside, up or down, and only then it makes itself smaller. So a shut mouth is drawn HIGH: nothing of it lower than 20 units above the foot (`up` in `shut`). The rule holds until the water has fallen at the end of the match.

TIMING (seconds), all of it in WaveActing.swift:
- a burger comes: licks its lip, opens 0.16 before it is there. Gulp 0.10 (flat), swallow 0.15 (tall, the lump runs down the back 0.55), then it chews 0.13 a drawing until the room has answered.
- great burp: swells 0.31 and the whole game holds its breath (that is the joke), then the ring leaves the mouth with letters of foam in it (`Effects.foam`), ten drawings of 0.085, bliss 0.2, "pardon me" 0.95. Only for the burgers that WaveRation.swift lets through.
- small burp: 0.13 (superb: 0.29), burps 0.35, joy 0.34. Hiccup: the whole wave jumps 0.4, one bubble. Bad burger: tongue out 0.1 a flap, spits after 0.5, sulks.
- turn round on the spot 0.16: flat, narrow, tall.
- knock-out, from the call 0.1 after `.knockOut`: licks 0.05, dives 0.25, shoots up round the shop 0.4 (at the loser's it comes at the glass and fills it at 0.88), then it HOLDS: nothing moves but one drop at 0.85. Shut at 1.15 on both phones (`chomp`), full cheeks, two pats 1.45 to 1.8, burp 2.0, "pardon me" 2.95.
- time is up, from 0:00: opens its mouth, wide at 0.14, both boards in ONE gulp at 0.45, from 0.7 on it chews with both cheeks, 0.13 a drawing. D = the frame in which the water falls, 2.1 at the earliest: looks at the loser until D - 1.08, at the winner until D - 0.6, swallows, stands still from D - 0.5, leaps at D - 0.25. When I have lost it comes for ME: ducks at D - 0.48, stands turned to the glass with the great mouth open from D - 0.42 and grows from D - 0.25 until it fills the window, while my counter falls away from D - 0.36 (Director.swift); in the water my spatula, a patty and a bun tumble past (WaveWash.swift). A draw: it swells and bursts over both.
- before the bell: sleeps with its back to the shop, one breath a second. The bubble at its nose carries 3, 2, 1, is largest exactly on the second (104, 126, 138 units from the middle to the skin, less beside the small wave of an upright window), stays 20 points inside the window and bursts with the bell. From the second match on it is awake and squints at the number.
- high tide: draws its breath for the last 0.4 s before the horn, then grows to 1.15 (phones 1.08) and stays so.
- full water (somebody can be eaten): no burp any more, wide eyes, it stares at the one it will eat.
- a roller (the wave prank) on its way to my counter: it ducks behind it from 0.75 before the contact until that has broken, or its brows lie on the crest like a moustache.
- a burger on its way (WaveBite.swift) wins over all of these: gape from 0.45 before it lands, open mouth from 0.16, then gulp 0.1 and swallow 0.15. Burp, grimace or smile go on unseen behind it with all their sounds; meanwhile it neither turns round nor ducks behind a roller.
- something new hangs in its way (my cook's balloon, the red plate): it ducks within 0.1 (`ducks` in WaveFit.swift), never from one picture to the next.

THE GREAT MOUTH: 0, 0 = middle of the shop's window sill, scale 1 fits round the shop (opening 660 wide, 300 above and 110 below the sill). gulper_maw lies BEHIND the shop, gulper_maw_lip in FRONT of it.

BROWS are pictures of their own because they fall off: after the sixth superb burger in a row they lie on the lip like a moustache, a hop throws them up, and they sit crooked for three seconds.

## gull (fly, hover, grab, flat, dizzy, boot, shadow), swat, ink (octopus, inkball, ink_a, ink_b, ink_c), wave (roller, hold_ring, hands_hold), fish (fly, flop, slap, puffed, puddle), float and icons, comic effects (burst, stars, cloud_dust), extras

Extra pictures beyond the catalogue:
- gull_sulk_0, gull_sulk_1: the bird carrying the old boot with two wing positions, so it can fly off; gull_sulk_0 is the same drawing as gull_boot
- feather_0, feather_1: loose feathers (white; dark-tipped) to scatter on a hit
- float_back: pale empty glass with its shadow, drawn behind the water
- float_water_gull, float_water_ink, float_water_wave, float_water_fish: the water disc tinted for each prank (blue, yellow, coral, mint)
- icon_gull_off, icon_ink_off, icon_wave_off, icon_fish_off: grey ghosts of the icons for a float that is not full yet

All 67 catalogue names plus 13 extras are exported, 80 in all, with no cut-off warnings in the last run. I judged them as stills, some laid over match_draft; nothing has been played in motion. Speeds below are suggestions.

Offsets are in units from `at`; +y is down.

GULL (faces left; flip for right)
- fly 0,1,2,3 loop, 10-12 fps. hover 0,1, 8 fps; feet end at y +172, so put `at` about 160 above the patty.
- grab 0,1, 10 fps. The patty is drawn in, centre about (-16,+159); hide the real one.
- flat lies with its underside about y +30. Hold about 0.6 s.
- dizzy 0,1, 5-6 fps. Feet at +151, stars already drawn in. For flat, add stars_* about 75 above its `at`.
- Flight frames are 342-434 wide because wings spread; the body stays the same size. gull_boot is 309 wide.

SWAT (`at` = target middle)
- swat_0 wind-up 80 ms, swat_1 hit 120 ms (its yellow star is drawn in), swat_2 120 ms. On swat_1 swap the gull to gull_flat. The hand is at lower right.

INK
- octopus: `at` = middle of the ripple. 0 for 250 ms, 1 for 450 ms, 2 for 350 ms. The mouth is about (0,-43); start inkball there.
- inkball has its nose to the left; rotate along the path.
- ink_*_0 is opaque. Stages 1-3 are swaps, one per wipe; fade out after 3. Main swipes: a = shallow arc across the middle, b = rising arc, c = steep, top left to bottom.

WAVE
- roller: `at` = middle of the counter's back edge, frame (768,505). Play once: 0 120 ms, 1 140, 2 160, 3 300, 4 400, then fade. 0 and 1 stand behind the counter; 2 covers its upper half; 3 is a see-through sheet to about y +585; 4 is thin puddles.
- Exported at 1.6 px/unit.
- hands_hold: `at` = board middle, (770,963) in the draft. Drawn over the board; fingers reach x ±110 and cover the bun's edge slightly.
- hold_ring: rope radius 92.

FISH (faces left)
- fly 0,1, 10 fps, `at` = body middle.
- flop 0-3 loop, 9-10 fps; slap 0 160 ms, 1 200 ms; puffed. For these `at` is the surface under the belly. In flop_2, flop_3 and slap_1 the tail hangs below it on purpose.
- Place puddle at the same point, behind.

FLOAT (all pieces share `at` = middle of the glass)
- Order: float_glow (only when full), float_back, icon_*_off, water, icon_*, float on top.
- Water is a disc of radius 62.5. For fill f from 0 to 1, crop water and the coloured icon to y >= 62.5 - 125*f.
- The top of the rope loop is at y -118.

COMIC EFFECTS
- bursts are 300, 421 and 560 wide. Rough clear area for text, judged by eye: 160x90, 250x110, 360x130.
- stars 0-3 loop, 8 fps. cloud_dust 0-3 once, 12 fps.

WEAK SPOTS
- icon_wave has a flat bottom edge because it is cut to the glass; use it inside the float.
- Icons are 100-115 wide, not exactly 100.
- fish_puffed, puddle and hold_ring are single drawings; pulse them in code.
- The hands have a rolled cuff but no arm.
- inkball has a thin light rim to show on dark backgrounds.

## Turning things: frames from 3D models (atlas `spin`, models in `Art/three`)
All frames of one thing share size and anchor. The turn is in the pictures, so do not rotate the node as well. The light comes from the same side as in the flat art.

| pictures | frames | rate | use |
|---|---|---|---|
| `patty_turn` | 12 | 20 to 24 a second, once | the flip on the griddle. 0 to 7 show the raw side going up, 8 to 11 the crust coming round |
| `bun_turn` | 12 | 12 to 16 | the lid that is thrown on or loops through the air |
| `fall_lettuce` `fall_tomato` `fall_onion` `fall_pickles` `fall_cheddar` `fall_egg` `fall_patty` | 6 each | 10 to 12, once | while a layer falls. Swap to `layer_*` at the same place in the moment it lands, the squash hides the change |
| `burger_spin` | 24 | 12 | the finished burger turning, for the result and the golden order |
| `bell_swing` | 9 | forwards and backwards, slowest at both ends | the bell after it was rung; let the swing get smaller |
| `fish_turn` `buoy_turn` `boot_turn` `spatula_turn` | 8 each | 12 to 16 | things flying through the air |
| `star_turn` `coin_burger_turn` | 8 each | 12 to 14 | stars and coins, looped |

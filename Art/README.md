# Art: every picture of Cuven Hamburger as code

Everything you see in the game is drawn by the modules in this folder and exported with `node export.mjs`. No picture is made by hand or by an outside service.

- `lib/` line, paint and gouache brushes. `toon/` characters, food, props, places. `lead/` finished screens put together from them (the look to match).
- `sprites/<group>.mjs` says which pieces become sprites. `manifest/<group>.json` holds their measured size. `out/` is scratch.
- `node export.mjs kitchen --sheet` exports a group into `App/Art.xcassets`, renews `Game/Sources/CuvenGame/Sprites.generated.swift` and writes a contact sheet to `out/kitchen.png`.

## Rules for sprites
1. **Units.** One unit is one unit of the match picture `lead/match/match.mjs` (1536 x 1080). A sprite placed at scale 1 has the size it has in that picture (bay plate: 2350 x 1080, the picture is its part from x 315).
2. **Registration.** `at` is the point the game puts on the node's position and turns and scales the sprite around: feet, sill, hinge, centre of a round thing. All frames of one animation share the same `at` in the same drawing coordinates, so that nothing jumps.
3. **Stands alone.** A sprite is laid over anything with plain alpha. Nothing may depend on a blend mode with the picture behind it (multiply, screen, soft-light only inside one sprite). Contact shadows are soft plum with alpha and belong to the sprite, except where a separate shadow sprite is listed.
4. **No text, no digits** in any sprite. Words are set by the game in Chinese and English (exception: the logo).
5. **Frames.** `name_0, name_1, ...` is one loop or one action, shown at 8 to 12 frames a second, like a cartoon on twos. Every frame is a real drawing with changed limbs, eyes, cloth and food: follow through, squash and stretch. The line of a still part must not wobble between frames (keep random seeds fixed).
6. **Density** `k`: 2 pixels per unit, 1.6 for soft painted plates, 1.4 for full-screen backgrounds. A side never exceeds 4000 pixels.
7. Full backgrounds are `opaque: true`; they cover the plate 2350 x 1080 (x from -407 to 1943 in the 1536 frame) and keep everything important inside x 162-1374, y 0-1080 of the frame.

## What the game needs

### bay (`sprites/bay.mjs`)
`bay_far` opaque plate, k 1.6: sky, hills, lighthouse, far village, calm sea down to y 640, WITHOUT the rival's shop, without waves and without the clouds that drift. `cloud_0..2` three clouds. `boat` a small sailing boat, `buoy` a bobbing red buoy, `farbird_0..1` a tiny gull far away flapping.
`shop_0..4` the rival's shop at flood 0, .25, .5, .75, 1 (at = middle of the window sill, the point where the rival chef stands). `shop_ledge_0..4` the sill and everything that must cover the chef from the front (same at).
`sea_back` strip of water behind the big wave, whole plate width, k 1.6. `wave_0..5` the big rolling crest, six frames of one loop (at = foot of the crest at the water line, crest leans to the right, the code mirrors it). `sea_front` front swell, plate width + 300 so that it can slide sideways. `foam_0..2` foam patches.
`splash_0..5` a wave slapping over the back edge of our counter, one action from start to end. `drop_0..2` single water drops. `counter` our counter with the rope along the back edge, whole plate width, transparent above the rope, down to y 1160 (some screens are taller), k 1.6. `awning` the awning edge at the very top, plate width.

### kitchen (`sprites/kitchen.mjs`)
`griddle` with cold fire box, `fire_0..3` its flames (loop). `pole` flagpole with foot and the brass star that marks the one wanted height (one star only, at 2/3 of the way), `pennant_0..3` the coral cloth in the wind (at = where it is tied to the pole), `star_hit` the star lit up with rays.
`tray` a small wooden board with a steel sheet where one or two finished patties wait, 150 x 70.
Crates, each with its food piled in it, about 104 x 120, alternating blue and cream: `crate_lettuce crate_tomato crate_onion crate_pickles crate_cheddar crate_egg`; `bottle_ketchup bottle_house bottle_mustard` and `shelf` (one cream and blue shelf front for three bottles, 330 wide). For each of the nine a pressed twin `..._on`: squashed a little, lid or food jumping (at the same point).
`rail` brass rail 700 long with its brackets, `trolley` the wheel carriage on it, `hook` the wooden swing platform with its ropes (at = the top ring where the rope is tied), `rope` a straight piece of rope 200 long, 10 wide, that can be stretched.
`board` the round board with checked napkin on which the burger stands (at = where the bun touches). `bell` brass bell without bracket (at = its hinge), `bell_arm` the bracket, `bell_ring_0..2` sound lines around it.
`spatula_press_0..3` gloved hand with spatula pressing the meat flat, one action (at = middle of the patty). The spatula must read as a classic slotted steel turner: thin blade with three slots, bent neck, red handle. `spatula_flip_0..4` the same hand flipping (at = middle of the patty).

### food (`sprites/food.mjs`)
Seen from the side, for the stack on the board, 230 to 250 wide, at = middle of the underside: `layer_bun_bottom layer_bun_top layer_patty layer_patty_pale layer_patty_dark layer_cheddar layer_lettuce layer_tomato layer_onion layer_pickles layer_egg layer_ketchup layer_house layer_mustard`. For each `layer_x` also `load_x` (without buns): the same food lying on the swing platform; sauces as the bottle hanging upside down with a drop at its nozzle.
Seen from above on the griddle, about 200 wide, at = middle: `meat_ball`, `meat_raw`, `meat_sear` (raw on top, brown edge, ready to flip), `meat_turned` (crust on top, lower side raw), `meat_done` (glossy, sparkle), `meat_dark` (a little too long), `meat_burnt` (black, smoking), `meat_flip_0..4` one patty turning over in the air, `meat_shadow`.
`steam_0..3`, `smoke_0..3`, `sizzle_0..3` (fat popping around the rim), `spark_0..3` (landing perfectly), `crumb_0..3` single bits that fly (bun crumb, lettuce shred, drop of sauce, meat crumb), `grease_0..1` stains.
`mini_x` for every layer: thin, very easy to tell apart at 100 x 20, for the order ticket: `mini_bun_bottom mini_bun_top mini_patty mini_cheddar mini_lettuce mini_tomato mini_onion mini_pickles mini_egg mini_ketchup mini_house mini_mustard`.

### pranks (`sprites/pranks.mjs`)
Gull (Nabs), facing left, about 330 wide, at = middle of the body: `gull_fly_0..3` flapping, `gull_hover_0..1` hanging over the prey, eyes wide, feet reaching down, `gull_grab_0..1` flies off with a patty in the feet, laughing, `gull_flat` swatted flat, seen from the front, `gull_dizzy_0..1` staggers with stars, `gull_boot` flies off with an old boot in the feet, `gull_shadow`.
`swat_0..2` spatula hitting (at = middle of the target).
Ink: `octopus_0..2` little octopus pops up behind the counter, aims, squirts. `inkball` flying blob. Three splats, each in four stages of being wiped (0 = full, 3 = last streaks): `ink_a_0..3 ink_b_0..3 ink_c_0..3`, about 380 wide, at = middle.
Wave: `roller_0..4` a wave breaking over our counter, one action, whole frame width 1700, half see-through towards its lower edge. `hold_ring` ring of rope that shows where to hold, `hands_hold` two gloved hands holding the board from both sides.
Fish: `fish_fly_0..1` flying, `fish_flop_0..3` flopping on the board, `fish_slap_0..1` slaps with its tail, `fish_puffed` puffed up round, about to burst. `puddle`.
`float` glass fishing float in its rope net (150 wide, empty glass), `float_water` round body of water that fills it (the game cuts it at the level), `float_glow` soft light behind a full one, `icon_gull icon_ink icon_wave icon_fish` the four pictures in it (100 wide). `burst_0..2` empty comic explosion in coral and yellow (300, 420 and 560 wide). `stars_0..3` ring of dizzy stars (loop). `cloud_dust_0..3` puff of dust.

### hud (`sprites/hud.mjs`)
`bar_glass` the long duel tube with its brass fittings, 608 inside width, empty; `bar_left` and `bar_right` its two waters as stretchable pieces (turquoise and navy, 200 wide); `bar_wave_0..3` the foaming border between them (loop); `porthole` brass ring 102 wide, `porthole_sea` its background; `lifebuoy` and `lifebuoy_red` for the clock.
`ticket` big order card 232 x 384 without layers, `ticket_gold` the golden one, `ticket_small` 116 x 156, `peg`, `tick` green tick, `arrow` the red pointer, `cross` for a wrong layer. `cog`, `pause`.
Boards that the game stretches (draw them 420 x 130 with even middle parts, corners and nails inside 60 units from each end): `sign_coral sign_sea sign_cream` and `..._down` pressed. `paper` cream sheet 700 x 500 with a coral edge for dialogs, `card` 420 x 300. `field` box for one digit of the room code 96 x 120, `field_on`. `key` round wooden key for digits 120 wide, `key_down`.
Icons, 80 x 80, inked, one style: `icon_share icon_copy icon_back icon_again icon_cap icon_sound icon_mute icon_music icon_vibrate icon_hand icon_help icon_close icon_delete icon_wifi icon_wifi_off icon_wait_0..3 icon_robot icon_trophy icon_burger icon_clock icon_star icon_globe`.
`stamp_ready` empty round-cornered stamp frame in green ink, `stamp_red`, `ribbon` empty result banner (coral) and `ribbon_grey`, `medal`, `confetti_0..5`, `ray_burst` soft yellow rays 1200 wide.

### menus (`sprites/menus.mjs`)
`title_bg` (opaque), `logo` (k 1.2), `title_cuven_0..3` and `title_gull_0..3` the chase as a running loop, `title_shadow`; `post` the signpost without boards.
`roster_bg` (opaque), `poster_cuven poster_keel poster_granny poster_cook` without words (the band for the name stays empty), `poster_glow`.
`room_bg` (opaque), `duel_burger`, `duel_spark_0..3`, `ferry_ticket` for the room code.
`result_bg` (opaque, dusk), `wreck` the flooded shop with the floating roof sign on which the loser sits (at = where the loser sits), `pier` the dry pier on which the winner dances (at = feet), `scoreboat` with the gull eating fries `scoreboat_gull_0..1` and three empty boards.
`help_0..5` the six pictures of the comic without words, frames and numbers, 480 x 384 each, opaque.

### one group per character: cuven, keel, granny, cook (`sprites/<name>.mjs`)
X is the name. In the shop window, from the waist up, coordinates of `windowChef` in `toon/rivals/rivals.mjs` (at 0, 0 = the sill): `X_cook_0..3` cooking loop, `X_gloat_0..1` laughing at you, `X_soaked_0..1` up to the chest in water, furious, `X_cheer_0..1`, `X_ouch` hit by a prank, `X_serve` rings a bell.
Head for the porthole, 100 wide, at = middle: `X_face_calm X_face_happy X_face_panic X_face_wet`.
`X_duel_0..1` big bust for the room, nose at the right edge pointing right, eyes narrowed (1 = a blink or twitch), as in `toon/faceoff`, at = the nose. `X_win_0..3` dance on the pier, at = ground between the feet. `X_lose_0..1` sits dripping, at = the seat.

# Open Sea 2 · 26 December 2026

Replaces `desktop/sea/float` and the older water in `desktop/sea` as the source of `dist/ocean.js`. The older files are still there but are no longer built. Same `mountOcean(host, options)` interface, so the site falls back to the desert as before if the scene cannot start.

| File | What it does |
|---|---|
| `main.ts` | Scene, floats with weight, camera, weather changes, splashes |
| `waves.ts` | Three tiles of simulated waves (FFT), exact wave height for the floats |
| `foam.ts` | Breaking crests, the foam they throw forward, and what they leave behind |
| `local.ts` | 20 m square of water around the floats: rings, wakes, broken waves, splashes, contact foam |
| `twister.ts` | Tornadoes and waterspouts, drawn at full resolution every frame (at most 1.5 million points) |
| `fluid.ts` | The wind in and around a tornado, simulated on the graphics card (96 x 96 x 144 cells) |
| `ground.ts` | Shared by clouds and tornadoes: air, noise, and the shape of a vortex |
| `clouds.ts` | Clouds, the turning cloud base over a tornado, rain curtains, northern lights, cloud shadows on the sea, sun shafts. Drawn sharp for the camera: one pixel in four (or nine) per frame, the rest gathered from earlier frames |
| `air.ts` | Air full of rain: streaks at several distances, the veil, moving sheets |
| `shape.ts` | The island as a formula: hill, granite, beach, lagoon, and where every plant and rock stands |
| `swash.ts` | Small waves on a beach, simulated once and replayed |
| `grow.ts` | Grows the trees and shrubs from a seed, paints the leaves, cuts the boulders |
| `skies.ts` | Ties the clouds of the Cloud House to the sea. Built as `dist/skies.js` |
| `house/` | The cloud engine of the Cloud House, taken over by `house/take.mjs`; `nosea.ts` stands in for its ocean |
| `night.ts` | Galaxy, stars and moon, all from formulas. Built as `dist/night.js` |
| `dune.ts` | The shape of the sand: relief of the whole beach, prints and heaps around the chairs. Part of `island.js` |
| `life.ts` | What glows in the sea at night: schools, lantern fish, jellyfish, rays, leaping fish. Part of `night.js` |
| `camp.ts` | A place to sit on the beach: chairs, stumps, lantern, wood and coals of the bonfire, sparks, smoke. Part of `island.js` |
| `blaze.ts` | The flames: a small simulation of hot gas, and how it is drawn. Part of `island.js` |
| `sound.ts` | Everything you hear, made live. Built as `dist/sound.js` |
| `mini.ts` | The few parts of three.js that the sea needs (vectors, matrices, camera, meshes, curves), written small. Formulas after three.js (MIT) |
| `stone.ts` | Shapes of the granite boulders |
| `ribs.ts` | Grows the pattern of ripples in the sand of the sea floor |
| `isle.ts` | Draws the island, its shadows, and gives the water its shallow side. Built as `dist/island.js` |
| `slim.mjs` | Used by `desktop/build.mjs`: takes comments out of the shaders while building |
| `splash.ts` | What a rain drop throws up: crown, droplets and jet |
| `sky.ts` | Air, brightness, and a softer copy of the same sky for reflections and light |
| `water.ts` | Water, seabed, light patterns, rain, snow, sky, final picture |
| `draw.ts` | Order of drawing, shadow, mirror image, vinyl and fur, float portraits |
| `floats.ts` | 14 inflatables in 3 colours each, built in code when first chosen |
| `presets.ts` | Weathers, times and places, and how they combine. Every number blends, so changes are gradual (7 seconds) |
| `friends.ts`, `attention.ts` | Animals from the approved package, and where they look. Unchanged behaviour |

## Place, island, time and weather

Four choices that combine freely (5 kinds of place x 5 times x 13 weathers). `compose()` in `presets.ts` turns them into the numbers of a scene; `choose()` in `main.ts` keeps them sensible.

| Option | Values | Default |
|---|---|---|
| `place` | `beach` (chairs round the fire), `shallow` (floats, 15 m off the sand), `deep` (floats, the island 230 m away) | `shallow` |
| `island` | `true`, `false` | `true` |
| `time` | `morning`, `day`, `golden`, `sunset`, `night` | `day` |
| `preset` | the weather: `lagoon` (Clear), `glass`, `noon`, `wind`, `rain`, `mist`, `gale`, `storm`, `thunder`, `spouts`, `tornado`, `snow`, `aurora` | `lagoon` |

- The beach needs the island. `place: 'beach'` shows it, whatever `island` says; `island: false` while on the beach moves everyone into the shallow water. After leaving the beach, `island` counts again.
- Without an island, shallow water is a sandbank: clear, 2 to 4 m deep, with smaller waves.
- Northern lights need the night. Choosing them sets it; choosing another time then sets clear weather.
- `onScene({place, island, shown, time, preset, landMissing})` reports the result, once at the start and after every change. `island` is the wish, `shown` is what there is. `onChoices({places, times, weathers})` gives the lists with their titles.
- Weather, time and island change over 7 seconds, a change of place happens behind half a dark second.
- If `island.js` can't be fetched, the sea stays, everyone floats, and `landMissing` is true. The next wish for the island or the beach tries again.
- The old names `golden, sunset, night, plankton, island, beach, lounge, camp` still work as `preset` and are translated.
- At sunset the sun sinks for 90 seconds until half of it is left, as on the live site.

From the live site: `calm` (smaller waves while a film plays), `raised` (film higher up), `center` (back to the middle), `onLook(yaw, pitch, fov, zoomed)`. While a film is chosen the camera looks up, so that the horizon lies just below the film.

## New options

- `nights: () => import('/night.js')` fetches the night sky, see below
- `sounds: () => import('/sound.js')`, `sound`, `volume`, `onSound(on, volume)`: see Sound
- `floats: {you, tiger, dog, monkey, gorilla}` with a float id and colour, for example `{tiger: 'swan:1'}`
- `onFloats(floats)` after a choice in the Floats panel, `onCatalogue(list)` with all floats and colours
- Returned object: `picture(id, colour, pixels)` gives a small image of a float, `advance(seconds, steps)` and `look(yaw, tilt, zoom)` are for tests

Float ids: ring, rescue, flamingo, duck, clownfish, turtle, unicorn, swan, crocodile, orca, doughnut, melon, palm, shell.

## Add a float

Add an entry to `DESIGNS` in `floats.ts`. Start with `base(b, ...)` for tube, seat, handles and valve, then add parts with `tube`, `blob`, `pillow` and `eye`. `around(HEAD)` places the figurehead beside the passenger.

## Foam

`foam.ts` keeps two maps on the water around the camera, 56 m wide (5 cm per point) and 360 m wide (35 cm per point). They lie on the resting water, so foam rides up and down with it and stays where it was left. Beyond 180 m the sea repeats every 250 m, and its foam with it.

- **Where:** steepness of all waves taken together (largest squeeze of the surface). Short waves count fully only on the crests of long ones. Above a limit, and only on the upper part of a wave, a crest breaks. `crack()` in `waves.ts` sets the limit per weather.
- **Breaker:** starts at the steepest spot, spreads along the crest, and runs with it at 0.8 times the speed of the wave. It goes on until the crest is clearly gentler than when it began.
- **Thick foam:** left in the water by the breaker, gone after a few seconds.
- **Net:** what remains when the bubbles burst. It drifts, tears, and in strong wind gathers in rows along the wind.

The slider "Foam" in the Sea menu shifts the limit. At 0 nothing breaks. Foam around the floats still comes from `local.ts`.

Taste, not physics: the limits themselves, the lifetimes, how strongly the rows form, and brightness.

## Air full of rain

One pass over the finished picture (`air.ts`), before the nearest drops. It knows how far you see at each point: a float, the sea, or the height the rain falls from.

- **Nearest drops** (`fallVS` in `water.ts`): real lines in space up to about 7 m. Many small drops, few big ones; big ones fall faster (5.4 to 9.3 m/s). Closer than about a metre they are out of focus.
- **Streaks** on four rings around you, at 6.5, 13, 27 and 58 m, hidden by anything in front of them.
- **Veil:** single drops can't be told apart any more, so the air itself turns grey with distance. How fast depends strongly on the rain: hardly at 0.25, the horizon fades at 0.75, and at 1 the sky closes.
- **Sheets:** the density differs from place to place and moves with the wind, looked up at four distances.

Taste, not physics: how fast the veil thickens, how strong the sheets are, and the brightness of the streaks.

## Rain splashes

`splash.ts` stores and simulates nothing. Each splash follows from its place, the time and a few random numbers, the same ones that make its ring in `drops()` (`water.ts`), so a splash always stands in the middle of its ring.

Sea and splash are one body. `drip` in `water.ts` holds the size, timing and `swell()`: the sea's normals rise in a collar around the crown, sink in the hollow inside it, and rise again under the jet. Crown and jet start flat in the surface, with the sea's own slope, and bend up from there. They are lit like the sea: same mirror image of sky and floats, same colour from below, same sun. Change `drip` and both change together.

No two drops land alike: `dropWay()` in `drip` picks one of five kinds (plain crown, small pock with a tall thin jet, wide flat splat, slanted throw, bubble that floats and pops) and varies height, width, lean and jet within each kind. Tall jets come apart into a string of beads.

- **Crown:** a thin sheet with an outside and an inside, widening with the root of time, torn into fingers, thicker at the rim. You look through it.
- **Droplets:** leave the rim and fly in a curve (gravity 9.81), then fall back. Each is a lens: the sky stands upside down in it.
- **Jet:** once the hole closes, a column shoots up from the middle with a round head and a bead that may let go. Not every drop does this.
- **On a float:** droplets only.

Within 2.3 to 3.7 m this is geometry, further out one small picture per splash (up to 6.7 and 10.9 m). Heavier rain brings more and larger drops. Sizes are about twice as large as in nature, so they can be seen.

## Tornadoes

`spouts` (0 to 3) and `spoutSize` are ordinary weather numbers, with sliders "Tornadoes" and "Tornado size" in the Sea menu, so they can be added to any weather.

The wind is simulated (`fluid.ts`): air is drawn in near the sea and upward in the middle, it turns faster as it comes closer, and cloud forms where the simulated pressure is low enough. The start values come from the Vatistas vortex, `v = V * 2x / (1 + x^2)`, with x = distance / core radius.

Taste, not physics: size, distance, colours, the depth of the lumps, and a limit on how wide the top spreads.

`storm()` in `main.ts` runs the life of each one (85 to 120 seconds): a tip comes down, touches the sea, stands, thins to a rope, lifts and starts over. When one is close, the floats turn and the water gets rougher. With "Tornado comes close" (`dare`) one now and then runs at the floats, passes beside them and pushes, tips and spins them.

## The island and its beach

`dist/island.js` (30,699 bytes gzipped, limit 60,000 in `validate.mjs`; it does not count towards what the page loads at the start) is a file of its own. The sea fetches it the first time an island is wanted, through the option `land: () => import('/island.js')`. Without that option there is no island in the menu. If the file cannot be fetched, the sea carries on without land.

- Wherever the island shows, the floats lie 15 m off the sand in about a metre of water, so that shore waves and sea floor are in sight. Place, Island and Time in the Sea menu decide it, see above. Switched on or off, it rises out of the sea or sinks back (7 seconds).
- Sliders in the Sea menu, group "Island": distance to the beach (9 to 420 m), place along the beach, and direction around the floats.
- Nothing is loaded as a model or a picture. One height formula makes hill, beach and lagoon floor (`shape.ts`); a 640 x 640 map of it is what ground, plants and water all read. It is worked out in small steps between two pictures of the sea.
- **Shore waves** (`swash.ts`): one slice of beach, from 58 m out to 14 m up the sand, is simulated once for 64 seconds with a non-hydrostatic wave model (the method of SWASH: Stelling & Zijlema 2003, breaking after Smit et al. 2013). Eleven waves of different height come in, rise, break, run up, stop and drain. The result is a texture (576 places x 1024 moments) with depth, breaking, foam, drift, water film, damp sand, speed and level. Every place along the shore plays it a little earlier or later and lets it reach a little further or less. `isle.ts` reads it for the water, the foam, the wet sand and the foot of the stones, and `lap()` lets the floats ride the same waves.
- Foam appears where the model breaks, drifts with the water, thins out as the bubbles burst, and stays behind on the sand for a moment. Wet sand is dark; while the film drains it mirrors sky and trees.
- **Sand ripples** (`ribs.ts`): the sand on the sea floor is ribbed up to about 45 m from the coast. The pattern grows by itself out of noise, as fingerprints do: ridges that run on, fork and end. It is one repeating picture with height, slope and hollows, made once at the start and lit by the sun of the moment. It lies along the shore, in two sizes that take turns. It is on the bottom only; the surface above it is the ordinary sea plus the shore waves.
- The water near the shore has a strip of mesh of its own (0.4 m), drawn with the same program as the sea.
- 422 trees in three kinds, 136 coconut palms (34 of them young; three crowns with more or fewer dry fronds), 801 shrubs, 530 ferns, 170 patches of beach creeper with flowers, 160 big-leaved plants, 195 tufts of grass, about 200 granite boulders, and 58 things on the sand (fallen fronds, bleached wood, coconuts). Each kind is grown once and drawn many times.
- **Boulders** (`stone.ts`): six shapes after the granite of the Seychelles and Sardinia: a standing sail, a whale's back, split blocks, one hollowed by salt, a fluted dome, a plain round one. Each is a distance function (rounded body, soft cuts, flutes, hollows, splits) seen from its middle in every direction. Every point also stores how open it lies and how sharp the edge is; `stoneAt()` uses that for dark valleys and pale ribs. The fine grain is one picture of 512 x 512 (`skinFS`) laid on from three sides. Two groups on the open beach are placed by hand (`group()` in `shape.ts`). `clear()` removes palms that would grow through a stone.
- **Bark** (`barkFS`): two pictures of 512 x 512 with slope, height and tone, made at the start: rings with scars for the palms, furrows for the other trees. On palms and driftwood nearer than 40 m the shader steps into the height (parallax) and lets the ledges throw small shadows.
- **No visible repetition**: `wild()` shifts a repeating picture by a slow, unrelated noise and melts the pieces together. Sand, weed line and shore foam use it. The shadow taps are a fixed star, because turning them per pixel showed as a weave on sand and leaves.
- What keeps it light: ground and shore strip are cut into tiles of 44 m and only those in view are drawn; so are plants and stones, nearest first; stones have three meshes for near, middle and far; ground is drawn last and skipped where the sea covers it; the back of the hill, which nobody can reach, is left out; the light on plants comes from a tiny table made once per picture; foam and coral are only worked out where there are any. In software rendering at 960 x 540 with two friends, the beach view went from about 4,990 to about 3,700 milliseconds of work per picture (24 m off the beach, 26 December). That is a comparison, not the speed on a graphics card. The new boulders and bark later that day brought it to about 4,390.
- The way trees grow and are drawn follows mote, https://github.com/3merillon/mote (MIT, Copyright (c) 2026 3merillon). Its licence text stands at the top of `grow.ts` and stays in `dist/island.js`. mote runs on WebGPU; this is rewritten for WebGL 2. Its open sea and surf were not used. Palms, boulders, ground, shallow water and shore waves are our own.
- The marks `@a` to `@v` in `water.ts` are the places where `isle.ts` puts in depth, shore waves, foam and the mirror image. The sea without an island uses the same shader with the marks empty.
- The shadow map of the island is only drawn again when the sun moves.
- The water program uses 16 textures with an island, which is all that WebGL 2 guarantees. A further one needs another to go.

## The night

`dist/night.js` (10,606 bytes gzipped, limit 20,000 in `validate.mjs`) holds galaxy, stars and moon. The sea fetches it at the first dusk through the option `nights: () => import('/night.js')`. No picture is downloaded.

- **Nebulae** (`nebula` in `night.ts`): seven clouds of gas in every direction, warped by several layers of noise, with bright threads and dark dust. Two are only threads. They are in the same painted picture as the galaxy.
- **Galaxy** (`galaxyFS`): glowing disc and heart, two dust lanes torn by noise that take more blue than red, rose clouds of hydrogen, two small galaxies beside it. The graphics card paints it once, a strip per picture: 4096 x 1024, on a screen wider than 3000 pixels 8192 x 2048, on ECO 2048 x 512. Three layers of finer noise are worked out per pixel on top (`soft3`).
- **Stars** are worked out for every pixel, so they stay points at any resolution. Four sizes of grid on a cube around you, denser along the galaxy and in clusters. Many are faint, few are bright (power law); only the brightest have a halo and fine rays. They twinkle most near the horizon. Now and then one falls.
- **Moon** (`moonFS`): lava seas, craters in five sizes, rays. Painted once, 768 x 768, and lit from the side.
- **On the water**: `domes()` adds the light of the galaxy to the half dome that water, fur and leaves read. The moon's path is the same formula as the sun's.
- Sliders under Sky and light: Galaxy, Moon size. State: `galaxy`, `moon`.

## The sand

`dune.ts`. Two pictures of heights, made once by the graphics card, nothing is downloaded.

- **Relief** (`duneFS`, 1024 x 1024 for 6.4 m, ECO 512): soft heaps, old dents with worn rims, fine unevenness. Two pieces of it, chosen by a slow noise, melt into each other, and a larger copy lies turned across them, so that nothing repeats visibly.
- **Traces** (`marks`, 2048 x 2048 for the 26 m around the chairs, ECO 1024): bare feet, paws, the frog's hops, sand pushed up around chair legs and stumps, the pit of the fire. Paths are lists of `walk(from, to, ...)`.
- Near the chairs a finer piece of ground (one point every 9.5 cm) really goes up and down (`patchy`). The coarse ground leaves that place free (`onPlot`).
- Every point leans towards or away from the light by its height, and five steps along the ground (`clear_`) tell whether a heap throws its shadow on it: for sun or moon, and for the fire. Close by there are pale, amber and black grains, and some flash (`spark`).
- It fades out where the waves keep the sand smooth.

## Glowing sea life

`life.ts`, drawn after the water wherever `glow` is above 0 (Glowing plankton, Night on the beach, a little in Moonlit night; slider Glowing plankton). No models and no pictures: every animal is a formula on a small piece of the water surface that rides on the waves, so it costs only the pixels it covers.

- 72 small fish in three schools, 10 lantern fish with a warm lamp, 12 jellyfish, 2 rays, and three places where a fish leaps twice in a row with shining drops and rings.
- They circle around the floats and keep away from them, or swim in front of the beach. From a chair one looks along the water, so there they are a little larger, tilted towards you and fewer (`ashore`).
- The galaxy is held back in its brightest parts (`up/=1.+4.5*max(...)` in `night.ts`), so that its dust and clouds stay visible while it is quiet.

## Sitting on the beach

`place: 'beach'` (state `seat: 1`) puts everyone in chairs instead of floats. The island stays the same, it is only turned round (`side: 180`, `shore: -13`), so the beach is under you and the sea in front. Places are in `SEATS`, `STUMPS` and `FIRE` in `camp.ts`; `land.site.spots` gives them to `main.ts` with their height. Changing between float and beach happens behind half a dark second (`go`, `arrive` in `main.ts`).

- **Space for the screen**: the sky straight ahead stays free. The friends look at the same point as on the floats, 8.7 m ahead and 2.7 m up.
- **Friends** lean back (`LEAN` in `attention.ts`) and lower their arms (`LIMB` in `draw.ts`).
- **Bonfire** (`blaze.ts`): a block of air of 1.3 x 2.7 x 1.3 m, cut into 48 x 96 x 48 cells (ECO 32 x 64 x 32), really flows. Hot gas is born at the wood, is lighter than air, rises, draws in cold air, curls and burns out. Each step carries the gas along, feeds back lost whirls, and evens out the pressure in 8 rounds; all slices lie side by side in one picture. The step rests while the fire is out of view. The flames are drawn in two halves, behind and in front of the wood, in 26 steps each (ECO 16). Numbers to turn: `LIFT` (how fast it rises), `BURN` and `THIN` (how soon it goes out), `FEED` (whirls), `DENSE`, `POWER`. Charcoal, coals and smoke are in `camp.ts`; the shimmer of hot air is in `finishFS` in `water.ts`. It lights sand, stones, chairs, plants and friends (`fireOn`), and throws shadows up the beach from a small map of its own (1024). Slider Bonfire under Island, 0 puts it out and leaves the charred logs. State: `fire`.
- **Glow** (`glowing` in `isle.ts`): plankton lights up where waves break and where they run over the sand, see also Glowing sea life. Slider Glowing plankton.
- Other creatures: a chair is made for bodies of about 0.7 m high and up to 0.9 m wide, so the characters of the classic cinema fit.

## Sound

`dist/sound.js` (3,281 bytes gzipped, limit 8,000 in `validate.mjs`) is fetched once somebody wants sound. There are no recordings: it is filtered noise, short clicks and gliding tones, made while you listen.

- **Shore**: the minute of simulated waves (`swash.ts`) also says how much water tumbles and how much runs over the sand. `hear` in `isle.ts` reads that at a place 9 m to your left and right, so you hear the very wave you see.
- **Fire**: a flutter, a breath, and 14 kinds of cracks that come in bursts, from the side where the fire is.
- **Also**: open sea, water against the float, wind and gusts, leaves, rain, thunder some time after its flash, the roar of a tornado, crickets at night, birds by day.
- Browsers allow sound only after a touch or a key. Button Sound on/off, and Volume in the menu. In OceanLab it starts switched off, because there the film comes first; while a film is watched it is quieter. It stops when the picture stops or the page is hidden.
- Checked by measuring level and spectrum in six situations. Nobody has listened to it on speakers yet.

## The clouds of the Cloud House

`dist/skies.js` (53,022 bytes gzipped, limit 90,000 in `validate.mjs`) is a third file. The sea fetches it through the option `skies: () => import('/skies.js')`, only for weathers that ask for it, only on High, and only after 90 frames without falling behind. Until then, and if anything goes wrong in it, the sea keeps its own clouds. Without the option nothing changes.

- **What it brings:** cumulus grown from seeds that live and drift, wisps of ice far above them, dappled and rolling upper layers, haze with sunbeams, a soft ring around the sun. The engine is the one of `ASITUBE SITE/src/cinema/clouds`, round 14 (26 December), and its README there explains it.
- **Which weather has which:** `deck` in `presets.ts` (0 is the sea's own), `sown` picks another part of that sky. Lagoon, glass, island, beach, golden hour and night have angel wings; noon fair weather; wind swell cloud streets; last light the layered sky; gale two layers. Rain, mist, storms, tornadoes, snow and northern lights keep the sea's own clouds, because lightning, rain curtains and funnels belong to those. In the Sea menu, Weather, "Clouds" chooses any of the twelve by hand.
- **One sky for everything** (`skies.ts`): the engine's sphere for reflections becomes the half dome that water, floats, fur and leaves read, its map of light becomes the shade on the water, and a cloud before the sun dims the floats. The sea draws sun, moon and stars itself, so the engine only says how much shows through.
- **Change of weather:** the old sky is kept as a dome and the new one grows into it in three seconds.
- **Size:** the sky picture has at most 3.2 million pixels, whatever the window; less when frames take too long.
- **To take over a newer version** of the engine, from the OceanLab folder: `node desktop/sea/open/house/take.mjs "../src/cinema/clouds"`. It copies the files, makes the listed changes, and stops if one of the places has changed.
- "Cloud cover" and "Cloud height" in the menu only work on the sea's own clouds.

## Speed

RTX 4090, Chrome, 1920 x 1080, five friends, 200 frames per scene, waiting for the card at the end. Milliseconds per frame (16.7 is enough for 60 frames per second).

| Weather | ChatGPT version | Open Sea 2, first | New clouds | New tornadoes |
|---|---|---|---|---|
| Lagoon | 2.49 | 1.21 | 2.04 | 2.14 |
| Wind | 2.47 | 1.55 | 2.63 | 2.75 |
| Storm | 2.35 | 1.49 | 2.75 | 3.39 |
| Night | 2.25 | 1.26 | 2.14 | 2.28 |
| Tornado | - | - | 2.92 | 3.78 |
| Waterspouts | - | - | 3.82 | 4.46 |

At 2736 x 1348 the tornado takes 7.2, waterspouts 8.1 and storm 6.2 milliseconds.

First picture after 1.1 to 1.7 seconds, 3.1 seconds the first time a browser prepares the shaders. The page itself stays free meanwhile (longest halt 0.1 to 0.3 seconds).

With the simulated tornado and the new foam (24 December, two friends, 60 frames): storm 3.43, gale 4.58. Measured before the new foam: waterspouts 5.53, tornado passing close 8.46.

Thunderstorm with two friends at 1920 x 1080: 6.10 before the rain splashes, 5.30 with them (60 frames each, short bursts with rests). The difference is noise; the splashes cost too little to measure this way. With splashes as one body with the sea, measured twice next to the version before it while other pages used the card: 10.90 and 10.80 before, 10.80 and 7.70 now. No extra cost found; the numbers themselves are not reliable. The same check for the air full of rain, the new drops and the splash kinds: 10.90 and 11.10 before, 6.00 and 11.10 now. Again no extra cost found.

Halts while friends, an island or clouds are loading do not count (`grace` in `main.ts`). Where the browser can tell (`EXT_disjoint_timer_query_webgl2`), the time the graphics card itself needs decides (`meter` in `main.ts`, `cost` in `inspect()`): the picture only gets coarser when that is above 12 ms, and grows up to every pixel of the screen (at most 4K) while it stays around 10 ms. Before, any slow page or other program on the card could leave the sea blurred. Above 4.5 million pixels two samples per pixel are used instead of four.

Seen in use, not a benchmark: RTX 4090, Chrome, 3840 x 1808, beach with new clouds and five animals, 60 frames per second, between 4.6 and 11.3 ms on the card depending on the view (26 December). Night on the beach with all five friends: 60 frames per second, 4.3 ms at 2736 x 1348, shortly after loading.

If frames take too long, cloud detail goes down first (`fineness` 2, 3, 4, then the soft sky), then the picture size. Both come back when there is room. When frames take almost a second or longer, the scene drops to the soft sky and a smaller picture at once. A covered window also shows about one frame per second, so `ask()` checks whether the graphics card is really busy. The lighter graphics setting (ECO) uses the soft sky only.

`ocean.js` is about 83,300 bytes gzipped, limit 150,000. It was 149,707 while it still carried three.js; `mini.ts` replaced that. Needs WebGL 2 with float render targets.

## Tested on 24 and 26 December 2026

- `validate.mjs` passes. Thumbnails and watch pages were stand-ins in that run, because they did not change.
- `tests/ocean.mjs`, `ocean-fallback`, `ocean-recovery` and `ocean-switches` (2 rounds) pass in Chrome with software graphics, at reduced resolution and with longer time limits.
- Not tested: laptops, phones, Safari, Firefox, and the other files in `tests/`.

## Go back

These folders are in Roger's `OceanLab`, not in the site's repository. On the live site, revert the release commit instead.

- To the fire before the simulation, without sound and with three.js: copy the files from `OceanLab/before-fire-sound` over the current ones, and delete `blaze.ts`, `sound.ts`, `mini.ts` and `dist/sound.js`.
- To the flat sand: copy the files from `OceanLab/before-sand` over the current ones, and delete `dune.ts`.
- To the bright galaxy and the simple shining fish: copy the files from `OceanLab/before-sea-life` over the current ones, and delete `life.ts`.
- To the first night sky and the plants whose roots move: copy the files from `OceanLab/before-nebulae` over the current ones.
- To the sea without beach chairs, bonfire and galaxy: copy the files from `OceanLab/before-night` over the current ones, and delete `night.ts`, `camp.ts` and `dist/night.js`.
- To the friends floating in deeper water around the island and the lower resolution: copy the files from `OceanLab/before-shallows` over the current ones.
- To the sea without the clouds of the Cloud House: copy the files from `OceanLab/before-skies` over the current ones, and delete `skies.ts`, the folder `house` and `dist/skies.js`.
- To the rocks, sand and bark before 26 December, 16:25: copy the files from `OceanLab/before-rocks` over the current ones, and delete `stone.ts`.
- To the beach before the second quality pass of 26 December: copy the files from `OceanLab/before-beach-2` over the current ones, and delete `ribs.ts` and `stone.ts`.
- To the first island (narrow beach, simple shore waves): copy the files from `OceanLab/before-beach` over the current ones, and delete `swash.ts`, `ribs.ts` and `stone.ts`.
- To the sea without an island: copy the files from `OceanLab/before-island` over the current ones, and delete `shape.ts`, `grow.ts`, `isle.ts`, `swash.ts`, `ribs.ts`, `stone.ts` and `dist/island.js`.
- To the rain without veil and with one kind of splash: copy the files from `OceanLab/before-rain-air` over the current ones (also `desktop/build.mjs`), and delete `air.ts` and `slim.mjs`.
- To the first rain splashes (separate shapes on the water): copy the files from `OceanLab/before-one-water` over the current ones.
- To the version without rain splashes: copy the files from `OceanLab/before-splashes` over the current ones, and delete `splash.ts`.
- To the foam and tornadoes of 23 December: copy the files from `OceanLab/before-foam` over the current ones, and delete `foam.ts` and `fluid.ts`.
- To the simpler tornadoes: copy the files from `OceanLab/before-tornadoes` over the current ones, and delete `twister.ts` and `ground.ts`.
- To the version without the new clouds: copy the files from `OceanLab/before-clouds` over the current ones.
- To the version before Open Sea 2: copy the files from `OceanLab/before-open-sea-2` over the current ones.

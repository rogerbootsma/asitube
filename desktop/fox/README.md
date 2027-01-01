# White nine-tailed fox

Plain WebGL2, no libraries. Loads only when someone invites her.

| File | What it does |
| --- | --- |
| `rig.ts` | Skeleton, three postures (sit, stand, drive), paws that reach a target, head, eyes, lids, ears, jaw |
| `tails.ts` | Nine tails as chains of 20 points. Each tail is a signed distance field. Contact, games, and fields for seats, film and line of sight |
| `shaders.ts` | Fur, skin, eyes, glow. Fur of one tail is pressed back where a neighbour's fur begins |
| `fox.ts` | Loads the files, grows the tail hair, draws everything into any WebGL2 context |
| `mirror.ts` | Her face in the rear-view mirror |
| `cadillac.ts` | Seats, steering, glances, wind, light and limits for the car |
| `contact.ts` | Her soft shadow on the seat, measured with the same distance fields |

Use elsewhere: `const fox = createFox(gl, await readFox(buffer))`, then per picture `fox.mood = …; fox.update(seconds, {…}); fox.draw(view, projection, model, lamp, light, [width, height])`. She is measured in centimetres, looks to +Z, and `model` puts her into the scene.

Her eyes: `darts(t)` gives the small jumps of a living gaze, `mood.squint` lowers the lids (.1 is her calm look), a slow `mood.blink` is her friendly greeting, `look.pupil` opens the pupils.

Solid things are functions that give the distance in centimetres: `fox.tails.configure({ fields: [p => p[1]] })` is a floor.

Test: `node tests/fox.mjs`. Body and pose adapted from London Fox by Peter Gostev, MIT, see `NOTICE.txt`.

At rest: `fox.tails.configure({ rest, drape })`. `drape(place, layer)` gives the points a tail lies on, `rest` runs from 0 to 1. In the car this follows `Frame.playing`: seven tails sink over the backrest, two curl up beside her. A pause of up to nine seconds does not wake them.

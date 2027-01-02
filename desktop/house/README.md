# Cloud House

A house that flies above the clouds: the stepped cinema of the Orbital Station with its seats and creatures, a pool under the screen, a garden and a bar at the back.

- `plan.ts` where everything is, in metres. Seats 0 to 40 are those of the station, under the same numbers. Then four stools for visitors and five places for creatures (bar, pool).
- `make/` builds and packs the model: `house.ts` (shape), `plants.ts` (the garden), `station.ts` (furniture out of the packed station), `bake.cpp` (soft light), `pack.ts` (how to run it is in its first lines). Result: `model/house.bin`. Run it again after every change in `plan.ts`, `skins.ts` or `make/`.
- `house.ts` runs it in the page, `model.ts` opens and draws it, `water.ts` is the pool, `light.ts` the light.
- `clouds/` is the cloud engine of the first Cloud House, round 14, unchanged. Nothing from the later private rounds is in it.
- Surfaces (`skins.ts`) and creatures (`guests.ts`) come from `desktop/station`. `build-house.mjs` gives them the light and plan of this house, and stops when the places it changes have changed.
- Tests: `node tests/house.mjs`, and with a preview running `node tests/house-host.mjs`.

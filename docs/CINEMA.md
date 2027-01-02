# ASITube Video Flow

17 December 2026 · feature/video-flow · baseline 07c95b948da604d5d50e7d8fb53232aa0621c51a

## Delivery

GitHub Pages publishes the checked-in dist directory after validation on main. The cinema opens at /. The former /@ASITube/flow/ path opens the same homepage and normalizes to / while preserving bookmarked selections. Home uses browser history state to bring back the last film. The 64 /watch/yt/ID/ URLs still open individual films. /about.html retains the original vision, contact form and links. The main domain, CNAME, redirect site and workflow stay unchanged.

Cloudflare Pages project asitube-assets serves one content-addressed scene package. It contains the adapted Wire Wheels Club Eldorado and VFXGrace tiger, German shepherd, monkey, gorilla and tree frog. The site owner confirmed commercial website use of the five animals and written permission for web distribution of the car. Only the six runtime conversions enter the custom multiplexed format. Keep the original models, private modules, speech recordings and project files out of both deployments.

The desktop application requests the package without a referrer or credentials and verifies SHA-256 before decoding it. The Pages response restricts cross-origin browser reads to https://asitube.com, requests no indexing and permits immutable caching for one year. These measures do not make a publicly served resource confidential. No cookies, accounts or server application are required.

## Public selection and differences from the workstation

The owner approved 60 YouTube selections, ten per genre in the original six lanes. The later 160-film working list is outside this release. The AI & Futurism category contains four films from the public [ASI Tube channel](https://www.youtube.com/@ASI-Tube/videos). src/catalog.json contains the release metadata and display options. Maintain titles, credits, YouTube IDs, channel links, durations and genres there. Review changes before updating the catalog digest in validate.mjs. Remove retired watch routes before rebuilding.

The release job fetches the original public YouTube JPEGs by video ID on each deployment and weekly. The website serves these images from /thumbnails/ for browsing without any direct YouTube requests by visitors. Only the player requires a separate click. If thumbnail validation fails, the previous release stays online. Film details use the released metadata. Production voices use on-device English speech synthesis where available. Imported SRT files remain in memory. Desktop includes the three venues, seated cast, camera and lighting controls. Narrow screens, touch, reduced motion, low-power devices and browsers without WebGL2 start the lighter client. It has a flat player, optional procedural cabin and separate saves. Use /?lite=1 to opt into that client.

Browsing uses no YouTube resources. A separate local page loads the YouTube API only when requested. A failed embed can be skipped with Next or opened directly on YouTube. Metadata checks succeeded for all 64 entries. THE CORE was unavailable during unsigned Chrome playback on desktop and mobile. Availability can vary by visitor. Returning home removes the player. Picture-driven rim lighting uses two masked backdrop filters. Optional cabin reflection matching asks separately for tab capture.

## Build and verification

Use Node 22.12 or newer, npm ci and npm run build to rebuild from src and desktop. Run node thumbnails.mjs once on a fresh checkout before validation or preview. Only release artifacts include the cached JPEGs. The boot script, lightweight stylesheet and player shell are maintained directly in dist. A fresh npm installation was not tested on the authoring machine.

- Run node validate.mjs to check all public files, allowed catalog, routes, consent markup, CNAME, script syntax, links, scene identity and payloads.
- During 3D playback, three seconds of pointer inactivity releases an enlarged card and lets other cards pass beneath the cursor. Moving the pointer or pausing the film restores hover. Keyboard focus remains active. Run `node tests/idle-cards.mjs` for both 3D clients or add `--youtube` for a muted playback check on the desktop preview.
- In 3D, ASITube menus fade out over one second when playback starts and return over half a second on pause or end. Hover at the top or bottom edge to keep the menus visible, tap the scene or focus a control. Pausing the film brings back the passing cards. With Side Flow off, resuming fades them out again. Run `node tests/playback-menus.mjs` for both 3D clients. Add `--youtube` to test FIDELITY with a real muted embed on the local desktop preview.
- Run node preview.mjs and open [Video Flow](http://127.0.0.1:4179/) or [the direct test film](http://127.0.0.1:4179/watch/yt/v3jtZYGOrWw/#drive-in). The local preview maps the exact asset path to the separately generated package under ignored qa/cloudflare. The studio preview remains separate.
- Run node tests/thumbnails.mjs --live to verify all public thumbnails and their placement. Run npm test against the preview with Chrome installed. The tests use isolated cross-origin fixtures for consent, recovery, cinema controls, glow, camera projection, local SRT, mobile and navigation.
- Run node tests/desktop.mjs --cdn to test the built site at the production origin in a routed browser context with the real Cloudflare resource. Run node tests/provider.mjs and repeat with --mobile to test real YouTube playback. Add --live for production smoke tests.
- The desktop renderer is 81,681 bytes gzip -9, including Three core. The desktop entry, styles, renderer and player shell total about 217 KB gzip, excluding thumbnails. The Lite path totals about 90 KB gzip, excluding thumbnails. Only the full desktop client also fetches the 12,245,153-byte runtime package.

## Asset release and rollback

Use node desktop/pack.mjs with the licensed studio project root as the argument only when refreshing approved runtime conversions. The tool writes the manifest and an ignored staging directory using the hash prefix. Inspect the files before uploading. Keep previous active package versions available in the Pages deployment when changing the package. Update the headers for retained packages. Publish to asitube-assets first. Verify the served digest and CORS response, rebuild the site and repeat QA before publishing main.

For an immediate homepage rollback, use a clean branch from current main, restore only dist from 07c95b948da604d5d50e7d8fb53232aa0621c51a together with the matching validate.mjs, review the diff and publish a new commit. This preserves history and leaves unrelated documentation alone. Recheck HTTPS and the About/contact links after any deployment. Keep Cloudflare assets available to cached clients.
## Classic Cinema · 26 December 2026

Rollback base is 7b683855d10d8b8495fce9c5ec12f967d7bae78f. First visits still open Cadillac in Space. The explicit venue links are [Classic Cinema](/cinema/), [Open Sea](/sea/) and [Cadillac](/cadillac/). A remembered venue applies when the link does not specify one. There is no separate yacht or desert venue in this branch. Reduced motion, small or touch devices and Lite retain the lightweight path. The current public catalog contains 73 entries.

The old query links and /watch/yt/ bookmarks remain available. A venue link keeps the film ID in the film query parameter. Drag on the room to turn in any direction. Drag up to look up. The cinema card paths follow the aisles and use the same lens as the room. When the wall moves out of view, the existing player moves into the top left. Playback moves the camera toward the screen at a fixed field of view. Pause returns to the selected seat. Looking around keeps the seat view until Center on video brings the viewer forward again during playback. Run node tests/venue-projection.mjs and node tests/film-view.mjs for offline projection and camera checks.

### Build and QA

Use Node 22.12+ and npm ci. Supply the reviewed decoded bake in the ignored qa/classic-input/light.bin and the entire previous Cloudflare deployment snapshot in qa/previous-assets. Use npm run pack:classic -- "<studio root>" to generate the reviewed desktop/classic-manifest.json and a separate ignored qa/classic-assets directory. Only the light volume, base, mid and 27 specified detail files are accepted from the staged inputs. The inventory digest is pinned. Keep artwork, source packs, tests, raw inputs, credentials and evidence outside dist. The ordinary site build needs the manifest and no raw files.

Run node thumbnails.mjs on a fresh checkout with no approved thumbnail cache. Run `npm run verify:classic` to test the staged inventory, loader and recovery from missing or corrupt bytes. Run `npm run build:classic` to rebuild and validate all static routes. The separate desktop build alone does not refresh the HTML. Run node preview.mjs 4216 for the local server, then set ASITUBE_PREVIEW_PORT=4216 for the local tests. Use npm run test:classic for the offline mock and projection evidence. Only Live Deployment may run a short, targeted software browser check through the capped local runner. No direct or parallel browser runs. See qa/classic-release.md for local evidence, regression limits and pending checks. No sound or hardware tests are part of these instructions.

The Classic room and cast are lazy ESM entries with a single shared Three.js 0.187.0 core. Their content version covers all three modules, including the license. The separate aggregate limit is strictly below 270,000 bytes gzip -9 in addition to the 150,000 limit on each module. Normal boot paths retain the 350,000-byte limit. The site version also covers the Classic chunks. The validator uses the Node VM module parser and linker without executing any scene code or installing build dependencies on Pages. CSP and the consent boundary are unchanged. The player bridge accepts pause only from its own same-origin parent for the active, ready film.

### Asset release boundary

Cloudflare deployment 59a087e5 retains the entire previous c57543c7 inventory and adds 30 hashed Classic binaries. The release check verified 31 binaries totaling 40,531,223 bytes and the previous 404 page. Cloudflare Pages replaces the full deployment. Compare the authenticated active deployment inventory, all older paths including any historical .asi packages, 404 and headers to the retained snapshot before any upload. Extend the reviewed previous-file allowlist and packaging logic if any additional files exist. Never deploy a partial inventory. The current package remains 149f4743d513c29d1bc2d36c.asi. A successful public URL check alone cannot establish that no other path exists.

At release time recheck main and repeat integration if it changed. Verify every public binary by status, bytes, SHA-256, CORS, cache and content headers before changing the site. Publish the scoped site change through the existing GitHub Pages workflow only after asset checks. Recheck public bytes and journeys immediately and after 11 minutes. To roll back, revert only the Classic release on current main through the same pipeline and retain all asset versions for cached clients. Do not restore the 2026 concept homepage for a Classic-only rollback.

### Classic Cinema people · 29 December 2026

On the desktop [Classic Cinema](https://asitube.com/cinema/) page, open **Seats → People** to seat a random woman or man. The wardrobe offers eight bodies and 33 outfits across 139 valid pairings. Clothes, colors, finish and skin can be changed. Up to 12 human companions can sit alongside the existing audience. Taking a companion’s seat hides them until you move.

**Your own body** is on by default. Look down to see the zip jacket, arms and legs. The viewer is separate from the 12 companions. Select **Not shown** to opt out. The browser stores companions under `asi:seating.1.classic` and the viewer under `asi:seating.1.you`. An empty string explicitly turns the body off. Without a preference a random person is chosen on the first visit and kept (`firstBody` in `desktop/cinema/crew.ts`).

The same person is your body in the Cadillac, on all five seats (`desktop/cinema/people/rider.ts`, drawn by `venues/ownBody.ts`). Only your own camera leaves the head out. Looking ahead, the camera stands where it always stood; looking down, it follows the head (`eyeAt` in `desktop/cinema/places.ts`). The module and one body load after the page is quiet; nothing is calculated while the body is out of sight. **Seats → Your own body** changes or hides it. Run `node tests/own-body.mjs` and `node tests/own-body.mjs browser`.

The light site, Open Sea and the station skip the people files. Classic loads the module and each body as needed. A missing file leaves the room open with **Retry companions**. Run `node tests/people.mjs` after rebuilding to check outfit combinations, seating and cleanup.

Tall hair can be cut off at the bottom of the film in rows D–F. Dresses can intersect legs. An armrest belongs to one person at a time; whoever sits down next to somebody finds another way to hold the arms. **Someone else** can select the same outfit for a different body.

## Orbital Station and Cadillac passengers

Open /station/ or /?station on a WebGL2 desktop. Use View to change seats, walk or explore the other areas. The player stays attached during a venue change. The station loads on demand. The default venue remains Cadillac in Space. Lite mode does not load the 3D station.

In /cadillac/ enable Co-Viewer under Driver and choose View. Front right, Rear left and Rear right offer 27 named companions from the shared cast. Random fruit or vegetable draws again on each selection and skips occupants. Selecting an existing guest swaps seats. To see the rear passengers, choose Front left · driver and Look back. The character module and model packs are requested only when needed.

### Release of 1 January 2027

Contains the website fixes of 29 December 2026, two speed rounds for the Orbital Station, the improved Classic Cinema people and the white nine-tailed fox for the Cadillac. No Cloudflare change: all three manifests are the same as in `7bdeab8`. The rollback base is `7bdeab895a`, see `git log`. To roll back, publish a new commit on main with the tree of that commit, through the same workflow.

- `pages.mjs` gives every film and venue page its own title, description, picture and address.
- `check-films.mjs` reports films that YouTube refuses to embed or that were renamed.
- The station draws its depth first, leaves out what a playing film hides, keeps the room behind its guests as a layer, and makes its shadow maps in steps. `tests/station-lifecycle.mjs` covers the rules for what is drawn and the quality control.
- Patterns for the station are made in a worker that is started from `station.js` itself (`asinema/later.ts`). It falls back to the page's own thread.
- `fox.js` and `dist/fox/` hold the white fox. They load only when someone invites her, and share one version number. She is offered only in the Cadillac. Her licence notice is in `desktop/fox/NOTICE.txt` and at the end of `fox.js`.
- `tests/station.mjs fixtures`, `matrix` and `comments` are outdated. They fail in the same way on the version before this release.

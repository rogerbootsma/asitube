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

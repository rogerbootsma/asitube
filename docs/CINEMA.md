# ASITube Video Flow candidate

17 December 2026 · local branch `feature/video-flow` · base `07c95b948da604d5d50e7d8fb53232aa0621c51a`

## Release status

Local review only. The public homepage still matched the base revision after testing (HTTP 200, SHA-256 `B52AD7939AB4C88E6FF0A923436221F7DC0162A80594D4BD3D128C78DB2ED7BD`). The existing GitHub Pages workflow validates and publishes all of `dist/` on main pushes and also supports manual dispatch. The RC2 workflow is separate. Neither workflow, domain configuration nor redirect repository was changed.

Review the four proposed channel selections, original posters, procedural cast, privacy and consent copy before approving public cutover. No public catalog was supplied by RC2. The public featured file contained zero films, there was no opt-in Flow manifest, and the workstation catalog is explicitly local review only. No private collection, metadata export, animal pack, licensed Cadillac, reference art or video file is bundled.

## Review and rebuild

- Run `node preview.mjs` at the repository root for the checked-in candidate. Open [Video Flow](http://127.0.0.1:4178/), [a direct watch page](http://127.0.0.1:4178/watch/yt/zvCGd6u0JoM/#drive-in) or [About](http://127.0.0.1:4178/about.html). Serve from the domain root. Port 8782 belongs to the separate desktop experience.
- Hover a card, select its artwork, then Watch and Load YouTube. Click Play in YouTube. Next uses the queue first. Back to Flow removes the player. Show film brings up the stationary selection. Drag the sky, use Home or End, or try Settings for seat, lens, greeting, lights and a local SRT. The SRT control appears after selecting Watch.
- For development use Node 22+ with npm. Install with `npm ci`, then `node build.mjs` and `node validate.mjs`. Build writes the bundle and six entry pages. Edit their sources under `src/`. CSS and the isolated player document are maintained in `dist/`. The GitHub workflow needs no dependencies. This workstation used the matching installed dependency versions and registry integrity entries from the reference lock. A fresh npm installation was not tested.
- With the preview running and Chrome installed, `node tests/cinema.mjs` intercepts every external request with test fixtures or blocks it. `node tests/provider.mjs` and `node tests/provider.mjs --mobile` deliberately connect to YouTube after consent in fresh muted Chrome sessions.
- To revise the lineup, review public provenance, authorisation and embeddability first. Update `src/catalog.json`, the ID allowlist in `validate.mjs`, artwork and the film count. Remove retired watch routes. Rebuild and run all checks. The validator rejects unexpected release files, desktop dependencies, divergent entry pages and excess payload.

## Sources and delivery

The lineup comes directly from the [public ASI Tube Videos tab](https://www.youtube.com/@ASI-Tube/videos), inspected in Chrome on 17 December. Public availability and successful playback establish technical suitability. Owner approval for featuring these films remains open.

| Public film | Watch ID | Duration |
| --- | --- | --- |
| AI and Economic Collapse | zvCGd6u0JoM | 10:24 |
| China After AGI: 12 Months of the Robot Takeover | 82TOI8KZ9nc | 11:43 |
| When Superintelligence Outgrows “Artificial” (ASI vs SI) | 5YuwpeFk_mw | 6:20 |
| Six Months After the AI Singularity | 0NdOPTZ0Yy4 | 14:10 |

Existing site brand graphics remain unchanged. The four local illustrations are deterministic Canvas drawings in `src/art.js`. Three.js 0.187.0 core ships with its MIT notice. The renderer, Starlight geometry, robot avatars, glass highway, flybys, flight projection, thumbnail colour analysis and local subtitle processing derive from the project's procedural RC2 sources. The camera, resident player and CSS lighting adapt the desktop review flow, Screen, Cinema and orbit styles. No Next runtime or desktop server is used.

The main page loads local code only. Load YouTube creates a child document with a separate script policy. That document owns the [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) and switches films by ID. The main page can request a YouTube thumbnail only after consent. Poster colours help light the cabin. After playback starts the two masked backdrop filters follow the composited picture and suppress the poster on black frames. Screen sharing is absent. Local saves persist by film ID. Queue, reactions and permission stay in memory.

All site resources fit GitHub Pages. The apex responded from GitHub with GoDaddy nameservers. DNS for the proposed Cloudflare hostname `assets.asitube.com` returned NXDOMAIN. No Cloudflare account or plan was inspected. There are no heavy approved assets to offload. Before adding any, verify rights, configure and test that host, review CORS and CSP, publish immutable assets first and retain prior authorised versions for rollback.

## Measurements and tests

| Component | Raw bytes | gzip -9 bytes |
| --- | ---: | ---: |
| Scene with Three.js, isolated measurement | 216,027 | 65,003 |
| Complete cinema JS including scene | 237,264 | 74,780 |
| CSS | 9,633 | 3,150 |
| Home HTML | 6,038 | 2,369 |
| Mark | 436 | 261 |
| Unique boot files including JS | 253,371 | 80,560 |

The standalone scene is a subset of the full bundle. Combined first-party cinema plus the lazy player shell measured 81,794 bytes gzip. The uncompressed preview's cold Chrome navigation recorded 253,807 body bytes, 255,307 transfer bytes including the second mark request. Gzip figures are measured locally on files. Live CDN transfer remains unmeasured.

- Node validation passed on 12 HTML files and 131 local references. The explicit distribution list covers 36 files. Build SHA-256 for cinema.js was `8BAC71CFFA93CBD5C36B6E4BC731C0F7F03DE42B03BC06E910BFC65F2D192388` with LF endings.
- Desktop 1600×900 Chrome tested motion, hover hold, save across reload, queue, selection, cancel, player reuse, SRT reaction and clearing, consent and return. Zero third-party requests before consent. No capture request. No unexpected console policy errors.
- With a warm poster and controlled cross-origin moving picture, blackout at 5 px measured RGB (4,4,7). Cyan band blue-minus-red readings at upper/lower rows changed from 159/4 to 7/156 at 5 px and from 47/7 to 8/46 at 42 px. Angle checks sampled painted pixels in both directions at 18, 26 and 40 mm across three seats. End hid the player and Home restored the view.
- Touch viewports 320, 390 and 768 px and a forced WebGL failure at 1440 px passed list, playback, direct route, return and legacy contact checks. Computer Use in Chrome verified the reference, public lineup and candidate selection and cancellation.
- Real embeds on fresh desktop and emulated mobile Chrome each reached playing state for all four IDs in the same iframe. The short four-start samples measured 93 external requests and 6,639,608 completed response body bytes on desktop, 89 and 4,810,903 on mobile. Provider buffering varies. These are brief playback checks, not whole-film traffic estimates.

## Remaining differences and rollback

The public candidate uses the procedural convertible and two robots. The private cast, full-detail Cadillac, genre and runtime lanes, private credits, named playlists, speech and optional capture-based cabin sync are excluded. The four titles repeat in the two streams. Free 2D omits the moving scene and rim. Mobile QA used emulation. Physical phones, Safari and Firefox compositing, sustained frame rates, full-length playback and production-origin YouTube behaviour remain unverified.

Before release, confirm main is unchanged or rebase and retest, review the exact diff and stage only the intended candidate. Do not include the separate deployment notes edit. A merge to main publishes. After approval, monitor the Pages run and smoke-test the apex, case-sensitive Flow and watch routes, consent, real playback, About, contact, legal and privacy. If a release fails, revert the release commit on main through the same review path, validate, redeploy and compare the prior homepage hash. Revert only the cinema changes if intervening work exists. Preserve any content withdrawals. No DNS rollback is needed.

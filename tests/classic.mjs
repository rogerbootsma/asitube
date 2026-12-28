// Default: node tests/classic.mjs (offline math and mocks only).
// Browser: Deployment's capped runner only, one --only=<case> per job.
// No network pass-through. Keep real dist/player.js and the two nested frames.
// fixtures.mjs launches Chrome on import without software flags, so use its
// venue origin and provider protocol but own this browser and its routes.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename, join, resolve, sep } from 'node:path'
import { getPriority } from 'node:os'
import { runInNewContext } from 'node:vm'
import { previewOrigin as origin } from './venue.mjs'

const dir = 'qa/classic-tests'
const film = 'o8ntbC9vnKM'
const watch = '/watch/yt/' + film + '/'
const room = '.asi-cinema'
const player = '.embed iframe'
const api = 'https://www.youtube.com/iframe_api'
const embed = 'https://www.youtube.com/embed/test-pattern'
const names = { desert: 'Cadillac in Space', ocean: 'Open Sea', classic: 'Classic Cinema' }
const sizes = [[1366, 768], [1920, 1080], [2560, 1249]]
const button = (p, name) => p.getByRole('button', { name, exact: true })
const timeout = 90000
const read = f => readFileSync(f, 'utf8')
const results = {}
const only = process.argv.slice(2)
assert(only.length === 0 || (only.length === 1 && /^--only=[a-z]+$/.test(only[0])), 'One case per capped job')
assert.equal(new URL(origin).hostname, '127.0.0.1')

// Use the same embedded player actions as the ocean tests. Never call a provider.
const provider = '(' + function () {
  window.YT = { Player: class {
    constructor(id, opts) {
      this.id = opts.videoId
      this.events = opts.events
      this.state = 2
      this.pauses = 0
      const frame = document.createElement('iframe')
      frame.id = id
      frame.src = 'https://www.youtube.com/embed/test-pattern'
      document.getElementById(id).replaceWith(frame)
      window.provider = this
      this.events.onReady({ target: this })
    }
    emit(data) { this.state = data; this.events.onStateChange({ data, target: this }) }
    playVideo() { this.emit(1) }
    pauseVideo() { this.pauses++; this.emit(2) }
    mute() {}
    loadVideoById(id) { this.id = id; this.emit(1) }
    getVideoData() { return { video_id: this.id } }
    getCurrentTime() { return 2 }
    getPlayerState() { return this.state }
  } }
  window.onYouTubeIframeAPIReady()
}.toString() + ')()'

// Instrument only the local ESM factory boundary. Do not patch the camera,
// renderer, projection, asset loader, timing or the consent/player code.
function observe(source, factory, kind) {
  const pattern = new RegExp('([\\w$]+)\\s+as\\s+' + factory + '\\b')
  let id = source.match(pattern)?.[1]
  if (!id && new RegExp('export\\s*\\{[^}]*\\b' + factory + '\\b').test(source)) {
    id = factory
    source = source.replace(new RegExp('(export\\s*\\{[^}]*?)\\b' + factory + '\\b'), '$1__qaObserved as ' + factory)
  } else {
    assert.ok(id, 'Check ESM export for ' + factory)
    source = source.replace(pattern, '__qaObserved as ' + factory)
  }
  return source + '\nfunction __qaObserved(...a){return window.__classic.observe("' + kind + '",' + id + '(...a),a[1])}\n'
}
function instrumentation(base) {
  if (self !== top) return
  const gls = new Set()
  const original = HTMLCanvasElement.prototype.getContext
  const q = window.__classic = {
    views: [], casts: [], errors: [], cues: [], activity: [], glow: 0,
    live: () => [...gls].filter(gl => !gl.isContextLost()).length,
    contexts: () => [...gls].map(gl => ({ lost:gl.isContextLost(), connected:gl.canvas.isConnected, name:gl.canvas.className,
      parent:gl.canvas.parentNode?.className, cabin:gl.canvas.dataset.cabin })),
    observe(kind, result, opts) {
      const record = { ready: false, disposed: false, lite: opts?.lite }
      const attach = obj => {
        record.obj = obj
        obj.ready.then(() => { record.ready = true }, () => {})
        const tap = (target, key, fn) => {
          const method = target[key]
          target[key] = function (...args) { fn(...args); return method.apply(this, args) }
        }
        tap(obj, 'dispose', () => { record.disposed = true; delete record.obj })
        if (kind === 'room') {
          q.views.push(record)
          q.room = obj
          tap(obj, 'start', () => {
            if (!record.ready) q.errors.push('room started before ready')
            record.running = true
          })
          tap(obj, 'stop', () => { record.running = false })
          tap(obj, 'calm', value => { record.calm = value })
          tap(obj, 'playing', value => q.activity.push(value))
          tap(obj.film, 'glow', zones => { if (zones?.length === 30) q.glow++ })
        } else {
          q.casts.push(record)
          q.guests = obj
          tap(obj, 'cue', name => q.cues.push(name))
          tap(obj, 'fill', n => { record.initial ??= n })
        }
        return obj
      }
      return kind === 'room' ? attach(result) : result.then(attach)
    },
  }
  const fetchLocal = window.fetch
  window.fetch = function (resource, ...args) {
    const url = new URL(resource.url || resource,location.href)
    if (url.pathname === '/' + base && !q.room?.frames) q.errors.push('audience requested before first room draw')
    return fetchLocal.call(this,resource,...args)
  }
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    const gl = original.call(this, type, ...args)
    if (gl && /^webgl/.test(type) && !gls.has(gl)) {
      gls.add(gl)
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      const renderer = debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      if (!/SwiftShader/i.test(renderer)) {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        throw Error('Software renderer required')
      }
    }
    return gl
  }
  if (window.speechSynthesis) window.speechSynthesis.speak = () => q.errors.push('unexpected speech request')
  if (navigator.mediaDevices) navigator.mediaDevices.getDisplayMedia = async () => {
    q.errors.push('unexpected capture request')
    throw Error('No capture in test')
  }
}

// The release owner stages content-addressed binaries separately from dist.
// Only read matching files under qa, never the source cast or a remote host.
const binaries = new Map()
function collect(folder) {
  for (const f of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, f.name)
    if (f.isDirectory() && !/cache|node_modules|^classic-tests/.test(f.name)) collect(path)
    if (f.isFile() && /\.(bin|asi)$/.test(f.name)) binaries.set(f.name, path)
  }
}
function binary(name) {
  if (!binaries.has(name)) for (const dir of ['qa/previous-assets', 'qa/classic-assets', 'qa/cloudflare']) if (existsSync(dir)) collect(dir)
  return binaries.get(name)
}
const asset = path => /\.(bin|asi)$/.test(path)
const classicFile = path => /\/(classic(-core)?|guests)\.js$|\.bin$/.test(path)
let browser, sharp
function requireBudget() {
  // Fail closed on an ordinary invocation. The external runner is responsible
  // for the process-tree cap, serialization, child audits and timeout cleanup.
  assert.equal(process.platform,'win32','Use the approved Windows test runner')
  assert(process.env.ASITUBE_CLASSIC_CAPPED === '1' && process.execArgv.includes('./qa/capped-browser.mjs'),
    'Browser disabled outside the Live Deployment & QA job in qa/capped.py')
  const priority = getPriority()
  assert(priority > 0, 'Expected below-normal process priority')
  return { runner:'qa/capped.py', priority }
}
async function setup({ width = 1366, height = 768, fault, ...options } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block', ...options })
  page.setDefaultTimeout(60000)
  const log = { paths: [], external: [], errors: [], injected: 0, suppressed: [] }
  page.log = log
  page.on('pageerror', e => log.errors.push(e.message))
  page.on('console', m => {
    if (m.type() !== 'error' && !/too many active webgl|context lost|shader error|content security policy/i.test(m.text())) return
    if (fault && m.text().includes('ERR_FAILED') && log.failed === m.location().url) log.suppressed.push(m.text())
    else log.errors.push(m.text())
  })
  await page.addInitScript(instrumentation, logical('base.bin'))
  await page.route('**/*', async route => {
    const url = route.request().url()
    const { pathname, origin: host } = new URL(url)
    try {
      if (host !== origin) {
        log.external.push(url)
        if (url === api) return await route.fulfill({ contentType: 'application/javascript', body: provider })
        if (url === embed) return await route.fulfill({ contentType: 'text/html',
          body: '<body style="margin:0;background:#17dcbe"></body>' })
        throw Error('Unexpected nonlocal request ' + host + pathname)
      }
      log.paths.push(pathname)
      const name = basename(pathname)
      const path = asset(name) ? binary(name) : resolve('dist', '.' + decodeURIComponent(pathname) + (pathname.endsWith('/') ? 'index.html' : ''))
      if (!path || !existsSync(path) || !asset(name) && !path.startsWith(resolve('dist') + sep)) {
        throw Error('Missing local preview resource ' + pathname)
      }
      if (fault && await fault(page, name, path)) {
        log.injected++
        log.failed = url
        return await route.abort('failed')
      }
      if (name === 'classic.js' || name === 'guests.js') {
        const isRoom = name === 'classic.js'
        return await route.fulfill({ contentType: 'application/javascript',
          body: observe(read(path), isRoom ? 'createClassicCinema' : 'createAudience', isRoom ? 'room' : 'cast') })
      }
      return await route.fulfill({ path })
    } catch (e) {
      if (!page.isClosed()) log.errors.push(e.message)
      await route.abort().catch(() => {})
    }
  })
  return page
}
async function clean(p) {
  const errors = await p.evaluate(() => window.__classic.errors)
  assert.deepEqual([...p.log.errors, ...errors], [])
}
async function wait(p, predicate, arg) {
  await p.waitForFunction(predicate, arg, { timeout, polling: 120 })
}
async function load(p, path) {
  await p.goto(origin + path, { waitUntil: 'domcontentloaded' })
}
async function consent(p) {
  const loadButton = button(p, 'Load YouTube')
  await loadButton.waitFor()
  assert.equal(await p.locator('iframe').count(), 0)
  assert.deepEqual(p.log.external, [])
  await loadButton.press('Enter')
  await p.frameLocator(player).locator('iframe').waitFor()
  const host = p.frames().find(f => f.url() === origin + '/player.html')
  await host.waitForFunction(() => window.provider?.id)
  const original = await p.locator(player).elementHandle()
  await original.evaluate(el => {
    window.__classic.detached = false
    new MutationObserver(records => {
      if (records.some(r => [...r.removedNodes].some(n => n === el || n.contains(el)))) window.__classic.detached = true
    }).observe(document, { childList: true, subtree: true })
  })
  return {
    host,
    state: state => host.evaluate(n => window.provider.emit(n), state),
    async same(id = film, state = 1) {
      assert(await original.evaluate(el => el.isConnected && document.querySelector('.embed iframe') === el &&
        !window.__classic.detached), 'iframe moved or disconnected')
      assert.deepEqual(await host.evaluate(() => [window.provider.id, window.provider.state]), [id, state])
      assert.deepEqual(p.log.external, [api, embed])
      assert.equal(p.log.paths.filter(path => path === '/player.html').length, 1)
    },
  }
}
async function lite() {
  for (const [query, options] of [['?cinema', { width: 390, height: 844, isMobile: true, hasTouch: true }],
    ['?cinema', { reducedMotion: 'reduce' }], ['?lite=1', {}], ['?cinema&lite=1', {}]]) {
    const p = await setup(options)
    await load(p, watch + query + '#drive-in')
    await button(p, 'Load YouTube').waitFor()
    assert(p.log.paths.includes('/cinema.js'), 'expected light client')
    assert(!p.log.paths.some(x => classicFile(x) || ['/scene.js','/ocean.js','/flow.js'].includes(x)))
    assert.deepEqual(p.log.external, [])
    await clean(p)
    await p.close()
  }
}
async function fixture() {
  const p = await setup()
  await load(p, watch + '#drive-in')
  await p.locator(room + '[data-venue="desert"] canvas[data-cabin="eldorado"]').waitFor({ timeout })
  assert(!p.log.paths.some(classicFile), 'Classic fetched on default visit')
  const filmPlayer = await consent(p)
  await filmPlayer.state(1)
  await p.locator('.watch[data-film-playing]').waitFor()
  await filmPlayer.same()
  await filmPlayer.state(2)
  await clean(p)
}

const manifest = () => JSON.parse(read('desktop/classic-manifest.json')).files
const logical = key => manifest()[key].filename
async function ready(p, id, guests = true) {
  const selector = { desert: 'canvas[data-cabin="eldorado"]', ocean: '.oceanHost canvas',
    classic: '.classicHost[data-room="ready"]' + (guests ? '[data-guests="ready"]' : '') + ' canvas' }[id]
  await p.locator(room + '[data-venue="' + id + '"] ' + selector).waitFor({ timeout })
  if (id === 'classic') {
    await wait(p, needCast => {
      const q = window.__classic, view = q.views.at(-1), cast = q.casts.at(-1)
      return view?.ready && !view.disposed && q.room.frames > 0 &&
        (!needCast || (cast?.ready && !cast.disposed && cast.initial > 0))
    }, guests)
  }
}
async function dock(p, title, action) {
  await p.mouse.move(14, 14)
  const trigger = button(p, title)
  if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.press('Enter')
  const panel = p.getByRole('region', { name: title, exact: true })
  await panel.waitFor()
  await action(panel)
  if (await panel.isVisible()) await p.keyboard.press('Escape')
  await panel.waitFor({ state: 'hidden' })
}
async function switchTo(p, id, guests = true) {
  await dock(p, 'Venue', async panel => {
    for (const name of Object.values(names)) await button(panel, name).waitFor()
    await button(panel, names[id]).press('Enter')
  })
  await ready(p, id, guests)
}
async function start(p, browse = false) {
  await load(p, browse ? '/?cinema' : watch + '?cinema#drive-in')
  await ready(p, 'classic')
  assert(!p.log.paths.includes('/scene.js'), 'Cadillac loaded with explicit Classic')
  assert.deepEqual(p.log.external, [])
  assert.equal(p.log.paths.filter(path => path === '/' + logical('light.bin')).length, 1)
  assert(p.log.paths.indexOf('/guests.js') > p.log.paths.indexOf('/classic.js'))
  assert(p.log.paths.indexOf('/' + logical('base.bin')) > p.log.paths.indexOf('/guests.js'))
  assert.equal(await p.evaluate(() => window.__classic.room.sitting), 24)
  const cast = await p.evaluate(() => {
    const { initial, lite } = window.__classic.casts.at(-1)
    return { initial, lite }
  })
  assert.equal(cast.initial, cast.lite ? 24 : 60)
}
async function seat(p, row) {
  await dock(p, 'View', async panel => {
    for (const letter of 'ABCDEF') await button(panel, 'Seat ' + letter).waitFor()
    await button(panel, 'Seat ' + row).press('Enter')
  })
  await wait(p, id => window.__classic.room.sitting === id, 'ABCDEF'.indexOf(row) * 10 + 4)
}
async function shot(p, name) {
  await p.screenshot({ path: dir + '/' + name + '.png', timeout })
}
async function sameContext(p) {
  const valid = () => {
    const q = window.__classic
    // Cadillac's existing layered dashboard temporarily needs two contexts.
    // Require both to belong to its connected canvases, and neither on exit.
    const active = q.contexts().filter(s => !s.lost)
    const layered = document.querySelector('.asi-cinema[data-venue=desert] canvas.cabinLayer')
    return active.every(s => s.connected) && (layered
      ? active.length === 2 && active.some(s => s.cabin === 'eldorado') && active.some(s => s.name === 'cabinLayer')
      : active.length === 1) && q.views.every(v => v.disposed || v.obj.renderer.domElement.isConnected)
      && q.casts.every(c => c.disposed || c === q.casts.at(-1) && !!document.querySelector('.classicHost'))
  }
  try { await p.waitForFunction(valid, undefined, {timeout:15000,polling:150}) }
  catch(e) {
    const snapshot = await p.evaluate(() => {
      const q = window.__classic
      return { gl:q.contexts(), rooms:q.views.map(v=>v.disposed), casts:q.casts.map(c=>c.disposed) }
    })
    throw Error('Context or disposal failure '+JSON.stringify(snapshot), {cause:e})
  }
}

// Project the wall from plan.ts via the active camera. Compare with Blink's
// actual iframe content quad, not a bounding box or an echo of style.transform.
async function projected(p) {
  return p.evaluate(() => {
    const { room: c } = window.__classic
    const box = c.renderer.domElement.getBoundingClientRect()
    if (!document.querySelector('.asi-screen .player:not([data-hidden])')) throw Error('Hidden player')
    return [[-6,7.35],[6,7.35],[6,.6],[-6,.6]].map(([x,y]) => {
      const v = c.camera.position.clone().set(x,y,-11.38).project(c.camera)
      return [box.left + box.width * (.5 + v.x/2), box.top + box.height * (.5 - v.y/2)]
    })
  })
}
async function quad(cdp) {
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: player })
  const { model } = await cdp.send('DOM.getBoxModel', { nodeId })
  return [0,2,4,6].map(i => model.content.slice(i, i + 2))
}
async function compare(p, cdp, label, measurements = results.alignment) {
  await wait(p, () => {
    const c = window.__classic.room
    const canvas = c.renderer.domElement
    return Math.abs(c.camera.aspect - canvas.clientWidth / document.querySelector('.asi-screen').clientHeight) < .001 &&
      document.querySelector('.asi-screen .player:not([data-hidden])')
  })
  let actual, expected, offsets
  for (let attempt = 0; attempt < 4; attempt++) {
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    expected = await projected(p)
    actual = await quad(cdp)
    offsets = expected.map(([x, y], i) => Math.hypot(x - actual[i][0], y - actual[i][1]))
    if (Math.max(...offsets) <= 2) break
  }
  const layout = await p.evaluate(() => Array.from(document.querySelectorAll(
    '.classicHost canvas,.asi-dock,.asi-screen,.player,.embed,.embed iframe'), el => {
    const css = getComputedStyle(el)
    const { x, y, width, height } = el.getBoundingClientRect()
    return { node: el.className || el.nodeName, x, y, width, height, cssWidth: css.width,
      cssHeight: css.height, transform: css.transform, position: css.position, overflow: css.overflow }
  }))
  measurements.push({ label, expected, actual, offsets, layout })
  console.log(label, 'corner errors in CSS px', offsets.map(v => v.toFixed(2)))
  return actual
}
async function clearPicture(p, corners, label) {
  // Check input interception and the rendered result (even pointer-events:none).
  // A solid test frame makes an unexpected overlay visible at any sampled pixel.
  const grid = []
  for (let i=0; i<=24; i++) for (let j=0; j<=14; j++) {
    const u=.025+.95*i/24, v=.025+.95*j/14
    grid.push([0,1].map(k => Math.round((1-v)*((1-u)*corners[0][k]+u*corners[1][k]) +
      v*((1-u)*corners[3][k]+u*corners[2][k]))))
  }
  const obstruction = await p.evaluate(points => {
    const frame = document.querySelector('.embed iframe')
    for (const [x,y] of points) {
      const el = document.elementFromPoint(x,y)
      if (el !== frame) return [x,y,el?.tagName,el?.className]
    }
    return null
  }, grid)
  assert.equal(obstruction,null,label + ' obscured ' + JSON.stringify(obstruction))
  const { data, info } = await sharp(await p.screenshot({ timeout, scale:'css' })).removeAlpha().raw().toBuffer({ resolveWithObject:true })
  const bad = grid.filter(([x,y]) => [23,220,190].some((v,k) =>
    Math.abs(data[(y*info.width+x)*3+k] - v) > 15))
  assert.equal(bad.length,0,label + ' overlay at ' + JSON.stringify(bad.slice(0,4)))
}
async function matrix() {
  const p = await setup()
  await start(p)
  const f = await consent(p)
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  const cdp = await p.context().newCDPSession(p)
  results.alignment = []
  const problems = []
  for (const row of 'CAF') {
    await seat(p,row)
    for (const [width,height] of sizes) {
      await p.setViewportSize({ width, height })
      const label = row + '5 ' + width + 'x' + height
      const corners = await compare(p, cdp, label)
      if (Math.max(...results.alignment.at(-1).offsets) > 2) problems.push(label + ' projection error')
      try { await clearPicture(p,corners,label) } catch(e) { problems.push(e.message) }
      await f.same()
      if (row === 'C' && width === 1920) await shot(p,'film')
      await writeFile(dir+'/matrix.json',JSON.stringify({ measurements:results.alignment, problems },null,2))
    }
  }
  assert.deepEqual(problems,[])
  await clean(p)
}
async function panels() {
  const p = await setup({width:2560,height:1249,deviceScaleFactor:.5})
  await start(p)
  await seat(p,'F')
  const f = await consent(p)
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  await f.state(2)
  await wait(p, () => window.__classic.room.lampsName !== 'film')
  const cdp = await p.context().newCDPSession(p)
  results.panels = []
  async function check(label) {
    // Sample after the host has redrawn for this panel width. Wall-clock sleeps
    // are not enough on software WebGL with multiple tests active.
    const n = await p.evaluate(() => window.__classic.room.frames)
    await wait(p,start => window.__classic.room.frames > start + 1, n)
    const corners = await compare(p,cdp,label,results.panels)
    assert(Math.max(...results.panels.at(-1).offsets) <= 2,label+' projection')
    await clearPicture(p,corners,label)
    await f.same(film,2)
  }
  await check('paused Side Flow')
  await dock(p,'Venue',async () => check('Venue menu'))
  await clean(p)
}
async function playback() {
  const p = await setup()
  await start(p)
  const f = await consent(p)
  await f.state(1)
  await wait(p, () => {
    const q = window.__classic
    return q.activity.at(-1) === true && q.room.lampsFollow && q.room.lampsName === 'film'
      && q.cues.includes('wow') && q.glow > 0
  })
  await f.state(3)
  await p.waitForTimeout(450)
  assert(await p.evaluate(() => window.__classic.room.lampsName === 'film'))
  await f.state(2)
  await wait(p, () => window.__classic.activity.at(-1) === false && window.__classic.room.lampsName !== 'film')
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  await p.evaluate(() => document.querySelector('.asi-screen .player').toggleAttribute('data-hidden',true))
  await f.host.waitForFunction(() => window.provider.pauses > 0)
  await p.evaluate(() => document.querySelector('.asi-screen .player').removeAttribute('data-hidden'))
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  await f.state(0)
  await wait(p, () => window.__classic.activity.at(-1) === false && window.__classic.room.lampsName !== 'film'
    && window.__classic.cues.includes('laugh'))
  await p.mouse.move(15,15)
  await p.locator('.skipFilm').first().click()
  await f.host.waitForFunction(first => window.provider.id !== first, film)
  const next = await f.host.evaluate(() => window.provider.id)
  assert.match(next,/^[\w-]{11}$/)
  await f.same(next)
  await clean(p)
}
async function switches(limit=20) {
  // Keep the full CSS viewport. Use fewer backing pixels for repeated software draws.
  const p = await setup({ deviceScaleFactor: .5 })
  await start(p)
  const f = await consent(p)
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  const counts = results.contexts = []
  const lamps = results.onReturn = []
  for (let i=0;i<limit;i++) {
    const id = ['ocean','classic','desert','classic'][i%4]
    await switchTo(p,id)
    await f.same()
    await sameContext(p)
    if (id !== 'classic') {
      assert(await p.evaluate(() => {
        const el = document.querySelector('.asi-screen .player')
        return !!el && !el.hasAttribute('data-hidden') && !el.style.transform.includes('matrix3d')
      }), 'Classic transform leaked on exit')
    } else {
      // Record all failures, so a light-state regression cannot mask a context leak.
      const state = await p.evaluate(() => {
        const q = window.__classic
        return { playing:q.activity.at(-1), automatic:q.room.lampsFollow,
          lamps:q.room.lampsName, film:q.room.film.film, frames:q.room.frames }
      })
      lamps.push({ transition:i+1,...state })
      if (state.lamps !== 'film') console.error('Wrong return lighting',state)
    }
    counts.push(await p.evaluate(() => window.__classic.live()))
    await writeFile(dir+(limit===20 ? '/switches.json' : '/return.json'),JSON.stringify({ counts, lastVenue:id, lamps, errors:p.log.errors },null,2))
    console.log('switch',i+1,id,counts.at(-1),'live context')
    await clean(p)
  }
  assert(await p.evaluate(n => [window.__classic.views,window.__classic.casts].every(list =>
    list.length === n && list.slice(0,-1).every(r => r.disposed)),limit/2+1))
  assert.equal(counts.at(-1),1)
  assert.deepEqual(lamps.filter(s => !s.playing || !s.automatic || s.lamps !== 'film'),[])
}

async function routes() {
  const p = await setup({ deviceScaleFactor:.5 })
  await load(p,'/?desert')
  await ready(p,'desert')
  await switchTo(p,'classic')
  await p.reload()
  await ready(p,'classic')
  assert.equal(await p.locator('iframe').count(),0)
  await load(p,'/?sea')
  await ready(p,'ocean')
  await load(p,'/')
  await ready(p,'ocean')
  await switchTo(p,'classic')
  await p.reload()
  await ready(p,'classic')
  await load(p,'/?desert')
  await ready(p,'desert')
  await clean(p)
}


async function recovery(file) {
  const guest = ['guests.js','base.bin'].includes(file)
  const target = file.endsWith('.js') ? file : logical(file)
  let blocked = true
  const p = await setup({ deviceScaleFactor: .5, fault: (_, name) => blocked && name === target })
  await load(p,watch+'?cinema#drive-in')
  const retry = button(p,'Retry creatures')
  if (guest) {
    await retry.waitFor({ timeout })
    await ready(p,'classic',false)
    assert.equal(await p.locator('.classicHost').getAttribute('data-guests'),'failed')
  } else {
    await p.locator('.classicFallback[role=status]').waitFor({ timeout })
    await ready(p,'desert')
  }
  assert(p.log.injected > 0, 'fault never triggered for '+file)
  const f = await consent(p)
  await f.state(1)
  await p.locator('.watch[data-film-playing]').waitFor()
  blocked = false
  if (guest) {
    await retry.press('Enter')
    await ready(p,'classic')
    assert.equal(await p.evaluate(() => window.__classic.views.length),1,'remounted on guest retry')
  } else await switchTo(p,'classic')
  assert(p.log.paths.filter(path => path === '/'+target).length > p.log.injected)
  assert.equal(await retry.count(),0)
  await f.same()
  await sameContext(p)
  await clean(p)
}

async function late() {
  let resume, entered
  const pending = new Promise(resolve => { resume = resolve })
  const base = logical('base.bin')
  const p = await setup({ deviceScaleFactor: .5, fault: async (_,name) => {
    if (name === base) {
      entered = true
      await pending
    }
    return false
  } })
  try {
    await load(p,watch+'?cinema#drive-in')
    await ready(p,'classic',false)
    for (let n=0; !entered && n<300; n++) await p.waitForTimeout(100)
    assert(entered, 'expected a delayed base request before switching')
    await switchTo(p,'desert')
    const finished = p.waitForEvent('requestfinished', r => new URL(r.url()).pathname === '/'+base)
    resume()
    await finished
    await p.waitForLoadState('networkidle')
    await sameContext(p)
    assert(await p.evaluate(() => window.__classic.views.every(v => v.disposed)
      && window.__classic.casts.every(c => c.disposed)))
    assert.equal(await p.locator('.classicHost').count(),0)
    await clean(p)
  } finally { resume() }
}

async function visuals() {
  const p = await setup()
  await start(p,true)
  await button(p,'Video Flow').click()
  await seat(p,'F')
  const capture = async name => {
    const n = await p.evaluate(() => window.__classic.room.frames)
    await wait(p, start => window.__classic.room.frames > start + 2, n)
    await shot(p,name)
  }
  await capture('rear')
  // Engine inspection only. No attached player or new public camera control.
  await p.evaluate(() => window.__classic.room.go('walkway',true))
  await wait(p, () => window.__classic.room.sitting === -1)
  await capture('creatures')
  await clean(p)
}

async function controls() {
  const p = await setup({ deviceScaleFactor: .5 })
  await start(p)
  await button(p,'View').click()
  await dock(p,'View', async panel => {
    const styles = panel.getByLabel('House style')
    assert.deepEqual(await styles.locator('option').evaluateAll(nodes => nodes.map(n => n.value)),
      ['classic','midnight','emerald','plum'])
    await styles.selectOption('plum')
    await wait(p, () => window.__classic.room.themeName === 'plum')
    await button(panel,'Center').press('Enter')
  })
  await dock(p,'Seats', async panel => {
    const popcorn = button(panel,'Popcorn and drinks'), guests = button(panel,'Automatic audience')
    await popcorn.press('Enter')
    await wait(p, () => !window.__classic.guests.settings.snacks)
    await guests.press('Enter')
    await wait(p, () => !window.__classic.guests.root.visible)
    assert(await popcorn.isDisabled())
    await guests.press('Enter')
    await wait(p, () => window.__classic.guests.root.visible)
    await popcorn.press('Enter')
    await wait(p, () => window.__classic.guests.settings.snacks)
  })
  await dock(p,'Settings',async panel => {
    await button(panel,'Still').press('Enter')
    await wait(p, () => !window.__classic.guests.settings.lively && !window.__classic.guests.settings.auto
      && window.__classic.views.at(-1).calm)
    await button(panel,'Still').press('Enter')
    await wait(p, () => window.__classic.guests.settings.lively && window.__classic.guests.settings.auto)
  })
  const f = await consent(p)
  await f.state(1)
  await wait(p, () => window.__classic.room.lampsName === 'film')
  const stopped = async () => {
    await wait(p, () => !window.__classic.views.at(-1).running)
    const count = await p.evaluate(() => window.__classic.room.frames)
    await p.waitForTimeout(500)
    assert.equal(await p.evaluate(() => window.__classic.room.frames),count)
    return count
  }
  const resumed = count => wait(p, n => window.__classic.views.at(-1).running && window.__classic.room.frames > n,count)
  await p.mouse.move(14,14)
  await button(p,'Enlarge video').press('Enter')
  const wide = await stopped()
  await f.same()
  await button(p,'Restore video').press('Enter')
  await resumed(wide)
  await p.evaluate(() => {
    Object.defineProperty(document,'hidden',{value:true,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const hidden = await stopped()
  await p.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await resumed(hidden)
  await f.same()
  const mark = p.log.paths.length
  await dock(p,'Settings',async panel => panel.getByLabel('Graphics quality').selectOption('ECO'))
  await p.locator('.classicHost[data-quality="eco"]').waitFor()
  await ready(p,'classic')
  assert(await p.evaluate(() => window.__classic.casts.at(-1).lite && window.__classic.casts.at(-1).initial === 24))
  const details = Object.entries(manifest()).filter(([k]) => k.startsWith('detail/')).map(([,v]) => '/'+v.filename)
  assert(details.length && !p.log.paths.slice(mark).some(path => details.includes(path)))
  await sameContext(p)
  await f.same()
  await clean(p)
}

// Independent homogeneous projection. The DOM's computed matrix is rounded,
// so replay it against both the Chrome quad and the camera observations.
function checkQuad(sample) {
  const { layout, expected, actual } = sample
  const screen = layout.find(s => s.node === 'asi-screen')
  const frame = layout.find(s => s.node === 'IFRAME')
  const picture = layout.find(s => s.node === 'player')
  const m = picture.transform.match(/^matrix3d\((.*)\)$/)[1].split(',').map(Number)
  assert(m.length === 16 && m.every(Number.isFinite))
  assert.equal(picture.cssWidth,frame.cssWidth)
  assert.equal(picture.cssHeight,frame.cssHeight)
  const w = parseFloat(frame.cssWidth), h = parseFloat(frame.cssHeight)
  const distances = [[0,0],[w,0],[w,h],[0,h]].map(([x,y],i) => {
    const z = x*m[3]+y*m[7]+m[15]
    assert(z>0)
    const px = screen.x + (x*m[0]+y*m[4]+m[12])/z
    const py = screen.y + (x*m[1]+y*m[5]+m[13])/z
    const [a,b] = actual[i], [u,v] = expected[i]
    assert(Math.max(Math.hypot(px-a,py-b),Math.hypot(px-u,py-v),Math.hypot(a-u,b-v)) <= 2,
      'Incorrect corner '+i+' in '+sample.label)
    return Math.hypot(a-u,b-v)
  })
  return Math.max(...distances)
}
function offline() {
  const states = []
  let inserted
  const document = { createElement:()=>({}), getElementById:()=>({replaceWith:el=>{inserted=el}}) }
  const window = { onYouTubeIframeAPIReady() {
    new window.YT.Player('frame',{ videoId:film, events:{
      onReady:()=>states.push('ready'), onStateChange:e=>states.push(e.data) } })
  } }
  runInNewContext(provider,{ window,document })
  assert.equal(inserted.src,embed)
  const f = window.provider
  f.playVideo()
  f.pauseVideo()
  f.emit(0)
  f.loadVideoById('anotherClip')
  assert.equal(f.getVideoData().video_id,'anotherClip')
  assert.deepEqual(states,['ready',1,2,0,1])
  const flat = { label:'fixture', layout:[{node:'asi-screen',x:10,y:15},
    {node:'player',cssWidth:'640px',cssHeight:'360px',transform:'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)'},
    {node:'IFRAME',cssWidth:'640px',cssHeight:'360px'}],
    expected:[[10,15],[650,15],[650,375],[10,375]] }
  flat.actual = structuredClone(flat.expected)
  flat.actual[1][0] += 2
  assert.equal(checkQuad(flat),2)
  flat.actual[1][0] += .01
  assert.throws(()=>checkQuad(flat),/Incorrect corner/)
  console.log('PASS offline player mock and projection threshold. No browser launched.')
  const prior = dir+'/matrix.json'
  if (!existsSync(prior)) return console.log('SKIP retained measurements: no local matrix')
  const { measurements, problems } = JSON.parse(read(prior))
  const labels = [...'ACF'].flatMap(row => sizes.map(([w,h]) => row+'5 '+w+'x'+h))
  assert.deepEqual(measurements.map(s=>s.label).sort(),labels.sort())
  assert.deepEqual(problems,[])
  const worst = Math.max(...measurements.map(checkQuad))
  console.log('PASS replay of saved geometry only: 36 corners, max error',worst,'CSS px')
}

async function roomsync() {
  const p=await setup({width:1440,height:840})
  p.setDefaultTimeout(5000)
  await load(p,'/cinema/?film='+film+'#drive-in')
  await ready(p,'classic')
  const f=await consent(p)
  await f.state(2)
  await p.evaluate(()=>{
    // This stream has no connection to the screen, a tab, audio, or the iframe.
    const c=document.createElement('canvas'), ctx=c.getContext('2d')
    c.width=320;c.height=180
    const stream=c.captureStream(10),track=stream.getVideoTracks()[0]
    const q=window.__classic
    q.track=track
    q.pattern='red'
    const paint=()=>{
      ctx.fillStyle=q.pattern==='center'?'black':q.pattern
      ctx.fillRect(0,0,c.width,c.height)
      if(q.pattern==='center'){
        ctx.fillStyle='white'
        ctx.fillRect(94,66,132,39)
      }
    }
    paint()
    q.timer=setInterval(paint,100)
    Object.defineProperty(window,'CropTarget',{configurable:true,value:{fromElement:async el=>el}})
    const d=navigator.mediaDevices
    d.setCaptureHandleConfig=({handle})=>{q.handle=handle}
    track.getCaptureHandle=()=>({handle:q.handle})
    track.cropTo=async el=>{
      if(!el.matches('.asi-screen .embed'))throw Error('wrong crop')
      q.cropped=true
    }
    d.getDisplayMedia=async opts=>{
      if(opts.audio || opts.video.displaySurface!=='browser')throw Error('invalid request')
      return stream
    }
  })
  const sync=button(p,'Room sync')
  await button(p,'Rim Lights').press('Enter')
  assert.equal(await button(p,'Rim Lights').getAttribute('aria-pressed'),'false')
  assert.equal(await p.evaluate(()=>window.__classic.room.film.synced),false)
  await sync.press('Enter')
  await p.waitForFunction(()=>window.__classic.cropped && window.__classic.room.film.synced)
  const box=await p.locator(player).boundingBox()
  console.log('Room sync active, player bounds',box)
  const read=async name=>{
    await p.evaluate(pattern=>{window.__classic.pattern=pattern},name)
    await p.waitForTimeout(620)
    const shot=await p.screenshot({path:dir+'/room-'+name+'.png'})
    const {data,info}=await sharp(shot).removeAlpha().raw().toBuffer({resolveWithObject:true})
    function patch(x,y,w,h){
      const rgb=[0,0,0]
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)
        for(let k=0;k<3;k++)rgb[k]+=data[3*(j*info.width+i)+k]
      return rgb.map(v=>Math.round(v/(w*h)*10)/10)
    }
    return {ceiling:patch(470,104,500,91),left:patch(50,340,270,180),right:patch(1120,340,270,180)}
  }
  const red=await read('red'),blue=await read('blue'),black=await read('black'),center=await read('center')
  results.reflections={red,blue,black,center}
  console.log(results.reflections)
  await sync.press('Enter')
  await p.waitForFunction(()=>!window.__classic.room.film.synced && window.__classic.track.readyState==='ended')
  await p.evaluate(()=>clearInterval(window.__classic.timer))
  await f.same(film,2)
  await clean(p)
  assert(box.x>320 && box.x+box.width<1120 && box.y>195)
  for(const key of ['ceiling','left','right']){
    assert(red[key][0]>blue[key][0]+2 && blue[key][2]>red[key][2]+2,'No hue change on '+key)
    assert(black[key][0]+2<red[key][0],'No blackout on '+key)
  }
  assert(center.ceiling[1]>black.ceiling[1]+1,'Middle of picture did not light ceiling')
}

async function lighting() {
  const p = await setup({width:1440,height:840})
  p.setDefaultTimeout(4000)
  await load(p,'/cinema/?film='+film+'#drive-in')
  await ready(p,'classic')
  assert.equal(await p.locator('.player .filmHalo').count(),0)
  const f=await consent(p)
  await f.state(1)
  await p.waitForFunction(()=>Math.abs(window.__classic.room.camera.position.y-3.975)<1e-6,undefined,{timeout:5500})
  const halo=p.locator('.player .filmHalo')
  await halo.waitFor()
  const box=await p.locator(player).boundingBox()
  assert(box.width>1000)
  const inner=p.frames().find(frame=>frame.url()===embed)
  const sample=async (name,color)=>{
    await inner.evaluate(bg=>document.body.style.background=bg,color)
    await p.waitForTimeout(240)
    const shot=await p.screenshot({path:dir+'/lighting-'+name+'.png'})
    const {data,info}=await sharp(shot).removeAlpha().raw().toBuffer({resolveWithObject:true})
    const pixel=(x,y)=> {
      const i=(Math.round(y)*info.width+Math.round(x))*3
      return [...data.subarray(i,i+3)]
    }
    const mid=box.y+box.height*.52
    return [pixel(box.x-12,mid),pixel(box.x+box.width+12,mid),pixel(box.x+60,mid)]
  }
  const split=await sample('split','linear-gradient(90deg,red 48%,blue 52%)')
  const flipped=await sample('flipped','linear-gradient(90deg,blue 48%,red 52%)')
  const black=await sample('black','black')
  const toggle=button(p,'Rim Lights')
  await toggle.press('Enter')
  await halo.waitFor({state:'hidden'})
  const off=await sample('off','red')
  await toggle.press('Enter')
  await halo.waitFor()
  await f.same()
  results.light={split,flipped,black,off}
  console.log(results.light)
  const red=rgb=>rgb[0]-rgb[2],blue=rgb=>-red(rgb)
  assert(red(split[0])>red(flipped[0])+40 && blue(split[1])>blue(flipped[1])+40)
  assert(Math.abs(red(black[0])-red(black[1]))<45)
  assert(red(split[0])>red(off[0])+20)
  assert(red(split[2])>230 && blue(flipped[2])>230)
  await f.state(2)
  await p.waitForFunction(()=>Math.abs(window.__classic.room.camera.position.z-1.3)<1e-6,undefined,{timeout:4500})
  await halo.waitFor()
  await f.same(film,2)
  await clean(p)
}

async function flowreturn() {
  const p = await setup({width:1440,height:840})
  p.setDefaultTimeout(4500)
  const path='/cinema/?film='+film+'#drive-in'
  await load(p,path)
  await ready(p,'classic')
  const layout=async () => {
    await p.locator('.asi-screen .player[style*="matrix3d"]').waitFor()
    const info=await p.evaluate(()=>{
      const canvas=document.querySelector('.classicHost canvas')
      const picture=document.querySelector('.asi-screen .player').getBoundingClientRect()
      const dock=document.querySelector('.asi-dock')
      return {bottom:canvas.getBoundingClientRect().bottom,height:innerHeight,
        clear:picture.bottom<=dock.getBoundingClientRect().top+1,
        transparent:getComputedStyle(dock).backgroundColor,room:document.elementFromPoint(32,400)===canvas}
    })
    console.log(info)
    assert.equal(info.bottom,info.height)
    assert.equal(info.transparent,'rgba(0, 0, 0, 0)')
    assert(info.clear && info.room)
  }
  const back=async () => {
    await p.mouse.dblclick(32,400)
    await p.waitForURL(origin+'/cinema/')
    await button(p,'List').waitFor()
    await p.waitForFunction(()=>[...document.querySelectorAll('.filmPass')].some(el=>
      getComputedStyle(el).visibility==='visible' && el.getBoundingClientRect().width>0))
    assert.equal(await p.locator('.asi-screen .player,iframe').count(),0)
    assert.equal(await p.locator('.asi-cinema').getAttribute('data-venue'),'classic')
  }
  await layout()
  await p.mouse.move(32,400)
  await p.mouse.down()
  await p.mouse.move(120,370,{steps:4})
  await p.mouse.up()
  assert.equal(p.url(),origin+path)
  await button(p,'Center on video').dblclick()
  assert.equal(p.url(),origin+path)
  await button(p,'Load YouTube').waitFor()
  await back()
  assert.deepEqual(p.log.external,[])
  await button(p,'List').click()
  await p.getByRole('region',{name:'Film list'}).getByRole('button',{name:/FIDELITY/}).click()
  const f=await consent(p)
  await f.state(1)
  await p.waitForFunction(()=>Math.abs(window.__classic.room.camera.position.y-3.975)<1e-6)
  await f.same()
  await layout()
  const cdp=await p.context().newCDPSession(p)
  await compare(p,cdp,'full-height room',results.returnAlignment=[])
  assert(Math.max(...results.returnAlignment[0].offsets)<2)
  await back()
  await clean(p)
  await p.close()

  const wide=await setup({width:1920,height:940})
  wide.setDefaultTimeout(4500)
  await load(wide,path.replace('?film=', '?by=runtime&film='))
  await ready(wide,'classic')
  const paused=await consent(wide)
  await paused.state(1)
  await wide.locator('.watch[data-film-playing]').waitFor()
  await paused.state(2)
  await wide.locator('.watch:not([data-film-playing])').waitFor()
  await wide.mouse.dblclick(32,400)
  await wide.waitForURL(origin+'/cinema/')
  await button(wide,'List').waitFor()
  assert.equal(await wide.locator('iframe').count(),0)
  await clean(wide)
}

async function share() {
  const p = await setup()
  await p.addInitScript(() => sessionStorage.setItem('asi:venue','classic'))
  await load(p,'/')
  await ready(p,'classic')
  assert.equal(p.url(),origin+'/cinema/')
  const copied=p.url()
  await clean(p)
  await p.close()
  const fresh = await setup()
  await load(fresh,new URL(copied).pathname)
  await ready(fresh,'classic')
  assert.equal(fresh.url(),copied)
  assert.equal(await fresh.locator('a.brand').getAttribute('href'),'/cinema/')
  assert(!fresh.log.paths.includes('/scene.js'))
  assert.deepEqual(fresh.log.external,[])
  await fresh.evaluate(() => history.pushState(null, '', '/'))
  await fresh.evaluate(() => dispatchEvent(new PopStateEvent('popstate')))
  await fresh.waitForURL(copied, {timeout:3000})
  assert.equal(fresh.url(),copied)
  await clean(fresh)
}

async function camera() {
  const p = await setup({width:1440,height:840})
  p.setDefaultTimeout(4000)
  await load(p,'/cinema/')
  await ready(p,'classic')
  const pose=()=>p.evaluate(()=>{
    const {rotation:r,position:eye,fov}=window.__classic.room.camera
    const box=document.querySelector('.asi-screen .player')?.getBoundingClientRect()
    return {yaw:r.y,pitch:r.x,z:eye.z,fov,width:box?.width,height:box?.height}
  })
  const settle=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))))
  const cards=()=>p.evaluate(()=>Array.from(document.querySelectorAll('.filmPass'),el=>{
    const box=el.getBoundingClientRect()
    return {visible:getComputedStyle(el).visibility==='visible',x:box.x+box.width/2,y:box.y+box.height/2}
  }))
  const drag=async (dx,dy)=>{
    const start=await p.evaluate(({dx,dy})=>{
      const c=document.querySelector('.classicHost canvas')
      for(let y=670;y>130;y-=24) for(let x=28;x<1410;x+=16)
        if(x+dx<1430 && y+dy>90 && document.elementFromPoint(x,y)===c)return {x,y}
    },{dx,dy})
    assert(start,'No free canvas for drag')
    await p.mouse.move(start.x,start.y)
    await p.mouse.down()
    // Give Chrome a move on the curtain to establish pointer capture before
    // crossing both embedded frames. A single 200px jump goes to YouTube.
    await p.mouse.move(start.x+Math.sign(dx)*4,start.y+Math.sign(dy)*2)
    await p.mouse.move(start.x+dx,start.y+dy,{steps:Math.ceil(Math.hypot(dx,dy)/32)})
    await p.mouse.up()
    await settle()
  }
  await button(p,'Pause').click()
  await settle()
  const a=await cards(), initial=await pose()
  await p.screenshot({path:dir+'/front-cards.jpg'})
  await drag(60,-55)
  const b=await cards(), turned=await pose()
  const shifts=a.map((c,i)=>c.visible&&b[i].visible?Math.hypot(c.x-b[i].x,c.y-b[i].y):0)
  results.browse={initial,turned,shifts}
  await button(p,'Center view').press('Enter')
  await settle()
  const c=await cards()
  results.browse.returned=c.every((v,i)=>!a[i].visible||(v.visible&&Math.hypot(v.x-a[i].x,v.y-a[i].y)<1))
  console.log('browse',results.browse)
  await button(p,'List').click()
  await p.getByRole('region',{name:'Film list'}).getByRole('button',{name:/FIDELITY/}).click()
  const f=await consent(p)
  await f.state(1)
  await p.locator('.watch[data-film-playing]').waitFor()
  await settle()
  const waitForEye=async close=>{
    await p.waitForFunction(close=>{
      const c=window.__classic.room
      return close ? Math.abs(c.camera.position.y-3.975)<1e-6 && Math.abs(c.camera.rotation.x)<1e-5
        : Math.abs(c.camera.position.z-(c.places[c.sitting].z-.3))<1e-6
    },close,{timeout:4600})
    await settle()
  }
  await waitForEye(true)
  const front=await pose()
  await f.state(3)
  await p.waitForTimeout(300)
  const buffering=await pose()
  await f.state(2)
  await waitForEye(false)
  const paused=await pose()
  await f.same(film,2)
  await p.screenshot({path:dir+'/paused-seat.jpg'})
  await f.state(1)
  await waitForEye(true)
  const resumed=await pose()
  await p.screenshot({path:dir+'/playing-close.jpg'})
  results.film={front,buffering,paused,resumed}
  await drag(1013,-25)
  await waitForEye(false)
  const back=await pose()
  const docked=await p.locator('.asi-screen .player').evaluate(el=>{
    const r=el.getBoundingClientRect()
    return {active:el.hasAttribute('data-corner'),width:r.width,height:r.height,shown:r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}
  })
  await p.screenshot({path:dir+'/look-back.jpg'})
  await f.same()
  await button(p,'Center on video').click()
  await waitForEye(true)
  const centered=await pose()
  await f.same()
  results.film={front,buffering,paused,resumed,back,docked,centered,url:p.url()}
  console.log('watch',results.film)
  await p.screenshot({path:dir+'/recenter.jpg'})
  assert.equal(await p.locator('.player[data-corner]').count(),0)
  await button(p,'Return to stream').press('Enter')
  await settle()
  assert.equal(new URL(p.url()).pathname,'/cinema/')
  assert.equal(new URL(p.url()).search,'')
  assert(turned.pitch>initial.pitch && shifts.filter(d=>d>25).length>=2 && results.browse.returned)
  assert(Math.abs(back.yaw-front.yaw)>3 && back.pitch>front.pitch)
  assert(front.z<paused.z && front.width>1.8*paused.width)
  assert.equal(back.z,paused.z)
  for(const sample of [front,buffering,resumed,back,centered])assert.equal(sample.fov,paused.fov)
  for(const sample of [buffering,resumed,centered])assert(Math.abs(front.width-sample.width)<1)
  assert(docked.active && docked.shown && docked.height>=200)
  assert(Math.abs(front.pitch-centered.pitch)+Math.abs(front.yaw-centered.yaw)<.001)
  assert(results.film.url.includes('/cinema/?film='+film))
  await clean(p)
}

const cases = { flowreturn, roomsync, lighting, share, camera, lite, fixture, matrix, panels, playback, switches, return:()=>switches(2), routes, late, visuals, controls,
  room: () => recovery('classic.js'), light: () => recovery('light.bin'),
  guests: () => recovery('guests.js'), base: () => recovery('base.bin') }
async function runCase(k) {
  assert(Object.hasOwn(cases,k), 'Choose from ' + Object.keys(cases))
  results.budget = requireBudget()
  const {chromium} = await import('playwright-core')
  sharp = (await import('sharp')).default
  sharp.concurrency(1)
  await mkdir(dir,{recursive:true})
  browser = await chromium.launch({ channel:'chrome', headless:true, args:[
    '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio',
    '--disable-speech-synthesis-api','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  try {
    results.browser = browser.version()
    results.tests = {}
    console.log('RUN',k)
    try {
      await cases[k]()
      results.tests[k] = 'pass'
      console.log('PASS', k)
    } catch (e) {
      process.exitCode = 1
      const pages = browser.contexts().flatMap(c => c.pages())
      const errors = pages.flatMap(p => p.log?.errors ?? [])
      console.error('FAIL',k,e.message, errors.slice(0,5))
      results.tests[k] = { failure:e.stack, errors }
      for (const p of pages) await shot(p, 'failure-'+k).catch(()=>{})
    } finally {
      for (const c of browser.contexts()) await c.close()
      await writeFile(dir+'/results-'+k+'.json', JSON.stringify(results,null,2)+'\n')
    }
  } finally { await browser.close() }
}
if (only.length) await runCase(only[0].slice(7))
else offline()

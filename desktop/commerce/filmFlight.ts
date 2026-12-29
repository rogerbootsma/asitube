import { classicViews, projectAisle } from './classicFlight'
import { cardAttention } from '../cinema/avatars/cardAttention'
import { flightPhase } from './flightClock'
// One continuous path per film. A phase of 1 is just beyond the windshield,
// not the end of the animation. Recycle only at 2, after the rear fade.
const clamp = (x: number) => Math.min(1, Math.max(0, x))
function smooth(x: number) {
  const t = clamp(x)
  return t*t*(3-2*t)
}

export function projectFlight(slot: number, phase: number, hold: number,
  w: number, h: number, wing: number, top: number, yaw: number, pitch: number, zoom=1, rows=.71*h-top) {
  const lane = slot % 4
  const side = lane % 2 ? 1 : -1
  const focal = h * zoom * Math.sqrt(3) / 2
  const frame = w/2 - wing
  const t = Math.min(phase, 1)
  const rear = phase - t
  // Start under the movie. Continue in angle space once alongside the car
  // so a nearby card never races through a sideways field of view.
  const lateral = frame + wing*(-.15 + 1.25*t - .4*t*t + .7*t**6)
  const start = Math.atan2(lateral,focal)
  // Cubic Hermite arc with matching angular velocity at the join.
  const rate = 4.65*wing*focal/(lateral*lateral+focal*focal)
  const angle = start + (Math.PI-.28-start)*smooth(rear) +
    rear*(1-rear)*(rate*(1-rear)-.36*rear)
  const bearing = yaw + side*angle
  const forward = Math.cos(bearing)
  const row = [.24,.27,.72,.76][lane]
  const elevation = (h/2-top-rows*row)/focal
  const up = elevation*Math.cos(Math.atan2(frame+wing*.5,focal)) +
    .018*Math.sin(phase*Math.PI*2 + lane)
  const sin = Math.sin(pitch), cos = Math.cos(pitch)
  const z = forward*cos + up*sin
  const fade = smooth(phase/.075)*smooth((2-phase)/.16)
  if (z <= .1 || !fade) return null
  const x = w/2 + focal*Math.sin(bearing)/z
  const y = h/2 + focal*(forward*sin - up*cos)/z
  const base = Math.min(.92*wing, .41*h)
  const speedScale = .36 + .87*smooth(phase/1.35) - .74*smooth((phase-1.35)/.65)
  const scale = speedScale / Math.max(.85,z)
  const size = base * (scale + hold*(Math.max(1.05,scale*1.08)-scale))
  if (x < -size*.65 || x > w+size*.65 || y < -size*.4 || y > h+size*.4) return null
  // Keep the actions accessible at the viewport edge. Only draw inward
  // into a wing when looking straight ahead, never pin a card to the camera.
  const centered = 1-smooth(Math.abs(yaw)/.42)
  const target = w/2 + side*(frame + wing/2)
  const inside = Math.min(w-size/2-3, Math.max(size/2+3,x))
  const cx = x + hold*(inside + centered*(target-inside) - x)
  // Keep the poster readable as it draws alongside. Ease the perspective
  // from the approaching card to a nearly camera-facing billboard.
  const approach = 1 - smooth((phase - .58) / .55)
  const turn = -(.05 + .22*approach)*Math.atan2(x-w/2,focal)*(1-hold)
  const tilt = (.04 + .14*approach)*Math.atan2(y-h/2,focal)*(1-hold)
  return {x:cx,y,scale:size/base,turn,tilt,fade,focal}
}

export function animateFlights(nav: HTMLElement) {
  const camera = nav.closest<HTMLElement>('#root')!.dataset
  const stage = nav.parentElement!
  const venue = stage.closest<HTMLElement>('.asi-cinema')
  const screen = stage.querySelector<HTMLElement>('.asi-screen')!
  const cards = Array.from(nav.querySelectorAll<HTMLElement>('.filmPass'), tile => ({
    tile, slot:Number(tile.dataset.pass), css:getComputedStyle(tile),
    target:{key:'',x:0,y:0,secondsLeft:0}, last:0, hold:0,
  }))
  const navStyle = getComputedStyle(nav)
  let raf = 0, last = 0, wing = 0, top = 0, rows = 0
  let hidden = false, look = 0
  let w = 0, h = 0, movieWidth = 0, movieTop = 0, movieHeight = 0
  function measure() {
    w=nav.clientWidth
    h=nav.clientHeight
    movieWidth=screen.offsetWidth
    movieTop=screen.offsetTop
    movieHeight=screen.offsetHeight
  }
  const resize = new ResizeObserver(measure)
  resize.observe(nav)
  resize.observe(screen)
  measure()
  function draw(now:number) {
    raf = requestAnimationFrame(draw)
    cardAttention.passing.length = 0
    cardAttention.target = undefined
    if (!w || !h || document.hidden || nav.dataset.off==='true') return
    // Asking for a style makes the browser finish it first. While shown, ask now and then.
    if (hidden || !look--) { look = 8; hidden = navStyle.visibility==='hidden' }
    if (hidden) return
    const browse = nav.dataset.browse === 'true'
    // Orbital Station draws the cards and projects their hit areas in its own camera pass.
    if (venue?.dataset.venue === 'station') return
    const home = browse || !movieWidth
    const rate = wing ? 1 - Math.exp(-Math.max(0,now-last)/135) : 1
    last = now
    // Open space for the screen without resetting any card's position along its path.
    const blend = (from:number,to:number) => Math.abs(to-from)<.15 ? to : from + (to-from)*rate
    const previous = wing
    const classic = venue?.dataset.venue === 'classic'
    const projection = classic && classicViews.get(stage)
    wing = blend(wing,home ? w*.355 : classic ? w*.2 : (w-movieWidth)/2)
    top = blend(top,home ? 72 : movieTop)
    rows = blend(rows,home ? .615*h-72 : movieHeight)
    const yaw=Number(camera.filmYaw || 0), pitch=Number(camera.filmPitch || 0)
    const zoom=Number(camera.filmZoom || 1)
    // Read the clocks together before writing transforms. Rotation uses the cabin lens.
    const positions = cards.map(c=>{
      const phase = flightPhase(c.tile,c.css)
      // Only a card in use can be held or still be easing back.
      if (c.hold || c.tile.matches(':hover,:focus-within,:has([data-dragging=true])')) c.hold = Number(c.css.getPropertyValue('--hold'))
      const hold = c.hold
      if (c.last > 0 && c.last < .72 && phase >= .72) cardAttention.passingSide = c.slot%2 ? 1 : -1
      c.last = phase
      // Browse already shows a large center preview. Hold its source at its
      // current depth. Only playback needs to enlarge a card in the side aisle.
      const pose = classic
        ? projection ? projectAisle(projection,c.slot,phase,w,h,Math.min(.92*wing, .41*innerHeight)) : null
        : projectFlight(c.slot,phase,browse ? 0 : hold,w,h,wing,top,yaw,pitch,zoom,rows)
      if (pose && browse && phase < 1 && pose.fade>.3) {
        const target = c.target
        target.key = c.tile.dataset.video!
        target.x = Math.max(-1,Math.min(1,(pose.x/w-.45)*2.25))
        target.y = Math.max(-1,Math.min(1,(.46-pose.y/h)*3.2))
        target.secondsLeft = (1-phase)*25
        if (hold>.2) cardAttention.target = target
        else cardAttention.passing.push(target)
      }
      return pose
    })
    if (previous!==wing) nav.style.setProperty('--margin-width',wing+'px')
    cards.forEach(({tile},i)=>{
      const p=positions[i]
      if (!p) {
        if (tile.style.visibility!=='hidden') tile.style.visibility='hidden'
        return
      }
      tile.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%) '+
        'perspective('+p.focal+'px) rotateY('+p.turn+'rad) rotateX('+p.tilt+'rad) scale('+p.scale+')'
      tile.style.opacity=String(p.fade)
      tile.style.visibility='visible'
    })
  }
  draw(performance.now())
  return ()=>{
    resize.disconnect()
    cancelAnimationFrame(raf)
    cardAttention.passing.length=0
    cardAttention.target=undefined
    cardAttention.passingSide=undefined
  }
}

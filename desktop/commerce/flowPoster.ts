import type { FlowLane } from '../../contracts/flow'
import type { Film } from '../../contracts/types'

// Local review can supply a display credit alongside the unchanged public Film.
export function filmCredit(film: Film) {
  const name = 'channel_title' in film ? film.channel_title : undefined
  return (typeof name === 'string' && name.trim()) || film.studio_slug
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null

export const inks = ['#9af6de', '#ffac89', '#bcacff', '#7acaff', '#ff97c3', '#f6d884']
const skies = ['#124753', '#893b50', '#39348b', '#193d80', '#7b2965', '#93442a']

export function artSeed(key: string) {
  let n = 2166136261
  for (const c of key) n = Math.imul(n ^ c.charCodeAt(0), 16777619)
  return n >>> 0
}

// The uploader puts the episode number at different ends of the title.
export function kalthraxEpisode(title: string) {
  return /Legend of Kalthrax/i.test(title) ? Number(title.match(/\bEp(?:isode)?\s+(\d+)/i)?.[1]) || 0 : 0
}

// Short display excerpt only. Details, accessibility labels and the player
// keep the complete uploader title and original channel.
export function marquee(title: string) {
  const episode = kalthraxEpisode(title)
  if (episode) return 'Legend of Kalthrax · Ep ' + episode
  const clean = title
    .replace(/^\[[^\]]+\]\s*/u, '')
    .replace(/\s+/gu, ' ')
    .trim()
  const [first, second] = clean.split(/\s*\|\s*/u)
  const line = /^AI Short Film$/i.test(first) && second ? second : first
  return (
    line
      .split(
        /\s(?:–|—|-)\s(?:AI |Full AI |A Short Film|Dark Fantasy AI |Higgsfield |India’s Best AI )|\s\[(?:VEO |HAILUO )/iu,
      )[0]
      .trim() || title
  )
}

// Locally drawn title art. No provider previews, images, fonts or remote metadata.
export function poster(lane: FlowLane, index: number, large: boolean, cinema = false, artOnly = false) {
  const film = lane.films[index]
  let seed = artSeed(film.video_key)
  const tint = seed % inks.length
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const canvas = document.createElement('canvas')
  canvas.width = cinema ? 1120 : large ? 896 : 448
  canvas.height = (canvas.width * 9) / 16
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / 896, canvas.width / 896)
  ctx.beginPath()
  ctx.roundRect(2, 2, 892, 500, 30)
  ctx.clip()
  const art =
    cinema &&
    (film as Film & { illustration?: { sheet: HTMLImageElement; row: number; col: number } })
      .illustration
  if (art && art.sheet.naturalWidth) {
    const { sheet, row, col } = art
    const w = sheet.naturalWidth / 3,
      h = sheet.naturalHeight / 6
    ctx.fillStyle = '#040816'
    ctx.fillRect(0, 0, 896, 504)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(sheet, col * w + 4, row * h + 4, w - 8, h - 8, 0, 0, 896, 446)
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, 380)
    sky.addColorStop(0, '#090e27')
    sky.addColorStop(0.52, skies[tint])
    sky.addColorStop(0.94, inks[tint])
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 896, 504)
    ctx.fillStyle = '#ffffffaa'
    for (let i = 0; i < 200; i++) ctx.fillRect(random() * 896, random() * 245, random() * 3, 1.8)
    const sx = 520 + random() * 200,
      sy = 135 + random() * 65,
      r = 65 + random() * 60
    const aura = ctx.createRadialGradient(sx, sy, r * 0.7, sx, sy, r * 2.15)
    aura.addColorStop(0, inks[tint] + 'dc')
    aura.addColorStop(1, inks[tint] + '00')
    ctx.fillStyle = aura
    ctx.fillRect(0, 0, 896, 504)
    ctx.fillStyle = ['#fff6de', '#ffce7e', '#ddcbff', '#bbe9ff', '#ff9fbb', '#ffdb76'][tint]
    ctx.beginPath()
    ctx.arc(sx, sy, tint === 3 ? 36 : r, 0, 2 * Math.PI)
    ctx.fill()
    if (tint === 5) {
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = i === 2 ? '#fffd' : '#fff6'
        ctx.lineWidth = i === 2 ? 3 : 1
        ctx.beginPath()
        ctx.ellipse(sx, sy, r * (2 + i * 0.075), r * (0.2 + i * 0.018), -0.28, 0, Math.PI * 2)
        ctx.stroke()
      }
    } else if (tint === 0) {
      ctx.fillStyle = '#ffd6bc'
      ctx.beginPath()
      ctx.arc(sx - r * 1.6, sy - 30, r * 0.33, 0, 2 * Math.PI)
      ctx.fill()
    } else if (tint === 3) {
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = '#67fed603'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        for (let x = 0; x <= 900; x += 8)
          ctx.lineTo(x, 85 + 70 * Math.sin(x / 118) + 35 * Math.sin(x / 54) + i)
        ctx.lineTo(900, 0)
        ctx.fill()
      }
    } else {
      ctx.fillStyle = skies[tint]
      for (let i = 0; i < 10; i++) ctx.fillRect(sx - r, sy + (i * r) / 10, r * 2, 1 + i * 0.7)
    }
    if (tint === 4) {
      // Neon city. Antennas and lit windows vary independently across the skyline.
      for (let j = 0; j < 3; j++) {
        for (let x = -15; x < 896;) {
          const w = 24 + Math.floor(random() * 58),
            y = 100 + random() * 157 + j * 53
          ctx.fillStyle = ['#27184299', '#14132bea', '#090e20'][j]
          ctx.fillRect(x, y, w, 504)
          ctx.fillRect(x + w * 0.6, y - random() * 70, 3, 70)
          ctx.fillStyle = j === 1 ? '#ff80becc' : '#87ddffaa'
          for (let u = x + 6; u < x + w - 5; u += 10)
            for (let v = y + 9; v < 400; v += 11) if (random() > 0.56) ctx.fillRect(u, v, 4, 5)
          x += w + random() * 7
        }
      }
    } else if (tint === 1) {
      // Striped sunset, sea glints and a late sail.
      ctx.fillStyle = '#481c47'
      ctx.fillRect(0, 231, 896, 280)
      for (let i = 0; i < 350; i++) {
        const y = random() * 182
        ctx.fillStyle = i % 3 ? '#ff798966' : '#ffe6adbc'
        ctx.fillRect(sx + (random() - 0.5) * (145 + y), 232 + y, random() * 45, 2)
      }
      const mast = 200 + random() * 230
      ctx.fillStyle = '#0a1125'
      ctx.beginPath()
      ctx.moveTo(mast, 103)
      ctx.lineTo(mast, 270)
      ctx.lineTo(mast - 85, 270)
      ctx.closePath()
      ctx.moveTo(mast + 6, 133)
      ctx.lineTo(mast + 69, 270)
      ctx.lineTo(mast + 6, 270)
      ctx.fill()
      ctx.fillRect(mast - 94, 275, 177, 12)
    } else if (tint === 2) {
      // A bridge between distant cliffs.
      ctx.fillStyle = '#151437'
      ctx.fillRect(0, 196, 896, 14)
      for (const x of [165, 695]) {
        ctx.fillRect(x, 88, 17, 245)
        ctx.fillRect(x - 95, 255, 212, 190)
        for (let k = -15; k <= 15; k++) {
          ctx.strokeStyle = '#121632'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(x + 8, 95)
          ctx.lineTo(x + k * 18, 197)
          ctx.stroke()
        }
      }
    } else
      for (let j = 0; j < 5; j++) {
        const phase = random() * 9
        ctx.beginPath()
        ctx.moveTo(0, 504)
        for (let x = 0; x <= 900; x += 5) {
          const h =
            65 * Math.sin(phase + x / 144) +
            22 * Math.cos(x / 53 + phase) +
            11 * Math.sin(x / 22) +
            random() * 9
          ctx.lineTo(x, 233 + j * 36 + (tint === 0 ? h * 1.46 : tint === 3 ? h * 0.55 : h))
        }
        ctx.lineTo(900, 504)
        ctx.fillStyle = ['#161c4266', '#121b3ca6', '#0e1330c7', '#090f25', '#060c19'][j]
        ctx.fill()
      }
    if (cinema) {
      // Independent lighting, grain and horizon details keep recurring motifs distinct.
      const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 290)
      glow.addColorStop(0, '#fff8df75')
      glow.addColorStop(1, '#ff8b6a00')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, 896, 504)
      if (tint === 0 || tint === 3 || tint === 5) {
        ctx.fillStyle = '#060b17'
        const x = 60 + random() * 260
        for (let j = 0; j < 3; j++) {
          const w = 9 + random() * 22,
            y = 85 + random() * 90
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + w * 0.6, y - 5)
          ctx.lineTo(x + w, y - 2)
          ctx.lineTo(x + w * 0.55, y)
          ctx.lineTo(x + w * 0.25, y + 7)
          ctx.fill()
          ctx.translate(42, 0)
        }
        ctx.translate(-126, 0)
      }
      ctx.globalCompositeOperation = 'color'
      ctx.fillStyle = 'hsl(' + ((artSeed(film.video_key) >>> 7) % 360) + ' 82% 55% / 42%)'
      ctx.fillRect(0, 0, 896, 504)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#ffffff25'
      for (let i = 0; i < 6000; i++) ctx.fillRect(random() * 896, random() * 400, 1.3, 1)
    }
  }
  if(artOnly)return canvas
  const shade = ctx.createLinearGradient(0, cinema ? 193 : 188, 0, 440)
  shade.addColorStop(0, '#05091900')
  shade.addColorStop(0.52, art ? '#03071383' : '#050919bd')
  shade.addColorStop(1, '#040816fa')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 896, 504)
  const top = ctx.createLinearGradient(0, 0, 0, 120)
  top.addColorStop(0, '#040816df')
  top.addColorStop(1, '#04081600')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, 896, 120)
  function fit(value: string, width: number) {
    if (ctx.measureText(value).width <= width) return value
    // Break only between whole glyph clusters, including joined emoji and accents.
    const chars = graphemes
      ? Array.from(graphemes.segment(value), (part) => part.segment)
      : Array.from(value)
    let lo = 0,
      hi = chars.length
    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (ctx.measureText(chars.slice(0, mid).join('') + '…').width <= width) lo = mid
      else hi = mid
    }
    return chars.slice(0, lo).join('').trimEnd() + '…'
  }
  ctx.fillStyle = inks[tint]
  ctx.font = 'bold 30px system-ui'
  ctx.fillText(fit(lane.label.toUpperCase(), 622), 48, 63)
  ctx.textAlign = 'right'
  if (!cinema) ctx.fillText(String(index + 1).padStart(2, '0') + ' / ' + lane.films.length, 850, 63)
  else {
    ctx.fillStyle = '#ffffffdf'
    ctx.beginPath()
    ctx.moveTo(816, 35)
    ctx.lineTo(816, 68)
    ctx.lineTo(844, 51)
    ctx.fill()
  }
  ctx.textAlign = 'left'
  ctx.font = cinema ? '750 59px system-ui' : 'bold 57px system-ui'
  ctx.fillStyle = '#ffffff'
  const title = cinema ? marquee(film.title) : film.title
  if (cinema) {
    ctx.shadowColor = '#020512'
    ctx.shadowBlur = 14
    if (ctx.measureText(title).width > 788 && title.length < 32) ctx.font = '750 50px system-ui'
  }
  const first = fit(title, 788)
  if (first === title) ctx.fillText(first, 45, 384)
  else {
    const split = first.lastIndexOf(' ') > 6 ? first.lastIndexOf(' ') : first.length - 1
    ctx.fillText(title.slice(0, split), 45, 324)
    ctx.fillText(fit(title.slice(split).trim(), 788), 45, 384)
  }
  ctx.font = '500 30px system-ui'
  ctx.fillStyle = '#e8eaf8'
  ctx.fillText(fit(filmCredit(film) + (cinema ? '' : '   /   ' + film.genre), 790), 48, 448)
  ctx.shadowBlur = 0
  ctx.strokeStyle = cinema ? '#dceaff88' : inks[tint] + 'ba'
  ctx.lineWidth = cinema ? 3 : 5
  ctx.beginPath()
  ctx.roundRect(2, 2, 892, 500, 30)
  ctx.stroke()
  return canvas
}

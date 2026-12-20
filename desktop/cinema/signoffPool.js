// AsiTube sign-offs. Keep the brand spelling consistent in every suggestion.
export const general = [
  "Watched on AsiTube",
  "Found this on AsiTube",
  "AsiTube brought me here",
  "Caught it on AsiTube",
  "Here from AsiTube",
  "First saw this on AsiTube",
  "Discovered you through AsiTube",
  "Streaming on AsiTube",
  "Tuned in via AsiTube",
  "My latest AsiTube find",
  "Enjoyed this on AsiTube",
  "An AsiTube discovery",
  "From my AsiTube watchlist",
  "AsiTube led me here",
  "Saw your short on AsiTube",
  "Found your channel through AsiTube",
  "Greetings from AsiTube",
  "Tonight’s pick on AsiTube",
  "One more on AsiTube",
  "Watching from AsiTube",
  "Rewatched on AsiTube",
  "An AsiTube favorite",
  "Weekend viewing on AsiTube",
  "My first AsiTube film",
  "Played twice on AsiTube",
  "Late night on AsiTube",
  "From the AsiTube crowd",
  "Found this in AsiTube Flow",
  "Another gem on AsiTube",
  "Cheers from AsiTube"
]

export const aiCompanions = [
  "My AsiTube tiger approves",
  "Two paws up from AsiTube",
  "Watched with the AsiTube owl",
  "My AsiTube seatmate has paws",
  "Tiger riding shotgun on AsiTube",
  "My AsiTube owl stayed awake",
  "Movie buddies on AsiTube",
  "My AsiTube tiger leaned in",
  "Feathered company on AsiTube",
  "My AsiTube buddy picked this",
  "Night owls on AsiTube",
  "My AsiTube copilot has whiskers",
  "AI movie night on AsiTube",
  "My AsiTube seatmate blinked first",
  "My AsiTube owl barely blinked"
]

export const venueAware = {
  cosmic_convertible: [
    "From the AsiTube convertible",
    "Cruising through space on AsiTube",
    "Top down on AsiTube",
    "Backseat viewing on AsiTube",
    "Stargazing from my AsiTube ride"
  ],
  wooden_yacht: [
    "Aboard the AsiTube yacht",
    "Watched at sea on AsiTube",
    "Sunset sailing on AsiTube",
    "From the AsiTube sundeck",
    "Anchored for this on AsiTube"
  ],
  home_in_clouds: [
    "From my AsiTube sky loft",
    "Above the clouds on AsiTube",
    "Window seat in AsiTube skies",
    "AsiTube with a cloud view",
    "Cloud nine on AsiTube"
  ],
  cozy_cabin: [
    "From the AsiTube cabin",
    "Fireside viewing on AsiTube",
    "Midnight in my AsiTube cabin",
    "By the fire on AsiTube",
    "Cozy cabin night on AsiTube"
  ],
  desert_drive_in: [
    "From the AsiTube drive-in",
    "Parked under stars on AsiTube",
    "Desert nights on AsiTube",
    "Windshield view on AsiTube",
    "Retro movie night on AsiTube"
  ],
  iss_cupola: [
    "In orbit on AsiTube",
    "From the AsiTube Cupola",
    "Earth below me on AsiTube",
    "ISS movie night on AsiTube",
    "From the AsiTube orbital lounge"
  ],
  classic_cinema: [
    "Front row at AsiTube",
    "From the AsiTube balcony",
    "Center seat at AsiTube",
    "Matinee at the AsiTube cinema",
    "Back row at AsiTube"
  ],
  roller_coaster: [
    "From the AsiTube coaster",
    "Buckled in on AsiTube",
    "Between drops on AsiTube",
    "Front car on AsiTube",
    "Riding the rails on AsiTube"
  ]
}

export const cinemaExperience = [
  "Still watching on AsiTube",
  "Typing between scenes on AsiTube",
  "From my AsiTube cinema seat",
  "Big screen at AsiTube",
  "Commenting without pausing on AsiTube",
  "Lights down at AsiTube",
  "My AsiTube feature tonight",
  "Popcorn ready at AsiTube",
  "Watched in 3D on AsiTube",
  "From my private AsiTube screening",
  "Credits rolling on AsiTube",
  "No intermission needed on AsiTube",
  "One more scene on AsiTube",
  "Settled in at AsiTube",
  "AsiTube made this feel huge"
]

// Indices are stable within this version. Bump the key if reordering entries.
const storageKey = 'asitube.signoffs.v2.recent'
const catalog = [...general, ...aiCompanions, ...cinemaExperience]
const common = catalog.map((_, i) => i)
const venues = new Map()
for (const id of Object.keys(venueAware)) {
  const start = catalog.length
  catalog.push(...venueAware[id])
  venues.set(id, venueAware[id].map((_, i) => start + i))
}
const bags = new Map()
let memory = []
let memoryOnly = false

function readRecent() {
  if (memoryOnly) return memory
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (Array.isArray(saved)) {
      return saved.filter(i => Number.isInteger(i) && i >= 0 && i < catalog.length).slice(-20)
    }
  } catch { /* Private browsing, disabled storage or a malformed entry. */ }
  return memory
}

function draw(pool, recent) {
  let bag = bags.get(pool)
  if (!bag || !bag.length) {
    bag = pool.slice()
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = bag[i]
      bag[i] = bag[j]
      bag[j] = tmp
    }
    bags.set(pool, bag)
  }
  // A second tab may have drawn this bag's last remaining phrase.
  if (bag.length === 1 && bag[0] === recent[recent.length - 1]) {
    bags.delete(pool)
    return draw(pool, recent)
  }
  // Every entry gets one turn per bag. Defer recent items to later draws.
  let pos = bag.findIndex(i => !recent.includes(i))
  if (pos < 0) {
    // At 50% weighting a five-line venue cannot avoid all 20 recent draws.
    // Vary the order among the oldest candidates to avoid a fixed cycle.
    bag.sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b))
    pos = bag.length >= 4 ? Math.floor(Math.random() * 2) : 0
  }
  return bag.splice(pos, 1)[0]
}

export function nextSignoff(currentVenueId, allowVenueTag = true) {
  const venue = allowVenueTag && venues.get(currentVenueId)
  const recent = readRecent()
  const pool = venue && Math.random() < 0.5 ? venue : common
  const index = draw(pool, recent)
  // Count previews, including shuffles. Nothing here sends a comment.
  memory = [...recent, index].slice(-20)
  try { localStorage.setItem(storageKey, JSON.stringify(memory)) }
  catch { memoryOnly = true }
  return catalog[index]
}

export function buildFinalComment(userText, signoff, isChecked) {
  const body = String(userText == null ? '' : userText).trim()
  if (!body || !isChecked) return body
  const phrase = String(signoff == null ? '' : signoff).replace(/\s+/g, ' ').trim().replace(/^—\s*/, '')
  if (!phrase) return body
  const last = body.slice(body.lastIndexOf('\n') + 1).trim().replace(/^—\s*/, '')
  if (last.toLowerCase() === phrase.toLowerCase()) return body
  return body + '\n— ' + phrase
}

// Every interior style of the car. Colours only: the patterns themselves are
// formulas in shaders/cabin.ts, chosen by the style's name.
export const categories = {
  signature: 'Signature', eras: 'Eras', pastel: 'Pastel', yarn: 'Yarn', living: 'Living', cozy: 'Cozy', comedy: 'Comedy',
} as const
export type Style = {
  name: string
  category: keyof typeof categories
  note: string
  // Leather follows the colour picker when this is set.
  tint?: boolean
  main: number // seats and panels
  second: number // plastics, bolsters or the pattern's other colour
  thread: number
  carpet: number
  paint: number // bodywork
  metal: number // brightwork
  wood: number // tint over the wood grain
  dial: number // instrument lighting
  glow: [number, number] // light tubes, left and right
  power: number // how much the tubes light the cabin, 0 is off
  palette?: number[] // five colours for patterns that use more than two
  shades?: Record<string, Partial<Style>> // colour variants, first is the default
  fur?: number // hair length in metres. Draws the seats in layers.
  charm?: 'dice' | 'tags' | 'crystal' | 'ball' | 'ring'
  swatch: string // CSS for the menu
}
const style = (s: Partial<Style> & Pick<Style, 'name' | 'note' | 'swatch'>): Style => ({
  main: 0xc9bc97, second: 0xa7966f, thread: 0xe9dcc0, carpet: 0x6a4432, paint: 0x722331, metal: 0xf6e9d8,
  wood: 0xffe6ce, dial: 0xffeacd, glow: [0xffa040, 0xffa040], power: 0, category: 'signature', ...s,
})
export const styles: Record<string, Style> = {
  leather: style({
    name: 'Classic leather', note: 'Grained hide with saddle stitching', tint: true,
    swatch: 'linear-gradient(135deg,#e6d5b2,#9c8a66)',
  }),
  quilt: style({
    name: 'Diamond quilt', note: 'Padded diamonds, contrast thread', tint: true, thread: 0xffc27a, charm: 'crystal',
    swatch: 'repeating-linear-gradient(45deg,#0000 0 9px,#ffc27a 9px 10px),repeating-linear-gradient(-45deg,#0000 0 9px,#ffc27a 9px 10px),#5b1520',
  }),
  croc: style({
    name: 'Crocodile', note: 'Glossy scales, gold trim', tint: true, thread: 0xd8a24c, metal: 0xffc56a, wood: 0x8a6a58,
    swatch: 'radial-gradient(circle at 30% 30%,#4c8a6a,#0d2a22 60%)',
  }),
  army: style({
    name: 'Army', note: 'Ripstop camouflage and webbing', main: 0x6b6b45, second: 0x2f3524, thread: 0x9a8f63,
    carpet: 0x2b2c20, paint: 0x4a5136, metal: 0x4b4d44, wood: 0x59603f, dial: 0x9dff8a, charm: 'tags',
    swatch: 'radial-gradient(circle at 25% 35%,#2c3020 22%,#0000 23%),radial-gradient(circle at 70% 65%,#5b4a30 26%,#0000 27%),#76784c',
  }),
  safari: style({
    name: 'Safari', note: 'Tiger stripes over soft hide', main: 0xd98a2e, second: 0x2a1a10, thread: 0xf0c27a,
    carpet: 0x38220f, paint: 0x9a6a24, metal: 0xffcb78, wood: 0xd9a06a,
    swatch: 'repeating-linear-gradient(100deg,#e2953a 0 9px,#1c120a 9px 13px)',
  }),
  seventies: style({
    name: 'Seventies', category: 'eras', note: 'Racing stripes and corduroy',
    palette: [0x692f1a, 0xbf4c1a, 0xea8f29, 0xeec86f, 0x297373],
    shades: {
      Sunset: {},
      Avocado: { main: 0xe9dcae, second: 0x4a4a1c, carpet: 0x5c6428, paint: 0x6e7a2c, palette: [0x3d3a14, 0x5f6b22, 0x94a03a, 0xe2b23c, 0xb4541c], swatch: 'linear-gradient(90deg,#3d3a14 20%,#5f6b22 20% 40%,#94a03a 40% 60%,#e2b23c 60% 80%,#b4541c 80%)' },
      Ocean: { main: 0xe8e2cf, second: 0x1d3a4c, carpet: 0x1f5068, paint: 0x1f6a8a, palette: [0x15324a, 0x1f6a8a, 0x5bb0b8, 0xf0dca0, 0xe07a3a], swatch: 'linear-gradient(90deg,#15324a 20%,#1f6a8a 20% 40%,#5bb0b8 40% 60%,#f0dca0 60% 80%,#e07a3a 80%)' },
      Plum: { main: 0xeeddcc, second: 0x3e1a38, carpet: 0x64284e, paint: 0x7a2a5a, palette: [0x3e1a38, 0x7a2a5a, 0xc8507a, 0xf0a878, 0xe8c85a], swatch: 'linear-gradient(90deg,#3e1a38 20%,#7a2a5a 20% 40%,#c8507a 40% 60%,#f0a878 60% 80%,#e8c85a 80%)' },
    },
    main: 0xe8cf9f, second: 0x7a3d18, thread: 0xfff0cf,
    carpet: 0xb4541c, paint: 0xd2691e, metal: 0xfff0da, wood: 0xffc890, charm: 'dice',
    swatch: 'linear-gradient(90deg,#6b2f14 20%,#c8501c 20% 40%,#ee9a2e 40% 60%,#f3d38a 60% 80%,#2c7a78 80%)',
  }),
  lowrider: style({
    name: 'Lowrider', note: 'Crushed velvet, candy flake paint', main: 0x7a1030, second: 0x3a0618, thread: 0xffd27a,
    carpet: 0x4a0a20, paint: 0xb4123c, metal: 0xffd08a, wood: 0x8a2a35, glow: [0xff3a6a, 0xffa23a], power: 0.35, charm: 'dice',
    swatch: 'radial-gradient(circle at 50% 50%,#d92c5c,#4a0618 70%)',
  }),
  psychedelic: style({
    name: 'Psychedelic', note: 'Living liquid colour', main: 0xffffff, second: 0x5a189a, thread: 0xffffff,
    carpet: 0x3a1060, paint: 0x7a1fb0, metal: 0xffe0ff, wood: 0xff90d0, dial: 0xffa8f0,
    glow: [0xff3fc0, 0x36e0ff], power: 0.55, charm: 'ball',
    swatch: 'conic-gradient(from 40deg,#ff3f9a,#ffb02e,#7dff5a,#2ee0ff,#8a4dff,#ff3f9a)',
  }),
  galaxy: style({
    name: 'Galaxy', note: 'Nebula hide with twinkling stars', main: 0x1c1840, second: 0x0d0c22, thread: 0x9fb4ff,
    carpet: 0x0c0b1c, paint: 0x15123a, metal: 0xcfd8ff, wood: 0x5a5a9a, dial: 0xb8c8ff,
    glow: [0x6a5cff, 0x36b8ff], power: 0.4, charm: 'crystal',
    swatch: 'radial-gradient(circle at 70% 30%,#c46bff 0,#0000 35%),radial-gradient(circle at 25% 75%,#2e8bff 0,#0000 40%),#0b0a20',
  }),
  tech: style({
    name: 'Carbon tech', note: 'Carbon fibre, hex pads, live circuits', main: 0x23272c, second: 0x121417, thread: 0x4fd8ff,
    carpet: 0x101214, paint: 0xaab4bd, metal: 0x9aa4ad, wood: 0x33383d, dial: 0x8fe8ff,
    glow: [0x2ec8ff, 0x2ec8ff], power: 0.45, charm: 'ring',
    swatch: 'linear-gradient(120deg,#0000 60%,#2ec8ff 61% 65%,#0000 66%),repeating-linear-gradient(45deg,#1b1f23 0 4px,#30363c 4px 8px)',
  }),
  neon: style({
    name: 'Neon grid', note: 'Black glass, every seam a light tube', main: 0x07090d, second: 0x040507, thread: 0x2ee6ff,
    carpet: 0x030406, paint: 0x05070a, metal: 0x0c1116, wood: 0x0a0d12, dial: 0x9ff4ff,
    glow: [0x18dcff, 0xff7a1a], power: 1, charm: 'ring',
    swatch: 'linear-gradient(90deg,#0000 47%,#18dcff 48% 52%,#0000 53%),linear-gradient(0deg,#0000 47%,#ff7a1a 48% 52%,#0000 53%),#05070b',
  }),
  hologram: style({
    name: 'Hologram', note: 'Pearl skin that shifts as you move', main: 0xdfe6f2, second: 0xb8c4dc, thread: 0xffffff,
    carpet: 0x8a94b4, paint: 0xcfd8ee, metal: 0xffffff, wood: 0xd8e0ff, dial: 0xd0f0ff,
    glow: [0xb48cff, 0x6affea], power: 0.4, charm: 'crystal',
    swatch: 'linear-gradient(120deg,#ffc2ec,#c2d8ff 35%,#b8ffe6 65%,#fff3b8)',
  }),
  'living-lava': style({
    name: 'Living lava', category: 'living', note: 'Melt drifts and breathes under cooled rock', main: 0x1d1715, second: 0x120e0d, thread: 0xff7a2a,
    carpet: 0x140d0b, paint: 0x1a1210, metal: 0x6a5c58, wood: 0x4a3028, dial: 0xffa060,
    glow: [0xff4a10, 0xff8a1e], power: 0.6,
    swatch: 'radial-gradient(circle at 60% 40%,#ffb02e,#e63a0a 25%,#1a0f0c 60%)',
  }),

  // The decades
  deco: style({
    name: 'Art Deco', category: 'eras', note: '1920s gilded fans on velvet', main: 0x0f3a34, second: 0x0a211e, thread: 0xe0b860, carpet: 0x0c1f1c,
    paint: 0x0b1f1c, metal: 0xffcf7a, wood: 0x6a4a3a, dial: 0xffe2a0, palette: [0x0a2a26, 0x14504a, 0xe2b458, 0xffffff, 0x000000],
    shades: {
      Emerald: {},
      Midnight: { second: 0x0c1230, carpet: 0x0a0f26, paint: 0x0b1030, palette: [0x0c1230, 0x1c2a68, 0xe2b458, 0xffffff, 0x000000], swatch: 'radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#15205a' },
      Blush: { second: 0x6a3a3c, carpet: 0x4a2628, paint: 0x8a5254, palette: [0xc98d8a, 0xe8bcb2, 0x9a6a2a, 0xffffff, 0x000000], swatch: 'radial-gradient(circle at 50% 100%,#0000 30%,#9a6a2a 31% 35%,#0000 36% 55%,#9a6a2a 56% 60%,#0000 61%),#e0aca4' },
    },
    swatch: 'radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#104038',
  }),
  diner: style({
    name: 'Diner', category: 'eras', note: '1950s two-tone sparkle vinyl', main: 0x2fb0a8, second: 0x2fb0a8, thread: 0xffffff, carpet: 0x222222, paint: 0x35b8b0,
    metal: 0xffffff, wood: 0xf0f0f0, charm: 'dice', palette: [0x2aa8a0, 0xf6f1e4, 0xe2323a, 0x101012, 0xffffff],
    shades: {
      Turquoise: {},
      Cherry: { paint: 0xc4202c, palette: [0xc4202c, 0xf6f1e4, 0x101012, 0x101012, 0xffffff], swatch: 'linear-gradient(90deg,#c4202c 50%,#f6f1e4 50%)' },
      Pink: { paint: 0xf08cae, palette: [0xf088ac, 0xf8f4ee, 0x3a3a40, 0x18181c, 0xffffff], swatch: 'linear-gradient(90deg,#f088ac 50%,#f8f4ee 50%)' },
    },
    swatch: 'linear-gradient(90deg,#2aa8a0 46%,#e2323a 46% 52%,#f6f1e4 52%)',
  }),
  atomic: style({
    name: 'Atomic', category: 'eras', note: '1950s boomerangs and starbursts', main: 0xe9dfc4, second: 0x1f6f70, thread: 0x2a2a28, carpet: 0x24595a, paint: 0x2a8a88,
    wood: 0xffd8a8, palette: [0xeadfc2, 0x1f7f80, 0xd8a02a, 0xd8532e, 0x2c2c2a],
    swatch: 'radial-gradient(circle at 30% 35%,#d8532e 18%,#0000 19%),radial-gradient(circle at 70% 65%,#1f7f80 22%,#0000 23%),#eadfc2',
  }),
  mod: style({
    name: 'Mod', category: 'eras', note: '1960s op-art in gloss vinyl', main: 0xffffff, second: 0x141416, thread: 0xffffff, carpet: 0x18181a, paint: 0xe8511e,
    metal: 0xffffff, wood: 0x303034, palette: [0xf2622a, 0xfff4e2, 0xe0267a, 0xffc02e, 0x18121c],
    shades: {
      Pop: {},
      'Black and white': { paint: 0x18181a, palette: [0x101012, 0xf4f2ec, 0x101012, 0xf4f2ec, 0x101012], swatch: 'radial-gradient(circle,#101012 22%,#f4f2ec 23% 45%,#101012 46%)' },
      Mint: { paint: 0x2a9a86, palette: [0x2a9a86, 0xf4f2e0, 0x1c4c60, 0xf0b83a, 0x10242c], swatch: 'radial-gradient(circle,#f0b83a 22%,#1c4c60 23% 45%,#f4f2e0 46% 60%,#2a9a86 61%)' },
    },
    swatch: 'radial-gradient(circle,#ffc02e 22%,#e0267a 23% 42%,#fff4e2 43% 58%,#f2622a 59%)',
  }),
  flower: style({
    name: 'Flower power', category: 'eras', note: '1960s daisies everywhere', main: 0xe87a1e, second: 0x7a3a12, thread: 0xfff2d8, carpet: 0x8a3c14, paint: 0xf0a02a,
    palette: [0xd8681c, 0xfff2dc, 0xf6c43a, 0xe84a78, 0x7a3a12],
    shades: {
      Tangerine: {},
      Lilac: { second: 0x4a2a5c, carpet: 0x4a2a5c, paint: 0x9a6ac0, palette: [0x8a5ab0, 0xfff6f0, 0xf6d84a, 0xf08ab0, 0xe8a020], swatch: 'radial-gradient(circle,#e8a020 18%,#fff6f0 19% 46%,#8a5ab0 47%)' },
      Lime: { second: 0x2c5a28, carpet: 0x2c5a28, paint: 0x8cbc34, palette: [0x86b432, 0xfffbe8, 0xf6e04a, 0xf0702a, 0xf0a01e], swatch: 'radial-gradient(circle,#f0a01e 18%,#fffbe8 19% 46%,#86b432 47%)' },
    },
    swatch: 'radial-gradient(circle,#7a3a12 18%,#fff2dc 19% 46%,#d8681c 47%)',
  }),
  sunset: style({
    name: 'Seventies sunset', category: 'eras', note: 'A rainbow arch on every seat', main: 0xe8cf9f, second: 0x7a3d18, thread: 0xfff0cf, carpet: 0x9a4a1c, paint: 0xe8a040,
    metal: 0xfff0da, wood: 0xffc890, palette: [0x6b2f14, 0xb8401c, 0xe8782a, 0xf2b040, 0xf6dc9a],
    shades: {
      Desert: {},
      Lagoon: { main: 0xece4d0, second: 0x20485a, carpet: 0x1f5a6a, paint: 0x3a9aa0, palette: [0x17405a, 0x1f7a88, 0x5cb8a8, 0xf0c860, 0xe8803a], swatch: 'radial-gradient(circle at 50% 100%,#e8803a 25%,#f0c860 26% 38%,#5cb8a8 39% 51%,#1f7a88 52% 64%,#ece4d0 65%)' },
      Grape: { main: 0xf0dfce, second: 0x4a2048, carpet: 0x5c2a58, paint: 0x9a4a86, palette: [0x4a2048, 0x8a3a7a, 0xd8607a, 0xf0a070, 0xf6d890], swatch: 'radial-gradient(circle at 50% 100%,#f6d890 25%,#f0a070 26% 38%,#d8607a 39% 51%,#8a3a7a 52% 64%,#f0dfce 65%)' },
    },
    swatch: 'radial-gradient(circle at 50% 100%,#f6dc9a 25%,#f2b040 26% 38%,#e8782a 39% 51%,#b8401c 52% 64%,#e8cf9f 65%)',
  }),
  wallpaper: style({
    name: 'Seventies wallpaper', category: 'eras', note: 'Flocked circles from the living room', main: 0xb8651e, second: 0x5a2c12, thread: 0xf0d8a0, carpet: 0x7a3a14, paint: 0xb8651e,
    wood: 0xffc890, palette: [0x5a2c12, 0xe88a22, 0xf4e0b0, 0xb8461a, 0x5a2c12],
    shades: {
      Brown: {},
      Olive: { second: 0x3a3c14, carpet: 0x4a4e1c, paint: 0x7c842c, palette: [0x3a3c14, 0x98a034, 0xf0e6b8, 0xd8901e, 0x3a3c14], swatch: 'radial-gradient(circle,#3a3c14 16%,#98a034 17% 30%,#d8901e 31% 42%,#f0e6b8 43% 58%,#3a3c14 59%)' },
      Teal: { second: 0x123c44, carpet: 0x1a4c54, paint: 0x2a7a80, palette: [0x123c44, 0x3a9a98, 0xf0e2c0, 0xe0662a, 0x123c44], swatch: 'radial-gradient(circle,#123c44 16%,#3a9a98 17% 30%,#e0662a 31% 42%,#f0e2c0 43% 58%,#123c44 59%)' },
    },
    swatch: 'radial-gradient(circle,#5a2c12 16%,#e88a22 17% 30%,#b8461a 31% 42%,#f4e0b0 43% 58%,#5a2c12 59%)',
  }),
  disco: style({
    name: 'Disco', category: 'eras', note: 'Sequins and a turning mirror ball', main: 0xd8d8e4, second: 0x1c1024, thread: 0xd0c0e0, carpet: 0x1a0e24, paint: 0x5a2a7a,
    metal: 0xffffff, wood: 0x503a60, dial: 0xffc0f0, glow: [0xff4ac0, 0x6a6aff], power: 0.45, charm: 'ball', palette: [0xd6d8e4, 0xc83a98, 0, 0, 0],
    shades: {
      'Silver and pink': {},
      Gold: { second: 0x2a1808, carpet: 0x2a1808, paint: 0xa06a1c, glow: [0xffa030, 0xff5a30], palette: [0xf0b84a, 0xa8481c, 0, 0, 0], swatch: 'repeating-radial-gradient(circle at 50% 50%,#f0b84a 0 2px,#a8481c 3px 5px)' },
      Ocean: { second: 0x08182c, carpet: 0x08182c, paint: 0x1a4a8a, glow: [0x30b0ff, 0x7a5aff], palette: [0x58c8e0, 0x2a4ac0, 0, 0, 0], swatch: 'repeating-radial-gradient(circle at 50% 50%,#58c8e0 0 2px,#2a4ac0 3px 5px)' },
    },
    swatch: 'repeating-radial-gradient(circle at 50% 50%,#e4e6f0 0 2px,#c83a98 3px 5px)',
  }),
  memphis: style({
    name: 'Memphis', category: 'eras', note: '1980s squiggles, dots and zigzags', main: 0xf4ecdc, second: 0x18181c, thread: 0x18181c, carpet: 0xf0b4c8, paint: 0x2ab8b0,
    metal: 0xffffff, wood: 0xffd070, palette: [0xf6eedd, 0x8fdcd2, 0xf7b3c6, 0xf6c22e, 0xe8483a],
    swatch: 'radial-gradient(circle at 28% 30%,#e8483a 16%,#0000 17%),linear-gradient(45deg,#0000 46%,#18181c 47% 53%,#0000 54%),linear-gradient(90deg,#8fdcd2 50%,#f7b3c6 50%)',
  }),
  miami: style({
    name: 'Miami nights', category: 'eras', note: '1980s slatted sun and neon grid', main: 0x5a1a7a, second: 0x2a0c40, thread: 0xff7ad0, carpet: 0x16061e, paint: 0x3a1060,
    metal: 0xffd8ff, wood: 0x5a2a80, dial: 0xff9ae8, glow: [0xff3aa8, 0x2ad8ff], power: 0.7, charm: 'ring', palette: [0xf0508a, 0x8a2a9a, 0x2a1060, 0xff4a8a, 0xffd040],
    swatch: 'radial-gradient(circle at 50% 45%,#ffd040 0,#ff4a8a 34%,#0000 35%),linear-gradient(#2a1060,#8a2a9a 60%,#f0508a)',
  }),
  windbreaker: style({
    name: 'Tracksuit', category: 'eras', note: '1990s crinkled nylon blocks', main: 0x1fa8a0, second: 0x3a2a78, thread: 0xf0f0f4, carpet: 0x2a2458, paint: 0x6a3ab0,
    metal: 0xffffff, wood: 0x5a4a90, palette: [0x16a39c, 0x5a30b0, 0xe8388a, 0x1c1a48, 0xf4c02a],
    swatch: 'linear-gradient(115deg,#16a39c 30%,#f0f0f4 30% 34%,#5a30b0 34% 60%,#f0f0f4 60% 64%,#e8388a 64%)',
  }),
  y2k: style({
    name: 'Y2K', category: 'eras', note: 'See-through sweets and silver', main: 0x2ab4d0, second: 0x9aa4b0, thread: 0xffffff, carpet: 0x5a6a78, paint: 0xb8c4d0, metal: 0xffffff,
    wood: 0xb0c0d0, dial: 0x90f0ff, glow: [0x40d8ff, 0x40d8ff], power: 0.25,
    shades: {
      Aqua: {},
      Tangerine: { main: 0xf07a1c, dial: 0xffc890, glow: [0xff9030, 0xff9030], swatch: 'radial-gradient(circle at 35% 30%,#fff 8%,#ff9a40 30%,#c04a08)' },
      Lime: { main: 0x7ac41c, dial: 0xd0ff90, glow: [0xa0ff40, 0xa0ff40], swatch: 'radial-gradient(circle at 35% 30%,#fff 8%,#a0e040 30%,#3a7008)' },
      Grape: { main: 0x8a48d0, dial: 0xe0b8ff, glow: [0xb070ff, 0xb070ff], swatch: 'radial-gradient(circle at 35% 30%,#fff 8%,#b080f0 30%,#4a1a90)' },
    },
    swatch: 'radial-gradient(circle at 35% 30%,#fff 8%,#50d0f0 30%,#0a6a90)',
  }),

  // Soft and matte
  'pastel-cloud-ombre': style({
    name: 'Cloud ombré', category: 'pastel', note: 'Lavender melts into peach, mint and powder blue', main: 0xe2d4ee, second: 0xd8cce6, thread: 0xfffaf2, carpet: 0xb8a8c8, paint: 0xe4cfe0,
    metal: 0xfff4ea, wood: 0xffeade, palette: [0xc8b4e2, 0xf2c2ae, 0xf6dcc0, 0xb6d6be, 0xaecbe8],
    swatch: 'linear-gradient(160deg,#c8b4e2,#f2c2ae,#b6d6be,#aecbe8)',
  }),
  'pastel-watercolor': style({
    name: 'Watercolor', category: 'pastel', note: 'Damp washes that drift on cotton paper', main: 0xe8e0d4, second: 0xd4c8d8, thread: 0xfffaf0, carpet: 0xb0b8c4, paint: 0xdcd4e0,
    metal: 0xfff4ea, wood: 0xffeade, palette: [0xf08ca4, 0x86b0ec, 0x9cdcae, 0xf8bc7c, 0xb494ec],
    swatch: 'radial-gradient(circle at 30% 35%,#e8a0b0b0,#0000 50%),radial-gradient(circle at 70% 60%,#98b8e0c0,#0000 50%),#f2ece2',
  }),
  'pastel-macaron': style({
    name: 'Macaron', category: 'pastel', note: 'Frosted velvet with a cream filling', main: 0xb8cf96, second: 0xa8bf88, thread: 0xfff2da, carpet: 0x8a9c70, paint: 0xbcd29c,
    metal: 0xfff4e4, wood: 0xfff0dc,
    shades: {
      Pistachio: {},
      'Rose milk': { main: 0xeeb2ba, second: 0xdc9ea8, carpet: 0xb07a84, paint: 0xf0b8c0, swatch: 'linear-gradient(#eeb2ba 42%,#fff2da 42% 58%,#eeb2ba 58%)' },
      Buttercream: { main: 0xf2dca4, second: 0xe2ca90, carpet: 0xb09a68, paint: 0xf4e0ac, swatch: 'linear-gradient(#f2dca4 42%,#fffaf0 42% 58%,#f2dca4 58%)' },
      Periwinkle: { main: 0xaeb6e6, second: 0x9ca4d4, carpet: 0x747ca8, paint: 0xb4bcea, swatch: 'linear-gradient(#aeb6e6 42%,#fff2da 42% 58%,#aeb6e6 58%)' },
    },
    swatch: 'linear-gradient(#b8cf96 42%,#fff2da 42% 58%,#b8cf96 58%)',
  }),
  'pastel-aurora-silk': style({
    name: 'Aurora silk', category: 'pastel', note: 'Slow ribbons on matte pearl', main: 0xf0ece6, second: 0xe0dce2, thread: 0xffffff, carpet: 0xb8b4c4, paint: 0xe8e6ee,
    metal: 0xfffaf4, wood: 0xfff4ec, palette: [0xf0ebe4, 0xa6dcc4, 0xf0b4bc, 0xc4acE2, 0xaccfe6],
    swatch: 'linear-gradient(165deg,#f0ebe4 15%,#a6dcc4 30%,#f0ebe4 45%,#f0b4bc 60%,#c4ace2 78%,#f0ebe4)',
  }),

  // Wool, felt and thread
  'yarn-self-knitting': style({
    name: 'Self-knitting yarn', category: 'yarn', note: 'New stitches ripple across the rows', main: 0xe8b8c0, second: 0x8a7088, thread: 0xfff0e0, carpet: 0x7a6a80, paint: 0xd8b0c4,
    metal: 0xfff4ea, wood: 0xffe8d4, palette: [0xf0a8b4, 0xf6c89a, 0xf4e6b0, 0xa8d4b4, 0xa8b8e4],
    swatch: 'repeating-linear-gradient(0deg,#f0a8b4 0 5px,#f6c89a 5px 10px,#a8d4b4 10px 15px,#a8b8e4 15px 20px)',
  }),
  'yarn-cable-knit': style({
    name: 'Cable knit', category: 'yarn', note: 'A chunky plaited blanket', main: 0xeadfc8, second: 0x8a7a62, thread: 0xfff6e4, carpet: 0x6a5c48, paint: 0xb8a684,
    metal: 0xfff0dc, wood: 0xffe0b8,
    shades: {
      Oat: {},
      Rust: { main: 0xb85a2c, second: 0x5a2c18, carpet: 0x4a2414, paint: 0x9a4a24, swatch: 'repeating-linear-gradient(60deg,#b85a2c 0 5px,#8a3e1c 5px 8px)' },
      Forest: { main: 0x4a7a5a, second: 0x203a2a, carpet: 0x1c3022, paint: 0x3a6248, swatch: 'repeating-linear-gradient(60deg,#4a7a5a 0 5px,#2e5440 5px 8px)' },
      Blush: { main: 0xeab4b8, second: 0x8a5a64, carpet: 0x6e4650, paint: 0xd89aa4, swatch: 'repeating-linear-gradient(60deg,#eab4b8 0 5px,#c88c94 5px 8px)' },
    },
    swatch: 'repeating-linear-gradient(60deg,#eadfc8 0 5px,#c4b494 5px 8px)',
  }),
  'yarn-granny-square': style({
    name: 'Granny squares', category: 'yarn', note: 'Crochet patchwork, gently breathing', main: 0xf4e6d0, second: 0x6a4a5c, thread: 0xfff2de, carpet: 0x5a4252, paint: 0xd890a4,
    metal: 0xfff0dc, wood: 0xffe0c0, palette: [0xf0909c, 0xf6bc78, 0xf2dc84, 0x8cc8a8, 0x94a8e0],
    shades: {
      Pastel: {},
      Seventies: { second: 0x4a2814, carpet: 0x4a2814, paint: 0xc8641e, thread: 0xf4e2b8, palette: [0xc8501c, 0xe89a28, 0xf0d070, 0x7a8a2c, 0x7a3a18], swatch: 'radial-gradient(circle,#f0d070 18%,#c8501c 19% 34%,#7a8a2c 35% 50%,#f4e2b8 51%)' },
    },
    swatch: 'radial-gradient(circle,#f2dc84 18%,#f0909c 19% 34%,#94a8e0 35% 50%,#fff2de 51%)',
  }),
  'yarn-rainbow-loom': style({
    name: 'Rainbow loom', category: 'yarn', note: 'Colored threads weave themselves in', main: 0xf0e6d2, second: 0xb8a48c, thread: 0xffffff, carpet: 0x8a7a68, paint: 0xe0d0b4,
    metal: 0xfff4e4, wood: 0xffe8cc, palette: [0xee7f8e, 0xf5b061, 0xf0dc72, 0x74c49c, 0x7f98e0],
    swatch: 'repeating-linear-gradient(0deg,#0000 0 4px,#7f98e0aa 4px 6px),repeating-linear-gradient(90deg,#f0e6d2 0 4px,#ee7f8e 4px 6px,#f0e6d2 6px 10px,#74c49c 10px 12px)',
  }),
  'felt-embroidered-stars': style({
    name: 'Felt and stars', category: 'yarn', note: 'Stitched constellations that twinkle', main: 0x8a9ad0, second: 0x5a6494, thread: 0xf6cc62, carpet: 0x4a5078, paint: 0x7a8ac4,
    metal: 0xffe6b0, wood: 0xe8d8e8, palette: [0x8a9ad0, 0xc8a0c8, 0x9ac4c4, 0, 0], charm: 'crystal',
    swatch: 'radial-gradient(circle at 30% 30%,#f6cc62 9%,#0000 10%),radial-gradient(circle at 70% 60%,#fff 7%,#0000 8%),#8a9ad0',
  }),

  // Alive
  'liquid-mercury': style({
    name: 'Liquid mercury', category: 'living', note: 'A mirror that ripples', main: 0xe6eaf0, second: 0xd8dce4, thread: 0xffffff, carpet: 0x1a1c20, paint: 0xc8ccd4,
    metal: 0xffffff, wood: 0x606870, dial: 0xe0f0ff,
    shades: { Mercury: {}, Gold: { main: 0xffc050, second: 0xf0b048, paint: 0xe0a030, metal: 0xffd890, swatch: 'linear-gradient(130deg,#6a4210,#ffe0a0 30%,#b87a1c 50%,#fff0c0 70%,#8a5a14)' }, Rose: { main: 0xf4b0a0, second: 0xe8a494, paint: 0xd89484, metal: 0xffd8cc, swatch: 'linear-gradient(130deg,#6a3a32,#ffd8cc 30%,#c0786a 50%,#ffe8e0 70%,#8a4e44)' } },
    swatch: 'linear-gradient(130deg,#30343a,#f4f8ff 30%,#7a828c 50%,#ffffff 70%,#4a5058)',
  }),
  'bioluminescent-coral': style({
    name: 'Deep-sea coral', category: 'living', note: 'Glowing veins that breathe', main: 0x0a1a24, second: 0x061018, thread: 0x2ac8d8, carpet: 0x040a10, paint: 0x08182a, metal: 0x8ab0c0,
    wood: 0x2a4a5a, dial: 0x90ffff, glow: [0x18e0ff, 0xff3ad0], power: 0.45, charm: 'crystal', palette: [0x14dcf4, 0xf032c8, 0, 0, 0],
    swatch: 'radial-gradient(circle at 30% 40%,#14dcf4,#0000 34%),radial-gradient(circle at 72% 62%,#f032c8,#0000 34%),#061018',
  }),
  'audio-eq-velvet': style({
    name: 'Equalizer velvet', category: 'living', note: 'Gold threads that move with sound', main: 0x24102e, second: 0x120818, thread: 0xe8b050, carpet: 0x0e0614, paint: 0x1c0c28, metal: 0xffd890,
    wood: 0x4a3050, dial: 0xffd890, glow: [0xffa030, 0xff3a80], power: 0.35, palette: [0xffb63a, 0xff5a7a, 0x8a5cff, 0, 0],
    swatch: 'linear-gradient(90deg,#0000 12%,#ffb63a 12% 24%,#0000 24% 38%,#ff5a7a 38% 50%,#0000 50% 64%,#8a5cff 64% 76%,#0000 76%),#1a0c24',
  }),
  'alien-goo': style({
    name: 'Alien goo', category: 'living', note: 'Slime with slow rising bubbles', main: 0x4ac83a, second: 0x140c1e, thread: 0xb0ff70, carpet: 0x0c0814, paint: 0x2a1248, metal: 0xc8ffc0,
    wood: 0x3a5a3a, dial: 0xb0ff90, glow: [0x60ff30, 0xa040ff], power: 0.5, palette: [0x3ccc28, 0x7a2cd0, 0, 0, 0],
    swatch: 'radial-gradient(circle at 35% 60%,#d8ffa0 9%,#0000 10%),radial-gradient(circle at 65% 35%,#d8ffa0 13%,#0000 14%),linear-gradient(140deg,#3ccc28,#7a2cd0)',
  }),
  'crt-scanline': style({
    name: 'CRT terminal', category: 'living', note: 'Scanlines, typing and a rare glitch', main: 0x081008, second: 0x8a8470, thread: 0x3aff6a, carpet: 0x2a2a26, paint: 0x9a927a, metal: 0xc8c4b8,
    wood: 0x6a665a, dial: 0x7aff9a, glow: [0x30ff60, 0x30ff60], power: 0.3, palette: [0x34ff62, 0, 0, 0, 0],
    shades: { Green: {}, Amber: { thread: 0xffb030, dial: 0xffc060, glow: [0xff9a20, 0xff9a20], palette: [0xffa21e, 0, 0, 0, 0], swatch: 'repeating-linear-gradient(#ffa21e 0 2px,#1a0e02 2px 4px)' }, Blue: { thread: 0x70c0ff, dial: 0xa0d8ff, glow: [0x4090ff, 0x4090ff], palette: [0x64b4ff, 0, 0, 0, 0], swatch: 'repeating-linear-gradient(#64b4ff 0 2px,#040c1a 2px 4px)' } },
    swatch: 'repeating-linear-gradient(#34ff62 0 2px,#041a08 2px 4px)',
  }),

  // Warm and touchable
  'hairy-fur': style({
    name: 'Shaggy fur', category: 'cozy', note: 'Real layered hair that sways', main: 0x5a3a24, second: 0x1c100a, thread: 0x3a2416, carpet: 0x1c120c, paint: 0x3a2418, metal: 0xffe0b8,
    wood: 0xc89a70, fur: 0.026,
    shades: {
      Bear: {},
      Flokati: { main: 0xfaf2e0, second: 0xc4b494, carpet: 0x8a5a34, paint: 0xc8843a, fur: 0.036, swatch: 'repeating-conic-gradient(from 10deg,#f4ead4 0 14deg,#d8c8a8 14deg 24deg)' },
      Yeti: { main: 0xf8b4cc, second: 0xa05878, carpet: 0x7a4460, paint: 0xe890b0, fur: 0.036, swatch: 'repeating-conic-gradient(from 10deg,#f8b4cc 0 14deg,#e090b0 14deg 24deg)' },
      Monster: { main: 0x4a90e0, second: 0x18306a, carpet: 0x1a2a58, paint: 0x3a6ac0, fur: 0.036, swatch: 'repeating-conic-gradient(from 10deg,#4a90e0 0 14deg,#2a62b0 14deg 24deg)' },
    },
    swatch: 'repeating-conic-gradient(from 10deg,#6a4428 0 14deg,#3a2212 14deg 24deg)',
  }),
  'arcade-90s-carpet': style({
    name: 'Arcade carpet', category: 'cozy', note: 'Blacklight squiggles and tiny planets', main: 0x0a0a10, second: 0x0e0c16, thread: 0x40e0ff, carpet: 0x0a0a12, paint: 0x140c28, metal: 0xd8c8ff,
    wood: 0x3a2a60, dial: 0xa0ffb0, glow: [0x8a30ff, 0xff30c0], power: 0.45, palette: [0xff2aa0, 0x20e8ff, 0xffe020, 0x50ff50, 0xff7a1a],
    swatch: 'radial-gradient(circle at 28% 30%,#ff2aa0 12%,#0000 13%),radial-gradient(circle at 72% 40%,#20e8ff 10%,#0000 11%),radial-gradient(circle at 48% 74%,#ffe020 11%,#0000 12%),#0a0a14',
  }),
  'persian-kilim-rug': style({
    name: 'Kilim rug', category: 'cozy', note: 'Handwoven crimson, gold and indigo', main: 0x9a1f22, second: 0x4a1418, thread: 0xf0dcb0, carpet: 0x3a1014, paint: 0x6a1a1e, metal: 0xffd890,
    wood: 0xe0a878, palette: [0x92201f, 0x1e2f62, 0xdba03c, 0xecdcb8, 0x2e5a52],
    swatch: 'conic-gradient(from 45deg at 50% 50%,#92201f 25%,#1e2f62 0 50%,#dba03c 0 75%,#1e2f62 0)',
  }),
  'emerald-tufted-velvet': style({
    name: 'Tufted velvet', category: 'cozy', note: 'Deep buttons with brass studs', main: 0x0b5a3e, second: 0x06281c, thread: 0xf0c060, carpet: 0x062018, paint: 0x0a3a2a, metal: 0xffd488, wood: 0xa87858,
    shades: {
      Emerald: {},
      'Midnight blue': { main: 0x16286a, second: 0x0a1230, carpet: 0x080e26, paint: 0x101c4a, swatch: 'radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#3048a0,#0c1638)' },
      Plum: { main: 0x521a50, second: 0x240a24, carpet: 0x1c081c, paint: 0x3a1238, swatch: 'radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#803a7c,#2a0c2a)' },
    },
    swatch: 'radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#148a60,#063424)',
  }),
  'washed-denim': style({
    name: 'Washed denim', category: 'cozy', note: 'Faded twill, orange stitching', main: 0x2c4a7a, second: 0x7a4a24, thread: 0xe89a3a, carpet: 0x1c2a44, paint: 0x2a4470, metal: 0xe8b888, wood: 0xe0b088,
    shades: { Classic: {}, Black: { main: 0x24262c, second: 0x1c1410, carpet: 0x121318, paint: 0x1c1e24, swatch: 'repeating-linear-gradient(35deg,#2a2c34 0 3px,#4a4e58 3px 4px)' }, Bleached: { main: 0x7a9cc4, second: 0xa8784a, carpet: 0x5a7496, paint: 0x86a4c8, swatch: 'repeating-linear-gradient(35deg,#86a8d0 0 3px,#c4d4e8 3px 4px)' } },
    swatch: 'repeating-linear-gradient(35deg,#2c4a7a 0 3px,#6a8ab8 3px 4px)',
  }),

  // For a laugh
  'kintsugi-marble': style({
    name: 'Kintsugi marble', category: 'comedy', note: 'Cracked stone mended with gold', main: 0x121316, second: 0x6a6c74, thread: 0xf2b84a, carpet: 0x0c0c0e, paint: 0x101114, metal: 0xffcc70, wood: 0x4a4440,
    shades: { Obsidian: {}, White: { main: 0xf0ede8, second: 0x8a8c94, carpet: 0x6a6864, paint: 0xe4e0da, wood: 0xe8dccc, swatch: 'linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#eceae6' } },
    swatch: 'linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#16171b',
  }),
  'iridescent-soap-bubble': style({
    name: 'Soap bubble', category: 'comedy', note: 'Thin film that turns with every glance', main: 0x101420, second: 0x101420, thread: 0xffffff, carpet: 0x0a0c14, paint: 0x101420, metal: 0xe8f0ff,
    wood: 0x202838, dial: 0xd0f0ff, glow: [0xff90e0, 0x80f0ff], power: 0.2,
    swatch: 'conic-gradient(from 200deg at 40% 40%,#ff8ad0,#ffe07a,#7affc0,#7ab8ff,#c08aff,#ff8ad0)',
  }),
  'bubble-wrap': style({
    name: 'Bubble wrap', category: 'comedy', note: 'Click the bubbles to pop them', main: 0xb8d4e4, second: 0x6a7a88, thread: 0xf0f8ff, carpet: 0x5a6874, paint: 0xa8c0d0, metal: 0xffffff, wood: 0xc8d8e4,
    shades: { Clear: {}, Pink: { main: 0xf0a4c4, second: 0x8a5a70, carpet: 0x7a5064, paint: 0xe498b8, swatch: 'radial-gradient(circle at 40% 35%,#fff 10%,#f4b4d0 30%,#c87a9c 62%,#0000 63%),#e8a0c0' }, Green: { main: 0x98dca0, second: 0x4a7a58, carpet: 0x3e6a4a, paint: 0x88c890, swatch: 'radial-gradient(circle at 40% 35%,#fff 10%,#a8e8b0 30%,#5aa868 62%,#0000 63%),#88d094' } },
    swatch: 'radial-gradient(circle at 40% 35%,#fff 10%,#c8e0ee 30%,#8aa8bc 62%,#0000 63%),#b0ccdc',
  }),
  'cardboard-duct-tape': style({
    name: 'Cardboard', category: 'comedy', note: 'Duct tape and marker doodles', main: 0xc4a074, second: 0x94744c, thread: 0x4a3820, carpet: 0x7a5a34, paint: 0xa87a48, metal: 0xa8acb0, wood: 0xc89a60,
    swatch: 'linear-gradient(20deg,#0000 38%,#a8adb2 39% 62%,#0000 63%),repeating-linear-gradient(90deg,#b88850 0 4px,#a07440 4px 5px)',
  }),
  'swiss-cheese': style({
    name: 'Swiss cheese', category: 'comedy', note: 'Holes included', main: 0xf4c23c, second: 0xb87818, thread: 0xc88a20, carpet: 0x9a6a1c, paint: 0xf0b82e, metal: 0xfff0c0, wood: 0xffd880,
    shades: { Cheese: {}, 'Melted gold': { main: 0xffc04a, second: 0xa8680a, paint: 0xd89a28, metal: 0xffd890, swatch: 'radial-gradient(circle at 32% 36%,#7a4a08 14%,#0000 15%),radial-gradient(circle at 70% 64%,#7a4a08 18%,#0000 19%),linear-gradient(130deg,#ffe49a,#d8921c)' } },
    swatch: 'radial-gradient(circle at 32% 36%,#b87818 14%,#0000 15%),radial-gradient(circle at 70% 64%,#b87818 18%,#0000 19%),#f4c23c',
  }),
}

// Names used before the library grew.
const former: Record<string, string> = { lava: 'living-lava' }
export const styleId = (name?: string) => (styles[name ?? ''] ? name! : former[name ?? ''] ?? 'leather')
const dressed = new Map<string, Style>()
// A style, with one of its colour variants laid over it.
export function styleOf(name?: string, shade?: string): Style {
  const id = styleId(name), key = id + '/' + shade
  let look = dressed.get(key)
  if (!look) dressed.set(key, (look = { ...styles[id], ...styles[id].shades?.[shade ?? ''] }))
  return look
}

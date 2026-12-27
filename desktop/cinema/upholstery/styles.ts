// Colors from Claude's Eldorado styles. The paint, gauges and props use the release materials.
export const categories = {
  signature: 'Signature', eras: 'Eras', pastel: 'Pastel', yarn: 'Yarn', living: 'Living', cozy: 'Cozy', comedy: 'Comedy',
} as const

export type Style = {
  name: string
  category: keyof typeof categories
  main: number
  second: number
  thread: number
  carpet: number
  wood: number
  metal: number
  glow: [number, number]
  palette?: number[]
  tint?: boolean
  shades?: Record<string, Partial<Style>>
}

const style = (overrides: Partial<Style> & Pick<Style, 'name'>): Style => ({
  category: 'signature', main: 0xc9bc97, second: 0xa7966f, thread: 0xe9dcc0,
  carpet: 0x6a4432, wood: 0xffe6ce, metal: 0xf6e9d8, glow: [0xffa040, 0xffa040],
  ...overrides,
})

export const styles: Record<string, Style> = {
  leather: style({
    name: "Classic leather", tint: true,
  }),
  quilt: style({
    name: "Diamond quilt", thread: 0xffc27a, tint: true,
  }),
  croc: style({
    name: "Crocodile", thread: 0xd8a24c, wood: 0x8a6a58,
    metal: 0xffc56a, tint: true,
  }),
  army: style({
    name: "Army", main: 0x6b6b45, second: 0x2f3524,
    thread: 0x9a8f63, carpet: 0x2b2c20, wood: 0x59603f,
    metal: 0x4b4d44,
  }),
  safari: style({
    name: "Safari", main: 0xd98a2e, second: 0x2a1a10,
    thread: 0xf0c27a, carpet: 0x38220f, wood: 0xd9a06a,
    metal: 0xffcb78,
  }),
  seventies: style({
    name: "Seventies", category: "eras", main: 0xe8cf9f,
    second: 0x7a3d18, thread: 0xfff0cf, carpet: 0xb4541c,
    wood: 0xffc890, metal: 0xfff0da, palette: [0x692f1a, 0xbf4c1a, 0xea8f29, 0xeec86f, 0x297373],
    shades: {
      Sunset: {},
      Avocado: { main: 0xe9dcae, second: 0x4a4a1c, carpet: 0x5c6428, palette: [0x3d3a14, 0x5f6b22, 0x94a03a, 0xe2b23c, 0xb4541c] },
      Ocean: { main: 0xe8e2cf, second: 0x1d3a4c, carpet: 0x1f5068, palette: [0x15324a, 0x1f6a8a, 0x5bb0b8, 0xf0dca0, 0xe07a3a] },
      Plum: { main: 0xeeddcc, second: 0x3e1a38, carpet: 0x64284e, palette: [0x3e1a38, 0x7a2a5a, 0xc8507a, 0xf0a878, 0xe8c85a] },
    },
  }),
  lowrider: style({
    name: "Lowrider", main: 0x7a1030, second: 0x3a0618,
    thread: 0xffd27a, carpet: 0x4a0a20, wood: 0x8a2a35,
    metal: 0xffd08a, glow: [0xff3a6a, 0xffa23a],
  }),
  psychedelic: style({
    name: "Psychedelic", main: 0xffffff, second: 0x5a189a,
    thread: 0xffffff, carpet: 0x3a1060, wood: 0xff90d0,
    metal: 0xffe0ff, glow: [0xff3fc0, 0x36e0ff],
  }),
  galaxy: style({
    name: "Galaxy", main: 0x1c1840, second: 0x0d0c22,
    thread: 0x9fb4ff, carpet: 0x0c0b1c, wood: 0x5a5a9a,
    metal: 0xcfd8ff, glow: [0x6a5cff, 0x36b8ff],
  }),
  tech: style({
    name: "Carbon tech", main: 0x23272c, second: 0x121417,
    thread: 0x4fd8ff, carpet: 0x101214, wood: 0x33383d,
    metal: 0x9aa4ad, glow: [0x2ec8ff, 0x2ec8ff],
  }),
  neon: style({
    name: "Neon grid", main: 0x07090d, second: 0x040507,
    thread: 0x2ee6ff, carpet: 0x030406, wood: 0x0a0d12,
    metal: 0x0c1116, glow: [0x18dcff, 0xff7a1a],
  }),
  hologram: style({
    name: "Hologram", main: 0xdfe6f2, second: 0xb8c4dc,
    thread: 0xffffff, carpet: 0x8a94b4, wood: 0xd8e0ff,
    metal: 0xffffff, glow: [0xb48cff, 0x6affea],
  }),
  "living-lava": style({
    name: "Living lava", category: "living", main: 0x1d1715,
    second: 0x120e0d, thread: 0xff7a2a, carpet: 0x140d0b,
    wood: 0x4a3028, metal: 0x6a5c58, glow: [0xff4a10, 0xff8a1e],
  }),
  deco: style({
    name: "Art Deco", category: "eras", main: 0x0f3a34,
    second: 0x0a211e, thread: 0xe0b860, carpet: 0x0c1f1c,
    wood: 0x6a4a3a, metal: 0xffcf7a, palette: [0x0a2a26, 0x14504a, 0xe2b458, 0xffffff, 0x000000],
    shades: {
      Emerald: {},
      Midnight: { second: 0x0c1230, carpet: 0x0a0f26, palette: [0x0c1230, 0x1c2a68, 0xe2b458, 0xffffff, 0x000000] },
      Blush: { second: 0x6a3a3c, carpet: 0x4a2628, palette: [0xc98d8a, 0xe8bcb2, 0x9a6a2a, 0xffffff, 0x000000] },
    },
  }),
  diner: style({
    name: "Diner", category: "eras", main: 0x2fb0a8,
    second: 0x2fb0a8, thread: 0xffffff, carpet: 0x222222,
    wood: 0xf0f0f0, metal: 0xffffff, palette: [0x2aa8a0, 0xf6f1e4, 0xe2323a, 0x101012, 0xffffff],
    shades: {
      Turquoise: {},
      Cherry: { palette: [0xc4202c, 0xf6f1e4, 0x101012, 0x101012, 0xffffff] },
      Pink: { palette: [0xf088ac, 0xf8f4ee, 0x3a3a40, 0x18181c, 0xffffff] },
    },
  }),
  atomic: style({
    name: "Atomic", category: "eras", main: 0xe9dfc4,
    second: 0x1f6f70, thread: 0x2a2a28, carpet: 0x24595a,
    wood: 0xffd8a8, palette: [0xeadfc2, 0x1f7f80, 0xd8a02a, 0xd8532e, 0x2c2c2a],
  }),
  mod: style({
    name: "Mod", category: "eras", main: 0xffffff,
    second: 0x141416, thread: 0xffffff, carpet: 0x18181a,
    wood: 0x303034, metal: 0xffffff, palette: [0xf2622a, 0xfff4e2, 0xe0267a, 0xffc02e, 0x18121c],
    shades: {
      Pop: {},
      "Black and white": { palette: [0x101012, 0xf4f2ec, 0x101012, 0xf4f2ec, 0x101012] },
      Mint: { palette: [0x2a9a86, 0xf4f2e0, 0x1c4c60, 0xf0b83a, 0x10242c] },
    },
  }),
  flower: style({
    name: "Flower power", category: "eras", main: 0xe87a1e,
    second: 0x7a3a12, thread: 0xfff2d8, carpet: 0x8a3c14,
    palette: [0xd8681c, 0xfff2dc, 0xf6c43a, 0xe84a78, 0x7a3a12],
    shades: {
      Tangerine: {},
      Lilac: { second: 0x4a2a5c, carpet: 0x4a2a5c, palette: [0x8a5ab0, 0xfff6f0, 0xf6d84a, 0xf08ab0, 0xe8a020] },
      Lime: { second: 0x2c5a28, carpet: 0x2c5a28, palette: [0x86b432, 0xfffbe8, 0xf6e04a, 0xf0702a, 0xf0a01e] },
    },
  }),
  sunset: style({
    name: "Seventies sunset", category: "eras", main: 0xe8cf9f,
    second: 0x7a3d18, thread: 0xfff0cf, carpet: 0x9a4a1c,
    wood: 0xffc890, metal: 0xfff0da, palette: [0x6b2f14, 0xb8401c, 0xe8782a, 0xf2b040, 0xf6dc9a],
    shades: {
      Desert: {},
      Lagoon: { main: 0xece4d0, second: 0x20485a, carpet: 0x1f5a6a, palette: [0x17405a, 0x1f7a88, 0x5cb8a8, 0xf0c860, 0xe8803a] },
      Grape: { main: 0xf0dfce, second: 0x4a2048, carpet: 0x5c2a58, palette: [0x4a2048, 0x8a3a7a, 0xd8607a, 0xf0a070, 0xf6d890] },
    },
  }),
  wallpaper: style({
    name: "Seventies wallpaper", category: "eras", main: 0xb8651e,
    second: 0x5a2c12, thread: 0xf0d8a0, carpet: 0x7a3a14,
    wood: 0xffc890, palette: [0x5a2c12, 0xe88a22, 0xf4e0b0, 0xb8461a, 0x5a2c12],
    shades: {
      Brown: {},
      Olive: { second: 0x3a3c14, carpet: 0x4a4e1c, palette: [0x3a3c14, 0x98a034, 0xf0e6b8, 0xd8901e, 0x3a3c14] },
      Teal: { second: 0x123c44, carpet: 0x1a4c54, palette: [0x123c44, 0x3a9a98, 0xf0e2c0, 0xe0662a, 0x123c44] },
    },
  }),
  disco: style({
    name: "Disco", category: "eras", main: 0xd8d8e4,
    second: 0x1c1024, thread: 0xd0c0e0, carpet: 0x1a0e24,
    wood: 0x503a60, metal: 0xffffff, glow: [0xff4ac0, 0x6a6aff],
    palette: [0xd6d8e4, 0xc83a98, 0x000000, 0x000000, 0x000000],
    shades: {
      "Silver and pink": {},
      Gold: { second: 0x2a1808, carpet: 0x2a1808, glow: [0xffa030, 0xff5a30], palette: [0xf0b84a, 0xa8481c, 0x000000, 0x000000, 0x000000] },
      Ocean: { second: 0x08182c, carpet: 0x08182c, glow: [0x30b0ff, 0x7a5aff], palette: [0x58c8e0, 0x2a4ac0, 0x000000, 0x000000, 0x000000] },
    },
  }),
  memphis: style({
    name: "Memphis", category: "eras", main: 0xf4ecdc,
    second: 0x18181c, thread: 0x18181c, carpet: 0xf0b4c8,
    wood: 0xffd070, metal: 0xffffff, palette: [0xf6eedd, 0x8fdcd2, 0xf7b3c6, 0xf6c22e, 0xe8483a],
  }),
  miami: style({
    name: "Miami nights", category: "eras", main: 0x5a1a7a,
    second: 0x2a0c40, thread: 0xff7ad0, carpet: 0x16061e,
    wood: 0x5a2a80, metal: 0xffd8ff, glow: [0xff3aa8, 0x2ad8ff],
    palette: [0xf0508a, 0x8a2a9a, 0x2a1060, 0xff4a8a, 0xffd040],
  }),
  windbreaker: style({
    name: "Tracksuit", category: "eras", main: 0x1fa8a0,
    second: 0x3a2a78, thread: 0xf0f0f4, carpet: 0x2a2458,
    wood: 0x5a4a90, metal: 0xffffff, palette: [0x16a39c, 0x5a30b0, 0xe8388a, 0x1c1a48, 0xf4c02a],
  }),
  y2k: style({
    name: "Y2K", category: "eras", main: 0x2ab4d0,
    second: 0x9aa4b0, thread: 0xffffff, carpet: 0x5a6a78,
    wood: 0xb0c0d0, metal: 0xffffff, glow: [0x40d8ff, 0x40d8ff],
    shades: {
      Aqua: {},
      Tangerine: { main: 0xf07a1c, glow: [0xff9030, 0xff9030] },
      Lime: { main: 0x7ac41c, glow: [0xa0ff40, 0xa0ff40] },
      Grape: { main: 0x8a48d0, glow: [0xb070ff, 0xb070ff] },
    },
  }),
  "pastel-cloud-ombre": style({
    name: "Cloud ombré", category: "pastel", main: 0xe2d4ee,
    second: 0xd8cce6, thread: 0xfffaf2, carpet: 0xb8a8c8,
    wood: 0xffeade, metal: 0xfff4ea, palette: [0xc8b4e2, 0xf2c2ae, 0xf6dcc0, 0xb6d6be, 0xaecbe8],
  }),
  "pastel-watercolor": style({
    name: "Watercolor", category: "pastel", main: 0xe8e0d4,
    second: 0xd4c8d8, thread: 0xfffaf0, carpet: 0xb0b8c4,
    wood: 0xffeade, metal: 0xfff4ea, palette: [0xf08ca4, 0x86b0ec, 0x9cdcae, 0xf8bc7c, 0xb494ec],
  }),
  "pastel-macaron": style({
    name: "Macaron", category: "pastel", main: 0xb8cf96,
    second: 0xa8bf88, thread: 0xfff2da, carpet: 0x8a9c70,
    wood: 0xfff0dc, metal: 0xfff4e4,
    shades: {
      Pistachio: {},
      "Rose milk": { main: 0xeeb2ba, second: 0xdc9ea8, carpet: 0xb07a84 },
      Buttercream: { main: 0xf2dca4, second: 0xe2ca90, carpet: 0xb09a68 },
      Periwinkle: { main: 0xaeb6e6, second: 0x9ca4d4, carpet: 0x747ca8 },
    },
  }),
  "pastel-aurora-silk": style({
    name: "Aurora silk", category: "pastel", main: 0xf0ece6,
    second: 0xe0dce2, thread: 0xffffff, carpet: 0xb8b4c4,
    wood: 0xfff4ec, metal: 0xfffaf4, palette: [0xf0ebe4, 0xa6dcc4, 0xf0b4bc, 0xc4ace2, 0xaccfe6],
  }),
  "yarn-self-knitting": style({
    name: "Self-knitting yarn", category: "yarn", main: 0xe8b8c0,
    second: 0x8a7088, thread: 0xfff0e0, carpet: 0x7a6a80,
    wood: 0xffe8d4, metal: 0xfff4ea, palette: [0xf0a8b4, 0xf6c89a, 0xf4e6b0, 0xa8d4b4, 0xa8b8e4],
  }),
  "yarn-cable-knit": style({
    name: "Cable knit", category: "yarn", main: 0xeadfc8,
    second: 0x8a7a62, thread: 0xfff6e4, carpet: 0x6a5c48,
    wood: 0xffe0b8, metal: 0xfff0dc,
    shades: {
      Oat: {},
      Rust: { main: 0xb85a2c, second: 0x5a2c18, carpet: 0x4a2414 },
      Forest: { main: 0x4a7a5a, second: 0x203a2a, carpet: 0x1c3022 },
      Blush: { main: 0xeab4b8, second: 0x8a5a64, carpet: 0x6e4650 },
    },
  }),
  "yarn-granny-square": style({
    name: "Granny squares", category: "yarn", main: 0xf4e6d0,
    second: 0x6a4a5c, thread: 0xfff2de, carpet: 0x5a4252,
    wood: 0xffe0c0, metal: 0xfff0dc, palette: [0xf0909c, 0xf6bc78, 0xf2dc84, 0x8cc8a8, 0x94a8e0],
    shades: {
      Pastel: {},
      Seventies: { second: 0x4a2814, thread: 0xf4e2b8, carpet: 0x4a2814, palette: [0xc8501c, 0xe89a28, 0xf0d070, 0x7a8a2c, 0x7a3a18] },
    },
  }),
  "yarn-rainbow-loom": style({
    name: "Rainbow loom", category: "yarn", main: 0xf0e6d2,
    second: 0xb8a48c, thread: 0xffffff, carpet: 0x8a7a68,
    wood: 0xffe8cc, metal: 0xfff4e4, palette: [0xee7f8e, 0xf5b061, 0xf0dc72, 0x74c49c, 0x7f98e0],
  }),
  "felt-embroidered-stars": style({
    name: "Felt and stars", category: "yarn", main: 0x8a9ad0,
    second: 0x5a6494, thread: 0xf6cc62, carpet: 0x4a5078,
    wood: 0xe8d8e8, metal: 0xffe6b0, palette: [0x8a9ad0, 0xc8a0c8, 0x9ac4c4, 0x000000, 0x000000],
  }),
  "liquid-mercury": style({
    name: "Liquid mercury", category: "living", main: 0xe6eaf0,
    second: 0xd8dce4, thread: 0xffffff, carpet: 0x1a1c20,
    wood: 0x606870, metal: 0xffffff,
    shades: {
      Mercury: {},
      Gold: { main: 0xffc050, second: 0xf0b048, metal: 0xffd890 },
      Rose: { main: 0xf4b0a0, second: 0xe8a494, metal: 0xffd8cc },
    },
  }),
  "bioluminescent-coral": style({
    name: "Deep-sea coral", category: "living", main: 0x0a1a24,
    second: 0x061018, thread: 0x2ac8d8, carpet: 0x040a10,
    wood: 0x2a4a5a, metal: 0x8ab0c0, glow: [0x18e0ff, 0xff3ad0],
    palette: [0x14dcf4, 0xf032c8, 0x000000, 0x000000, 0x000000],
  }),
  "audio-eq-velvet": style({
    name: "Equalizer velvet", category: "living", main: 0x24102e,
    second: 0x120818, thread: 0xe8b050, carpet: 0x0e0614,
    wood: 0x4a3050, metal: 0xffd890, glow: [0xffa030, 0xff3a80],
    palette: [0xffb63a, 0xff5a7a, 0x8a5cff, 0x000000, 0x000000],
  }),
  "alien-goo": style({
    name: "Alien goo", category: "living", main: 0x4ac83a,
    second: 0x140c1e, thread: 0xb0ff70, carpet: 0x0c0814,
    wood: 0x3a5a3a, metal: 0xc8ffc0, glow: [0x60ff30, 0xa040ff],
    palette: [0x3ccc28, 0x7a2cd0, 0x000000, 0x000000, 0x000000],
  }),
  "crt-scanline": style({
    name: "CRT terminal", category: "living", main: 0x081008,
    second: 0x8a8470, thread: 0x3aff6a, carpet: 0x2a2a26,
    wood: 0x6a665a, metal: 0xc8c4b8, glow: [0x30ff60, 0x30ff60],
    palette: [0x34ff62, 0x000000, 0x000000, 0x000000, 0x000000],
    shades: {
      Green: {},
      Amber: { thread: 0xffb030, glow: [0xff9a20, 0xff9a20], palette: [0xffa21e, 0x000000, 0x000000, 0x000000, 0x000000] },
      Blue: { thread: 0x70c0ff, glow: [0x4090ff, 0x4090ff], palette: [0x64b4ff, 0x000000, 0x000000, 0x000000, 0x000000] },
    },
  }),
  "hairy-fur": style({
    name: "Shaggy fur", category: "cozy", main: 0x5a3a24,
    second: 0x1c100a, thread: 0x3a2416, carpet: 0x1c120c,
    wood: 0xc89a70, metal: 0xffe0b8,
    shades: {
      Bear: {},
      Flokati: { main: 0xfaf2e0, second: 0xc4b494, carpet: 0x8a5a34 },
      Yeti: { main: 0xf8b4cc, second: 0xa05878, carpet: 0x7a4460 },
      Monster: { main: 0x4a90e0, second: 0x18306a, carpet: 0x1a2a58 },
    },
  }),
  "arcade-90s-carpet": style({
    name: "Arcade carpet", category: "cozy", main: 0x0a0a10,
    second: 0x0e0c16, thread: 0x40e0ff, carpet: 0x0a0a12,
    wood: 0x3a2a60, metal: 0xd8c8ff, glow: [0x8a30ff, 0xff30c0],
    palette: [0xff2aa0, 0x20e8ff, 0xffe020, 0x50ff50, 0xff7a1a],
  }),
  "persian-kilim-rug": style({
    name: "Kilim rug", category: "cozy", main: 0x9a1f22,
    second: 0x4a1418, thread: 0xf0dcb0, carpet: 0x3a1014,
    wood: 0xe0a878, metal: 0xffd890, palette: [0x92201f, 0x1e2f62, 0xdba03c, 0xecdcb8, 0x2e5a52],
  }),
  "emerald-tufted-velvet": style({
    name: "Tufted velvet", category: "cozy", main: 0x0b5a3e,
    second: 0x06281c, thread: 0xf0c060, carpet: 0x062018,
    wood: 0xa87858, metal: 0xffd488,
    shades: {
      Emerald: {},
      "Midnight blue": { main: 0x16286a, second: 0x0a1230, carpet: 0x080e26 },
      Plum: { main: 0x521a50, second: 0x240a24, carpet: 0x1c081c },
    },
  }),
  "washed-denim": style({
    name: "Washed denim", category: "cozy", main: 0x2c4a7a,
    second: 0x7a4a24, thread: 0xe89a3a, carpet: 0x1c2a44,
    wood: 0xe0b088, metal: 0xe8b888,
    shades: {
      Classic: {},
      Black: { main: 0x24262c, second: 0x1c1410, carpet: 0x121318 },
      Bleached: { main: 0x7a9cc4, second: 0xa8784a, carpet: 0x5a7496 },
    },
  }),
  "kintsugi-marble": style({
    name: "Kintsugi marble", category: "comedy", main: 0x121316,
    second: 0x6a6c74, thread: 0xf2b84a, carpet: 0x0c0c0e,
    wood: 0x4a4440, metal: 0xffcc70,
    shades: {
      Obsidian: {},
      White: { main: 0xf0ede8, second: 0x8a8c94, carpet: 0x6a6864, wood: 0xe8dccc },
    },
  }),
  "iridescent-soap-bubble": style({
    name: "Soap bubble", category: "comedy", main: 0x101420,
    second: 0x101420, thread: 0xffffff, carpet: 0x0a0c14,
    wood: 0x202838, metal: 0xe8f0ff, glow: [0xff90e0, 0x80f0ff],
  }),
  "bubble-wrap": style({
    name: "Bubble wrap", category: "comedy", main: 0xb8d4e4,
    second: 0x6a7a88, thread: 0xf0f8ff, carpet: 0x5a6874,
    wood: 0xc8d8e4, metal: 0xffffff,
    shades: {
      Clear: {},
      Pink: { main: 0xf0a4c4, second: 0x8a5a70, carpet: 0x7a5064 },
      Green: { main: 0x98dca0, second: 0x4a7a58, carpet: 0x3e6a4a },
    },
  }),
  "cardboard-duct-tape": style({
    name: "Cardboard", category: "comedy", main: 0xc4a074,
    second: 0x94744c, thread: 0x4a3820, carpet: 0x7a5a34,
    wood: 0xc89a60, metal: 0xa8acb0,
  }),
  "swiss-cheese": style({
    name: "Swiss cheese", category: "comedy", main: 0xf4c23c,
    second: 0xb87818, thread: 0xc88a20, carpet: 0x9a6a1c,
    wood: 0xffd880, metal: 0xfff0c0,
    shades: {
      Cheese: {},
      "Melted gold": { main: 0xffc04a, second: 0xa8680a, metal: 0xffd890 },
    },
  }),
}

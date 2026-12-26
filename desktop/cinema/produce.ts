// Names from Classic base.bin. Keep the menu available without loading the models.
export const produce: Record<string, string> = {
  'produce:131': 'Apple Photojournalist',
  'produce:002': 'Avocado Pit Eye',
  'produce:412': 'Baby Gold First Movie',
  'produce:428': 'Chip Eared Listener',
  'produce:043': 'Coconut Romantic',
  'produce:419': 'Crinkle Cut Class Clown',
  'produce:415': 'Fries Flat Top',
  'produce:007': 'Gnarled Ginger',
  'produce:416': 'Granny Mash',
  'produce:424': 'Hasselback Rebel',
  'produce:070': 'Lychee Fake Brave',
  'produce:550': 'Maris Piper Romantic',
  'produce:431': 'Mash Rockabilly',
  'produce:004': 'One Eyed Russet',
  'produce:046': 'Peach Crumbs',
  'produce:536': 'Peach Romcom',
  'produce:063': 'Plum Hoarder',
  'produce:088': 'Potato Ginger Giggles',
  'produce:417': 'Purple Baby Encore',
  'produce:429': 'Purple Sweet Potato Tantrum',
  'produce:547': 'Red Bliss Giggles',
  'produce:413': 'Russet Fry Fangs',
  'produce:005': 'Side Eye Sweet Potato',
  'produce:543': 'Sweet Potato Screen Siren',
  'produce:041': 'Walnut Spoiler',
  'produce:438': 'Wedgie',
  'produce:544': 'Yukon Gold Drama Queen',
}
export const isProduce = (id: string) => Object.hasOwn(produce, id)
export function assignPassenger(guests: string[], seat: number, pick: string, random = Math.random) {
  // Include hidden seats and the previous pick in the exclusions for a genuine reroll.
  if (pick === 'random-produce') {
    const pool = Object.keys(produce).filter(id => !guests.includes(id))
    if (!pool.length) return guests
    pick = pool[Math.floor(random() * pool.length)]
  }
  return guests.map((old, i) => seat === i ? pick : pick && old === pick ? guests[seat] : old)
}

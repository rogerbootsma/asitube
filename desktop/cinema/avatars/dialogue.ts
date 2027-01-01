import type { Cue } from '../../../contracts/types'
import { isProduce } from '../produce'
export const names = {
  monkey: 'Golden snub-nosed monkey',
  gorilla: 'Silverback gorilla',
  dog: 'German shepherd',
  tiger: 'Siberian tiger',
  fox: 'White nine-tailed fox',
}
// She needs a seat with room for nine tails. The other venues keep the first four.
const { fox: _, ...others } = names
export const roomNames: Record<string, string> = others
export type Animal = keyof typeof names
export const isAnimal = (s: string): s is Animal => Object.hasOwn(names, s)
// Fruit and vegetables can drive too. They share one set of lines, after the five animals.
export type Speaker = Animal | 'produce'
export const speaker = (id: string): Speaker | null => isAnimal(id) ? id : isProduce(id) ? 'produce' : null
export const row = (who: Speaker) => who === 'produce' ? Object.keys(names).length : Object.keys(names).indexOf(who)
export type Line = {
  at_ms: number
  duration_ms: number
  reaction: Cue['reaction']
  text: string
} & Partial<Record<Animal, string>>

// A small class-conditional unigram language model. Estimate P(token | intent)
// from example utterances. No history, film audio, account or network is needed.
const examples = {
  danger:
    'danger hurry run run help hide escape watch out screams explosion thunder scream gunfire fire chase monster hurry stop duck',
  mystery:
    'clue strange mysterious secret mystery locked disappear missing why nobody knows wonder puzzled hidden suspect evidence',
  success:
    'won cheers applause win victory won saved success made congratulations finally celebrate hooray',
  affection: 'love love kiss marry heart beautiful wonderful together hug wedding',
  sadness: 'lost crying cries tears died death dead sorry farewell grief mourn',
  hello: 'hello hey howdy hi morning greetings hello friend hello there hey you',
  name: 'who are you what is your name introduce yourself what animal species who driver chauffeur',
  funny:
    'joke make me laugh funny humour tell me joke hilarious laughs haha laughter chuckle chuckles giggle',
  opinion:
    'thoughts opinion like love film movie think enjoy enjoying favourite favorite good part scene',
  recap:
    'happened happen happening story repeat again last scene line say said miss missed recap dialogue confused what going on explain',
  feeling: 'how are you feeling scared afraid nervous happy excited sad okay worried',
  thanks: 'thanks thank cheers nice great awesome goodbye bye later',
  bell: 'doorbell door bell rang ring knock moon visitor outside',
  destination: 'where destination mars planet ride trip headed heading going travel',
  sun: 'sun sun sunshine sunlight star solar bright driving drives',
  keys: 'frog frog frog stole key keys holds holding has got valet',
}
type Intent = keyof typeof examples
const tokens = (line: string) =>
  line
    .toLowerCase()
    .match(/[a-z]+/g)
    ?.filter(
      (w) =>
        ![
          'the',
          'is',
          'am',
          'an',
          'i',
          'of',
          'a',
          'what',
          'in',
          'on',
          'you',
          'me',
          'tell',
          'my',
          'do',
          'to',
          'this',
          'it',
        ].includes(w),
    ) ?? []
const training = Object.entries(examples).map(([label, data]) => {
  const words = tokens(data)
  return { intent: label as Intent, words }
})
const vocabulary = new Set(training.flatMap((m) => m.words))
export function infer(question: string) {
  const inputs = tokens(question.slice(0, 200)).filter((w) => vocabulary.has(w))
  if (!inputs.length) return 'unknown'
  const scores = training
    .map(({ intent, words }) => {
      const logP = inputs.reduce(
        (s, w) =>
          s +
          Math.log(
            (0.15 + words.filter((x) => x === w).length) / (words.length + 0.15 * vocabulary.size),
          ),
        0,
      )
      return { intent, logP }
    })
    .sort((a, b) => b.logP - a.logP)
  return scores[0].logP - scores[1].logP < 0.21 ? 'unknown' : scores[0].intent
}

const replies = {
  hello: [
    'Hey, back seat buddy!',
    'Good to have you aboard.',
    'Welcome aboard, partner!',
    'Evening. Best seat in the house.',
    'Ah, company. Mind the tails.',
    'Hello from the produce aisle!',
  ],
  funny: [
    'Why did I take the banana? It had a peel.',
    'I tried stand-up. The ceiling disagreed.',
    'I parked by a tree. Business trip.',
    'I lost my stripes. Now I feel plain.',
    'Nine tails, one seat belt.',
    'I left the kitchen. Too many cooks.',
  ],
  feeling: [
    'Curious. Possibly too curious.',
    'Calm. I checked the brakes.',
    'Alert! Both ears on duty.',
    'Purring on the inside.',
    'Serene. All nine of me.',
    'Fresh. Ask me again in a week.',
  ],
  thanks: ['Any time, troublemaker.', 'Any time, friend.', 'Happy to help!', 'My pleasure.', 'The pleasure is mine. And theirs.', 'Any time, sprout.'],
  opinion: [
    'I like the surprises.',
    'I like a good mystery.',
    'I am tracking every clue.',
    'The timing is impeccable.',
    'I have seen older tricks. Few so pretty.',
    'A juicy plot. I approve.',
  ],
  unknown: [
    'Try asking about this scene.',
    'Ask me about the film or my name.',
    'I missed that. Try asking for a recap.',
    'That one is outside my script.',
    'Even I do not know that one.',
    'That went over my head. I have no neck.',
  ],
}
export const facts = [
  'The moon rang the doorbell.',
  'The moon wants a lift to Mars.',
  'We still do not know who drives the sun.',
  'The tree frog has the keys!',
]
export function answer(who: Speaker, question: string, comment = '') {
  const label = infer(question)
  if (label === 'name') return who === 'produce' ? 'I am your chauffeur. Freshly picked.' : 'I am your ' + names[who].toLowerCase() + ' chauffeur.'
  if (['bell', 'destination', 'sun', 'keys'].includes(label)) return 'We have not seen that yet.'
  if (label === 'recap') return comment || 'I need a subtitle first.'
  if (label === 'opinion' && comment) return comment
  const pick = row(who)
  return replies[label as keyof typeof replies]?.[pick] ?? replies.unknown[pick]
}
export function phrases(who: Speaker) {
  return [
    ...new Set([
      ...Object.values(replies).map((v) => v[row(who)]),
      ...facts,
      'We have not seen that yet.',
      'I need a subtitle first.',
      answer(who, 'your name'),
    ]),
  ]
}

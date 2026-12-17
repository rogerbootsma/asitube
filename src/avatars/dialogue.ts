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

// The eight bodies. Only who they are is known at once; the shape of a body
// (bodies/<code>.json) is fetched when the first person with that body comes in.
import hand from './hand.json'
const people = [['01', 'm', 'Chestnut quiff'], ['02', 'm', 'Coiled fade'], ['03', 'm', 'Black fringe'], ['04', 'f', 'Auburn bob'], ['05', 'f', 'Braided crown'], ['06', 'f', 'Brunette waves'], ['07', 'f', 'Black pixie'], ['08', 'f', 'High puff']].map(([code, sex, name]) => ({ code, sex, name }))
export default { people, hand }

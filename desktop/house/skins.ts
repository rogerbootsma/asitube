// The surfaces of the house: everything the station has, and a few of its own.
// Colour, metal, roughness, coat, coat roughness, soft edge, light through, pattern (and grain direction).
import {skinTable as station,pattern} from '../station/prototypes/station/skintable'
export {pattern}
export const skinTable:Record<string,number[]>={...station,
  'Teak deck':[.40,.235,.125,0,.46,.18,.22,0,0,12],
  'Hull pearl':[.82,.80,.765,0,.30,1,.05,0,0,1],
  'Hull deep':[.060,.105,.150,0,.34,1,.06,0,0,1],
  'Bronze':[.47,.32,.20,1,.26,0,.05,0,0,2],
  'Roof cream':[.80,.775,.73,0,.5,.35,.22,0,0,1],
  'Jade tile':[.045,.30,.31,0,.14,.6,.05,0,0,0],
  'Float red':[.62,.030,.026,0,.26,.8,.14,.05,0,0],
  'Float mint':[.10,.48,.36,0,.26,.8,.14,.05,0,0],
  'Float white':[.86,.84,.80,0,.28,.8,.12,.05,0,0],
  'Light lift':[.55,.86,1,0,.45,0,.05,0,0,10],
}
export const names=Object.keys(skinTable)

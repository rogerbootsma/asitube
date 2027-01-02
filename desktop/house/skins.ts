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
  // The garden (make/plants.ts). These come last: what stands from here on moves in the wind.
  'Garden monstera':[.020,.085,.028,0,.38,.42,.24,0,.38,30],
  'Garden paradise':[.042,.135,.040,0,.40,.30,.28,0,.48,30],
  'Garden fern':[.060,.175,.030,0,.52,0,.05,0,.55,30],
  'Garden grass':[.085,.180,.045,0,.44,.10,.3,0,.50,30],
  'Garden cushion':[.045,.135,.034,0,.48,.10,.3,0,.45,30],
  'Garden vine':[.040,.135,.036,0,.38,.28,.26,0,.45,30],
  'Garden stem':[.095,.150,.045,0,.45,.10,.3,0,.15,0],
  'Garden twig':[.15,.13,.085,0,.8,0,.05,0,.05,0],
  'Garden olive':[.105,.145,.060,0,.46,.12,.3,0,.30,30],
  'Garden fig':[.030,.110,.026,0,.34,.45,.22,0,.42,30],
  'Garden petal rose':[.80,.16,.27,0,.55,0,.05,.10,.45,27],
  'Garden petal white':[.88,.85,.78,0,.55,0,.05,.10,.45,27],
  'Garden petal violet':[.34,.20,.72,0,.55,0,.05,.10,.45,27],
}
export const names=Object.keys(skinTable)

// The private viewer has one resident cabin and one card stream. Coordinates
// are relative to the forward view, so a camera turn doesn't redirect the ears.
export type FlightTarget = { key: string; x: number; y: number; secondsLeft?: number }
export const cardAttention: {
  target?: FlightTarget
  passing: FlightTarget[]
  passingSide?: number
} = { passing: [] }

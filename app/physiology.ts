export type Focus = 'Chest' | 'Heart' | 'Lungs' | 'Body'
// Illustrative resting examples, not veterinary reference intervals.
export const profiles = {
  Human:[72,15], Dog:[84,18], Cat:[150,24], Rabbit:[210,42]
} as const
export type Species = keyof typeof profiles
export interface Lab {
  species: Species
  focus: Focus
  speed: number
  reset: number
  report: (seconds:number) => void
}

// Integrated sinusoidal rates keep motion continuous as the displayed rates vary.
export function physiology(t:number, species:Species='Human') {
  const [pulse,rate]=profiles[species]
  const cardiac = t*pulse/60 + .08*(1-Math.cos(.65*t))
  const respiratory = t*rate/60 + .08*(1-Math.cos(.2*t))
  const beat = cardiac-Math.floor(cardiac)
  const breath = respiratory-Math.floor(respiratory)
  return {
    pulse: Math.round(pulse + 3.12*Math.sin(.65*t)),
    rate: Math.round(rate + .96*Math.sin(.2*t)),
    contraction: beat < .42 ? Math.sin(Math.PI*beat/.42)**2 : 0,
    inflation: .5-.5*Math.cos(Math.PI*2*breath),
    inhaling: breath < .5,
    sway: .005*Math.sin(t*1.4)+.003*Math.sin(t*.8),
  }
}

export type Focus = 'Chest' | 'Heart' | 'Lungs' | 'Body'
export interface Lab {
  focus: Focus
  speed: number
  reset: number
  report: (seconds:number) => void
}

// Integrated sinusoidal rates keep motion continuous as the displayed rates vary.
export function physiology(t:number) {
  const cardiac = t*1.2 + .08*(1-Math.cos(.65*t))
  const respiratory = t/4 + .08*(1-Math.cos(.2*t))
  const beat = cardiac-Math.floor(cardiac)
  const breath = respiratory-Math.floor(respiratory)
  return {
    pulse: Math.round(72 + 3.12*Math.sin(.65*t)),
    rate: Math.round(15 + .96*Math.sin(.2*t)),
    contraction: beat < .42 ? Math.sin(Math.PI*beat/.42)**2 : 0,
    inflation: .5-.5*Math.cos(Math.PI*2*breath),
    inhaling: breath < .5,
    sway: .005*Math.sin(t*1.4)+.003*Math.sin(t*.8),
  }
}

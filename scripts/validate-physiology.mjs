import assert from 'node:assert/strict'
import {physiology,profiles} from '../app/physiology.ts'

for(const [species,[pulse,rate]] of Object.entries(profiles)){
  let previous=physiology(0,species), beats=0, breaths=0
  for(let i=1;i<=6000;i++){
    const sample=physiology(i/100,species)
    assert(sample.contraction>=0 && sample.contraction<=1)
    assert(sample.inflation>=0 && sample.inflation<=1)
    assert(sample.pulse>=pulse-4 && sample.pulse<=pulse+4)
    assert(sample.rate>=rate-1 && sample.rate<=rate+1)
    if(previous.contraction===0 && sample.contraction>0) beats++
    if(previous.inhaling && !sample.inhaling) breaths++
    previous=sample
  }
  assert(Math.abs(beats-pulse)<=1)
  assert.equal(breaths,rate)
  console.log(species,beats,'beats and',breaths,'breaths in one simulated minute')
}

import assert from 'node:assert/strict'
import {physiology} from '../app/physiology.ts'

let previous=physiology(0), beats=0, breaths=0
for(let i=1;i<=6000;i++){
  const sample=physiology(i/100)
  assert(sample.contraction>=0 && sample.contraction<=1)
  assert(sample.inflation>=0 && sample.inflation<=1)
  assert(sample.pulse>=68 && sample.pulse<=76)
  assert(sample.rate>=14 && sample.rate<=16)
  if(previous.contraction===0 && sample.contraction>0) beats++
  if(previous.inhaling && !sample.inhaling) breaths++
  previous=sample
}
assert(Math.abs(beats-72)<=1)
assert.equal(breaths,15)
console.log('Verified a minute of resting cardiac and respiratory cycles.')

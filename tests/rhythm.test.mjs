import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rhythm} from '../src/rhythm.js'
test('节律循环连续，吸呼半周期内心搏相位有差异',()=>{
 assert.deepEqual(rhythm(0),rhythm(4.8))
 assert.equal(rhythm(2.4).breath,1)
 assert.notEqual(rhythm(.2).beat,rhythm(2.6).beat)
 for(let i=0;i<480;i++){
   const {beat,breath,inhaling}=rhythm(i/100)
   assert(beat>=0&&beat<=1&&breath>=0&&breath<=1)
   assert.equal(inhaling,i<240)
 }
})

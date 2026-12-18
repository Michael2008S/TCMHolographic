import assert from 'node:assert/strict'
import {test} from 'node:test'
import {hours,minuteText,moment} from '../src/hours.js'
test('全天 1440 分钟与跨日回绕保持两小时一段',()=>{
 const samples=hours.map(()=>0)
 for(let i=0;i<1440;i++){
   const data=moment(i)
   assert.equal(data.item,hours[data.index])
   assert.equal(data.item,moment(i+1440).item)
   assert.equal(data.item,moment(i-1440).item)
   assert(data.phase>=0&&data.phase<1)
   if(i%120===60)assert.equal(data.phase,0)
   samples[data.index]++
 }
 assert(samples.every(n=>n===120))
 assert.equal(new Set(hours.map(h=>h.guide)).size,12)
 assert.equal(moment(0).item.id,'GB')
 assert.equal(moment(59).item.id,'GB')
 assert.equal(moment(60).item.id,'LR')
 assert.equal(minuteText(-1),'23:59')
})

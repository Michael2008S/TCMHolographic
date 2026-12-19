import assert from 'node:assert/strict'
import {test} from 'node:test'
import {hourReading,hours,minuteText,moment} from '../src/hours.js'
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
test('十二时辰各有独立的循行摘句、白话和图解锚点',()=>{
 assert.equal(new Set(hours.map(h=>hourReading(h.id).key)).size,12)
 for(const h of hours){
   const item=hourReading(h.id)
   assert.equal(item.id,h.id)
   assert(item.plain&&item.line&&item.heading&&item.span.length===2)
   assert.equal(item.review,'pending')
 }
 assert.equal(hourReading('LU').line,'循魚際，出大指之端')
 assert.equal(hourReading('XX'),undefined)
})

test('现代科普不编码经脉、时段或个人峰值，资料可追溯',async()=>{
 const {circadian}=await import('../src/circadian.js')
 assert.equal(circadian.length,12)
 assert.equal(new Set(circadian.map(c=>c.title)).size,12)
 for(const card of circadian){
   assert.deepEqual(Object.keys(card),['title','text','source'])
   assert(!/经脉|时辰|活跃期|排毒/.test(card.text))
   assert.match(card.source.url,/^https:\/\/(www\.nhlbi|nigms)\.nih\.gov\//)
 }
})

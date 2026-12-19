import {test} from 'node:test'
import assert from 'node:assert/strict'
import {terms,currentTerm,termStart,solarLongitude} from '../src/solarTerms.js'
import {catalog} from '../src/structures.js'
import {findEntries} from '../src/atlasIndex.js'
import {solarPage} from '../src/almanac.js'

test('二十四节气均能检索，独立任务只使用已收录的人体图层',()=>{
 const ids=new Set(catalog.map(([key])=>key))
 assert.equal(terms.length,24)
 for(const field of ['name','title','prompt','longitude','poem'])assert.equal(new Set(terms.map(t=>t[field])).size,24)
 for(const t of terms){
   assert.equal(t.season,Math.floor(t.index/6))
   assert.equal(t.longitude,(315+15*t.index)%360)
   const first=findEntries(t.name).matches[0]
   assert.equal(first.kind,'term',t.name)
   assert.equal(first.key,t.index)
   assert(t.ids.length&&t.ids.every(key=>ids.has(key)),t.name)
   assert(t.motif)
 }
})
test('太阳黄经按 15 度递增，零度、跨年与交节前一毫秒正确归属',()=>{
 for(const year of [2000,2024,2026,2027,2028,2050]){
   for(const {index,longitude} of terms){
     const start=termStart(year,index)
     const angle=Math.abs(solarLongitude(start)-longitude)
     assert(Math.min(angle,360-angle)<.000001)
     assert.deepEqual(currentTerm(start-1),{year:index?year:year-1,index:(index+23)%24})
     assert.deepEqual(currentTerm(start),{year,index})
     assert.deepEqual(currentTerm(start+1),{year,index})
   }
 }
 assert.match(solarPage(Date.UTC(2027,0,1)),/data-term="21" aria-current="true"/)
 assert.match(solarPage(Date.UTC(2027,0,29)),/data-term="23" aria-current="true"/)
})
test('2026 年交节日与香港天文台公历表逐项对照，按 UTC+8 取日',()=>{
 const dates=terms.map(({index})=>new Date(termStart(index<22?2026:2025,index)+8*3600000).toISOString().slice(5,10))
 assert.deepEqual(dates,'02-04 02-18 03-05 03-20 04-05 04-20 05-05 05-21 06-05 06-21 07-07 07-23 08-07 08-23 09-07 09-23 10-08 10-23 11-07 11-22 12-07 12-22 01-05 01-20'.split(' '))
})

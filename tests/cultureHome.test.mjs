import test from 'node:test'
import assert from 'node:assert/strict'
import {hours} from '../src/hours.js'
import {readings} from '../src/readings.js'
import {wristLines} from '../src/wristQuiz.js'
import {readingReturn,revisit} from '../src/revisit.js'
import {destination} from '../src/daily.js'

test('十二条经脉、时辰和古籍的次日建议均来自公开目录，复用原句',()=>{
 assert.deepEqual(wristLines.map(r=>r.key),['LU-surface','LU-fork'])
 const scenes=[...readings.map(r=>({kind:'reading',reading:{key:r.key}}))]
 for(const {id} of hours){
   for(const kind of ['route','clock'])scenes.push({kind,path:{id}})
   scenes.push({kind:'projection',plan:{index:0,steps:[{kind:'route',id}]}})
 }
 for(const s of scenes){
   const entry=readingReturn(s)
   assert(entry.links.length>=2)
   assert(entry.links.every(v=>destination(v.key)))
   if(s.kind==='reading')assert(!entry.links.some(v=>v.key==='reading:'+s.reading.key))
   if(s.kind==='clock')assert(!entry.links.some(v=>v.type==='clock'))
 }
 assert(!readingReturn({kind:'route',path:{id:'CV'}}))
})
test('跨闰日接续腕后两条线，停记和过期的足迹不触发建议',()=>{
 const now=new Date(2028,2,1),at=+new Date(2028,1,29,23,56)
 const scene={kind:'projection',plan:{steps:[{kind:'fork',id:'LU'}],index:0}}
 const record={saved:[],recent:[{scene,at}]}
 assert(!revisit(record,now,false))
 assert(!revisit(record,new Date(2028,2,2),true))
 assert.match(revisit(record,now,true).name,/腕后两条线/)
})

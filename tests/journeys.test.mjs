import {test} from 'node:test'
import assert from 'node:assert/strict'
import {classics} from '../src/journeys.js'
import {channels} from '../src/routes.js'
import {hours,period} from '../src/hours.js'
import {interests,cleanPins} from '../src/trail.js'
import {parseBackup} from '../src/library.js'
import {nodes} from '../src/graph.js'
import {stops} from '../src/inscriptions.js'
import {read} from '../src/learning.js'
import {lessons} from '../src/cases.js'
import {labPanel} from '../src/lab.js'

test('古籍选句与时辰覆盖十二经，镜头锚点存在，时辰在午夜连续',()=>{
 assert.deepEqual(classics.map(([k])=>k),hours.map(h=>h.id))
 assert.equal(new Set(hours.map(h=>h.id)).size,12)
 for(const [id,line,hint,index] of classics){
   assert(channels[id].points[index]?.id&&hint&&line)
 }
 const span=Array.from({length:24},(_,hour)=>hours[period(hour)].label)
 assert.equal(span[0],span[23])
 for(const {label} of hours)assert.equal(span.filter(h=>h===label).length,2)
})
test('内经图二十处均有解读，沙盘任意两条不同路径均可配对',()=>{
 assert.equal(stops.length,20)
 for(const item of stops)assert(item[0]&&item[2]&&item[5]>1)
 assert.equal(Object.keys(lessons).length,7)
 for(const a of Object.keys(lessons))for(const b of Object.keys(lessons)){
   if(a===b)continue
   const html=labPanel(a,b,b,70)
   assert(html.includes(lessons[a].title)&&html.includes(lessons[b].title))
   assert(html.includes('data-track="1" aria-pressed="true"'))
 }
})
test('地图只接受六个以内的可打开主题，旧备份可恢复，未知编号不写入',()=>{
 for(const id of interests)assert(nodes.get(id)?.action,id)
 const old={format:'guanluo/1',edition:'1',stars:['lu'],current:null,progress:read(null)}
 assert.deepEqual(parseBackup(old).map,[])
 assert.deepEqual(parseBackup({...old,map:['LU','LI','LU']}).map,['LU','LI'])
 assert.throws(()=>parseBackup({...old,map:['<script>']}))
 assert.throws(()=>cleanPins(interests.slice(0,7)))
})

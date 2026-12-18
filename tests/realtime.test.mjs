import {test} from 'node:test'
import assert from 'node:assert/strict'
import {detector,likelyEcho} from '../src/realtime.js'
import {command,lectures} from '../src/lectures.js'
import {channels} from '../src/routes.js'
import {nodes,edges} from '../src/graph.js'

function microphone(speaking=false){
 const events=[]
 let count=0
 const d=detector({speaking:()=>speaking,start(){events.push('start')},finish(){events.push(count);count=0},chunk(a){
   assert.ok(a instanceof Int16Array)
   count+=a.length
 }})
 return {events,feed(blocks,volume=0){
   for(let i=0;i<blocks;i++)d.push(new Float32Array(128).fill(volume))
 },reset:d.reset}
}
test('Speech onset, pre-roll and a pause yield exactly one utterance',()=>{
 const m=microphone()
 m.feed(1000,.002);m.feed(3,.3);m.feed(100)
 assert.deepEqual(m.events,[])
 m.feed(9,.06);assert.deepEqual(m.events,[])
 m.feed(1,.06);assert.deepEqual(m.events,['start'])
 m.feed(20,.06);m.feed(93);assert.equal(m.events.length,1)
 m.feed(1);m.feed(1500)
 assert.deepEqual(m.events,['start',6400+(20+94)*128])
})
test('Teacher playback uses a higher interruption threshold and bounds each stream',()=>{
 const m=microphone(true)
 m.feed(100,.015);m.feed(14,.1)
 assert.deepEqual(m.events,[])
 m.feed(1,.1);assert.deepEqual(m.events,['start'])
 m.feed(2450,.1)
 assert.deepEqual(m.events,['start',320000])
 m.feed(30,.1);m.feed(100)
 assert.equal(m.events.length,4)
})
test('Pending detector state clears without a spontaneous second interrupt',()=>{
 const m=microphone()
 m.feed(9,.4);m.reset();m.feed(3,.4);m.feed(500)
 assert.deepEqual(m.events,[])
 assert.ok(likelyEcho('图谱中的记录。','先看图谱中的记录。'))
 assert.ok(!likelyEcho('再讲讲','我们来再讲讲。'))
 assert.equal(command('继续上课！'),'resume')
 assert.equal(command('先停一下'),'pause')
 assert.equal(command('我应该继续吃药吗'),undefined)
})
test('Every close reading uses the correct meridian and point edges',()=>{
 for(const c of Object.values(channels)){
   const [whole,a,b,z]=lectures[c.id].slides
   assert.equal(whole.id,c.id)
   assert.equal(a.id,c.points[0].id)
   assert.equal(z.id,c.points.at(-1).id)
   for(const s of [a,b,z]){
     assert.equal(nodes.get(s.id).action[1],c.id)
     assert.ok(s.refs.some(k=>edges.find(e=>e.id===k).from===s.id))
   }
 }
})
test('All phase and organ pair examples cite the displayed direction',()=>{
 for(const [key,relation] of [['generate','相生'],['restrain','相克'],['pair','表里']]){
   for(const s of lectures[key].slides){
     const edge=edges.find(e=>e.id===s.refs[0])
     assert.equal(edge.from,s.id)
     assert.equal(edge.relation,relation)
     assert.ok(s.title.endsWith(edge.to)||s.title.slice(0,-1).endsWith(edge.to))
   }
 }
})

import assert from 'node:assert/strict'
import test from 'node:test'
import {readings} from '../src/readings.js'
import {inquiry,excerptPath} from '../src/cultureLinks.js'
import {nodes} from '../src/graph.js'
import {channels} from '../src/routes.js'
import {readingPlan} from '../src/relationPath.js'
import {pairReference} from '../src/bodyLinks.js'

test('十四段原文引入十二组经脉方向及腕后补读，深部位置不代入体表点',()=>{
 for(const r of readings){
   const p=excerptPath(r)
   assert(!excerptPath({...r}))
   assert.equal(p.kind,r.kind==='fork'?'wrist':'bridge')
   if(r.kind==='surface')assert.equal(p.from,channels[r.id].points[r.point].id)
   else if(r.kind==='deep'){
     assert.equal(p.from,'LU');assert.equal(p.to,'大肠')
     assert(!readingPlan(p).some(s=>s.kind==='point'||s.kind==='belongs'))
   }else assert.deepEqual(p.edges.map(e=>e.id),['R04','R05'])
 }
})

test('每个可对读节点在三种语言下都有双原文、导读题和四组真实课程，心包和三焦无解剖替代',()=>{
 const groups=new Map()
 let eligible=0
 for(const {id,type,action} of nodes.values()){
   const should=['经穴','经脉','脏腑'].includes(type)&&!channels[action[1]].midline
   for(const lang of ['zh-CN','zh-Hant','en']){
     const card=inquiry(id,lang)
     assert.equal(!!card,should,id)
     if(!should)continue
     const {lines,paths,ask}=card
     assert.equal(lines.length,2)
     assert.equal(lines[0].channel,action[1])
     assert.equal(lines[1].channel,channels[action[1]].partner.id)
     assert(lines.every(r=>r.plain&&r.line&&r.name&&r.source.startsWith('https://')&&nodes.has(r.point)))
     assert(paths.every(p=>p.edges.some(e=>e.id===card.id)&&readingPlan(p).length===6))
     assert.equal(paths[2].from,type==='经穴'?id:lines[0].point)
     assert.equal(!!pairReference(card.id),!['PC','TE'].includes(action[1]))
     assert.equal(paths.length,4)
     if(lang==='en')groups.set(card.id,ask)
   }
   if(should)eligible++
 }
 assert.equal(eligible,333)
 assert.equal(new Set(groups.values()).size,6)
})

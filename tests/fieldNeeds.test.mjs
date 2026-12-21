import test from 'node:test'
import assert from 'node:assert/strict'
import {candidates} from '../tools/field-candidates.mjs'
import {reviewNeeds,sheet,checked} from '../tools/field-study.mjs'
import {parseScene} from '../src/shareLink.js'
import {creatorChoice} from '../src/creatorClip.js'
import {studies} from '../src/detailAtlas.js'
import {frameFor} from '../src/teachingFrames.js'

test('只重放目录中的 271 个缺少专用讲解的定格和 315 个模型位置',()=>{
 for(const [kind,n] of [['motion',271],['model',315]]){
   const list=candidates[kind]
   assert.equal(list.length,n)
   assert.equal(new Set(list.map(item=>item.hash)).size,n)
   for(const item of list){
     assert.equal(parseScene(item.hash)?.kind,'study')
     assert(item.sources.length&&item.sources.every(e=>e.url.startsWith('https://')))
     if(kind==='motion')assert(creatorChoice(item.hash).structureOnly)
   }
   for(const value of [n+1,'私人备注',.5,-1]){
     const data=sheet('v','h')
     data.people[1][kind]=value
     assert.throws(()=>checked(data,'v','h'))
   }
 }
})
test('1059 个复查入口只改变一个条件，保留部件、原始来源与对应复核目录',()=>{
 let total=0
 for(const [kind,list] of Object.entries(candidates))for(const item of list){
   const {comparisons,reviews}=item
   const s=parseScene(item.hash)
   const keys=reviews.map(([,key])=>key)
   assert(keys.includes('parts/study-'+s.id+(studies[s.id].bilateral?'-'+s.side:'')))
   assert(keys.includes('shot/'+(s.solo?'solo':'detail')+'/'+s.id+'.'+s.focus))
   assert.equal(keys.includes('parts/lobe-fit'),s.id==='pulmonary'&&(s.focus>=3&&s.focus<=17||s.focus>=22))
   assert(comparisons.length>0)
   assert.equal(new Set(comparisons.map(r=>r.hash)).size,comparisons.length)
   for(const {hash} of comparisons){
     total++
     const t=parseScene(hash)
     assert.deepEqual([t.kind,t.id,t.focus],[s.kind,s.id,s.focus])
     assert.equal(['solo','side','frame'].filter(k=>t[k]!==s[k]).length,1)
     if(kind==='motion'){
       assert.equal(t.side,s.side)
       const f=frameFor(t,t.frame)
       assert(f&&f.group===frameFor(s,s.frame).group)
       assert(item.sources.some(r=>r.url===f.source.url))
     }else{
       assert(!t.frame)
       if(t.side!==s.side)assert(studies[s.id].bilateral)
     }
   }
 }
 assert.equal(total,1059)
})
test('单次和重复反馈分开统计，实机未测、遇阻或掉帧不建议扩充',()=>{
 const data=sheet('v','h')
 assert.deepEqual(reviewNeeds(data).items,[])
 Object.assign(data.people[0],{motion:1,model:1})
 data.people[1].model=1
 const result=reviewNeeds(data)
 assert.deepEqual(result.items.map(r=>[r.kind,r.count]),[['model',2],['motion',1]])
 assert.match(result.advice,/尚未完成/)
 for(const row of Object.values(data.phones)){
   for(const k of Object.keys(row))row[k]=1
   Object.assign(row,{eco:24,smooth:30,high:60,ultra:60,ms:1800})
 }
 assert.match(reviewNeeds(data).advice,/来源和空间/)
 data.phones.ios.smooth=29
 data.phones.android.memory=2
 assert.equal(reviewNeeds(data).issues.length,2)
 assert.match(reviewNeeds(data).advice,/暂缓扩充/)
})
test('只迁移同构建的完整旧表，保留原记录和未测状态',()=>{
 const data=sheet('v','h')
 data.format='guanluo-study/1'
 for(const person of data.people){delete person.motion;delete person.model;delete person.course}
 data.people[0].wrist=2
 const updated=checked(data,'v','h')
 assert.equal(updated.people[0].wrist,2)
 assert.equal(updated.people[0].motion,0)
 assert.throws(()=>checked(data,'v','other'))
 data.people[0].extra='name'
 assert.throws(()=>checked(data,'v','h'))
})

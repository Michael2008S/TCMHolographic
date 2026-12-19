import test from 'node:test'
import assert from 'node:assert/strict'
import {describeShare,parseScene} from '../src/shareLink.js'
import {topicAt} from '../src/publicScene.js'
import {cardCopy} from '../src/mediaCard.js'
import {labState} from '../src/variations.js'
import {nodes} from '../src/graph.js'
import {herbs} from '../src/herbs.js'

function check(scene,kind){
 const s=describeShare({...scene,private:'SECRET',query:'SECRET'})
 assert.ok(s?.hash,JSON.stringify(scene))
 const target=parseScene(s.hash)
 assert.equal(target?.kind,kind)
 assert(!JSON.stringify([s,target]).includes('SECRET'))
 if(!s.linkOnly)assert.match(cardCopy(s.hash).source[1],/^https:/)
 return target
}
test('五项独立漫游只带进度和景点，站点与人生阶段不含答案',()=>{
 for(const id of ['left','right','aorta']){
   const t=check({exhibit:{type:'tube',id,time:.43242,outside:true,x:1}},'tube')
   assert.equal(t.time,.432);assert(t.outside&&!('x' in t))
 }
 assert.equal(check({exhibit:{type:'hand',time:24.52}},'hand').time,24.52)
 for(let id=0;id<=20;id++)assert.equal(check({exhibit:{type:'land',id}},'land').index,id)
 for(const [kind,count,steps] of [['term',24,1],['season',4,3],['life',6,2]]){
   for(let index=0;index<count;index++)for(let step=0;step<steps;step++){
     const topic={kind,index,step,answer:'SECRET'}
     assert.deepEqual(check({topic},kind),topicAt(topic))
   }
 }
})
test('专题、关系网络、精细观察、沙盘和传统归经只从内置清单取值',()=>{
 const lab=labState('heartSpleen',true);lab.enabled[0]=true
 assert.deepEqual(check({kind:'lab',lab},'lab').lab,lab)
 for(const id of Object.keys(herbs))assert.equal(check({kind:'herb',id,time:.55,unison:true},'herb').id,id)
 for(const root of nodes.keys())assert.equal(check({kind:'network',root,mode:'3d',side:'R'},'net').root,root)
 assert.equal(check({kind:'anatomy',anatomy:{plate:{study:'wrist',focus:2,solo:2},closeSide:'R'}},'study').side,'R')
 assert.equal(check({kind:'formula',lesson:{id:'sjzt',group:0,focus:'人参'}},'formula').lesson.focus,'人参')
 for(const token of ['term/24/0','season/0/3','life/6/0','life/2/1/0','land/21','hand/3001','tube/__proto__/1/0','hand/12/play','study/heart/L/999/0','net/00/-/2d/R','lab/heartCase/toString/1/110/10/0/1','image/toString','pathways/cough/3/0'])
   assert.equal(parseScene('#scene/1/'+token),null,token)
})

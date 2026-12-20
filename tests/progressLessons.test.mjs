import test from 'node:test'
import assert from 'node:assert/strict'
import {addVisit,emptyVisits,cleanVisits} from '../src/visits.js'
import {studies,studyPieces} from '../src/detailAtlas.js'
import {topicBook} from '../src/topicBook.js'
import {topicScript,timeFor} from '../src/topicShots.js'
import {topicKey} from '../src/publicScene.js'
import {progressOf} from '../src/atlasProgress.js'
import {parseBackup} from '../src/library.js'
import {read} from '../src/learning.js'
import {catalog} from '../src/structures.js'
const common={
 pose:{time:8,rate:.5,breathing:true,beating:false},camera:{eye:[0,0,3],target:[0,0,0],zoom:2.5},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:null,overlay:null}
}
const plan=(steps,index=0)=>({...common,kind:'projection',plan:{steps,index,t:.42,sound:false,extra:[]}})
const page=(selected,topic,plate,closeSide='L')=>({...common,kind:'anatomy',topic,anatomy:{selected,closeSide,closeup:'',slice:null,plate,mix:false}})
const marks=(...scenes)=>progressOf(cleanVisits({version:1,saved:scenes.map((scene,at)=>({at,scene})),recent:[]}))
test('节气、季节和人生阶段只计当前站点，讲解、回顾和专题共用编号',()=>{
 for(const [key,t] of topicBook){
   if(t.kind==='clock')continue
   const direct=page(t.ids,t)
   for(const length of [4,5,6]){
     const steps=topicScript(t,length)
     let current
     for(const [i,s] of steps.entries()){
       current=timeFor(s)||current
       const view=marks(plan(steps,i))
       assert.deepEqual([...view.topics],[topicKey(current)],key)
       if(timeFor(s))assert.deepEqual(view.areas,marks(page(current.ids,current)).areas)
     }
     assert.deepEqual([...marks(direct,plan(steps),plan(steps,length-1)).topics],[key])
   }
 }
 const sequence=topicScript(topicBook.get('term/0/0'),6)
 sequence[1]={kind:'part',id:'feet',view:'front'}
 assert.equal(marks(plan(sequence,1)).topics.size,0)
 assert.equal(marks(plan([{kind:'relation',id:'G31'}])).areas.size,0)
})
test('原位与单看均按局部归区，双侧合并，独立结构和剖面不额外点亮全身',()=>{
 for(const [study,spec] of Object.entries(studies)){
   const area=study==='wrist'?'hand':study==='ankle'?'foot':'chest'
   for(const [focus] of studyPieces(study).entries()){
     for(const side of spec.bilateral?['L','R']:['L']){
       for(const kind of ['detail','solo']){
         const step={kind,id:study+'.'+focus,...(spec.bilateral?{side}:{})}
         const direct=page(spec.ids,null,{study,focus,solo:kind==='solo'?focus:-1},side)
         assert.deepEqual([...marks(plan([step])).areas],[area])
         assert.deepEqual([...marks(direct).areas],[area])
       }
     }
   }
 }
 for(const [id] of catalog){
   for(const step of [{kind:'part',id,view:'side'},{kind:'slice',id,axis:'x'}]){
     assert.deepEqual(marks(plan([step])).areas,marks(page([id])).areas,id)
   }
 }
 assert.deepEqual([...marks(plan([{kind:'fork',id:'LU',side:'R'}])).areas],['hand'])
})
test('同一暂停镜头更新心跳时间不占重复位置，机位和播放位置变化仍可独立保存',()=>{
 const s=plan(topicScript(topicBook.get('term/10/0'),6))
 let state=addVisit(emptyVisits(),s,true,1)
 state=addVisit(state,{...s,pose:{...s.pose,time:9},camera:{...s.camera,zoom:2.500000001}},true,2)
 assert.equal(state.saved.length,1)
 assert.equal(state.saved[0].scene.pose.time,9)
 state=addVisit(state,{...s,camera:{...s.camera,zoom:2.6}},true,3)
 state=addVisit(state,{...s,plan:{...s.plan,t:.56}},true,4)
 assert.equal(state.saved.length,3)
 assert.equal(progressOf(state).topics.size,1)
})
test('旧备份在读取时补算，自动合并保留已看，清空和删除不隐式开记录',()=>{
 let state=emptyVisits()
 const keys=[...topicBook.keys()].filter(k=>k.startsWith('term/'))
 for(const key of keys){
   const steps=topicScript(topicBook.get(key),6)
   const scene=plan(steps)
   state=addVisit(state,scene,true)
   state=addVisit(state,scene,true)
 }
 assert.equal(state.saved.length,24)
 const data=parseBackup({format:'guanluo/1',edition:'2',stars:[],current:null,progress:read(null),map:[],visits:state,track:true})
 assert.deepEqual([...progressOf(data.visits).topics].sort(),keys.sort())
 assert(!('track' in data))
 assert.equal(progressOf({...data.visits,saved:state.saved.slice(1)}).topics.size,23)
 assert.equal(progressOf(emptyVisits()).topics.size,0)
 const steps=topicScript(topicBook.get('season/0/0'),6)
 let trail=emptyVisits()
 for(let i=0;i<steps.length;i++)trail=addVisit(trail,plan(steps,i))
 assert.equal(trail.recent.length,1)
 assert.equal(progressOf(cleanVisits(trail)).topics.size,3)
 assert.equal(progressOf(cleanVisits({...trail,recent:[]})).topics.size,2)
})

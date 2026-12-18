import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {lessons,citations} from '../src/cases.js'
import {changes,labState,labHistory,conditions,diagrams,explain} from '../src/variations.js'
import {createSimulation} from '../src/simulation.js'

test('七案八组条件各有不同三维输出，常态与原案在两端一致',()=>{
 const scene=new T.Scene()
 const set=createSimulation(scene,new T.Texture())
 const frame=d=>{
   set('simulation',d,.92)
   const values=[]
   scene.traverseVisible(m=>{
     if(m.isMesh&&m.renderOrder!==21)values.push([m.id,m.geometry.drawRange.count,m.position.toArray()])
   })
   return JSON.stringify(values)
 }
 for(const id of Object.keys(lessons)){
   const s=labState(id,true),states=new Set()
   assert.equal(conditions[id].length,3)
   assert(lessons[id].sources.every(k=>citations[k][1].startsWith('https://')))
   for(let mask=0;mask<8;mask++){
     s.enabled=s.enabled.map((_,i)=>!!(mask&1<<i))
     const [a,b]=diagrams(s)
     assert.equal(changes(s).length,s.enabled.filter(on=>!on).length)
     const result=frame(b)
     states.add(result)
     if(!mask)assert.equal(result,frame({...a,normal:true}))
     if(mask===7)assert.equal(result,frame(a))
     assert(explain(s,1).every(Boolean))
   }
   assert.equal(states.size,8,id)
 }
})
test('沙盘条件和进度的撤销记录与当前选择相互独立',()=>{
 const h=labHistory(),s=labState('heartCase',true)
 h.keep(s);s.enabled[1]=true;s.time=.12
 const before=h.undo(s)
 assert(!before.enabled[1]&&before.time!==s.time)
 for(let i=0;i<44;i++)h.keep(s)
 assert.equal(h.size,32);h.clear()
 assert.equal(h.size,0)
})

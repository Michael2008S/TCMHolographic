import test from 'node:test'
import assert from 'node:assert/strict'
import {frameShots,frameShot} from '../src/frameShots.js'
import {creatorChoices} from '../src/creatorLanguages.js'
import {findEntries} from '../src/atlasIndex.js'
import {resolveLesson,lecturePlan} from '../src/lecture.js'
import {sceneWords} from '../src/sceneLanguages.js'
import {displayShot,storyboard} from '../src/storyboard.js'
import {traditionalText} from '../src/chineseScript.js'

test('30 个动作的连写、间隔号、空格和三语标题均匹配普通与单看镜头',()=>{
 const list=frameShots.filter(s=>frameShot(s).study)
 assert.equal(list.length,30)
 for(const s of list){
   const label=frameShot(s).label
   for(const name of [label,traditionalText(label),displayShot(s,'en').title]){
     for(const sep of ['',' ',' · ']){
       const text=name.replace(' · ',sep)
       const expected=[s.id,s.id+'.solo']
       const results=findEntries(text).matches
       assert.deepEqual(results.filter(e=>e.kind==='frame').map(e=>e.key),expected,text)
       if(s.id.startsWith('cage.')&&/膈肌/.test(text))assert(results.some(e=>e.still?.id==='pulmonary'))
       assert.deepEqual(creatorChoices(text).map(r=>r.step.id),expected,text)
     }
   }
   assert.deepEqual(findEntries(label+'单看').matches.filter(e=>e.kind==='frame').map(e=>e.key),[s.id+'.solo'])
 }
 assert.deepEqual(findEntries('二尖瓣射血','经脉').matches,[])
 for(const q of ['我的二尖瓣射血怎么办','<二尖瓣射血>','左肺中叶吸气末'])assert(!findEntries(q).matches.some(e=>e.kind==='frame'))
})
test('腕后别名在创作中优先显示同侧带手骨的镜头',()=>{
 for(const [q,side] of [['右側腕後兩條線','R'],['Left wrist branch','L'],['右腕后双线','R']]){
   assert.deepEqual(creatorChoices(q).map(e=>e.key),['fork:LU.hands:'+side,'fork:LU:'+side])
 }
})

test('26 组部件的阶段在搜索、创作和开讲中选择同一镜头，保留语种、单看与时长',()=>{
 for(const step of frameShots.filter(s=>frameShot(s).study)){
   const entry=frameShot(step)
   const typed=entry.label.replace(' · ','的')
   const en=displayShot(step,'en').title
   for(const name of [typed,traditionalText(typed),typed+'期',typed.replace('的',' 的 '),en]){
     const ids=[step.id,step.id+'.solo']
     assert.deepEqual(findEntries(name).matches.filter(e=>e.kind==='frame').map(x=>x.key),ids,name)
     assert.deepEqual(creatorChoices(name).map(x=>x.step.id),ids,name)
     const list=lecturePlan('用25秒讲解'+name)
     assert.equal(list[0]?.id,step.id,name)
     assert.equal(list.reduce((n,x)=>n+x.seconds,0),25)
   }
   assert.equal(lecturePlan('看看'+typed)[0]?.id,step.id)
   assert.equal(lecturePlan('讲解单看'+typed)[0]?.id,step.id+'.solo')
   assert.equal(lecturePlan(sceneWords('Explain the '+en+' in 20 seconds').cn)[0].id,step.id)
 }
})
test('只知道器官或部件与阶段不符时先确认，保留原定时长，禁止改讲泛肺轮廓',()=>{
 for(const [phrase,count] of [['左肺的吸气末',2],['右肺的呼气末',3],['心脏的射血期',4],['肺部的呼气末',5],['二尖瓣的吸气末',3],['左肺上叶的射血期',2],['左肺中叶的吸气末',0]]){
   const {steps,clarification}=resolveLesson('用25秒讲解'+phrase)
   assert.deepEqual(steps,[],phrase)
   assert.deepEqual(storyboard('看看'+phrase),[],phrase)
   assert.equal(clarification?.choices.length,count,phrase)
   for(const {label,query} of clarification.choices){
     const list=lecturePlan(query)
     assert.equal(frameShot(list[0])?.label,label)
     assert.equal(list.reduce((n,x)=>n+x.seconds,0),25)
   }
 }
 for(const text of ['不要讲解二尖瓣的射血期','用19秒讲解左肺的吸气末','二尖瓣的射血期怎么治','推荐二尖瓣的射血期','看看左肺的吸气末怎么办','<二尖瓣的射血期>']){
   const {steps,clarification}=resolveLesson(text)
   assert(!steps.length&&!clarification,text)
 }
 assert(!resolveLesson('吸气末').clarification)
})

test('只看、仅看、只显示和阶段前置在四个入口使用相同的 26 组动作',()=>{
 for(const step of frameShots.filter(s=>frameShot(s).study)){
   const [name,phase]=frameShot(step).label.split(' · ')
   const text=name+'的'+phase,reverse=phase+'的'+name
   for(const [q,solo] of [[reverse,false],['只看'+text,true],['仅看'+text,true],['只显示'+text,true],['只看'+reverse,true],[traditionalText('仅看'+reverse),true]]){
     const wanted=solo?step.id+'.solo':step.id
     const keys=solo?[wanted]:[wanted,wanted+'.solo']
     const matches=findEntries(q).matches
     assert.deepEqual(matches.filter(hit=>hit.kind==='frame').map(hit=>hit.key),keys,q)
     assert.deepEqual(matches.filter(hit=>hit.kind!=='frame').map(hit=>hit.still.id),name==='膈肌'?['pulmonary']:[],q)
     assert.deepEqual(creatorChoices(q).map(hit=>hit.step.id),keys,q)
     for(const steps of [lecturePlan(q),storyboard(q),lecturePlan('用25秒讲解'+q)]){
       assert.equal(steps[0]?.id,wanted,q)
     }
   }
 }
 const c=resolveLesson('用25秒讲解只看吸气末的左肺').clarification
 assert.deepEqual(c.choices.map(x=>x.label),['左肺上叶 · 吸气末 · 单看','左肺下叶 · 吸气末 · 单看'])
 for(const {query} of c.choices){
   const steps=lecturePlan(query)
   assert(steps[0].id.endsWith('.solo'))
   assert.equal(steps.reduce((n,s)=>n+s.seconds,0),25)
 }
 for(const q of ['只显示吸气末的左肺中叶','仅看左肺上叶的充盈期','只看吸气末的人工肺','不要只看二尖瓣的射血期','只看左肺上叶的吸气末怎么办']){
   assert.equal(storyboard(q).length,0,q)
   assert(!findEntries(q).matches.some(x=>x.kind==='frame'),q)
 }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {exercise,checkExercise,formulas,compareFormulas,pathways,studyQuery} from '../src/study.js'
import {formulaState,formulaView,pathState,pathView,studyEvidence} from '../src/studyPanel.js'
import {nodes,edges,sources,pathBetween} from '../src/graph.js'
import {lessons} from '../src/cases.js'
import {parseQuery,normalize} from '../src/knowledge.js'
import {prepareLesson} from '../src/teacher.js'

test('Composition, role labels and ingredient groups match the cited version of each formula',()=>{
 for(const [id,f] of Object.entries(formulas)){
   assert.deepEqual(nodes.get(id).action,['formula',id])
   assert.equal(nodes.get(id).name,f.name)
   const expected=Object.keys(f.roles).sort()
   const links=edges.filter(e=>e.from===id&&e.relation==='组成含')
   assert.deepEqual(links.map(e=>e.to).sort(),expected)
   assert.ok(links.every(e=>e.source===f.source))
   assert.deepEqual([...new Set(f.groups.flatMap(g=>g.ids))].sort(),expected)
   assert.deepEqual(prepareLesson('讲讲'+f.name).ids,[id])
   const state=formulaState(id)
   for(const key of [f.source,...f.notes])assert.ok(studyEvidence('formula',state).includes(sources[key].url))
   for(const [group,g] of f.groups.entries()){
     const {diagram,info}=formulaView({...state,group,focus:g.ids[0]})
     assert.equal(diagram.match(/class="lit"/g).length,2*g.ids.length)
     assert.ok(info.includes(g.text))
     assert.doesNotMatch(diagram+info,/undefined|NaN|\d+克/)
   }
 }
})
test('Formula comparison uses exact names and preserves the distinction between composition and preparation',()=>{
 assert.deepEqual(compareFormulas('xys','sjzt'),[['白术','茯苓','gc'],['柴胡','当归','芍药','薄荷'],['人参']])
 assert.deepEqual(compareFormulas('jgt','xys')[0],['gc'])
 const state={...formulaState('xys'),compare:'sjzt'}
 assert.match(formulaView(state).info,/同名　白术、茯苓、甘草/)
 assert.match(studyEvidence('formula',state),/白芍.*炙甘草[\s\S]*四君子汤/)
})
test('Each teaching branch cites a directed symptom edge and supports all four stages and a 3D lesson',()=>{
 const seen=new Set()
 for(const [id,p] of Object.entries(pathways)){
   assert.equal(p.branches.length,2)
   assert.deepEqual(nodes.get(id).action,['pathways',id])
   for(const [branch,b] of p.branches.entries()){
     seen.add(b.id)
     assert.equal(lessons[b.id].title,nodes.get(b.id).name)
     const refs=b.refs.map(key=>edges.find(e=>e.id===key))
     assert.ok(refs.every(e=>e.from===b.id||e.to===b.id))
     assert.ok(refs.some(e=>e.from===b.id&&e.to===id&&['可见','可表现为'].includes(e.relation)))
     assert.ok(studyEvidence('pathways',pathState(id)).includes(sources[b.source].url))
     for(let step=0;step<4;step++){
       const {info,diagram}=pathView({id,branch,step})
       assert.ok(info.includes([b.cue,b.explain,b.refs[0],p.summary][step]))
       assert.doesNotMatch(info+diagram,/undefined|NaN|data-recipe|data-trace/)
     }
   }
   for(const fid of Object.keys(formulas))assert.deepEqual(pathBetween(id,fid),[])
 }
 assert.equal(seen.size,6)
})
test('Closed-book exercises use only named sources and distinguish omissions from additions',()=>{
 for(const [id,f] of Object.entries(formulas)){
   const q=exercise('formula',id)
   assert.equal(q.source,f.source)
   const answers=Object.keys(f.roles)
   assert.deepEqual(checkExercise(q,answers.reverse()),{missing:[],extra:[]})
   const extra=q.options.find(key=>!answers.includes(key))
   assert.ok(extra)
   assert.deepEqual(checkExercise(q,[...answers.slice(1),extra]),{missing:[answers[0]],extra:[extra]})
 }
 for(const [id,p] of Object.entries(pathways)){
   for(const [i,b] of p.branches.entries()){
     const q=exercise('pathways',id,i)
     assert.ok(q.prompt.includes(b.theme))
     assert.deepEqual(q.correct,[b.id])
     assert.deepEqual(checkExercise(q,[p.branches[1-i].id]),{missing:[b.id],extra:[p.branches[1-i].id]})
   }
 }
})
test('Explicit classroom queries work without allowing personal prescriptions or overriding graph questions',()=>{
 for(const [raw,key,id] of [['逍遥散配伍','formula','xys'],['四君子汤的君臣佐使','formula','sjzt'],['桔梗汤如何配伍？','formula','jgt'],['腹泻有哪些病机','pathways','loose'],['从失眠到病机','pathways','sleepless'],['咳嗽多路径推演','pathways','cough']]){
   assert.notEqual(parseQuery(raw).key,'safety')
   assert.deepEqual(studyQuery(normalize(raw)),[key,id])
 }
 for(const q of ['我失眠怎么配伍','逍遥散配伍用量','药材配伍','四君子汤怎么配伍治疗腹泻','我咳嗽该吃什么药','腹泻用药']){
   assert.equal(parseQuery(q).key,'safety')
   assert.equal(studyQuery(normalize(q)),undefined)
 }
 for(const q of ['桔梗汤和少商的关系','失眠和太溪的关系','四君子汤图谱'])assert.equal(studyQuery(normalize(q)),undefined)
})

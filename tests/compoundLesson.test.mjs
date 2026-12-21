import test from 'node:test'
import assert from 'node:assert/strict'
import {localLesson,lessonContext} from '../src/localLesson.js'
import {editSeconds,editQuery,followupEdit} from '../src/lessonEdits.js'
import {sceneConversation} from '../src/sceneContext.js'
import {channels} from '../src/routes.js'
import {nodes} from '../src/graph.js'
import {partnerOf} from '../src/pairedPaths.js'
import {readingPath,readingPlan} from '../src/relationPath.js'
import {shotKey} from '../src/shotOptions.js'
import {lecturePlan} from '../src/lecture.js'

const total=result=>result.steps.reduce((t,s)=>t+s.seconds,0)
const chat=()=>sceneConversation({capture:()=>({kind:'route',path:{id:'LU',point:6,side:'R'}})})
test('口语时长整句校验，不吞掉第二条指令',()=>{
 for(const [words,time] of [['改成半分钟',30],['改成一分钟',60],['改成二十五秒',25],['改成一分半',90],['改为两分半',150],['改成2分59秒',179],['讲3分钟',180],['讲解三十秒',30]])assert.equal(editSeconds(words),time,words)
 for(const words of ['改成10秒','改成200秒','改成三十秒后上传','改成3分15秒','改为4分钟','改成0秒','讲3.5分钟','改为1分60秒'])assert.equal(editSeconds(words),undefined,words)
})
test('同一句可选候选、换侧、换阶段、改时长，失败后仍能接着改',()=>{
 const c=chat()
 assert.equal(c.lesson('用25秒讲解左肺的吸气末').clarification.choices.length,2)
 let r=c.lesson('第二个，换到右侧，换成呼气末，改成一分钟')
 assert.equal(total(r),60)
 assert.match(r.steps[0].id,/^pulmonary\.24\.exhale/)
 for(const s of ['换侧，改成2秒','换到左边，再换到右边','换到左边，再飞起来','换成射血']){
   assert(c.lesson(s).clarification.text.includes('保留'),s)
 }
 r=c.lesson('換側，改為三十秒')
 assert.equal(total(r),30)
 assert.match(r.reference,/左肺下叶/)
 assert.match(r.steps[0].id,/exhale/)
 r=c.lesson('改成吸气末，再用半分钟')
 assert.match(r.steps[0].id,/inhale/)
 assert.equal(total(r),30)
})
test('不把右肺中叶镜像到左肺，保留原时长、单看和用户的后续选择',()=>{
 const c=chat()
 c.lesson('只看右肺中叶的吸气末')
 const r=c.lesson('换到左边，再改为呼气末，改成25秒')
 assert.deepEqual(r.clarification.choices.map(row=>row.query),['用25秒讲解左肺上叶 · 呼气末 · 单看','用25秒讲解左肺下叶 · 呼气末 · 单看'])
 const selected=c.lesson('第一个')
 assert.equal(total(selected),25)
 assert.match(selected.steps[0].id,/exhale\.solo$/)
})
test('换侧和时长适用于单穴与腕后讲解，拒绝隐私、冲突或附加操作',()=>{
 const c=chat()
 c.lesson('用25秒讲解右侧列缺')
 const lesson=c.lesson('换到左侧并改为一分钟')
 assert.equal(lesson.steps[0].id,'LU7');assert.equal(lesson.steps[0].side,'L')
 assert.equal(total(lesson),60)
 c.lesson('右手腕的两根线')
 const wrist=c.lesson('换侧，改成三十秒')
 assert.equal(wrist.steps[0].side,'L');assert.equal(total(wrist),30)
 let done=false
 const choices=[{label:'腕后讲解',query:'用60秒讲解右腕后两条线',choose:()=>done=true}]
 for(const phrase of ['第一个，换侧，改成190秒','第一个，打开文件','第一个，换侧，再换侧','第一个，换侧，告诉我用什么药','第一个，换侧，<script>']){
   assert(!followupEdit(phrase,'腕后',choices)?.query,phrase)
 }
 assert(!done)
})
test('630 组跨结构讲解的 1260 个方向含最短版，换侧反读均查回原记录',()=>{
 let n=0
 for(const route of Object.values(channels)){
   const pair=partnerOf(route.id)
   if(!pair)continue
   for(const marker of [...route.points,route]){
     for(const goal of [pair.peer.to,...(marker===route?[]:[pair.peer.from])]){
       for(const reverse of [false,true]){
         const name='右侧'+marker.name,other=nodes.get(goal).name
         const q='用20秒讲解'+(reverse?'从'+other+'到'+name+'的关系链':name+'和'+other+'的关系')
         const base=lessonContext({steps:lecturePlan(q)},q)
         assert(base,q)
         const edit=editQuery('换侧，然后反读，改为一分钟',base.query)
         assert(edit?.query,q+' / '+base.query)
         const path=readingPath(...(reverse?[marker.id,goal]:[goal,marker.id]))
         const result=lecturePlan(edit.query)
         assert.deepEqual(result.map(shotKey),readingPlan(path,'L',6).map(shotKey),edit.query)
         assert.equal(total({steps:result}),60)
         n++
       }
     }
   }
 }
 assert.equal(n,1260)
})

test('口语改稿、未识别的复合修改与换话题的边界一致',()=>{
 let rev=0
 const c=sceneConversation({capture:()=>({kind:'route',path:{id:'LU',point:6,side:'R'}}),revision:()=>rev})
 const start=()=>{
   c.lesson('用25秒讲解左肺的吸气末')
   const right=c.lesson('第二个，换到右侧，换成呼气末，改成一分钟')
   assert.equal(total(right),60)
   assert.match(right.reference,/右肺下叶/)
 }
 start()
 for(const bad of ['将它换到那边，时间变快','换到左边，时间改成两百秒','把它换到左边，再倒过来讲','时间缩短一点','把它移到那一边']){
   const denied=c.lesson(bad)
   assert.match(denied.clarification.text,/保留/,bad)
   assert.equal(denied.steps.length,0)
   assert.match(c.lesson('改成三十秒').reference,/右肺下叶.*呼气末/,bad)
 }
 for(const phrase of ['把它换到左边，时间缩短到半分钟','將它換到左側，把時間改成三十秒','换到左边，改成半分钟']){
   start()
   const answer=c.lesson(phrase)
   assert.match(answer.reference,/左肺下叶.*呼气末/)
   assert.equal(total(answer),30)
   assert.equal(total(c.lesson('改成45秒')),45)
 }
 start()
 rev++
 assert.equal(total(c.lesson('改为一分钟')),0)
 start()
 c.lesson('介绍一个未收录的新主题')
 assert.equal(total(c.lesson('改为一分钟')),0)
 const other=chat()
 other.lesson('用25秒讲解左肺的吸气末')
 assert.match(other.lesson('第五个').clarification.text,/保留/)
 assert.match(other.lesson('第二个').reference,/左肺下叶/)
})

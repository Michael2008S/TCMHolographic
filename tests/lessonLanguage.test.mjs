import assert from 'node:assert/strict'
import test from 'node:test'
import {lecturePlan,resolveLesson} from '../src/lecture.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {storyboard} from '../src/storyboard.js'
import {choices} from '../src/director.js'
import {answer} from '../src/pocket.js'
import {guard} from '../src/chatKnowledge.js'

function consistent(raw,duration=60){
 const list=lecturePlan(raw)
 assert(list.length,raw)
 assert.equal(list.reduce((s,x)=>s+x.seconds,0),duration)
 assert.deepEqual(checkedLocalPlan(list.map(shotKey),list.map((s,index)=>({...s,index}))),list)
 assert.deepEqual(storyboard(raw),list)
 assert.deepEqual(choices(raw)[0].steps,list)
 return list
}
test('礼貌语和时长只影响公开目录的讲解，不进入镜头或云端参数',()=>{
 const expected=lecturePlan('用一分钟讲解右侧列缺')
 for(const q of ['请花一分钟给我讲讲右侧列缺','麻烦用 60 秒帮我讲一讲右侧列缺','能不能花上六十秒讲解一下右边的列缺穴？']){
   assert.deepEqual(consistent(q),expected)
 }
 for(const q of ['请花一分钟给我讲讲右侧列缺怎么治疗','请花一分钟给我讲讲我胸痛怎么办','给我讲讲腕后两条线用什么药','介绍一下腕后两条线针刺','请花一分钟给我讲讲右手腕疼','给我讲讲右侧列缺我的电话是123456789']){
   assert(guard(q))
   assert.deepEqual(lecturePlan(q),[])
   assert.deepEqual(storyboard(q),[])
   assert.deepEqual(choices(q),[])
 }
 for(const q of ['用九分钟讲解肺','用10秒讲解右侧列缺','用一分钟讲解手腕30秒','用一分钟讲解左手腕和未知结构的区别'])assert.deepEqual(lecturePlan(q),[])
})
test('腕后双线和两侧对比遵循显式侧别、当前侧别和时长',()=>{
 for(const q of ['用一分钟讲解腕后两条线','讲讲肺经的腕后支脉','讲解肺经的两根手指','给我讲讲右边手腕这两条线']){
   const list=consistent(q)
   assert.equal(list[0].kind,'fork')
   assert(list.every(x=>x.side===(q.includes('右')?'R':'L')))
 }
 assert.equal(lecturePlan('讲讲腕后双线',{path:{id:'LU',side:'R'}})[0].side,'R')
 assert.equal(storyboard('展示右侧腕后两条线')[1].side,'R')
 assert(answer('腕后两条线').fork)
 for(const [text,sides,total] of [['用20秒讲解左手腕和右手腕的区别','LLRR',20],['用25秒讲解右腕与左腕的区别','RRRLL',25],['用一分钟讲解右侧列缺和左侧列缺的区别','RRRLLL',60]]){
   assert.equal(consistent(text,total).map(s=>s.side).join(''),sides)
 }
})
test('关系讲解与图谱共用句式，拒绝相反的指定关系',()=>{
 for(const q of ['肺与大肠的关系','肺和大肠为什么在中医里有关联','为何肺与大肠有联系']){
   assert.equal(consistent('用一分钟讲解'+q)[2].id,'G31')
   assert.equal(answer(q).list[0].id,'G31')
 }
 assert.deepEqual(lecturePlan('讲解肺与大肠的相克关系'),[])
})

test('澄清只提供可播放的目录选项，保留时长，不默认选取五行或替换左右肺',()=>{
 for(const q of ['用25秒讲解心脏和肺的关系','用25秒讲解肺与心的关系','用25秒讲解左肺','用25秒讲解右肺','用25秒讲解肺经和大肠经的关系','用25秒讲解这里']){
   const {steps,clarification}=resolveLesson(q)
   assert.deepEqual(steps,[])
   assert(clarification?.choices.length>=2,q)
   assert.deepEqual(choices(q),[])
   for(const {query,label} of clarification.choices){
     const list=consistent(query,25)
     if(label==='传统五行')assert.equal(list[2].id,'G41')
     else assert(!list.some(s=>s.id==='G41'))
     if(/[左右]肺$/.test(q))assert(label.startsWith(q.at(-2)))
   }
 }
 assert(resolveLesson('心脏和肺的关系').clarification)
 assert.equal(lecturePlan('讲讲心和肺的相克关系')[2].id,'G41')
 assert(!resolveLesson('用一分钟讲解这里',{path:{id:'LU',side:'R',point:6}}).clarification)
 for(const raw of ['请花一分钟给我讲讲右肺疼痛怎么治疗','用一分钟讲解心脏和肺的关系，推荐用药','用一分钟讲解左肺和我胸痛的关系']){
   assert(!resolveLesson(raw).clarification)
   assert.deepEqual(lecturePlan(raw),[])
 }
})

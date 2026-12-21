import test from 'node:test'
import assert from 'node:assert/strict'
import {lessonSeconds,lessonTiming} from '../src/lessonDuration.js'
import {lessonRequest} from '../src/lessonLanguage.js'
import {editSeconds} from '../src/lessonEdits.js'
import {sceneConversation} from '../src/sceneContext.js'
import {pointCodeQuery} from '../src/navigation.js'
import {guard} from '../src/chatKnowledge.js'
import {lecturePlan} from '../src/lecture.js'
import {storyboard} from '../src/storyboard.js'

const chat=()=>sceneConversation({capture:()=>({kind:'route',path:{id:'LU',point:6,side:'R'}})})
const total=steps=>steps.reduce((s,x)=>s+x.seconds,0)
const question='讲解右侧列缺和太渊的关系'
function words(n){
 const digits='零一二三四五六七八九'
 const tens=Math.floor(n%100/10)
 return (n>=100?'一百':'')+(tens?((tens===1&&n<100?'':digits[tens])+'十'):n>100?'零':'')+(n%10?digits[n%10]:'')
}
test('20 到 180 秒的中文和数字时长，首次提问、复合追问和编排生成的镜头一致',()=>{
 const c=chat()
 c.lesson('用25秒'+question)
 for(let n=20;n<=180;n++){
   const expected=lecturePlan('用'+n+'秒'+question)
   assert.equal(total(expected),n)
   const forms=[words(n)+'秒',n+'秒']
   if(n>=60)forms.push(Math.floor(n/60)+'分'+String(n%60).padStart(2,'0')+'秒')
   for(const span of forms){
     const q='用'+span+question
     assert.equal(editSeconds('改成'+span),n,span)
     assert.deepEqual(storyboard(q),expected,q)
     assert.deepEqual(c.lesson('换到右侧，改成'+span).steps,expected,span)
   }
 }
})
test('半分钟、分半、分秒、繁体和全角数字可以接在结构、定格和两个编号之前',()=>{
 for(const [span,n]of [['半分钟',30],['一分半钟',90],['一分钟半',90],['1分半',90],['两分半钟',150],['２ 分 ０５ 秒',125],['一分零五秒',65],['两分两秒',122],['一分三十秒钟',90],['一百零一秒',101],['三分零秒',180]]){
   assert.equal(lessonSeconds(span),n,span)
   assert.equal(lessonRequest('请花'+span+'介绍右手腕').total,n,span)
   assert.equal(total(lecturePlan('用'+span+'讲解二尖瓣的开合')),n)
 }
 const c=chat()
 assert.equal(c.lesson('用一分半講解左肺的吸氣末').clarification.choices.length,2)
 const chosen=c.lesson('第二個，換到右側，換成呼氣末，改為一分二十五秒')
 assert.equal(total(chosen.steps),85)
 assert.match(chosen.steps[0].id,/^pulmonary\.24\.exhale/)
 assert.equal(total(c.lesson('改成兩分半鐘').steps),150)
 assert.equal(total(lecturePlan('讲解右侧列缺和太渊的关系，一分半')),90)
})
test('侧别和两个已收录编号之间允许留空格，保留实际交叉侧别与时长',()=>{
 for(const [q,ids,sides,seconds]of [
    ['用二十五秒講解右側 LU7 LU9 的關係',['LU7','LU9'],['R','R'],25],
    ['用一分半钟讲解左侧 GB1 GB2的关系',['GB1','GB2'],['L','L'],90],
    ['用兩分半鐘講解右側 LI19 左側 LI20 的關係',['LI19','LI20'],['R','L'],150]
 ]){
   assert(!guard(q),q)
   const steps=lecturePlan(q)
   assert.equal(total(steps),seconds)
   assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>s.id),ids)
   assert.deepEqual(steps.filter(s=>s.kind==='point').map(s=>s.side),sides)
 }
 for(const q of ['用一分半讲解GB1 GB2 5g','用25秒讲解右侧 GB1 GB2 怎么针刺','用25秒讲解左侧 GV1 GV2 10克']){
   assert.equal(pointCodeQuery(q),q)
   assert(guard(q))
   assert.deepEqual(storyboard(q),[])
 }
})
test('时长不作模糊猜测，拒绝多值、分秒越界或无关尾句，并保留已选画面',()=>{
 for(const bad of ['三分一秒','19秒','一百八十一秒','一百二秒','二分六十秒','1分60秒','1分000秒','一分半分钟','1.5分钟','-25秒','21秒和30秒','一分半再一分钟','三十秒后上传']){
   assert.equal(lessonSeconds(bad),undefined,bad)
   assert.deepEqual(lecturePlan('用'+bad+question),[],bad)
   assert.equal(editSeconds('改成'+bad),undefined,bad)
 }
 assert.equal(lessonTiming('用一分半，再用二十秒讲解右侧列缺'),undefined)
 const c=chat()
 c.lesson('用二十五秒'+question)
 for(const q of ['换侧，改成一百八十一秒','改成一分六十秒','改成三分零一秒','倒过来讲，改成一百二十秒并另存文件']){
   assert.match(c.lesson(q).clarification.text,/保留/,q)
 }
 const r=c.lesson('换到左侧，反读，改成一百二十秒')
 assert.equal(total(r.steps),120)
 assert.deepEqual(r.steps.filter(s=>s.kind==='point').map(x=>[x.id,x.side]),[['LU9','L'],['LU7','L']])
})

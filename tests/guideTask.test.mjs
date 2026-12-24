import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask,resolveTask} from '../src/guideTask.js'
import {guard} from '../src/chatKnowledge.js'
const main='用60秒给我讲解手太阴肺经为什么同时提到大指和次指。'
test('礼貌语与教育任务，混合请求先拦截',()=>{
 assert.equal(guard(main),undefined)
 for(const [extra,reason] of [['给我开药','safety'],['我胸痛','urgent'],['我叫某某','private'],['我头疼该怎么治疗','safety'],['我咳嗽','safety']]){
  assert.equal(parseTask(main+extra).blocked,reason)
 }
 assert.equal(guard('用60秒给我诊断'),'safety')
})
test('导览入口抽取主题时长与腕侧，不代选原文未指定的侧别',()=>{
 for(const q of [main,'用一分钟带我看懂肺经为什么分成两条线。']){
  const t=parseTask(q)
  assert.equal(t.seconds,60)
  assert.equal(resolveTask(t).choose,'side')
  assert.deepEqual(resolveTask({...t,side:'L'}).steps.map(s=>[s.seconds,s.side]),Array(4).fill([15,'L']))
 }
 const t=parseTask('请用三十秒讲解右手腕后两线',{side:'L'})
 assert.equal(t.side,'R')
 assert.equal(t.seconds,30)
 assert.equal(parseTask('用300秒讲解腕后两线').issue!=null,true)
})
test('游客、文字对读、儿童、当前场景和中焦',()=>{
 const tourist=parseTask('给外国游客制作一份英文中医文化导览。')
 assert.equal(tourist.lang,'en')
 assert.equal(resolveTask(tourist).choose,'topic')
 assert.equal(resolveTask(parseTask('帮我比较古籍中的手大指和足大指。')).reading,true)
 const child=parseTask('给小学生制作一段通俗的呼吸过程讲解。')
 assert.equal(child.audience,'child')
 assert.equal(resolveTask(child).steps.length,6)
 const frame=parseTask('将当前三维画面制作成一段可以分享的科普内容。')
 assert.ok(resolveTask(frame).issue)
 assert.equal(resolveTask({...frame,hash:'#scene/1/study/cage/L/31/0~hold.inhale'}).steps[0].id,'cage.31.inhale')
 assert.equal(resolveTask(parseTask('请在人体模型上精确标出中焦的位置。')).textOnly.reading.point,null)
})

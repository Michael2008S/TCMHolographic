import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {verifyGuide} from '../src/guideVerify.js'
test('真实工具按资料类型分流，来源、测验与讲稿挂载到独立镜号',async()=>{
 const events=[]
 const d=await runGuide(parseTask('用一分钟讲解右腕后两线'),{report:e=>events.push(e)})
 assert.deepEqual(events,d.trace)
 assert.deepEqual(events.map(e=>e.tool),['search_classics','query_knowledge','find_scene','create_storyboard','generate_narration','create_quiz','verify_evidence'])
 assert.deepEqual(d.rows.map(r=>r.citation),[undefined,'w0','w0','w1'])
 assert.equal(d.rows.at(-1).uid,d.quiz.target)
 assert.equal(d.quiz.answer,1)
 const second=await runGuide({...d.task,lang:'en',seconds:30},{previous:d})
 assert.deepEqual(second.rows.map(r=>r.uid),d.rows.map(r=>r.uid))
 assert.equal(second.rows[1].citationData.lang,'en')
 const digits=await runGuide(parseTask('两个大指'))
 assert.ok(!digits.trace.some(e=>e.tool==='find_scene'))
 assert.deepEqual(digits.rows.map(r=>r.citation),['t1d0','t1d2'])
 const breath=await runGuide(parseTask('给小学生讲解呼吸'))
 assert.equal(new Set(breath.rows.map(r=>r.uid)).size,6)
 assert.equal(breath.sources.length,0)
 assert.match(breath.rows[0].cues[0][1],/小伞/)
 assert.ok(breath.rows.find(r=>r.uid===breath.quiz.target).key.endsWith('inhale'))
})
test('错误配对、时长不符、虚构机位、过期引文与丢失测验目标无法交付',async()=>{
 const base=await runGuide(parseTask('讲解右腕后两线'))
 for(const edit of [
   d=>{d.rows[0].citation='w1';d.rows[0].citationData=d.rows[3].citationData},
   d=>{for(const r of d.rows)r.seconds=r.step.seconds=4},
   d=>d.rows[3].step.view='rear',d=>d.rows[3].citationData.quote='other',
   d=>d.relations.pop(),d=>d.rows[2].uid=d.rows[0].uid,d=>d.quiz.target='gone'
 ]){
   const d=structuredClone(base)
   edit(d)
   assert.throws(()=>verifyGuide(d))
 }
})
test('单帧只使用当前目录，取消时无后续记录',async()=>{
 const t=parseTask('将当前三维画面做成科普',{hash:'#scene/1/study/cage/L/31/0~hold.inhale'})
 const d=await runGuide(t)
 assert.equal(d.rows[0].key,'frame:cage.31.inhale')
 assert.equal(d.quiz,null)
 const ctrl=new AbortController(),log=[]
 await assert.rejects(runGuide(t,{signal:ctrl.signal,report:r=>{log.push(r);ctrl.abort()}}),{name:'AbortError'})
 assert.equal(log.length,1)
})

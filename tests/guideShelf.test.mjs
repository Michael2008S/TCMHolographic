import test from 'node:test'
import assert from 'node:assert/strict'
import {guideShelf} from '../src/guideShelf.js'
import {runGuide} from '../src/guideRunner.js'
import {parseTask} from '../src/guideTask.js'
import {prepareDelivery} from '../src/guideDelivery.js'
import {createAgentBus} from '../src/agentBus.js'

const draft=await runGuide(parseTask('用60秒讲解右腕后两线'))
draft.task.input='PRIVATE'
const {code,url}=prepareDelivery(draft)
function storage(){
 let raw=null
 return {getItem(){return raw},setItem(_,v){raw=v}}
}
test('本机导览只存可核对编号，容量上限不会自动覆盖，损坏数据和过期删除不丢原记录',()=>{
 const store=storage(),s=guideShelf(store,()=>10)
 const first=s.save(code)
 assert.doesNotMatch(store.getItem(),/PRIVATE|https|quiz|hash|approval/)
 assert.throws(()=>s.save(url))
 assert.throws(()=>s.save(code.replace('w0','w1')))
 for(let i=1;i<30;i++)s.save(code)
 assert.throws(()=>s.save(code),/full/)
 assert.deepEqual(s.list().at(-1),first)
 s.update(first,'remove')
 assert.throws(()=>s.update(first,'remove'),/stale/)
 assert.equal(s.list().length,29)
 store.setItem(null,'broken')
 assert.throws(()=>s.save(code))
 assert.equal(store.getItem(),'broken')
 assert.throws(()=>guideShelf(null).save(code))
})
test('作品恢复使用原有撤销与重做，错误恢复回滚，不将导览内容放进 world',async()=>{
 let current='original'
 const bus=createAgentBus({captureSnapshot:()=>({current}),restoreSnapshot:s=>{current=s.current},
   loadLocalGuide(c){current=c;if(!c)throw Error('invalid')},currentGuideCode:()=>current})
 bus.openLocalGuide(code)
 assert.equal(bus.currentGuideCode(),code)
 assert.ok(!JSON.stringify(bus.getWorldState()).includes(code))
 assert.throws(()=>bus.openLocalGuide(null))
 assert.equal(bus.currentGuideCode(),code)
 await bus.executeTool('session.undo',{steps:1})
 assert.equal(bus.currentGuideCode(),'original')
 await bus.executeTool('session.undo',{steps:1,direction:'redo'})
 assert.equal(bus.currentGuideCode(),code)
})

test('锁定原文编号与镜头，变更语言、受众和每镜时长后生成独立待核对版本',async()=>{
 const {editionCode}=await import('../src/guideShelf.js')
 const {importGuide}=await import('../src/guideDelivery.js')
 const {reviseGuide}=await import('../src/guidePlayback.js')
 const s=guideShelf(storage())
 for(const base of [draft,await reviseGuide(draft,{seconds:16,lang:'en'},2),
   ...await Promise.all(['呼吸','手大指和足大指','当前画面'].map(q=>runGuide(parseTask(q,{hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))))]){
   const original=prepareDelivery(base).code
   const first=s.save(original)
   assert.throws(()=>s.update(first,'review','someone@example.org'))
   s.update(first,'review','B')
   const checked=s.list()[0]
   assert.ok(checked.reviewed)
   assert.equal(checked.reviewer,'B')
   assert.throws(()=>s.update(first,'remove'),/stale/)
   const edit={language:'zh-Hant',audience:'child',durations:base.rows.map(()=>9)}
   const version=s.save(editionCode(original,edit),first.id)
   assert.equal(version.reviewed,null)
   assert.equal(version.reviewer,undefined)
   assert.equal(version.parent,first.id)
   assert.equal(s.list()[1].code,original)
   assert.ok(s.list()[1].reviewed)
   const next=importGuide(version.code)
   assert.equal(next.task.lang,'zh-Hant')
   assert.equal(next.task.audience,'child')
   assert.deepEqual(next.rows.map(r=>r.key),base.rows.map(r=>r.key))
   assert.deepEqual(next.rows.map(r=>r.citation),base.rows.map(r=>r.citation))
   assert.equal(next.task.seconds,base.rows.length*9)
   assert.throws(()=>editionCode(original,{...edit,durations:[22]}))
   s.update(checked,'revoke')
   assert.equal(s.list()[1].reviewed,null)
   assert.equal(s.list()[1].reviewer,undefined)
 }
})

test('逐镜编者选句走新版，自动核对编号及依据，不能混用模型标识或带上核对人',async()=>{
 const {editionCode}=await import('../src/guideShelf.js')
 const {importGuide,guideReader,rapidGuide,publicGuide}=await import('../src/guideDelivery.js')
 const {reviseGuide}=await import('../src/guidePlayback.js')
 for(const lang of ['en','zh-Hant','zh-CN'])for(const seconds of [4,8,18]){
   for(const question of ['60秒右腕后','60秒左腕后背面','呼吸','手大指和足大指']){
     const d=await runGuide(parseTask(question,{lang}))
     const preset={language:lang,audience:'visitor',durations:d.rows.map(()=>seconds)}
     const {code}=prepareDelivery(d)
     const edited=editionCode(code,{...preset,edition:'b'+'x'.repeat(d.rows.length-1)})
     const read=importGuide(edited)
     assert.deepEqual(read.rows.map(r=>r.citation),d.rows.map(r=>r.citation))
     assert.deepEqual(read.rows.map(r=>r.proof),d.rows.map(r=>r.proof))
     assert.ok(read.rows[0].basis)
     assert.match(read.rows[0].origin,/编者选句|編者選句|Editor selection/)
     assert.doesNotMatch(guideReader(edited),/AI[- ]|reviewer/)
     assert.equal(prepareDelivery(read).url,rapidGuide+edited)
     assert.equal(prepareDelivery(read).options.length,1)
     for(const bad of [publicGuide+edited,edited.replace('/3/1/','/2/1/'),edited.replace('e1-b','e1-z'),edited.replace('e1-b','e1-x')])assert.throws(()=>importGuide(bad))
     if(d.task.topic==='wrist'){
       const side=read.task.side==='R'?'L':'R'
       const changed=await reviseGuide(read,{side},0)
       assert.equal(changed.edition,read.edition)
       assert.equal(importGuide(prepareDelivery(changed).url).task.side,side)
     }
     read.rows[0].cues[0][1]='选句被替换'
     assert.throws(()=>prepareDelivery(read))
   }
 }
})

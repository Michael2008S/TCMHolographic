import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {tourIntent,reviseGuide,cueSource,cueEvidence} from '../src/guidePlayback.js'
import {verifyGuide} from '../src/guideVerify.js'
import {prepareDelivery,importGuide,guideReader} from '../src/guideDelivery.js'
import {createQuiz} from '../src/guideTools.js'

const legacyV1='#guide/2/1/wrist/en/visitor/contrast/s1-210210210011/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,6,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,14,-,-,w1'
const cjkLen=s=>Array.from(s).length
const enWords=s=>s.match(/[a-z0-9]+/gi)?.length||0
const zhPoint=/指|点|點|摸|顺着|順著|跟着|跟著/
const enPoint=/\b(?:point|tap|touch|trace|follow)\b/i

test('C6a: baseline.json followups 全部非空解析且部分可行改稿可确认执行',()=>{
 const cases=[
   ['等一下，我没看清楚手腕这里。',r=>r?.op==='focus'],
   ['换到左手，从背面看。',r=>r?.op==='side'&&r.side==='L'&&r.view==='rear'],
   ['这段话出自哪里？',r=>r?.op==='source'],
   ['改成英文，压缩到30秒。',r=>r?.op==='edit'&&r.lang==='en'&&r.seconds===30&&r.whole===false],
   ['把刚才的内容发给朋友。',r=>r?.op==='share'],
   ['撤销',r=>r?.op==='undo'],
   ['原文在哪里？',r=>r?.op==='source'],
   ['换左手，看手背',r=>r?.op==='side'&&r.side==='L'&&r.view==='rear'],
   ['剩下的改成英文',r=>r?.op==='edit'&&r.lang==='en'&&r.whole===false],
   ['Switch to English and make it 30 seconds.',r=>r?.op==='edit'&&r.lang==='en'&&r.seconds===30&&r.whole===false],
   ['改成 30 秒英文，先看食指，保留出处。',r=>r?.op==='confirm_edit'&&r.edit.lang==='en'&&r.edit.seconds===30&&r.unsupported[0]?.kind==='reorder'&&r.preserved.includes('sources')]
 ]
 for(const [input,check] of cases){
   const res=tourIntent(input)
   assert.ok(res,input)
   assert.ok(check(res),`${input} => ${JSON.stringify(res)}`)
   if(res.op==='confirm_edit')assert.deepEqual(tourIntent(res.confirmPrompt),res.edit)
 }
})

test('C6b: wrist/breath/digits 三语四维受众差异（词汇、句长、指向动作、理解题）可审计',async()=>{
 const configs=[
   ['wrist',30,'用30秒讲解右腕后两线'],
   ['wrist',60,'用60秒讲解右腕后两线'],
   ['wrist',110,'用110秒讲解右腕后两线'],
   ['breath',30,'用30秒讲解呼吸'],
   ['digits',30,'用30秒讲解两个大指']
 ]
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const [topic,seconds,prompt] of configs){
     const visitor=await runGuide(parseTask(prompt,{lang}))
     const child=await runGuide({...parseTask(prompt,{lang}),audience:'child'})
     assert.equal(child.task.audience,'child')
     assert.equal(child.rows.length,visitor.rows.length,`${lang} ${topic} ${seconds}`)

     // 1. Vocabulary & origin + untouched verbatim Traditional Chinese quote
     for(let i=0;i<child.rows.length;i++){
       const cr=child.rows[i],vr=visitor.rows[i]
       assert.equal(cr.origin,'儿童版编者稿',`${lang} ${topic} ${seconds} #${i}`)
       assert.notEqual(cr.cues.map(c=>c[1]).join(' '),vr.cues.map(c=>c[1]).join(' '),`${lang} ${topic} ${seconds} #${i}`)
       if(vr.citationData){
         assert.equal(cr.citationData.quote,vr.citationData.quote)
       }
       // 2. Sentence length & 3. Explicit visual pointing action per cue
       for(const [,text] of cr.cues){
         if(lang==='en'){
           assert.ok(enWords(text)<=14,`${topic} ${seconds} EN too long (${enWords(text)}): ${text}`)
           assert.match(text,enPoint,`${topic} ${seconds} EN missing pointing cue: ${text}`)
         }else{
           assert.ok(cjkLen(text)<=24,`${lang} ${topic} ${seconds} CJK too long (${cjkLen(text)}): ${text}`)
           assert.match(text,zhPoint,`${lang} ${topic} ${seconds} CJK missing pointing cue: ${text}`)
           assert.equal((text.match(/[。？！]/g)||[]).length,1,`${lang} ${topic} ${seconds} should be single sentence: ${text}`)
         }
       }
     }

     // Preserve 小伞 cue in child breath detail shot
     if(topic==='breath'&&lang!=='en'){
       assert.match(child.rows[0].cues[0][1],lang==='zh-Hant'?/小傘|小伞/:/小伞/)
     }

     // 4. Quiz prompt & choices audibly distinct from visitor
     assert.notEqual(child.quiz.prompt,visitor.quiz.prompt,`${lang} ${topic} ${seconds} quiz prompt`)
     assert.notDeepEqual(child.quiz.choices,visitor.quiz.choices,`${lang} ${topic} ${seconds} quiz choices`)
     assert.equal(child.quiz.answer,visitor.quiz.answer)
     if(topic==='wrist'&&seconds>=60){
       const childOv=createQuiz(child.task,child.rows,'overview')
       const visitorOv=createQuiz(visitor.task,visitor.rows,'overview')
       assert.notEqual(childOv.prompt,visitorOv.prompt)
       assert.notDeepEqual(childOv.choices,visitorOv.choices)
       assert.equal(childOv.answer,visitorOv.answer)
     }
   }
 }
})

test('C6b: child 三语往返 verifyGuide/prepareDelivery/importGuide 且 fork 2 句准确映射 w0/w1',async()=>{
 const expectedStatus='时长、镜头与来源已匹配 · 内容待专业复核'
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const [q,expectedShots] of [
     ['用30秒讲解右腕后两线',4],
     ['用60秒讲解右腕后两线',4],
     ['用30秒讲解呼吸',6],
     ['用30秒讲解两个大指',2]
   ]){
     const task={...parseTask(q,{lang}),audience:'child'}
     const d=await runGuide(task)
     assert.equal(d.rows.length,expectedShots)
     assert.equal(verifyGuide(d),expectedStatus)
     const {code,received}=prepareDelivery(d)
     assert.equal(received.task.audience,'child')
     assert.equal(received.task.lang,lang)
     assert.deepEqual(received.rows.map(r=>r.cues),d.rows.map(r=>r.cues))
     assert.deepEqual(received.quiz.prompt,d.quiz.prompt)
     assert.deepEqual(received.quiz.choices,d.quiz.choices)
     assert.ok(guideReader(code).includes('<!doctype html>'))
     assert.equal(importGuide(code).rows[0].origin,'儿童版编者稿')
   }

   const childWrist=await runGuide({...parseTask('用60秒讲解右腕后两线',{lang}),audience:'child'})
   assert.equal(childWrist.rows[3].cues.length,2)
   assert.equal(cueSource(childWrist,3,0.1).id,'w0')
   assert.equal(cueSource(childWrist,3,0.6).id,'w1')
   const ev0=cueEvidence(childWrist,3,0.1)
   const ev1=cueEvidence(childWrist,3,0.6)
   assert.equal(ev0.reviewStatus,'pending')
   assert.equal(ev1.reviewStatus,'pending')
   assert.equal(ev0.hasClassic,true)
   assert.equal(ev1.hasClassic,true)
   assert.ok(ev0.items.some(x=>x.kind==='relation'&&x.id==='R03'))
   assert.ok(ev1.items.some(x=>x.kind==='relation'&&x.id==='R04'))
   assert.ok(ev1.items.some(x=>x.kind==='relation'&&x.id==='R05'))
   assert.equal(ev0.items.find(x=>x.kind==='classic').quote,'循魚際，出大指之端')
   assert.equal(ev1.items.find(x=>x.kind==='classic').quote,'從腕後直出次指內廉')

   // Side switch preserves child audience & passes verification/delivery
   const left=await reviseGuide(childWrist,{side:'L'})
   assert.equal(left.task.audience,'child')
   assert.ok(left.rows.every(r=>r.step.side==='L'&&r.origin==='儿童版编者稿'))
   assert.equal(verifyGuide(left),expectedStatus)
   assert.equal(prepareDelivery(left).received.task.side,'L')
 }
})

test('C6b: 冻结 s1 (s1-210210210011) 与 visitor 30s EN 零漂移',()=>{
 const v1=importGuide(legacyV1)
 assert.deepEqual(v1.task,{topic:'wrist',lang:'en',audience:'visitor',seconds:30,side:'L'})
 assert.equal(v1.script,'210210210011')
 assert.equal(v1.rows[0].cues[0][1],'Trace the main path along the arm to the thumb.')
 assert.equal(v1.rows[3].cues[0][1],'The main path reaches the thumb. What about the index finger?')
 assert.equal(v1.rows[3].cues[1][1],'The dashed line from the wrist leads to the index finger, the second finger in the text. The lines illustrate the traditional account. The bones are a reference.')
 assert.equal(verifyGuide(v1),'时长、镜头与来源已匹配 · 内容待专业复核')
})

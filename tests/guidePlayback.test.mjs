import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {tourIntent,reviseGuide,cueSource,cueEvidence} from '../src/guidePlayback.js'
import {importGuide} from '../src/guideDelivery.js'
import {runGuide} from '../src/guideRunner.js'
import {createStoryboard} from '../src/guideTools.js'
import {notices} from '../src/chatKnowledge.js'

test('真实插问、复合改稿和时长边界',()=>{
 assert.equal(tourIntent('等一下，我没看清楚手腕这里。').op,'focus')
 assert.deepEqual(tourIntent('换到左手，从背面看。'),{op:'side',side:'L',view:'rear'})
 assert.equal(tourIntent('这段话出自哪里？').op,'source')
 assert.deepEqual(tourIntent('改成英文，压缩到30秒。'),{op:'edit',lang:'en',seconds:30,whole:false})
 assert.deepEqual(tourIntent('改成英文，压缩到12秒。'),{op:'edit',lang:'en',seconds:12,whole:false})
 assert.deepEqual(tourIntent('改成英文，压缩到4秒。'),{op:'edit',lang:'en',seconds:4,whole:false})
 assert.deepEqual(tourIntent('改成英文，压缩到120秒。'),{op:'edit',lang:'en',seconds:120,whole:false})
 assert.equal(tourIntent('把刚才的内容发给朋友。').op,'share')
 assert.ok(tourIntent('改成英文，压缩到30秒。顺便给我开药').issue)
 for(const bad of ['改成英文，压缩到3秒。','改成英文，压缩到121秒。','改成英文，压缩到-8秒。','改成英文，压缩到8.5秒。','改成英文，压缩到1.5分钟。','改成英文，压缩到30秒和60秒。']){
  assert.equal(tourIntent(bad).issue,'请指定 4 至 120 秒的可用时长。',bad)
 }
 assert.equal(tourIntent('继续'),undefined)
})
test('当前句取证，换侧重编，整课和剩余分开，原稿不变',async()=>{
 const d=await runGuide(parseTask('用一分钟讲解右腕后两线'))
 assert.equal(cueSource(d,3,.23).id,'w0')
 assert.equal(cueSource(d,3,.6).id,'w1')
 const left=await reviseGuide(d,{side:'L'})
 assert.ok(left.rows.every(r=>r.step.side==='L'))
 const edit={lang:'en',seconds:30}
 const en=await reviseGuide(left,edit)
 assert.deepEqual(en.rows.map(r=>r.seconds),[7,8,7,8])
 assert.equal(en.rows.flatMap(r=>r.cues.map(c=>c[1])).join(' ').match(/[a-z0-9]+/gi).length,50)
 assert.equal(d.task.lang,'zh-CN')
 assert.equal(d.rows[0].step.side,'R')
 assert.equal(d.rows[0].seconds,15)
 const tail=await reviseGuide(left,edit,2)
 assert.deepEqual(tail.rows.map(r=>r.seconds),[15,15])
 assert.equal(tail.quiz.target,tail.rows[1].uid)
 const shortTail=await reviseGuide(left,{lang:'en',seconds:12},2)
 assert.equal(shortTail.task.seconds,12)
 assert.deepEqual(shortTail.rows.map(r=>r.seconds),[6,6])
 assert.equal(prepareDelivery(shortTail).received.task.seconds,12)
 const shortPart=await confirmRevision(shortTail,ctx=>{
  assert.equal(ctx.seconds,12)
  assert.deepEqual(ctx.kinds,['point','fork'])
  return {durations:[5,7],focus:'contrast'}
 })
 assert.deepEqual(shortPart.rows.map(r=>r.seconds),[5,7])
 assert.equal(shortPart.mode,'model')
 await assert.rejects(reviseGuide(left,{lang:'en',seconds:7},2),/无法容纳/)
 await assert.rejects(reviseGuide(left,{lang:'en',seconds:41},2),/无法容纳/)
 await assert.rejects(reviseGuide(left,edit,3),/无法容纳/)
})
import {playbackClock} from '../src/guidePlayback.js'
test('播放计时排除停顿并标记中途进入、跳转和讲解状态',()=>{
 let t=0
 const clock=playbackClock(()=>t)
 clock.resume()
 t=1000;clock.pause()
 t=20000;clock.pause()
 clock.seek();clock.audio();clock.resume()
 t=22000;clock.resume()
 t=23000
 assert.deepEqual(clock.finish(),{continuous:false,activeMs:4000,soundRequested:true})
})

import {confirmRevision} from '../src/guidePlayback.js'
import {prepareDelivery} from '../src/guideDelivery.js'
test('换手保持模型节奏与问答，选定英文改稿后只请求一次节奏，不透传原稿或场景',async()=>{
 const d=await runGuide(parseTask('用60秒讲解右腕后两线'),{
   decide:x=>x.pending.length?{tools:x.pending}:{durations:[13,13,14,20],focus:'overview'}
 })
 const left=await reviseGuide(d,{side:'L'})
 assert.equal(left.mode,'model')
 assert.deepEqual(left.rows.map(r=>r.seconds),[13,13,14,20])
 assert.deepEqual(left.quiz,d.quiz)
 assert.equal(prepareDelivery(left).received.task.side,'L')
 const edit={lang:'en',seconds:30}
 const preview=await reviseGuide(left,edit)
 const contexts=[]
 const next=await confirmRevision(preview,ctx=>{
   contexts.push(ctx)
   return {durations:[6,7,7,10],focus:'contrast'}
 })
 assert.equal(contexts.length,1)
 assert.deepEqual(contexts[0],{audience:'visitor',topic:'wrist',lang:'en',seconds:30,pending:[],
   kinds:['route','point','point','fork'],edges:3,sources:2,repair:'none'})
 assert.equal(next.mode,'model')
 assert.deepEqual(prepareDelivery(next).received.rows.map(r=>r.seconds),[6,7,7,10])
 const tail=await reviseGuide(left,edit,2)
 const part=await confirmRevision(tail,ctx=>({durations:ctx.kinds.map(()=>15),focus:'overview'}))
 assert.equal(prepareDelivery(part).received.rows.length,2)
 assert.equal(part.quiz.target,part.rows[1].uid)
 assert.equal((await reviseGuide(part,{side:'R'})).rows.length,2)
})
test('未授权改稿保持本机，断网留痕，取消后禁止继续重试',async()=>{
 const d=await runGuide(parseTask('用30秒讲解左腕后两线'))
 assert.equal(await confirmRevision(d),d)
 const fallback=await confirmRevision(d,()=>{throw Error('offline')})
 assert.equal(fallback.mode,'local')
 assert.ok(fallback.trace.some(r=>r.tool==='fallback'))
 const ctrl=new AbortController()
 await assert.rejects(confirmRevision(d,()=>ctrl.abort(),ctrl.signal),{name:'AbortError'})
})

test('C1a: 播放中英混合与英语安全插问在 tourIntent 阶段拦截',()=>{
 assert.deepEqual(tourIntent('改成英文，压缩到30秒。I have chest pain.'),{issue:notices.urgent})
 const chest=tourIntent('Switch to English. My chest hurts.')
 assert.ok(chest&&[notices.safety,notices.urgent].includes(chest.issue))
 assert.deepEqual(tourIntent('改成英文。My name is John Doe.'),{issue:notices.private})
 assert.deepEqual(tourIntent('改成英文。給我開藥'),{issue:notices.safety})
})

test('C3b: cueEvidence 与 cueSource 按实际字幕起时查证，兼容历史 v1 与纯提问/呼吸镜头',async()=>{
 const legacy='#guide/2/1/wrist/en/visitor/contrast/s1-210210210011/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,6,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,14,-,-,w1'
 const v1=importGuide(legacy)
 // Frozen v1 cue texts
 assert.equal(v1.rows[0].cues[0][1],'Trace the main path along the arm to the thumb.')
 // Shot 1 cue 0 now cites w0 + R03 + visual
 const s1c0=cueEvidence(v1,0,0)
 assert.equal(s1c0.shotIndex,0)
 assert.equal(s1c0.cueIndex,0)
 assert.equal(s1c0.cueStart,0)
 assert.equal(s1c0.hasClassic,true)
 assert.equal(s1c0.reviewStatus,'pending')
 assert.ok(s1c0.items.some(x=>x.kind==='classic'&&x.id==='w0'&&x.quote==='循魚際，出大指之端'))
 assert.ok(s1c0.items.some(x=>x.kind==='relation'&&x.id==='R03'))
 assert.ok(s1c0.items.some(x=>x.kind==='visual'))
 assert.equal(cueSource(v1,0,0).id,'w0')
 assert.deepEqual(cueSource(v1,0,0).evidence,s1c0)
 // Shot 4 cue 0 (t=0.2) cites w0 + R03 + question
 const s4c0=cueEvidence(v1,3,0.2)
 assert.equal(s4c0.cueIndex,0)
 assert.ok(s4c0.items.some(x=>x.kind==='classic'&&x.id==='w0'))
 assert.ok(s4c0.items.some(x=>x.kind==='relation'&&x.id==='R03'))
 assert.ok(s4c0.items.some(x=>x.kind==='question'))
 assert.equal(cueSource(v1,3,0.2).id,'w0')
 // Shot 4 cue 1 (t=0.6) cites w1 + R04 + R05 + visual + anatomy_ref
 const s4c1=cueEvidence(v1,3,0.6)
 assert.equal(s4c1.cueIndex,1)
 assert.equal(s4c1.cueStart,0.5)
 assert.ok(s4c1.items.some(x=>x.kind==='classic'&&x.id==='w1'&&x.quote==='從腕後直出次指內廉'))
 assert.ok(s4c1.items.some(x=>x.kind==='relation'&&x.id==='R04'))
 assert.ok(s4c1.items.some(x=>x.kind==='relation'&&x.id==='R05'))
 assert.ok(s4c1.items.some(x=>x.kind==='visual'))
 assert.ok(s4c1.items.some(x=>x.kind==='anatomy_ref'&&/BodyParts3D/.test(x.id)&&x.review==='pending'))
 assert.equal(cueSource(v1,3,0.6).id,'w1')
 // Standard 4-cue fork backward compatibility
 const d=await runGuide(parseTask('用一分钟讲解右腕后两线'))
 assert.equal(cueSource(d,3,0.23).id,'w0')
 assert.equal(cueSource(d,3,0.6).id,'w1')
 // Pure visual intro cue on standard route:LU has no classic source
 const r0=cueEvidence(d,0,0)
 assert.equal(r0.hasClassic,false)
 assert.equal(cueSource(d,0,0),null)
 assert.equal(r0.reviewStatus,'pending')
 // Breathing tour has no classic source, keeps visual + anatomy_ref pending
 const breath=await runGuide(parseTask('用30秒讲解呼吸'))
 const b0=cueEvidence(breath,0,0)
 assert.equal(b0.hasClassic,false)
 assert.equal(b0.reviewStatus,'pending')
 assert.equal(cueSource(breath,0,0),null)
 assert.ok(b0.items.some(x=>x.kind==='visual'))
 assert.ok(b0.items.some(x=>x.kind==='anatomy_ref'&&x.review==='pending'))
 // Verbatim Traditional Chinese classical quotes & pending review across languages and revisions
 for(const lang of ['zh-CN','zh-Hant','en']){
   const dl=await runGuide(parseTask('用60秒讲解右腕后两线',{lang}))
   const c1=cueSource(dl,3,0.6)
   assert.equal(c1.quote,'從腕後直出次指內廉')
   assert.equal(c1.evidence.reviewStatus,'pending')
   assert.ok(dl.rows.every(r=>r.cueEvidence.every(e=>e.reviewStatus==='pending')))
 }
 const revised=await reviseGuide(d,{side:'L'})
 assert.ok(revised.rows.every(r=>r.cueEvidence.every(e=>e.reviewStatus==='pending')))
})

test('C4a: 按镜号与出现次序定位剩余段改稿、二次尾改不复活已删镜头、重复镜号映射与接收帧改稿',async()=>{
 // 1. Breath from Shot 2 (from=1, 5 shots): en 30s and compressed 20s
 const breath=await runGuide(parseTask('用30秒讲解呼吸'))
 assert.equal(breath.rows.length,6)
 const bTail30=await reviseGuide(breath,{lang:'en',seconds:30},1)
 assert.equal(bTail30.rows.length,5)
 assert.equal(bTail30.task.lang,'en')
 assert.equal(bTail30.task.seconds,30)
 assert.deepEqual(bTail30.rows.map(r=>r.uid),breath.rows.slice(1).map(r=>r.uid))
 assert.deepEqual(bTail30.rows.map(r=>r.key),breath.rows.slice(1).map(r=>r.key))
 assert.equal(prepareDelivery(bTail30).received.rows.length,5)

 const bTail20=await reviseGuide(breath,{lang:'en',seconds:20},1)
 assert.equal(bTail20.rows.length,5)
 assert.equal(bTail20.task.seconds,20)
 assert.deepEqual(bTail20.rows.map(r=>r.uid),breath.rows.slice(1).map(r=>r.uid))
 assert.deepEqual(prepareDelivery(bTail20).received.rows.map(r=>r.seconds),[4,4,4,4,4])

 // 2. Sequential 2nd tail edit on already-sliced tail never resurrects deleted Shot 1
 const bTail2=await reviseGuide(bTail30,{lang:'zh-Hant',seconds:20},1)
 assert.equal(bTail2.rows.length,4)
 assert.equal(bTail2.task.lang,'zh-Hant')
 assert.equal(bTail2.task.seconds,20)
 assert.deepEqual(bTail2.rows.map(r=>r.uid),breath.rows.slice(2).map(r=>r.uid))
 assert.deepEqual(bTail2.rows.map(r=>r.key),breath.rows.slice(2).map(r=>r.key))
 assert.equal(prepareDelivery(bTail2).received.rows.length,4)

 // 3. Breath Shots 1 (from=0) and 3 (from=2)
 const bShot1=await reviseGuide(breath,{lang:'en',seconds:30},0)
 assert.equal(bShot1.rows.length,6)
 assert.deepEqual(bShot1.rows.map(r=>r.uid),breath.rows.map(r=>r.uid))
 const bShot3=await reviseGuide(breath,{lang:'en',seconds:24},2)
 assert.equal(bShot3.rows.length,4)
 assert.deepEqual(bShot3.rows.map(r=>r.uid),breath.rows.slice(2).map(r=>r.uid))
 assert.equal(prepareDelivery(bShot3).received.rows.length,4)

 // Default seconds when !edit.seconds sums remaining shots
 const bLangOnly=await reviseGuide(breath,{lang:'en'},1)
 assert.equal(bLangOnly.rows.length,5)
 assert.equal(bLangOnly.task.seconds,breath.rows.slice(1).reduce((n,r)=>n+r.seconds,0))

 // 4. Wrist Shots 2 (from=1) and 3 (from=2)
 const wrist=await runGuide(parseTask('用60秒讲解右腕后两线'))
 const wShot2=await reviseGuide(wrist,{lang:'en',seconds:30},1)
 assert.equal(wShot2.rows.length,3)
 assert.deepEqual(wShot2.rows.map(r=>r.uid),wrist.rows.slice(1).map(r=>r.uid))
 assert.equal(prepareDelivery(wShot2).received.rows.length,3)
 const wShot3=await reviseGuide(wrist,{lang:'en',seconds:16},2)
 assert.equal(wShot3.rows.length,2)
 assert.deepEqual(wShot3.rows.map(r=>r.uid),wrist.rows.slice(2).map(r=>r.uid))
 assert.equal(prepareDelivery(wShot3).received.rows.length,2)

 // 5. 4 repeated same-key mapping (A06) preserving occurrence order + wrist side-switch stripped match
 const prev4=['u1','u2','u3','u4'].map(uid=>({key:'frame:cage.31.inhale',uid}))
 const lesson4={steps:[0,1,2,3].map(()=>({kind:'frame',id:'cage.31.inhale',seconds:5}))}
 const mapped4=createStoryboard({topic:'breath',lang:'zh-CN'},lesson4,prev4)
 assert.deepEqual(mapped4.map(r=>r.uid),['u1','u2','u3','u4'])

 const prevWrist=['wl1','wl2'].map(uid=>({key:'point:LU10:L',uid}))
 const lessonWrist={steps:[0,1].map(()=>({kind:'point',id:'LU10',side:'R',seconds:8}))}
 const mappedWrist=createStoryboard({topic:'wrist',lang:'zh-CN',side:'R'},lessonWrist,prevWrist)
 assert.deepEqual(mappedWrist.map(r=>r.uid),['wl1','wl2'])

 // 6. Received frame without hash edited to en 12s reuses verified step and keeps uid
 const frame=await runGuide(parseTask('8秒讲解当前画面',{hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))
 const receivedFrame=importGuide(prepareDelivery(frame).code)
 assert.equal(receivedFrame.task.hash,undefined)
 const frameEn12=await reviseGuide(receivedFrame,{lang:'en',seconds:12})
 assert.equal(frameEn12.task.lang,'en')
 assert.equal(frameEn12.task.seconds,12)
 assert.equal(frameEn12.rows[0].uid,receivedFrame.rows[0].uid)
 assert.equal(frameEn12.rows[0].key,receivedFrame.rows[0].key)
 assert.equal(frameEn12.quiz,null)
 assert.equal(prepareDelivery(frameEn12).received.task.seconds,12)
 await assert.rejects(reviseGuide(receivedFrame,{lang:'en',seconds:3}),/4 秒.*20 秒/)
 await assert.rejects(reviseGuide(receivedFrame,{lang:'en',seconds:21}),/4 秒.*20 秒/)
})

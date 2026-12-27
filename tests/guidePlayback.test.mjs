import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {tourIntent,reviseGuide,cueSource,cueEvidence,revisionError} from '../src/guidePlayback.js'
import {importGuide} from '../src/guideDelivery.js'
import {scriptMaterials} from '../src/guideScript.js'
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
test('把、将、请及导赏量词不改变整课与余段范围，分享后仍能回看同一条引文',async()=>{
 const full=['把整課改成英文30秒。','請將整課改為英文30秒','请把整份导览换成英文30秒',
   '請幫我把整段改為英文30秒','把全部镜头改成英语30秒','請把整個導賞改成英文30秒',
   '從頭改成英文30秒','整课改成英文30秒']
 const tail=['把剩下的改成英文30秒','請將餘下的改成英文30秒','請把後面的改成英文30秒','余段改成英文30秒']
 for(const text of [...full,...tail]){
   assert.deepEqual(tourIntent(text),{op:'edit',whole:full.includes(text),lang:'en',seconds:30},text)
 }
 for(const text of ['把整课改成剩下的英文30秒','把整课改成30秒又改成60秒','請把整課改成英文30秒並開藥']){
   assert.ok(tourIntent(text)?.issue,text)
 }
 const original=await runGuide(parseTask('製作60秒繁體中文右腕後兩線導覽'))
 const draft=await reviseGuide(original,{side:'L'})
 const before=prepareDelivery(draft).code
 for(const [text,start] of [[full[0],0],[tail[0],1]]){
   const revised=await reviseGuide(draft,tourIntent(text),1)
   const {received,options}=prepareDelivery(revised)
   assert.deepEqual(received.rows.map(r=>r.key),draft.rows.slice(start).map(r=>r.key))
   assert.deepEqual([received.task.lang,received.task.side,received.task.seconds],['en','L',30])
   assert.equal(received.rows.reduce((n,r)=>n+r.seconds,0),30)
   assert.equal(received.quiz.target,received.rows.at(-1).uid)
   assert.equal(cueSource(received,received.rows.length-1,.6).id,'w1')
   assert.deepEqual(options.map(o=>o.receiver),['popup','fast'])
 }
 assert.equal(prepareDelivery(draft).code,before)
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

test('C6a: 扩展自然追问、繁粤英短指令、remaining/whole 区分与部分可行改稿确认',()=>{
 // source
 for(const q of [
   '原文在哪里？','原文在哪？','原文在哪裏？','原文係邊？',
   '出处在哪里？','出處在哪裡？','引用来源？','引文在哪？','看原文',
   'Where is this from?','Where does this come from','Show the source','Show citation','Source?','Citation?'
 ]){
   assert.deepEqual(tourIntent(q),{op:'source'},q)
 }
 // side
 assert.deepEqual(tourIntent('换左手，看手背'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('換左手，看手背'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('换右手看掌心'),{op:'side',side:'R',view:'front'})
 assert.deepEqual(tourIntent('换右手看正面'),{op:'side',side:'R',view:'front'})
 assert.deepEqual(tourIntent('换左手看背面'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('换左手看手背'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('换到右手侧面'),{op:'side',side:'R',view:'side'})
 assert.deepEqual(tourIntent('轉去左手背'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('Switch to the left wrist'),{op:'side',side:'L',view:undefined})
 assert.deepEqual(tourIntent('Switch to left hand, back view'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('Left wrist from the back'),{op:'side',side:'L',view:'rear'})
 assert.deepEqual(tourIntent('Right hand front view'),{op:'side',side:'R',view:'front'})
 assert.deepEqual(tourIntent('Right wrist side view'),{op:'side',side:'R',view:'side'})
 // focus
 for(const q of ['Zoom in on the wrist','Zoom in','Closer look at the wrist','拉近一點看手腕','放大手腕這裡','沒看清楚手腕']){
   assert.deepEqual(tourIntent(q),{op:'focus'},q)
 }
 // share
 for(const q of ['Share this tour','Send to a friend','Show QR code','分享給朋友','生成二維碼']){
   assert.deepEqual(tourIntent(q),{op:'share'},q)
 }
 // undo
 for(const q of ['撤销','Undo','Go back to previous version','撤銷','復原上一版','還原上一版','恢复上一版']){
   assert.deepEqual(tourIntent(q),{op:'undo'},q)
 }
 // edit remaining vs whole (Chinese + English)
 assert.deepEqual(tourIntent('剩下的改成英文'),{op:'edit',lang:'en',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('剩餘的改成繁體'),{op:'edit',lang:'zh-Hant',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('后面的改成英文'),{op:'edit',lang:'en',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('余下压缩到20秒'),{op:'edit',lang:undefined,seconds:20,whole:false})
 assert.deepEqual(tourIntent('整段改成英文'),{op:'edit',lang:'en',seconds:undefined,whole:true})
 for(const q of ['請把整份導賞改成英文，縮至30秒。','把整段改成英文，縮至三十秒。','Please make the whole tour 30 seconds long in English.']){
   assert.deepEqual(tourIntent(q),{op:'edit',lang:'en',seconds:30,whole:true},q)
 }
 assert.deepEqual(tourIntent('其餘改為30秒英文'),{op:'edit',lang:'en',seconds:30,whole:false})
 for(const q of ['我不要英文，請把整課改為繁體中文。','請不要英文，請把整課改為繁體中文。','我唔好英文，請將整份導賞改為繁體中文。']){
   assert.deepEqual(tourIntent(q),{op:'edit',lang:'zh-Hant',seconds:undefined,whole:true},q)
 }
 for(const q of ['請把整課其餘改為30秒英文','請把整課改為英文，餘段30秒。','Make the entire tour long in English.','Make it 30 seconds longer in English.','Please make the whole tour 150 seconds long in English.']){
   assert.ok(tourIntent(q)?.issue,q)
 }
 assert.deepEqual(tourIntent('整份改成60秒'),{op:'edit',lang:undefined,seconds:60,whole:true})
 assert.deepEqual(tourIntent('从头改成英文'),{op:'edit',lang:'en',seconds:undefined,whole:true})
 assert.deepEqual(tourIntent('全部改成繁体'),{op:'edit',lang:'zh-Hant',seconds:undefined,whole:true})
 assert.deepEqual(tourIntent('Switch to English and make it 30 seconds.'),{op:'edit',lang:'en',seconds:30,whole:false})
 assert.deepEqual(tourIntent('Switch to English'),{op:'edit',lang:'en',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('Switch the rest to English'),{op:'edit',lang:'en',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('Make the whole tour 45 seconds in Traditional Chinese'),{op:'edit',lang:'zh-Hant',seconds:45,whole:true})
 assert.deepEqual(tourIntent('Change to Simplified Chinese'),{op:'edit',lang:'zh-CN',seconds:undefined,whole:false})
 assert.deepEqual(tourIntent('Shorten to 20 seconds'),{op:'edit',lang:undefined,seconds:20,whole:false})
 assert.deepEqual(tourIntent('Compress to 30s'),{op:'edit',lang:undefined,seconds:30,whole:false})
 // Invalid durations still require clarification in the question language.
 for(const bad of ['Shorten to 3 seconds','Compress to 121s','Shorten to -8 seconds','Shorten to 8.5 seconds','Switch to English and make it 30 seconds and 60 seconds']){
   assert.equal(tourIntent(bad).issue,'Choose one duration from 4 to 120 seconds.',bad)
 }
 // Partial-feasible compound edits require confirmation & preserve constraints
 const c1=tourIntent('改成 30 秒英文，先看食指，保留出处。')
 assert.equal(c1.op,'confirm_edit')
 assert.deepEqual(c1.edit,{op:'edit',lang:'en',seconds:30,whole:false})
 assert.deepEqual(c1.unsupported,[{kind:'reorder',text:'先看食指'}])
 assert.deepEqual(c1.preserved,['sources'])
 assert.match(c1.issue,/先看食指/)
 assert.match(c1.issue,/30 秒英文/)
 assert.match(c1.issue,/保留全部出处/)
 assert.deepEqual(tourIntent(c1.confirmPrompt),c1.edit)

 const c2=tourIntent('把剩下的改成英文，先看拇指，保留原文')
 assert.equal(c2.op,'confirm_edit')
 assert.deepEqual(c2.edit,{op:'edit',lang:'en',seconds:undefined,whole:false})
 assert.deepEqual(c2.unsupported,[{kind:'reorder',text:'先看拇指'}])
 assert.deepEqual(c2.preserved,['sources'])
 assert.deepEqual(tourIntent(c2.confirmPrompt),c2.edit)

 const c3=tourIntent('Switch to 30s English, start with the index finger, keep sources.')
 assert.equal(c3.op,'confirm_edit')
 assert.deepEqual(c3.edit,{op:'edit',lang:'en',seconds:30,whole:false})
 assert.deepEqual(c3.unsupported,[{kind:'reorder',text:'start with the index finger'}])
 assert.deepEqual(c3.preserved,['sources'])
 assert.match(c3.issue,/shot order is fixed/i)
 assert.doesNotMatch(c3.issue+c3.confirmPrompt,/[\u3400-\u9fff]/)
 assert.deepEqual(tourIntent(c3.confirmPrompt),c3.edit)
 const tail=tourIntent('Make the rest English and start with the index finger.')
 assert.equal(tail.op,'confirm_edit')
 assert.match(tail.issue,/rest to English/i)
 assert.deepEqual(tourIntent(tail.confirmPrompt),tail.edit)

 const c4=tourIntent('改成 30 秒英文，从食指开始')
 assert.equal(c4.op,'confirm_edit')
 assert.deepEqual(c4.preserved,[])
 assert.deepEqual(c4.unsupported,[{kind:'reorder',text:'从食指开始'}])
 assert.deepEqual(tourIntent(c4.confirmPrompt),c4.edit)

 // Invalid duration inside compound edit must still fail validation
 assert.equal(tourIntent('改成 3 秒英文，先看食指，保留出处。').issue,'请指定 4 至 120 秒的可用时长。')
 // Mixed edit + unsupported side stays distinct error
 assert.equal(tourIntent('改成英文，换左手。').issue,'请分别调整语言、时长和腕侧。')
 // Non-commands remain undefined
 for(const q of ['继续','你好','这个模型真好看','I like English.'])assert.equal(tourIntent(q),undefined,q)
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

test('C4b: breath 全部 6 个起点、wrist/digits 冲突选项、v1_incompatible、预览/最终留痕与取消安全',async()=>{
 // Helper contract for G3 describeTailError
 const sampleErr=revisionError('duplicate_shot','重复镜头',{hint:'请调整起点',options:[{label:'改为整课',whole:true}]})
 assert.equal(sampleErr.code,'duplicate_shot')
 assert.equal(sampleErr.reason,'重复镜头')
 assert.equal(sampleErr.hint,'请调整起点')
 assert.deepEqual(sampleErr.options,[{label:'改为整课',whole:true}])

 const breath=await runGuide(parseTask('用30秒讲解呼吸'))
 // Breath from=0..5 with {lang:'en', seconds:30}
 for(const from of [0,1,2]){
   const next=await reviseGuide(breath,{lang:'en',seconds:30},from)
   assert.equal(next.rows.length,6-from)
   assert.equal(next.task.seconds,30)
   assert.equal(next.task.lang,'en')
   assert.deepEqual(next.rows.map(r=>r.uid),breath.rows.slice(from).map(r=>r.uid))
   const added=next.trace.slice(breath.trace.length)
   assert.ok(added.length>0&&added.every(e=>e.phase==='preview'))
   assert.equal(prepareDelivery(next).received.rows.length,6-from)
 }
 for(const from of [3,4]){
   await assert.rejects(reviseGuide(breath,{lang:'en',seconds:30},from),err=>{
     assert.equal(err.code,'quiz_target_excluded')
     assert.ok(err.reason&&err.hint)
     assert.ok(err.options.some(o=>o.from===2&&o.seconds===30&&o.lang==='en'))
     assert.ok(err.options.some(o=>o.whole===true))
     return true
   })
 }
 await assert.rejects(reviseGuide(breath,{lang:'en',seconds:30},5),err=>{
   assert.equal(err.code,'duration_out_of_range')
   assert.ok(err.reason&&err.hint)
   assert.ok(err.options.some(o=>o.from===2&&o.seconds===30&&o.lang==='en'))
   assert.ok(!err.options.some(o=>o.seconds===20)) // detail#2 lacks quiz target
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })

 // Breath from=0..5 with {lang:'en'} (lang-only, defaults to remaining shots' sum)
 for(const from of [0,1,2]){
   const next=await reviseGuide(breath,{lang:'en'},from)
   const expectedSum=from===0?breath.task.seconds:breath.rows.slice(from).reduce((n,r)=>n+r.seconds,0)
   assert.equal(next.rows.length,6-from)
   assert.equal(next.task.seconds,expectedSum)
   assert.equal(next.task.lang,'en')
   assert.ok(next.trace.slice(breath.trace.length).every(e=>e.phase==='preview'))
 }
 for(const from of [3,4,5]){
   let recoveredOpt
   await assert.rejects(reviseGuide(breath,{lang:'en'},from),err=>{
     assert.equal(err.code,'quiz_target_excluded')
     assert.ok(err.reason&&err.hint)
     recoveredOpt=err.options.find(o=>o.from===2)
     assert.ok(recoveredOpt&&recoveredOpt.seconds===20&&recoveredOpt.lang==='en')
     assert.ok(err.options.some(o=>o.whole===true))
     return true
   })
   // Suggested minStart option must actually execute cleanly
   const recovered=await reviseGuide(breath,{lang:recoveredOpt.lang,seconds:recoveredOpt.seconds},recoveredOpt.from)
   assert.equal(recovered.rows.length,4)
   assert.equal(recovered.task.seconds,20)
 }

 // Wrist from=1, 2, 3
 const wrist=await runGuide(parseTask('用60秒讲解右腕后两线'))
 const w1=await reviseGuide(wrist,{lang:'en',seconds:30},1)
 assert.equal(w1.rows.length,3)
 assert.ok(w1.trace.slice(wrist.trace.length).every(e=>e.phase==='preview'))
 const w2=await reviseGuide(wrist,{lang:'en',seconds:16},2)
 assert.equal(w2.rows.length,2)
 await assert.rejects(reviseGuide(wrist,{lang:'en',seconds:7},2),err=>{
   assert.equal(err.code,'duration_out_of_range')
   assert.ok(!err.options.some(o=>o.from!=null))
   assert.ok(err.options.some(o=>o.seconds===8&&o.lang==='en'))
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })
 await assert.rejects(reviseGuide(wrist,{lang:'en',seconds:41},2),err=>{
   assert.equal(err.code,'duration_out_of_range')
   assert.ok(err.options.some(o=>o.from===1&&o.seconds===41&&o.lang==='en'))
   assert.ok(err.options.some(o=>o.seconds===40&&o.lang==='en'))
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })
 await assert.rejects(reviseGuide(wrist,{lang:'en',seconds:30},3),err=>{
   assert.equal(err.code,'duration_out_of_range')
   assert.ok(err.options.some(o=>o.from===2&&o.seconds===30&&o.lang==='en'))
   assert.ok(!err.options.some(o=>o.seconds===20)) // fork alone missing w0
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })
 await assert.rejects(reviseGuide(wrist,{lang:'en'},3),err=>{
   assert.equal(err.code,'missing_citation')
   assert.match(err.reason,/w0/)
   assert.ok(err.options.some(o=>o.from===2&&o.seconds===15&&o.lang==='en'))
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })

 // Digits Shot 2 alone misses t1d0
 const digits=await runGuide(parseTask('用30秒讲解两个大指'))
 await assert.rejects(reviseGuide(digits,{lang:'en'},1),err=>{
   assert.equal(err.code,'missing_citation')
   assert.match(err.reason,/t1d0/)
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })

 // Invalid from -> shot_not_found
 for(const badFrom of [-1,99,1.5]){
   await assert.rejects(reviseGuide(wrist,{lang:'en',seconds:30},badFrom),err=>{
     assert.equal(err.code,'shot_not_found')
     assert.ok(err.options.some(o=>o.whole===true))
     return true
   })
 }

 // Non-suffix tail -> v1_incompatible pre-commit error
 const nonSuffix=structuredClone(wrist)
 nonSuffix.rows=[nonSuffix.rows[0],nonSuffix.rows[1],nonSuffix.rows[3]]
 nonSuffix.rows[0].seconds=nonSuffix.rows[0].step.seconds=20
 nonSuffix.rows[1].seconds=nonSuffix.rows[1].step.seconds=20
 nonSuffix.rows[2].seconds=nonSuffix.rows[2].step.seconds=20
 await assert.rejects(reviseGuide(nonSuffix,{lang:'en',seconds:30},1),err=>{
   assert.equal(err.code,'v1_incompatible')
   assert.ok(err.options.some(o=>o.whole===true))
   return true
 })

 // Side-switch preserves rows.length, s1 script, mode, and quiz + preview trace
 const s1=await runGuide(wrist.task,{
   decide:x=>x.pending.length?{tools:x.pending}:{durations:wrist.rows.map(r=>r.seconds),focus:'overview'},
   write:({narrate})=>({script:scriptMaterials(importGuide(narrate)).map(m=>m.choices[0]).join('')})
 })
 assert.ok(s1.script)
 const s1Left=await reviseGuide(s1,{side:'L'})
 assert.equal(s1Left.rows.length,s1.rows.length)
 assert.equal(s1Left.script,s1.script)
 assert.equal(s1Left.mode,s1.mode)
 assert.deepEqual(s1Left.quiz,s1.quiz)
 assert.ok(s1Left.trace.slice(s1.trace.length).every(e=>e.phase==='preview'))

 // Whole-tour preview trace + confirmRevision final trace + upfront abort + cancel safety
 const preview=await reviseGuide(breath,{lang:'en',seconds:30},0)
 const previewSnapshot=structuredClone(preview)
 const previewAdded=preview.trace.slice(breath.trace.length)
 assert.ok(previewAdded.length>0&&previewAdded.every(e=>e.phase==='preview'))

 const preAborted=new AbortController()
 preAborted.abort()
 let decideCalls=0
 await assert.rejects(confirmRevision(preview,()=>{decideCalls++;return {durations:[5,5,5,5,5,5],focus:'contrast'}},preAborted.signal),{name:'AbortError'})
 assert.equal(decideCalls,0)
 assert.deepEqual(preview,previewSnapshot)

 const cancelMid=new AbortController()
 await assert.rejects(confirmRevision(preview,()=>{cancelMid.abort();return {durations:[5,5,5,5,5,5],focus:'contrast'}},cancelMid.signal),{name:'AbortError'})
 assert.deepEqual(preview,previewSnapshot)

 const finalized=await confirmRevision(preview,ctx=>({durations:ctx.kinds.map(()=>5),focus:'contrast'}))
 assert.equal(finalized.mode,'model')
 assert.ok(finalized.trace.slice(preview.trace.length).every(e=>e.phase==='final'))
 assert.equal(prepareDelivery(finalized).received.task.seconds,30)
 assert.deepEqual(preview,previewSnapshot)
})

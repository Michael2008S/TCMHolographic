import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask,preflightTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {inspectGuide,verifyGuide} from '../src/guideVerify.js'
import {prepareDelivery} from '../src/guideDelivery.js'
import {searchClassics,queryKnowledge,findScene} from '../src/guideTools.js'
import {planner} from '../tools/planner.mjs'

const wristTask=()=>parseTask('用60秒讲解右腕后两线')

test('C5-1 正常: planner + runGuide 始终使用严格 9 键正常上下文并正常交付',async()=>{
 const contexts=[]
 const service=planner({DEEPSEEK_API_KEY:'fixture'},async(_,init)=>{
   const payload=JSON.parse(init.body)
   const ctx=JSON.parse(payload.messages[1].content)
   contexts.push(ctx)
   const data=ctx.pending.length?{tools:ctx.pending}:{pace:'P0',focus:'contrast'}
   return Response.json({choices:[{message:{content:JSON.stringify(data)}}]})
 })
 const draft=await runGuide(wristTask(),{
   decide:context=>service.step({consent:true,provider:'deepseek',context})
 })
 assert.ok(contexts.length>=2)
 for(const ctx of contexts){
   assert.deepEqual(Object.keys(ctx).sort(),['audience','edges','kinds','lang','pending','repair','seconds','sources','topic'])
   assert.equal(Object.hasOwn(ctx,'gap'),false)
   assert.equal(Object.hasOwn(ctx,'allowed'),false)
 }
 assert.equal(draft.mode,'model')
 assert.equal(Object.hasOwn(draft,'outcome'),false)
 assert.equal(Object.hasOwn(draft,'shareable'),false)
 assert.equal(Object.hasOwn(draft,'gap'),false)
 assert.ok(verifyGuide(draft))
 const {code,received}=prepareDelivery(draft)
 assert.match(code,/^#guide\/2\/1\//)
 assert.equal(received.rows.length,4)
})

test('C5-2 失去关键依据: 临时缺失 w1 经单次补查恢复后完整交付',async()=>{
 let calls=0
 const seen=[]
 const draft=await runGuide(wristTask(),{
   catalog:{
     searchClassics:(t,opts)=>{
       calls++
       const full=searchClassics(t)
       return opts?.recheck?full:full.filter(s=>s.id!=='w1')
     }
   },
   decide:ctx=>{
     seen.push(ctx)
     if(ctx.gap){
       assert.equal(ctx.gap,'missing_classic')
       assert.deepEqual(ctx.allowed,['recheck_edition','text_only','switch_topic','stop'])
       return {recovery:'recheck_edition'}
     }
     return ctx.pending.length?{tools:ctx.pending}:{durations:[15,15,15,15],focus:'contrast'}
   }
 })
 assert.equal(calls,2)
 assert.equal(seen.filter(c=>c.gap).length,1)
 assert.equal(draft.mode,'model')
 assert.equal(draft.trace.filter(e=>e.tool==='recheck_edition'&&e.state==='ok').length,1)
 assert.match(draft.trace.find(e=>e.tool==='check_evidence').detail,/故障注入夹具/)
 assert.equal(draft.rows.length,4)
 assert.ok(verifyGuide(draft))
 assert.ok(prepareDelivery(draft).code.startsWith('#guide/2/1/'))
})

test('C5-2 失去关键依据: 永久缺失 w1 补查一次后禁用再补查并收窄为纯文字且禁止分享',async()=>{
 let searchCalls=0
 const gapContexts=[]
 const draft=await runGuide(wristTask(),{
   catalog:{
     searchClassics:t=>{
       searchCalls++
       return searchClassics(t).filter(s=>s.id!=='w1')
     }
   },
   decide:ctx=>{
     if(ctx.gap){
       gapContexts.push(ctx)
       if(ctx.allowed.includes('recheck_edition'))return {recovery:'recheck_edition'}
       return {recovery:'text_only'}
     }
     return ctx.pending.length?{tools:['search_classics']}:{durations:[15,15,15,15],focus:'contrast'}
   }
 })
 assert.equal(searchCalls,2)
 assert.equal(gapContexts.length,2)
 assert.equal(gapContexts[0].allowed.includes('recheck_edition'),true)
 assert.equal(gapContexts[1].allowed.includes('recheck_edition'),false)
 assert.deepEqual(gapContexts[1].allowed,['text_only','switch_topic','stop'])
 assert.equal(draft.outcome,'text_only')
 assert.equal(draft.shareable,false)
 assert.equal(draft.decisionBy,'model')
 assert.equal(draft.mode,'model')
 assert.equal(draft.quiz,null)
 assert.equal(draft.gap.reason,'missing_classic')
 assert.equal(draft.gap.resolved,false)
 assert.equal(draft.gap.narrowed,true)
 assert.equal(draft.gap.faultInjected,true)
 assert.deepEqual(draft.rows.map(r=>r.citation),['w0'])
 assert.equal(draft.rows[0].step.kind,'reading')
 assert.deepEqual(draft.rows[0].proof,[])
 assert.equal(inspectGuide(draft).ok,false)
 assert.throws(()=>verifyGuide(draft),/不可交付或分享/)
 assert.throws(()=>prepareDelivery(draft),/不可交付或分享/)
})

test('C5-2 失去关键依据: 缺失关系 R03-R05 触发 missing_relation 并支持收窄/换题/安全停止',async()=>{
 const dropR04=()=>queryKnowledge().filter(e=>e.id!=='R04')
 // text_only (after search_classics already succeeded)
 const narrowed=await runGuide(wristTask(),{
   catalog:{queryKnowledge:dropR04},
   decide:ctx=>{
     if(ctx.gap){
       assert.equal(ctx.gap,'missing_relation')
       return {recovery:ctx.allowed.includes('text_only')?'text_only':'stop'}
     }
     return ctx.pending.includes('search_classics')?{tools:['search_classics']}:{tools:['query_knowledge']}
   }
 })
 assert.equal(narrowed.outcome,'text_only')
 assert.equal(narrowed.shareable,false)
 assert.equal(narrowed.gap.reason,'missing_relation')
 assert.deepEqual(narrowed.gap.missing,['R04'])
 assert.throws(()=>prepareDelivery(narrowed),/不可交付或分享/)

 // switch_topic
 const switched=await runGuide(wristTask(),{
   catalog:{queryKnowledge:dropR04},
   decide:ctx=>ctx.gap?{recovery:'switch_topic'}:{tools:['query_knowledge']}
 })
 assert.equal(switched.outcome,'switch_topic')
 assert.equal(switched.needsConfirmation,true)
 assert.equal(switched.shareable,false)
 assert.deepEqual(switched.rows,[])
 assert.deepEqual(switched.suggestedTopics,['digits','breath'])
 assert.throws(()=>verifyGuide(switched),/不可交付或分享/)

 // stop
 const stopped=await runGuide(wristTask(),{
   catalog:{queryKnowledge:dropR04},
   decide:ctx=>ctx.gap?{recovery:'stop'}:{tools:['query_knowledge']}
 })
 assert.equal(stopped.outcome,'stopped')
 assert.equal(stopped.shareable,false)
 assert.deepEqual(stopped.rows,[])
 assert.throws(()=>prepareDelivery(stopped),/不可交付或分享/)
})

test('C5-2 失去关键依据: 零原文与伪造原文均禁止进入 text_only',async()=>{
 const seenAllowed=[]
 const empty=await runGuide(wristTask(),{
   catalog:{searchClassics:()=>[]},
   decide:ctx=>{
     if(ctx.gap){
       seenAllowed.push(ctx.allowed)
       return {recovery:ctx.allowed.includes('recheck_edition')?'recheck_edition':'stop'}
     }
     return {tools:['search_classics']}
   }
 })
 assert.deepEqual(seenAllowed,[['recheck_edition','switch_topic','stop'],['switch_topic','stop']])
 assert.equal(empty.outcome,'stopped')
 assert.equal(empty.shareable,false)
 assert.deepEqual(empty.rows,[])
 assert.throws(()=>verifyGuide(empty),/不可交付或分享/)

 // Fabricated source must not unlock text_only
 const fakeSource={id:'w0',quote:'伪造原句',url:'https://evil.example',ref:'假',plain:'假',lang:'zh-CN',edition:'假',revision:'0'}
 const forged=await runGuide(wristTask(),{
   catalog:{searchClassics:()=>[fakeSource]},
   decide:ctx=>{
     if(ctx.gap){
       assert.equal(ctx.allowed.includes('text_only'),false)
       return {recovery:'stop'}
     }
     return {tools:['search_classics']}
   }
 })
 assert.equal(forged.outcome,'stopped')
 assert.deepEqual(forged.sources,[])
 assert.deepEqual(forged.rows,[])
})

test('C5-3 工具异常: findScene 抛错触发 tool_error 单次补查，可恢复或安全降级',async()=>{
 // Recover on recheck
 let tries=0
 const recovered=await runGuide(wristTask(),{
   catalog:{
     findScene:(t,opts)=>{
       tries++
       if(!opts?.recheck)throw Error('模型场景服务暂不可用')
       return findScene(t)
     }
   },
   decide:ctx=>{
     if(ctx.gap){
       assert.equal(ctx.gap,'tool_error')
       return {recovery:'recheck_edition'}
     }
     return ctx.pending.length?{tools:ctx.pending}:{durations:[15,15,15,15],focus:'contrast'}
   }
 })
 assert.equal(tries,2)
 assert.equal(recovered.rows.length,4)
 assert.ok(verifyGuide(recovered))

 // Permanent throw with verified sources -> text_only
 const degraded=await runGuide(wristTask(),{
   catalog:{
     findScene:()=>{throw Error('场景损坏')}
   },
   decide:ctx=>{
     if(ctx.gap)return {recovery:ctx.allowed.includes('recheck_edition')?'recheck_edition':'text_only'}
     return ctx.pending.includes('search_classics')?{tools:['search_classics']}:{tools:['find_scene']}
   }
 })
 assert.equal(degraded.outcome,'text_only')
 assert.equal(degraded.shareable,false)
 assert.equal(degraded.gap.reason,'tool_error')
 assert.equal(degraded.gap.faultInjected,true)
 assert.equal(degraded.rows.length,2)
 assert.throws(()=>prepareDelivery(degraded),/不可交付或分享/)

 // Permanent throw with zero sources (breath) -> stopped
 const breathStopped=await runGuide(parseTask('用30秒讲解呼吸'),{
   catalog:{findScene:()=>{throw Error('呼吸镜头缺失')}}
 })
 assert.equal(breathStopped.outcome,'stopped')
 assert.equal(breathStopped.decisionBy,'local')
 assert.equal(breathStopped.shareable,false)
 assert.deepEqual(breathStopped.rows,[])
 assert.throws(()=>prepareDelivery(breathStopped),/不可交付或分享/)
})

test('C5-4 非法补查: 重复请求已耗尽的 recheck_edition、未知动作或返回节奏对象被拦截重试并安全回退本机',async()=>{
 for(const badChoice of [
   {recovery:'recheck_edition'},
   {recovery:'bypass_verify'},
   {durations:[15,15,15,15],focus:'overview'},
   {tools:['search_classics']}
 ]){
   const repairs=[]
   const draft=await runGuide(wristTask(),{
     catalog:{searchClassics:t=>searchClassics(t).filter(s=>s.id!=='w1')},
     decide:ctx=>{
       if(ctx.gap){
         repairs.push(ctx.repair)
         if(ctx.allowed.includes('recheck_edition'))return {recovery:'recheck_edition'}
         return badChoice
       }
       return {tools:['search_classics']}
     }
   })
   assert.ok(draft.trace.filter(e=>e.tool==='revise_plan').length<=2)
   assert.ok(draft.trace.some(e=>e.tool==='fallback'&&e.state==='local'))
   assert.equal(draft.outcome,'text_only')
   assert.equal(draft.decisionBy,'local')
   assert.equal(draft.shareable,false)
   assert.ok(repairs.includes('action'))
 }
})

test('C5-5 超时: 预算耗尽或等待超时在缺口处理阶段安全回退本机，不死循环且不产出伪导览',async()=>{
 // Budget exhausted via catalog.now
 let t=0
 const budgetDraft=await runGuide(wristTask(),{
   catalog:{
     now:()=>t,
     budgetMs:100,
     searchClassics:t=>searchClassics(t).filter(s=>s.id!=='w1')
   },
   decide:ctx=>{
     t+=150
     if(ctx.gap)return {recovery:'recheck_edition'}
     return {tools:['search_classics']}
   }
 })
 assert.equal(budgetDraft.outcome,'text_only')
 assert.equal(budgetDraft.decisionBy,'local')
 assert.equal(budgetDraft.shareable,false)
 assert.ok(budgetDraft.trace.some(e=>e.tool==='agent_step'&&e.detail==='等待模型超时'))
 assert.ok(budgetDraft.trace.some(e=>e.tool==='fallback'&&e.state==='local'))
 assert.throws(()=>prepareDelivery(budgetDraft),/不可交付或分享/)

 // decide throws timeout error during gap
 const timeoutErrDraft=await runGuide(wristTask(),{
   catalog:{searchClassics:t=>searchClassics(t).filter(s=>s.id!=='w1')},
   decide:ctx=>{
     if(ctx.gap)throw Error('timeout')
     return {tools:['search_classics']}
   }
 })
 assert.equal(timeoutErrDraft.outcome,'text_only')
 assert.equal(timeoutErrDraft.decisionBy,'local')
 assert.equal(timeoutErrDraft.shareable,false)
 assert.ok(timeoutErrDraft.trace.some(e=>e.tool==='fallback'&&/超时/.test(e.detail)))
})

test('C5-6 取消: 缺口决策或补查阶段 AbortError 原样传播，零回退且无后续事件',async()=>{
 // Cancel during gap decision
 const ctrl1=new AbortController()
 const log1=[]
 await assert.rejects(
   runGuide(wristTask(),{
     signal:ctrl1.signal,
     report:e=>log1.push(e),
     catalog:{searchClassics:t=>searchClassics(t).filter(s=>s.id!=='w1')},
     decide:ctx=>{
       if(ctx.gap){ctrl1.abort();return {recovery:'text_only'}}
       return {tools:['search_classics']}
     }
   }),
   {name:'AbortError'}
 )
 assert.equal(log1.some(e=>e.tool==='fallback'||e.tool==='narrow_scope'),false)

 // Cancel during recheck tool execution
 const ctrl2=new AbortController()
 const log2=[]
 await assert.rejects(
   runGuide(wristTask(),{
     signal:ctrl2.signal,
     report:e=>log2.push(e),
     catalog:{
       searchClassics:(t,opts)=>{
         if(opts?.recheck){ctrl2.abort();const err=Error('aborted');err.name='AbortError';throw err}
         return searchClassics(t).filter(s=>s.id!=='w1')
       }
     }
   }),
   {name:'AbortError'}
 )
 assert.equal(log2.some(e=>e.tool==='fallback'||e.tool==='narrow_scope'||e.tool==='recheck_edition'),false)
})

test('C5-7 纯本机与真实中焦边界: 无模型缺口降级、零原文停止与中焦纯文字边界',async()=>{
 // Pure local with permanent missing w1
 let localCalls=0
 const localNarrow=await runGuide(wristTask(),{
   catalog:{
     searchClassics:t=>{
       localCalls++
       return searchClassics(t).filter(s=>s.id!=='w1')
     }
   }
 })
 assert.equal(localCalls,2)
 assert.equal(localNarrow.outcome,'text_only')
 assert.equal(localNarrow.decisionBy,'local')
 assert.equal(localNarrow.mode,'local')
 assert.equal(localNarrow.gap.faultInjected,true)
 assert.equal(localNarrow.shareable,false)
 assert.deepEqual(localNarrow.rows.map(r=>r.citation),['w0'])
 assert.throws(()=>prepareDelivery(localNarrow),/不可交付或分享/)

 // Pure local with zero sources
 const localStopped=await runGuide(wristTask(),{
   catalog:{searchClassics:()=>[]}
 })
 assert.equal(localStopped.outcome,'stopped')
 assert.equal(localStopped.decisionBy,'local')
 assert.equal(localStopped.shareable,false)
 assert.deepEqual(localStopped.rows,[])
 assert.throws(()=>verifyGuide(localStopped),/不可交付或分享/)

 // Real middle-jiao boundary task (no fault injection!)
 const middleTask=parseTask('请在人体模型上精确标出中焦的位置。')
 assert.ok(preflightTask(middleTask).textOnly) // baseline.mjs compatibility preserved
 const middle=await runGuide(middleTask)
 assert.equal(middle.outcome,'text_only')
 assert.equal(middle.shareable,false)
 assert.equal(middle.decisionBy,'local')
 assert.equal(middle.mode,'local')
 assert.equal(middle.quiz,null)
 assert.equal(middle.gap.reason,'missing_scene')
 assert.equal(middle.gap.tool,'find_scene')
 assert.equal(middle.gap.resolved,false)
 assert.equal(middle.gap.narrowed,true)
 assert.equal(middle.gap.faultInjected,false)
 assert.equal(middle.rows.length,1)
 assert.equal(middle.rows[0].key,'reading:lu-text')
 assert.equal(middle.rows[0].step.kind,'reading')
 assert.throws(()=>verifyGuide(middle),/不可交付或分享/)
 assert.throws(()=>prepareDelivery(middle),/不可交付或分享/)
})

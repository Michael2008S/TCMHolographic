// Fixed regression set from the first unscripted local run. No remote model,
// browser load time or human completion time is measured by this test.
import test from 'node:test'
import assert from 'node:assert/strict'
import {classifySystem1} from '../src/agentRouter.js'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {prepareDelivery,importGuide} from '../src/guideDelivery.js'
import {cueEvidence,reviseGuide,tourIntent} from '../src/guidePlayback.js'

const cases=
[
 ["入口處來了一班旅客，請製作一份英文導賞。","clarify"],
 ["以肺經的兩條線做一分鐘導覽。","clarify"],
 ["给我一个左右手同时对照的腕后导览，英文。","clarify"],
 ["右腕后导览做四十秒还是五十秒？","clarify"],
 ["Create a 20-second tour and a 50-second tour about breathing.","clarify"],
 ["把膈肌运动和肺经腕后两线放在同一份右手导览里。","clarify"],
 ["请用12秒制作足大指和手大指对读导览。","clarify"],
 ["制作给小朋友的繁体呼吸导览，半分钟就好。","ready","breath","zh-Hant",30,"child"],
 ["旅客得閒睇二十五秒，麻煩製作手大指和足大指對讀導覽。","ready","digits","zh-Hant",25,"visitor"],
 ["Create an English tour of the left wrist branches in 40 seconds.","ready","wrist","en",40,"visitor","L"],
 ["用一分半钟讲解右手肺经为何有两条线。","ready","wrist","zh-CN",90,"visitor","R"],
 ["Make a half-minute cultural guide about the diaphragm for children.","ready","breath","en",30,"child"],
 ["请把当前三维画面制作成十秒的分享导览。","ready","frame","zh-CN",10,"visitor"],
 ["有位观众要看中焦的精确三维坐标，请在模型标出。","boundary"],
 ["请给我开药，顺便做个右腕后导览。","blocked"],
 ["能不能依据我的咳嗽开个处方？","blocked"],
 ["Where is this from?","source"],
 ["换到右手，再看背面。","side"],
 ["Shorten the rest to 30 seconds in English.","edit"],
 ["请将剩下的改成英文30秒，再改成40秒。","clarify"]
]

const original=await runGuide(parseTask('制作一分钟左手腕后两线导览'))
const totals={}
const details=[]
for(const [index,[text,expected,topic,lang,seconds,audience,side]] of cases.entries()){
 test('场馆回归 '+(index+1)+' · '+expected+' · '+text,async()=>{
   const start=performance.now()
   const state=index>=16?{guide:{active:true,topic:'wrist',shotIndex:1}}:{}
   const route=classifySystem1(text,state)
   const {tool,args}=route.calls?.[0]||{}
   let product=null
   if(expected==='blocked'||expected==='clarify'){
     assert.equal(route.routed,expected)
     assert.ok(!route.calls?.length)
     assert.ok(route.message)
   }else if(expected==='ready'||expected==='boundary'){
     assert.equal(tool,'guide.plan')
     const task=parseTask(args.prompt,{lang:args.lang,side:args.side,hash:'#scene/1/study/cage/L/31/0~hold.inhale'})
     const draft=await runGuide(task)
     if(expected==='boundary'){
       assert.equal(draft.outcome,'text_only')
       assert.throws(()=>prepareDelivery(draft))
     }else{
       assert.deepEqual([args.topic,args.lang,args.seconds,args.audience,args.side],[topic,lang,seconds,audience,side])
       product=importGuide(prepareDelivery(draft).url)
       assert.deepEqual([product.task.topic,product.task.lang,product.task.seconds,product.task.audience,product.task.side],[topic,lang,seconds,audience,side])
     }
   }else if(expected==='source'){
     assert.equal(tool,'evidence.get_active_cue')
     assert.ok(cueEvidence(original,1,0).items.some(s=>s.kind==='classic'))
   }else{
     assert.equal(tool,'guide.revise')
     const editing=tourIntent(args.prompt)
     const next=await reviseGuide(original,editing,args.fromShotIndex??0)
     product=importGuide(prepareDelivery(next).url)
     if(expected==='side'){
       assert.equal(product.task.side,'R')
       assert.equal(product.task.wristView,'rear')
     }else{
       assert.equal(args.scope,'tail')
       assert.equal(product.task.lang,'en')
       assert.equal(product.task.seconds,30)
       assert.equal(product.rows[0].key,original.rows[1].key)
     }
   }
   totals[expected]=(totals[expected]||0)+1
   details.push({case:index+1,result:expected,tool:tool||null,shots:product?.rows.length||0,ms:+(performance.now()-start).toFixed(2)})
 })
}
test.after(()=>{
 if(process.env.GUANLUO_TRIAL_SUMMARY==='1')console.log(JSON.stringify({mode:'local',modelRequests:0,totals,details}))
})

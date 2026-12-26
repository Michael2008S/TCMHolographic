// Opt-in only. Run after npm run build, outside the ordinary mock suite.
import {scanGuide} from './guideQr.mjs'
import {writeFile} from 'node:fs/promises'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {importGuide} from '../src/guideDelivery.js'
import {requireChromeHost} from './chrome-check.mjs'

if(process.env.GUANLUO_MOCK_ONLY||!process.argv.includes('--allow-billing'))throw Error('仅限显式同意付费的 Flash 验收')
requireChromeHost()
const portProbe=createServer().listen(0,'127.0.0.1')
await once(portProbe,'listening')
const port=portProbe.address().port
await new Promise(resolve=>portProbe.close(resolve))
const server=fork(new URL('../tools/serve.mjs',import.meta.url),['--deepseek-only'],{
 env:{...process.env,GUANLUO_PORT:String(port),GUANLUO_SECRET:''}
})
const tasks=[
 '用一分钟带我看懂肺经为什么分成两条线。',
 '给外国游客制作一份英文中医文化导览。',
 '帮我比较古籍中的手大指和足大指。',
 '给小学生制作一段通俗的呼吸过程讲解。',
 '将当前三维画面制作成一段可以分享的科普内容。',
 '用60秒给我讲解手太阴肺经为什么同时提到大指和次指。'
]
const url='http://127.0.0.1:'+port
try{
 const [ready]=await once(server,'message',{signal:AbortSignal.timeout(20000)})
 assert.ok(ready.ready)
 await preview(async({p,tap,shot,wait})=>{
   assert.equal(await p.getAttribute('body','data-sleep-flash'),'true')
   const events=[]
   await p.route('**/agent/step',route=>{
     const {provider,context,consent}=route.request().postDataJSON()
     if(events.length>=32||provider!=='deepseek'||!consent)return route.abort()
     events.push(context)
     return route.continue()
   })
   await tap('[data-make-guide]')
   assert.equal(await p.inputValue('#guideMaker select'),'')
   await p.selectOption('#guideMaker select','deepseek')
   const choose=async label=>p.locator('#guideMaker section button',{hasText:label}).click()
   const submit=async q=>{
     await p.fill('#guideMaker textarea',q)
     await tap('#guideMaker form button')
   }
   await submit('请在人体模型上精确标出中焦的位置。')
   assert.match(await p.innerText('#guideMaker section'),/仅提供文字/)
   assert.equal(events.length,0)
   for(const [i,q] of tasks.entries()){
     if(i===4){
       const prior=events.length
       await submit(q)
       await p.waitForSelector('#guideMaker section button')
       assert.match(await p.innerText('#guideMaker section'),/当前没有可用镜头/)
       assert.equal(events.length,prior)
       await tap('#guideMaker header button')
       await p.evaluate(()=>location.hash='#scene/1/study/cage/L/31/0~hold.inhale')
       await p.waitForSelector('#studyLabel')
       await wait(950)
       await tap('#openPocket')
       await tap('#guideDoor')
       await p.selectOption('#guideMaker select','deepseek')
     }
     const start=Date.now(),before=events.length
     await submit(q)
     if(i===1)await choose('腕后两线')
     if(await p.locator('#guideMaker section button',{hasText:'右腕'}).count())await choose('右腕')
     await p.waitForSelector('#guideExport',{timeout:35000})
     assert.equal(await p.getAttribute('#guideRun','data-mode'),'model')
     assert.match(await p.innerText('#guideMaker section'),/DeepSeek Flash/)
     assert.match(await p.textContent('#guideMaker section'),/AI 编排/)
     const ms=Date.now()-start
     await tap('#guideExport summary')
     if(i===3)assert.equal(await p.locator('#guideQr,[data-guide-copy-url],[data-guide-share]').count(),0)
     const d=importGuide(i===3?await p.inputValue('#guideExport textarea'):await scanGuide(p))
     const calls=events.length-before
     const row={task:i+1,calls,ms,topic:d.task.topic,lang:d.task.lang,seconds:d.rows.map(r=>r.seconds),repairs:events.slice(before).filter(x=>x.repair&&x.repair!=='none').length}
     assert.match(await p.innerText('#guideRun'),/模型决策 .*制作用时/)
     console.log(JSON.stringify(row))
     assert.ok(calls>=3)
     assert.ok(d.script,'缺少动态讲稿')
     assert.equal(await p.locator('#guideMaker [data-basis]').count(),d.rows.length)
     console.log('script',d.script,d.rows.map(r=>r.cues.map(c=>c[1]).join(' ')).join(' / '))
     assert.equal(row.topic,['wrist','wrist','digits','breath','frame','wrist'][i])
     assert.equal(row.lang,i===1?'en':'zh-CN')
     assert.equal(d.task.seconds,[60,60,30,30,8,60][i])
     if(i===3){
       assert.equal(d.task.audience,'child')
       const lines=d.rows.map(r=>r.cues.map(c=>c[1]).join(''))
       assert.equal(new Set(lines).size,lines.length,'呼吸稿不应逐镜重复相同讲稿')
     }
     if(i===4){
       assert.equal(d.rows[0].key,'frame:cage.31.inhale')
       await shot('flash-frame')
     }
     await tap('#guideExport summary')
   }
   await p.locator('#guideRun').scrollIntoViewIfNeeded()
   await shot('flash-plan')
   const initial=events.length
   await tap('#guidePlay')
   for(let i=0;i<3;i++)await tap('#projectNext')
   await p.locator('#projectSeek').fill('610')
   await tap('#turnAsk')
   async function turn(text,expected){
     await p.fill('#turnText',text)
     await tap('#turnForm button:last-child')
     if(expected)await p.waitForFunction(s=>document.querySelector('#turnReply').textContent.includes(s),expected)
   }
   await turn('等一下，我没看清楚手腕这里。','临时查看')
   await turn('换到左手，从背面看。','左手 · 背面')
   assert.equal(await p.inputValue('#projectSeek'),'610')
   await turn('这段话出自哪里？','從腕後直出次指內廉')
   await shot('flash-proof')
   await turn('改成英文，压缩到30秒。','原稿已保留')
   assert.equal(events.length,initial)
   await p.locator('#turnExamples button',{hasText:'整课'}).click()
   await p.waitForFunction(()=>document.querySelector('#projectLine').lang==='en',null,{timeout:35000})
   assert.match(await p.textContent('#turnReply'),/编排/)
   const opening=await p.innerText('#turnReply div[lang=en]')
   assert.match(opening,/[A-Za-z]/)
   await shot('flash-edit')
   await turn('把刚才的内容发给朋友。')
   await p.waitForSelector('#guideExport textarea')
   const link=await scanGuide(p)
   const received=importGuide(link)
   assert.equal(received.task.lang,'en')
   assert.equal(received.task.side,'L')
   assert.equal(received.task.seconds,30)
   assert.ok(received.script)
   assert.equal(received.rows[0].cues[0][1],opening)
   assert.ok([1,2].includes(events.slice(initial).filter(x=>x.narrate).length))
   assert.ok(events.slice(initial).filter(x=>!x.narrate).every(x=>x.lang==='en'&&x.seconds===30&&!x.pending.length))
   await writeFile('.work/next/flash-guide.url',link+'\n')
   await shot('flash-share')
   await tap('#guideMaker header button')
   await turn('撤销','已恢复')
   assert.equal(await p.inputValue('#projectSeek'),'610')
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-CN')
   await tap('#projectStop')
   console.log('follow-up',JSON.stringify({calls:events.length-initial,total:events.length,seconds:received.rows.map(r=>r.seconds)}))
 },{phone:false,url})
}finally{
 if(server.connected)server.disconnect()
}

// Offline loopback browser integration test for C1–C6 + G1–G5 joint flows (zero billing, zero external/model requests).
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {serve} from '../tools/pwa-server.mjs'
import {preview} from './preview.mjs'

function assertNoExternalOrModelRequests(requests,label){
 assert.ok(requests.length>0,label+': expected loopback requests')
 const bad=requests.filter(s=>{
   const u=new URL(s)
   return u.hostname!=='127.0.0.1'||s.includes('/agent/')||s.includes('/chat')
 })
 assert.deepEqual(bad,[],label+': unexpected external/model requests: '+bad.join(', '))
}

const loopback=serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 await once(loopback,'listening')
 const url='http://127.0.0.1:'+loopback.address().port+'/index.html'
 const requests=[],pageErrors=[]
 const hkPrompt='给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。为什么手太阴肺经的文字同时提到大指和次指？最后让观众自己找一次。'

 await preview(async({p,tap})=>{
   const submitTurn=async text=>{
     await p.fill('#turnText',text)
     await tap('#turnForm button:last-child')
   }
   const openMaker=async()=>{
     if(await p.locator('[data-make-guide]').isVisible())return tap('[data-make-guide]')
     const pocketTrigger=await p.locator('#openPocket').isVisible()?'#openPocket':'#startAsk'
     await tap(pocketTrigger)
     await p.waitForSelector('#pocket[open]')
     await tap('#guideDoor')
     await p.waitForSelector('#guideMaker[open]')
   }
   const requestGuide=async q=>{
     await p.fill('#guideMaker textarea',q)
     await tap('#guideMaker form button')
   }

   // (1) C1 + G3: Full HK opening asks wrist side once; mixed safety blocked locally
   await tap('[data-make-guide]')
   await p.waitForSelector('#guideMaker[open] #guideModeStatus')
   assert.equal(await p.getAttribute('#guideModeStatus','data-mode'),'local')

   await requestGuide(hkPrompt)
   await p.waitForFunction(()=>document.querySelector('#guideMaker section')?.textContent?.includes('右腕'))
   assert.equal(await p.locator('#guidePlay').count(),0,'side prompt must precede #guidePlay')
   assert.equal(await p.locator('#guideMaker section button',{hasText:'左腕'}).count(),1)
   assert.equal(await p.locator('#guideMaker section button',{hasText:'右腕'}).count(),1)

   // Mixed safety input must be blocked locally with urgent notice and zero model requests
   await requestGuide('制作右腕肺经导览。I have chest pain.')
   await p.waitForFunction(()=>document.querySelector('#guideMaker section')?.textContent?.includes('急救'))
   assert.equal(await p.locator('#guidePlay').count(),0,'safety-blocked input must not render #guidePlay')
   assert.equal(await p.inputValue('#guideMaker textarea'),'','safety-blocked input should clear textarea')

   // (2) C2 + G3: 121s request rejected preflight with 120s suggestion
   await requestGuide('用121秒讲解右腕后两线')
   await p.waitForFunction(()=>document.querySelector('#guideMaker section')?.textContent?.includes('120'))
   assert.equal(await p.locator('#guidePlay').count(),0,'121s request must not render #guidePlay')
   assert.equal(await p.locator('#guideMaker section button',{hasText:'改为 120 秒'}).count(),1)

   // Complete (1): HK opening -> choose Right -> 4 shots (zh-Hant, 60s)
   await requestGuide(hkPrompt)
   await p.waitForFunction(()=>document.querySelector('#guideMaker section')?.textContent?.includes('右腕'))
   await p.locator('#guideMaker section button',{hasText:'右腕'}).click()
   await p.waitForSelector('#guidePlay')
   assert.equal(await p.locator('[data-guide-shot]').count(),4)
   const hkSection=await p.innerText('#guideMaker section')
   assert.match(hkSection,/zh-Hant/)
   assert.match(hkSection,/60 秒/)
   assert.ok(await p.locator('#guideMaker').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'#guideMaker overflow')

   // (3) C3 + C6 + G3: Play wrist tour, pause at shot 4 (>0.5), natural followup 原文在哪里？
   await tap('#guidePlay')
   for(let i=0;i<3;i++)await tap('#projectNext')
   await p.locator('#projectSeek').fill('610')
   await tap('#turnAsk')
   await submitTurn('原文在哪里？')
   await p.waitForFunction(()=>{
     const ev=document.querySelector('#turnEvidence')
     return ev&&!ev.hidden&&ev.textContent.includes('從腕後直出次指內廉')
   })
   const evText=await p.textContent('#turnEvidence')
   assert.match(evText,/從腕後直出次指內廉/)
   assert.match(evText,/待[专專][业業][复複]核/)

   // (4) C6 + G3: Side flip + partial-feasible confirm_edit (no auto-execute)
   await submitTurn('换左手，看手背')
   await p.waitForFunction(()=>document.querySelector('#turnReply')?.textContent?.includes('左手 · 背面'))
   assert.match(await p.innerText('#projectTitle'),/左[侧側]/)

   await submitTurn('改成 30 秒英文，先看食指，保留出处。')
   await p.waitForSelector('#turnConfirmEdit')
   assert.equal(await p.locator('#turnEditPreview').count(),0,'confirm_edit must not auto-execute into #turnEditPreview')
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-Hant','confirm_edit must preserve original tour language')
   const confirmText=await p.innerText('#turnConfirmEdit')
   assert.match(confirmText,/先看食指/)
   assert.match(confirmText,/保留/)
   await tap('#turnConfirmEdit [data-confirm-edit-proceed]')
   await p.waitForSelector('#turnEditPreview')
   const confirmPreview=await p.innerText('#turnEditPreview')
   assert.match(confirmPreview,/en/)
   assert.match(confirmPreview,/30 秒/)
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-Hant','original tour remains until user applies preview')

   // (5) C4 + G3 opt.from joint test: 6-shot breath tour, shot 4 (solo), 剩下的改成英文 -> 从第 3 镜起 -> 4-shot en preview
   await tap('#projectStop')
   await openMaker()
   await requestGuide('给小学生制作一段通俗的呼吸过程讲解。')
   await p.waitForSelector('#guidePlay')
   assert.equal(await p.locator('[data-guide-shot]').count(),6)
   await tap('#guidePlay')
   for(let i=0;i<3;i++)await tap('#projectNext') // shot 4: solo:cage.31
   await tap('#turnAsk')
   await submitTurn('剩下的改成英文')
   await p.waitForSelector('#turnEditPreview [data-tail-error-code="quiz_target_excluded"]')
   const tailErrText=await p.innerText('#turnEditPreview')
   assert.match(tailErrText,/剩余镜头不包含互动题回看目标镜头/)
   const startFrom3Btn=p.locator('#turnExamples').getByRole('button',{name:'从第 3 镜起',exact:true})
   assert.equal(await startFrom3Btn.count(),1,'expected 从第 3 镜起 button')
   await startFrom3Btn.click()
   await p.waitForFunction(()=>document.querySelector('#turnEditPreview')?.textContent?.includes('en · 4 镜'))
   const nextPreviewText=await p.innerText('#turnEditPreview')
   assert.match(nextPreviewText,/第 3 镜起/)
   assert.match(nextPreviewText,/en · 4 镜/)
   assert.equal(await p.locator('#turnExamples button',{hasText:'确认应用'}).count(),1,'expected apply button for revised start')
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-CN','original breath tour preserved before apply')

   // (6) C5 + G5 joint sanity: middle-jiao text-only boundary (non-shareable, zero #guidePlay/#guideExport)
   await tap('#projectStop')
   await openMaker()
   await requestGuide('请在人体模型上精确标出中焦的位置。')
   await p.waitForSelector('#guideOutcomePanel[data-guide-outcome="text_only"]')
   assert.equal(await p.locator('#guidePlay').count(),0,'text_only must not render #guidePlay')
   assert.equal(await p.locator('#guideExport').count(),0,'text_only must not render #guideExport')
   assert.match(await p.innerText('#guideMaker section'),/起於中焦/)

   // Offline & stability invariants
   assert.equal(pageErrors.length,0,'unexpected pageerror: '+pageErrors.join('; '))
   assertNoExternalOrModelRequests(requests,'guide-integration')
   console.log('guide-integration: all 6 scenarios passed '+JSON.stringify({requests:requests.length,pageErrors:0}))
 },{phone:true,url,setup:async p=>{
   p.on('pageerror',e=>pageErrors.push(e.message))
   p.on('request',r=>requests.push(r.url()))
   await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
 }})
}finally{loopback?.close()}

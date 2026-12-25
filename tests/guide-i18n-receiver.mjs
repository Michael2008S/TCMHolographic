// Offline loopback browser test for trilingual received tours (G2b).
// Zero billing, zero external requests.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {preview} from './preview.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {runGuide} from '../src/guideRunner.js'
import {prepareDelivery} from '../src/guideDelivery.js'

const CJK=/[\u3400-\u9fff\uf900-\ufaff]/

async function makeLink(task){
 const draft=await runGuide(task)
 const {code}=prepareDelivery(draft)
 return {draft,code}
}

async function assertNoOverflowAndCloseVisible(p,label){
 const info=await p.evaluate(()=>{
   const d=document.getElementById('guideMaker')
   const c=document.getElementById('guideClose')
   const dr=d.getBoundingClientRect()
   const cr=c.getBoundingClientRect()
   const hit=document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2)
   return {
     overflow:d.scrollWidth>d.clientWidth+1,
     scrollWidth:d.scrollWidth,
     clientWidth:d.clientWidth,
     docOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
     insideTop:cr.top>=dr.top-1,
     insideBottom:cr.bottom<=dr.bottom+1,
     insideLeft:cr.left>=dr.left-1,
     insideRight:cr.right<=dr.right+1,
     unoccluded:hit===c||c.contains(hit)
   }
 })
 assert.equal(info.overflow,false,label+' dialog overflow: '+JSON.stringify(info))
 assert.equal(info.docOverflow,false,label+' document overflow: '+JSON.stringify(info))
 assert.ok(info.insideTop&&info.insideBottom&&info.insideLeft&&info.insideRight,label+' close button clipped: '+JSON.stringify(info))
 assert.ok(info.unoccluded,label+' close button occluded: '+JSON.stringify(info))
}

async function assertEnglishChromeClean(p,label){
 const text=await p.evaluate(()=>{
   const clone=document.getElementById('guideMaker').cloneNode(true)
   clone.querySelectorAll('blockquote[lang="zh-Hant"],#guideQuiz [data-guide-choice]').forEach(el=>el.remove())
   clone.querySelectorAll('div,form,nav').forEach(el=>{if(el.parentElement===clone)el.remove()})
   return clone.textContent
 })
 assert.equal(CJK.test(text),false,label+' leaked CJK in English UI chrome: '+text)
}

async function assertNoExternalRequests(requests){
 assert.ok(requests.length>0,'expected loopback requests')
 const bad=requests.filter(s=>{
   const u=new URL(s)
   return u.hostname!=='127.0.0.1'||s.includes('/agent/')||s.includes('/chat')
 })
 assert.deepEqual(bad,[],'unexpected external/model requests: '+bad.join(', '))
}

const loopback=serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 await once(loopback,'listening')
 const base='http://127.0.0.1:'+loopback.address().port+'/index.html'

 const enWrist=await makeLink({topic:'wrist',side:'L',lang:'en',audience:'visitor',seconds:30})
 const hantWrist=await makeLink({topic:'wrist',side:'R',lang:'zh-Hant',audience:'visitor',seconds:30})
 const cnDigits=await makeLink({topic:'digits',lang:'zh-CN',audience:'visitor',seconds:30})
 const enDigits=await makeLink({topic:'digits',lang:'en',audience:'visitor',seconds:30})
 const enBreath=await makeLink({topic:'breath',lang:'en',audience:'visitor',seconds:30})
 const enFrame=await makeLink({topic:'frame',lang:'en',audience:'visitor',seconds:8,hash:'#scene/1/study/cage/L/31/0~hold.inhale'})

 // 1. en wrist: viewports, landscape, 125% text zoom, keyboard nav, wrong->review shot 4->correct, atlas stays zh-CN
 {
   const requests=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     assert.equal(await p.innerText('#guideClose'),'Close')
     assert.equal(await p.innerText('#guidePlay'),'Start tour')
     assert.equal(await p.locator('#guideMaker select').count(),0)
     await assertEnglishChromeClean(p,'en wrist')

     for(const [label,vp] of [
       ['320x568',{width:320,height:568}],
       ['390x844',{width:390,height:844}],
       ['430x932',{width:430,height:932}],
       ['667x375 landscape',{width:667,height:375}]
     ]){
       await p.setViewportSize(vp)
       await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
       await assertNoOverflowAndCloseVisible(p,label)
     }
     await p.setViewportSize({width:390,height:844})
     await p.evaluate(()=>{document.getElementById('guideMaker').style.fontSize='125%'})
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
     await assertNoOverflowAndCloseVisible(p,'390x844 125% text')
     await p.evaluate(()=>{document.getElementById('guideMaker').style.fontSize=''})

     // Keyboard navigation: focus quiz summary via Tab and toggle with Enter
     await p.locator('#guideClose').focus()
     let reachedQuiz=false
     for(let i=0;i<10;i++){
       await p.keyboard.press('Tab')
       const activeId=await p.evaluate(()=>document.activeElement?.closest?.('#guideQuiz')?.id||'')
       if(activeId==='guideQuiz'){reachedQuiz=true;break}
     }
     assert.ok(reachedQuiz,'Tab navigation did not reach #guideQuiz')
     await p.keyboard.press('Enter')
     await p.waitForSelector('#guideQuiz[open]')

     const wrong=1-enWrist.draft.quiz.answer
     await p.locator('[data-guide-choice="'+wrong+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     assert.equal(await p.getAttribute('[data-guide-choice="'+wrong+'"]','aria-pressed'),'true')
     assert.equal(await p.innerText('[data-guide-review]'),'Review shot 4')
     await tap('[data-guide-review]')
     await p.waitForFunction(()=>document.querySelector('#projectTitle')?.textContent.startsWith('4 / 4'))
     assert.equal(await p.innerText('#projectPrev'),'Previous')
     assert.equal(await p.innerText('#projectPause'),'Resume')
     assert.equal(await p.innerText('#projectNext'),'Done')
     assert.equal(await p.innerText('#projectStop'),'Exit')
     await tap('#projectNext')
     await p.waitForSelector('#guideMaker[open] #guideQuiz[open]')
     await p.locator('[data-guide-choice="'+enWrist.draft.quiz.answer+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
     assert.ok(await p.locator('[data-guide-replay]').isVisible())

     // Closing restores atlas UI language (remains zh-CN)
     await tap('#guideClose')
     assert.equal(await p.evaluate(()=>document.documentElement.lang),'zh-CN')
     assert.match(await p.textContent('#guideDoor'),/制作导览/)
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+enWrist.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 2. zh-Hant wrist
 {
   const requests=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     assert.equal(await p.innerText('#guideClose'),'關閉')
     assert.equal(await p.innerText('#guidePlay'),'開始播放')
     assert.match(await p.innerText('#guideSummary'),/收到導覽/)
     await tap('#guideQuiz summary')
     const wrong=1-hantWrist.draft.quiz.answer
     await p.locator('[data-guide-choice="'+wrong+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     assert.equal(await p.innerText('[data-guide-review]'),'回看第 4 鏡')
     await tap('[data-guide-review]')
     await p.waitForFunction(()=>document.querySelector('#projectTitle')?.textContent.startsWith('4 / 4'))
     await tap('#projectNext')
     await p.waitForSelector('#guideMaker[open] #guideQuiz[open]')
     await p.locator('[data-guide-choice="'+hantWrist.draft.quiz.answer+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+hantWrist.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 3. zh-CN digits & en digits
 for(const [label,pack,expectedReview] of [['zh-CN digits',cnDigits,'查看第 1 段'],['en digits',enDigits,'View passage 1']]){
   const requests=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guideQuiz')
     assert.equal(await p.locator('#guidePlay').count(),0,label+' must not render #guidePlay')
     await tap('#guideQuiz summary')
     const wrong=1-pack.draft.quiz.answer
     await p.locator('[data-guide-choice="'+wrong+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     assert.equal(await p.innerText('[data-guide-review]'),expectedReview)
     await tap('[data-guide-review]')
     const targetIdx=pack.draft.rows.findIndex(r=>r.uid===pack.draft.quiz.target)
     const card=p.locator('[data-guide-shot="'+targetIdx+'"]')
     assert.ok(await card.evaluate(el=>el.open),label+' target passage should be expanded')
     assert.ok(await card.locator('blockquote[lang="zh-Hant"]').isVisible(),label+' classical quote should be visible')
     await p.locator('[data-guide-choice="'+pack.draft.quiz.answer+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
     assert.equal(await p.locator('[data-guide-replay]').count(),0,label+' digits should not render replay')
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+pack.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 4. en breath: dynamic review target is shot 3 (NOT hardcoded shot 4!)
 {
   const requests=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guideQuiz summary')
     // Wrong answer is 'Exhale' (index 1); correct is 'Inhale' (index 0)
     const exhaleIdx=enBreath.draft.quiz.choices.indexOf('Exhale')
     const inhaleIdx=enBreath.draft.quiz.choices.indexOf('Inhale')
     await p.locator('[data-guide-choice="'+exhaleIdx+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     assert.equal(await p.innerText('[data-guide-review]'),'Review shot 3')
     await tap('[data-guide-review]')
     await p.waitForFunction(()=>document.querySelector('#projectTitle')?.textContent.startsWith('3 / '))
     assert.match(await p.innerText('#projectTitle'),/inhalation/i)
     for(let i=2;i<enBreath.draft.rows.length;i++)await tap('#projectNext')
     await p.waitForSelector('#guideMaker[open] #guideQuiz[open]')
     await p.locator('[data-guide-choice="'+inhaleIdx+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+enBreath.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 5. en frame: #guideQuiz must NOT exist
 {
   const requests=[]
   await preview(async({p})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     assert.equal(await p.locator('#guideQuiz').count(),0,'frame tour must not render #guideQuiz')
     await assertEnglishChromeClean(p,'en frame')
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+enFrame.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 6. Tampered link: localized English error, no #guidePlay, 0 external requests
 {
   const requests=[]
   const tampered='#guide/2/99/wrist/en/visitor/contrast/0/route:LU:L,15,-,-,-'
   await preview(async({p})=>{
     await p.waitForSelector('#guideMaker[open] [role="alert"]')
     assert.equal(await p.innerText('#guideClose'),'Close')
     assert.match(await p.innerText('#guideMaker [role="alert"]'),/Invalid or incompatible tour code/)
     assert.equal(await p.locator('#guidePlay').count(),0)
     assert.equal(await p.locator('#guideQuiz').count(),0)
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+tampered,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 7. Simulated 404 on a mesh .bin request during en wrist playback
 {
   const requests=[]
   let failMesh=false
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     failMesh=true
     await tap('#guideQuiz summary')
     await p.locator('[data-guide-choice="'+(1-enWrist.draft.quiz.answer)+'"]').click()
     await tap('[data-guide-review]')
     await p.waitForSelector('#meshStatus button',{state:'visible',timeout:20000})
     assert.equal(await p.innerText('#meshStatus button'),'Retry')
     assert.ok(await p.locator('#projectLine').isVisible(),'#projectLine must remain visible when mesh fails')
     assert.ok((await p.innerText('#projectLine')).trim().length>0,'#projectLine caption must stay readable')
     assert.ok(await p.locator('#projectSeek').isVisible(),'#projectSeek must remain visible when mesh fails')
     await assertNoExternalRequests(requests)
   },{phone:true,url:base+enWrist.code,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>{
       const u=new URL(r.request().url())
       if(u.hostname!=='127.0.0.1')return r.abort()
       if(failMesh&&u.pathname.endsWith('.bin'))return r.fulfill({status:404,body:'missing'})
       return r.fallback()
     })
   }})
 }

 console.log('guide-i18n-receiver: all 7 scenarios passed')
}finally{loopback.close()}

// Offline loopback browser resilience tests (G4b). Zero billing, zero external requests.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {devices} from 'playwright'
import {chromium} from './chrome.mjs'
import {preview} from './preview.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {legacyGuide,guideReader,importGuide} from '../src/guideDelivery.js'
import {sources} from '../src/graphData.js'

const fixtureFile=name=>fileURLToPath(new URL('./fixtures/guide-v1/'+name,import.meta.url))
const browserOptions={channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']}

function assertNoExternalOrModelRequests(requests,label){
 assert.ok(requests.length>0,label+': expected loopback requests')
 const bad=requests.filter(s=>{
   const u=new URL(s)
   return u.hostname!=='127.0.0.1'||s.includes('/agent/')||s.includes('/chat')
 })
 assert.deepEqual(bad,[],label+': unexpected external/model requests: '+bad.join(', '))
}

const frozenUrl=(await readFile(fixtureFile('flash-guide.url'),'utf8')).trim()
const spec=JSON.parse(await readFile(fixtureFile('expected.json'),'utf8'))
assert.equal(frozenUrl,spec.url)
assert.ok(frozenUrl.startsWith(legacyGuide+'#guide/'))
importGuide(frozenUrl)
const hash=new URL(frozenUrl).hash
const reviewIndex=spec.quiz.reviewShot-1
const reviewCue=spec.rows[reviewIndex].cues[0].text
const wrongChoice=(spec.quiz.answer+1)%spec.quiz.choices.length

const loopback=serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 await once(loopback,'listening')
 const base='http://127.0.0.1:'+loopback.address().port+'/index.html'
 const summary={}

 // 1. Cold first load & normal loopback
 {
   const requests=[],pageErrors=[]
   let t0=0,guidePlayMs=0,meshHiddenMs=0
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     guidePlayMs=Date.now()-t0
     await tap('#guidePlay')
     await p.waitForSelector('#meshStatus',{state:'hidden',timeout:60000})
     meshHiddenMs=Date.now()-t0
     assert.ok(await p.locator('#projectLine').isVisible(),'cold: #projectLine should be visible')
     assert.equal(pageErrors.length,0,'cold: unexpected pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'cold')
     summary.cold={guidePlayMs,meshHiddenMs,requests:requests.length}
   },{phone:true,url:base+hash,setup:async p=>{
     t0=Date.now()
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 2. Slow network: 600ms delay on *.bin — text, controls, and quiz usable before meshes finish
 {
   const requests=[],pageErrors=[]
   let delayedBins=0,maxBinDelayMs=0,reviewStarted=false,reviewHandBinDoneAt=0
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     assert.equal(await p.locator('#guidePlay').isEnabled(),true)
     await tap('#guideQuiz summary')
     await p.locator('[data-guide-choice="'+wrongChoice+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     reviewStarted=true
     reviewHandBinDoneAt=0
     await tap('[data-guide-review]')
     await p.waitForFunction(text=>document.querySelector('#projectLine')?.textContent===text,reviewCue)
     const captionReadyAt=Date.now()
     assert.ok(await p.locator('#projectLine').isVisible(),'slow: #projectLine should be visible while .bin loads')
     assert.ok(await p.locator('#projectSeek').isVisible(),'slow: #projectSeek should be visible while .bin loads')
     assert.ok(await p.locator('#projectPause').isVisible(),'slow: #projectPause should be visible while .bin loads')
     assert.ok(await p.locator('#projectNext').isVisible(),'slow: #projectNext should be visible while .bin loads')
     const usableBeforeHandMesh=reviewHandBinDoneAt===0||captionReadyAt<=reviewHandBinDoneAt
     await p.waitForSelector('#meshStatus',{state:'hidden',timeout:60000})
     assert.ok(delayedBins>0,'slow: expected at least one delayed *.bin request')
     assert.ok(maxBinDelayMs>=550,'slow: expected *.bin delay >= 550ms, got '+maxBinDelayMs)
     assert.ok(usableBeforeHandMesh,'slow: expected text/controls usable before delayed hand mesh finished')
     assert.equal(pageErrors.length,0,'slow: unexpected pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'slow')
     summary.slow={delayedBins,maxBinDelayMs,usableBeforeHandMesh}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     p.on('requestfinished',r=>{
       const u=new URL(r.url())
       if(reviewStarted&&/\/mesh-(hand|wrist)-.*\.bin$/.test(u.pathname))reviewHandBinDoneAt=Date.now()
     })
     await p.route('**/*',async r=>{
       const u=new URL(r.request().url())
       if(u.hostname!=='127.0.0.1')return r.abort()
       if(u.pathname.endsWith('.bin')){
         const start=Date.now()
         delayedBins++
         await new Promise(done=>setTimeout(done,600))
         maxBinDelayMs=Math.max(maxBinDelayMs,Date.now()-start)
       }
       return r.fallback()
     })
   }})
 }

 // 3. Asset 404 on shot 4 hand *.bin & Retry recovery
 {
   const requests=[],pageErrors=[]
   let failMesh=false,retriedOk=0
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     failMesh=true
     await tap('#guideQuiz summary')
     await p.locator('[data-guide-choice="'+wrongChoice+'"]').click()
     await tap('[data-guide-review]')
     await p.waitForFunction(text=>document.querySelector('#projectLine')?.textContent===text,reviewCue)
     await p.waitForSelector('#meshStatus button',{state:'visible',timeout:20000})
     assert.equal(await p.innerText('#meshStatus button'),'Retry')
     assert.ok(await p.locator('#projectLine').isVisible(),'404: #projectLine must remain visible')
     assert.ok(await p.locator('#projectSeek').isVisible(),'404: #projectSeek must remain visible')
     // Lift 404 and retry
     failMesh=false
     await tap('#meshStatus button')
     await p.waitForSelector('#meshStatus',{state:'hidden',timeout:30000})
     assert.ok(retriedOk>0,'404: expected >= 1 recovered *.bin 200 response after Retry')
     assert.ok(await p.locator('#projectLine').isVisible(),'404: #projectLine must remain visible after Retry')
     assert.ok(await p.locator('#projectSeek').isVisible(),'404: #projectSeek must remain visible after Retry')
     assert.equal(pageErrors.length,0,'404: unexpected pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'404')
     summary.retry404={retriedOk}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     p.on('response',res=>{
       const u=new URL(res.url())
       if(!failMesh&&u.pathname.endsWith('.bin')&&res.status()===200)retriedOk++
     })
     await p.route('**/*',r=>{
       const u=new URL(r.request().url())
       if(u.hostname!=='127.0.0.1')return r.abort()
       if(failMesh&&/\/mesh-(hand|wrist)-.*\.bin$/.test(u.pathname))return r.fulfill({status:404,body:'missing'})
       return r.fallback()
     })
   }})
 }

 // 4. Disabled WebGL fallback (standalone context — NOT preview())
 {
   const browser=await chromium.launch(browserOptions)
   try{
     const context=await browser.newContext({...devices[process.env.DEVICE||'iPhone 13'],deviceScaleFactor:1})
     const p=await context.newPage()
     p.setDefaultTimeout(20000)
     const requests=[],pageErrors=[]
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.addInitScript(()=>{
       if(window===top)localStorage.setItem('guanluo:flash-chat','off')
       const orig=HTMLCanvasElement.prototype.getContext
       HTMLCanvasElement.prototype.getContext=function(type,...args){
         if(type==='webgl'||type==='webgl2'||type==='experimental-webgl')return null
         return orig.call(this,type,...args)
       }
     })
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
     await p.goto(base+hash,{timeout:100000})
     await p.waitForSelector('#loading',{state:'hidden',timeout:30000})
     await p.waitForSelector('#guideMaker[open] #guideSummary')
     const sumText=await p.innerText('#guideSummary')
     assert.ok(sumText.includes('Received tour'),'no-webgl: #guideSummary missing Received tour')
     assert.ok(sumText.includes(spec.task.seconds+' s'),'no-webgl: #guideSummary missing duration')
     // Verify localized #displayIssue fallback modal and exit via the real #readGuideText button.
     const displayIssueOpen=await p.locator('#displayIssue[open]').isVisible()
     assert.equal(displayIssueOpen,true,'no-webgl: expected #displayIssue modal to open')
     assert.equal(await p.innerText('#issueTitle'),'Unable to open 3D atlas')
     assert.equal(await p.innerText('#readOffline'),'Open text atlas')
     assert.equal(await p.innerText('#reloadAtlas'),'Reload')
     assert.equal(await p.innerText('#readGuideText'),'Continue in text tour')
     await p.locator('#readGuideText').click()
     assert.equal(await p.locator('#displayIssue[open]').isVisible(),false,'no-webgl: #readGuideText must close #displayIssue')
     assert.equal(await p.locator('#guideMaker[open]').isVisible(),true,'no-webgl: #guideMaker must remain open underneath')
     // Verify #guideShots contains 4 shots and classical quotes
     await p.tap('#guideShots > summary')
     const shots=p.locator('#guideShots [data-guide-shot]')
     assert.equal(await shots.count(),spec.rows.length,'no-webgl: expected 4 shots')
     for(const [i,r] of spec.rows.entries()){
       const card=shots.nth(i)
       await p.tap('#guideShots [data-guide-shot="'+i+'"] > summary')
       const text=await card.innerText()
       assert.ok(text.includes(r.title),'no-webgl: shot '+(i+1)+' missing title')
       if(r.quote){
         const quoteEl=card.locator(':scope > blockquote[lang="zh-Hant"]')
         assert.ok(await quoteEl.isVisible(),'no-webgl: shot '+(i+1)+' quote not visible')
         assert.ok((await quoteEl.innerText()).includes(r.quote),'no-webgl: shot '+(i+1)+' quote mismatch')
       }
     }
     // Verify #guideQuiz works without WebGL
     await p.tap('#guideQuiz > summary')
     await p.locator('[data-guide-choice="'+wrongChoice+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
     await p.locator('[data-guide-choice="'+spec.quiz.answer+'"]').click()
     assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
     // Verify #guideExport renders 2D QR canvas, code, and reader button without WebGL
     await p.tap('#guideExport > summary')
     await p.waitForSelector('#guideQr canvas',{state:'visible'})
     assert.equal(await p.locator('#guideExport textarea').inputValue(),hash)
     assert.ok(await p.locator('[data-guide-reader]').isVisible(),'no-webgl: offline reader button missing')
     // Clicking #guidePlay without WebGL must keep #guideMaker open with inline notice and zero pageerror.
     await p.locator('#guidePlay').click()
     assert.equal(await p.locator('#guideMaker[open]').isVisible(),true,'no-webgl: #guideMaker must remain open after #guidePlay')
     assert.equal(await p.locator('#guideNoWebglNotice').isVisible(),true,'no-webgl: #guideNoWebglNotice must appear')
     assert.match(await p.innerText('#guideNoWebglNotice'),/3D view is unavailable/)
     assert.equal(pageErrors.length,0,'no-webgl: unexpected pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'no-webgl')
     summary.noWebgl={shots:spec.rows.length,pageErrors:0,displayIssueOpen,readGuideTextClosed:true,playKeptOpen:true}
     await context.close()
   }finally{await browser.close()}
 }

 // 5. Overlong link (>780 chars) & malformed hash
 {
   const overlong=hash+'/pad-'+'x'.repeat(800-hash.length)
   assert.ok(overlong.length>780,'overlong test input must exceed 780 chars')
   const malformed='#guide/2/99/wrist/en/visitor/contrast/0/route:LU:L,15,-,-,-'
   for(const [label,badHash] of [['overlong',overlong],['malformed',malformed]]){
     const requests=[],pageErrors=[]
     await preview(async({p})=>{
       await p.waitForSelector('#guideMaker[open] [role="alert"]')
       assert.equal(await p.innerText('#guideClose'),'Close')
       assert.match(await p.innerText('#guideMaker [role="alert"]'),/Invalid or incompatible tour code/)
       assert.equal(await p.locator('#guidePlay').count(),0,label+': #guidePlay must not render')
       assert.equal(await p.locator('#guideQuiz').count(),0,label+': #guideQuiz must not render')
       assert.equal(pageErrors.length,0,label+': unexpected pageerror: '+pageErrors.join('; '))
       assertNoExternalOrModelRequests(requests,label)
     },{phone:true,url:base+badHash,setup:async p=>{
       p.on('pageerror',e=>pageErrors.push(e.message))
       p.on('request',r=>requests.push(r.url()))
       await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
     }})
   }
   summary.invalidLinks={overlongLength:overlong.length,malformedOk:true}
 }

 // 6. Standalone offline HTML reader opened with context.setOffline(true)
 {
   const readerHtml=guideReader(frozenUrl)
   const browser=await chromium.launch(browserOptions)
   try{
     const context=await browser.newContext({...devices[process.env.DEVICE||'iPhone 13'],deviceScaleFactor:1,offline:true})
     await context.setOffline(true)
     const p=await context.newPage()
     const requests=[],pageErrors=[]
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.setContent(readerHtml,{waitUntil:'domcontentloaded'})
     assert.equal(await p.locator('script').count(),0,'reader: must contain zero <script> tags')
     const articles=p.locator('article[id^="step-"]')
     assert.equal(await articles.count(),4,'reader: expected 4 shot articles')
     const quotes=await p.locator('blockquote[lang="zh-Hant"]').allTextContents()
     assert.ok(quotes.length>=1,'reader: expected classical blockquote[lang="zh-Hant"]')
     for(const r of spec.rows){
       if(r.quote)assert.ok(quotes.some(q=>q.includes(r.quote)),'reader: missing quote '+r.quote)
     }
     const refSummaries=await p.locator('article[id^="step-"] details > summary').allTextContents()
     assert.equal(refSummaries.length,4,'reader: expected 4 reference <details> blocks')
     for(const s of refSummaries)assert.equal(s,'References')
     await p.click('#step-4 details > summary')
     assert.deepEqual(await p.locator('#step-4 [data-relation] a').evaluateAll(xs=>xs.map(a=>a.href)),
       [sources.GX.url,sources.CLASSIC.url,sources.CLASSIC.url])
     const fork=p.locator('#step-4 [data-relation]')
     assert.deepEqual(await fork.locator('blockquote').allTextContents(),['循魚際，出大指之端','從腕後直出次指內廉','從腕後直出次指內廉'])
     for(const text of await fork.allInnerTexts())assert.match(text,/Pending specialist review/)
     assert.match(await p.innerText('#step-4'),/punctuation and inline notes/)
     assert.deepEqual(await p.locator('article:not([id]) summary strong').allTextContents(),['Solid gold line','Dashed teal line'])
     const reviewLinks=p.locator('a[href="#step-'+spec.quiz.reviewShot+'"]')
     assert.ok(await reviewLinks.count()>=1,'reader: expected quiz link to #step-'+spec.quiz.reviewShot)
     await p.locator('article:not([id]) details > summary').first().tap()
     assert.ok(await reviewLinks.first().isVisible(),'reader: quiz #step-'+spec.quiz.reviewShot+' link should be visible when expanded')
     const codeText=await p.locator('code').innerText()
     assert.ok(codeText.includes('#guide/2/1/')&&codeText.includes(hash),'reader: code element must include matching #guide/2/1/ code')
     const bodyText=await p.locator('body').innerText()
     assert.ok(bodyText.includes('Source links need a connection.'),'reader: missing external-link notice')
     assert.equal(requests.length,0,'reader: offline reader must make zero network requests')
     assert.equal(pageErrors.length,0,'reader: unexpected pageerror: '+pageErrors.join('; '))
     summary.offlineReader={shots:4,quotes:quotes.length,scripts:0,requests:0}
     await context.close()
   }finally{await browser.close()}
 }

 console.log('guide-resilience: all 6 conditions passed '+JSON.stringify(summary))
}finally{loopback.close()}

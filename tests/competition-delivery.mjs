// Local by default. Read-only GitHub Pages GET verification is opt-in.
// No model, profile, clipboard or personal data is required.
import {chromium} from './chrome.mjs'
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {performance} from 'node:perf_hooks'
import jsQR from 'jsqr'
import {publicAtlas} from '../src/shareLink.js'
import {sources} from '../src/graphData.js'
import {publicGuide,rapidGuide,importGuide,prepareDelivery} from '../src/guideDelivery.js'
import {editionCode} from '../src/guideShelf.js'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {reviseGuide} from '../src/guidePlayback.js'
import {scanGuide} from './guideQr.mjs'
import {comparePixels} from './pixels.mjs'

const live=process.argv.includes('--public')
const matrix=process.argv.includes('--matrix')
const prompts=process.argv.includes('--prompts')
const rounds=[]
const runs=process.argv.includes('--repeat')?3:1
const dist=new URL('../release/',import.meta.url)
const root=new URL('./',publicAtlas).href
const out=new URL('../.work/delivery-'+(live?'public':'local')+'/',import.meta.url)
const target=name=>new URL(name,out).pathname
await mkdir(out,{recursive:true})
const errors=[],results=[]
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader','--disable-background-networking']})
async function tab(phone=false){
 const p=await browser.newPage({viewport:phone?{width:393,height:852}:{width:1366,height:820},deviceScaleFactor:1,
   hasTouch:phone,isMobile:phone,serviceWorkers:'block',locale:'zh-CN'})
 p.setDefaultTimeout(live?90000:25000)
 p.on('pageerror',e=>errors.push(e.message))
 // The test double checks which text would reach the OS clipboard.
 await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
 })
 await p.route('**/*',async r=>{
   const {url,method}={url:r.request().url(),method:r.request().method()}
   if(method!=='GET'||!url.startsWith(root)){
     errors.push('Unexpected request outside the static application')
     return r.abort()
   }
   const path=new URL(url).pathname.slice(new URL(root).pathname.length)
   const match=/^(guide-v2-plus\/|guide-v3\/)?([a-z0-9.-]*)$/.exec(path)
   if(!match||['.','..'].includes(match[2]))return r.abort()
   if(live)return r.continue()
   const [,prefix,file]=match
   const name=file||'index.html'
   const local=new URL((prefix||'guide/local/')+(!prefix&&name==='atlas.html'?'index.html':name),dist)
   try{
     const body=await readFile(local)
     const contentType=name.endsWith('html')?'text/html;charset=utf-8':name.endsWith('mp3')?'audio/mpeg':'application/octet-stream'
     return r.fulfill({status:200,contentType,body})
   }catch{return r.fulfill({status:404,body:''})}
 })
 return p
}
async function shot(p,file){
 await p.screenshot({path:target(file+'.png')})
}
async function copy(p,selector,url){
 await p.evaluate(()=>{window.copied=null})
 await p.click(selector)
 await p.waitForFunction(()=>window.copied!==null)
 assert.equal(await p.evaluate(()=>window.copied),url)
}
async function isolatedReceiver(){
 for(const path of ['guide-v2-plus/','guide-v3/atlas.html']){
   const p=await tab()
   try{
     await p.addInitScript(()=>{
       const read=Storage.prototype.getItem
       window.byokReads=0
       Storage.prototype.getItem=function(key){
         if(key==='guanluo.byok.session.v1')window.byokReads++
         return read.call(this,key)
       }
     })
     await p.goto(root+path)
     await p.waitForSelector('#loading',{state:'hidden'})
     await p.click('#agentModeToggle')
     await p.waitForSelector('body.agentFirst #agentDock')
     assert.equal(await p.isVisible('#agentByokBtn'),false,path)
     assert.equal(await p.evaluate(()=>window.byokReads),0,path)
   }finally{await p.close()}
 }
 console.log('No model configuration exposed or read on bare receivers')
}
async function classic(){
 const p=await tab()
 try{
   await p.goto(publicAtlas)
   await p.waitForSelector('#loading',{state:'hidden'})
   await p.click('[data-make-guide]')
   await p.fill('#guideMaker textarea','用60秒讲解右腕后两线')
   await p.click('#guideMaker form button')
   await p.click('#guideExport summary')
   const url=await scanGuide(p)
   await copy(p,'[data-guide-copy-url]',url)
   await p.selectOption('#guideQr .guideReceiverChoice','fast')
   await copy(p,'[data-guide-copy-url]',await scanGuide(p,rapidGuide))
   await p.selectOption('#guideQr .guideReceiverChoice','popup')
   assert.equal(await scanGuide(p),url)
   console.log('Classic QR, copy and switch passed')
 }finally{await p.close()}
}
async function agentLink(p){
 const {w,h,pixels}=await p.locator('canvas.agentShareQr').evaluate(c=>{
   // Decode exactly the dimensions shown on screen, not the link or the
   // unscaled QR backing store.
   const w=c.clientWidth,h=c.clientHeight,tmp=document.createElement('canvas')
   tmp.width=w;tmp.height=h
   const ctx=tmp.getContext('2d')
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(c,0,0,w,h)
   return {w,h,pixels:Array.from(ctx.getImageData(0,0,w,h).data)}
 })
 const url=jsQR(Uint8ClampedArray.from(pixels),w,h)?.data
 assert.equal(url,await p.getAttribute('.agentShareUrl','href'))
 assert.equal(url,await p.innerText('.agentShareUrl'))
 await copy(p,'#agentCopyShareUrl',url)
 const screen=await p.screenshot()
 const actual=await p.locator('.agentShareQr').evaluate(async(c,bytes)=>{
   const src=await createImageBitmap(new Blob([Uint8Array.from(atob(bytes),s=>s.charCodeAt(0))],{type:'image/png'}))
   const {x,y,width:w,height:h}=c.getBoundingClientRect()
   const ctx=new OffscreenCanvas(w,h).getContext('2d')
   ctx.drawImage(src,-Math.round(x),-Math.round(y))
   src.close()
   return {w,h,rgba:Array.from(ctx.getImageData(0,0,w,h).data)}
 },screen.toString('base64'))
 assert.equal(jsQR(Uint8ClampedArray.from(actual.rgba),actual.w,actual.h)?.data,url,'Visible QR after copying')
 return url
}
async function command(p,text,expected){
 await p.fill('#agentIntentInput',text)
 await p.click('#agentIntentSend')
 await p.waitForSelector('#agentIntentSend:enabled')
 if(expected)await p.waitForFunction(q=>document.querySelector('#agentStatusLine').textContent.includes(q),expected)
}
async function submit(p){
 await command(p,'分享二维码')
 await p.waitForSelector('#agentApprovalHost [data-agent-approve]')
 assert.equal(await p.locator('.agentShareQr').count(),0)
 await p.click('#agentApprovalHost [data-agent-approve]')
 await p.waitForSelector('#agentCopyShareUrl')
 return agentLink(p)
}
async function primary(i){
 const p=await tab(),start=performance.now()
 let stage='open'
 try{
   await p.goto(publicAtlas+'?agent=1')
   await p.waitForSelector('body.agentFirst #agentWorkshopOpen')
   await p.waitForSelector('#loading',{state:'hidden'})
   const ready=performance.now()
   stage='prepare'
   await command(p,'制作60秒繁体中文右腕后两线导览','zh-Hant · 60s')
   await command(p,'暂停')
   await p.waitForSelector('#agentGuideSubtitle:visible')
   const created=performance.now()
   await shot(p,'right')
   await p.click('#agentTracePill > summary')
   await p.click('#agentGuideSteps details[data-step$=search_classics] summary')
   assert.match(await p.innerText('#agentGuideSteps'),/循魚際/)
   await shot(p,'tools')
   await p.click('#agentTracePill > summary')
   stage='follow-up'
   await command(p,'下一镜')
   await command(p,'查看本镜出处')
   await p.waitForSelector('#agentEvidenceDrawer:not([hidden])')
   assert.match(await p.textContent('#agentEvidenceBody'),/魚際|鱼际/)
   await shot(p,'source')
   await p.click('.agentDrawerClose')
   await command(p,'换到左手','腕侧 L')
   await command(p,'把整課改成英文30秒','en · 30s')
   assert.match(await p.innerText('#agentLiveCaption'),/第 1\/4/)
   await command(p,'撤销','已撤销')
   assert.match(await p.innerText('#agentLiveCaption'),/第 2\/4/)
   await command(p,'整课改成英文30秒','en · 30s')
   stage='share'
   await shot(p,'english')
   const popup=await submit(p)
   assert.ok(popup.startsWith(publicGuide))
   const draft=importGuide(popup)
   assert.deepEqual([draft.task.lang,draft.task.side,draft.task.seconds,draft.rows.length],['en','L',30,4])
   await shot(p,'qr')
   await p.selectOption('.agentShareCard .guideReceiverChoice','fast')
   const fast=await agentLink(p)
   assert.equal(fast,rapidGuide+new URL(popup).hash)
   await p.selectOption('.agentShareCard .guideReceiverChoice','popup')
   assert.equal(await agentLink(p),popup)
   const generated=performance.now()
   const mobile=await receive(popup,true)
   const done=performance.now()
   results.push({i,loadedMs:Math.round(ready-start),taskMs:Math.round(created-ready),throughShareMs:Math.round(generated-ready),
     mobileReadyMs:mobile.readyMs,totalWithChecksMs:Math.round(done-start)})
   console.log('Main round',results.at(-1))
   if(i===1){
     await receive(fast,true)
     await p.click('.agentDrawerClose')
     const images=[]
     for(const [view,label] of [['正面','front'],['背面','rear']]){
       await command(p,'换到左手，从'+view+'看。',label)
       const link=await submit(p)
       assert.ok(link.startsWith(rapidGuide))
       assert.equal(importGuide(link).task.wristView,label)
       assert.equal(await p.locator('.agentShareCard .guideReceiverChoice').count(),0)
       images.push((await receive(link,true,label)).canvas)
       await p.click('.agentDrawerClose')
     }
     const diff=await comparePixels(p,...images)
     assert.ok(diff.changed>1000,'The two wrist views should differ visibly')
     console.log('Fixed 3D canvas comparison',diff.changed,'different pixels')
     await command(p,'请在人体模型上精确标出中焦的位置。')
     await command(p,'分享二维码')
     assert.equal(await p.getAttribute('#agentStatusLine','data-error-code'),'EVIDENCE_BOUNDARY_TEXT_ONLY')
     assert.match(await p.innerText('#agentEvidenceBody'),/靈樞|灵枢/)
     assert.equal(await p.locator('.agentShareQr,[data-agent-approve]').count(),0)
     await shot(p,'boundary')
     await command(p,'制作30秒小学生呼吸导览','breath')
     const kids=await submit(p)
     assert.equal(importGuide(kids).task.audience,'child')
     await receive(kids,true,'children')
   }
 }catch(e){
   await shot(p,'error-desktop').catch(()=>{})
   console.error('stage',stage,(await p.innerText('#agentStatusLine').catch(()=>'' )).slice(0,160))
   throw e
 }finally{await p.close()}
}
async function checkFork(host,lang){
 const entries=host.locator('[data-relation]')
 assert.deepEqual(await entries.evaluateAll(nodes=>nodes.map(n=>n.dataset.relation)),['R03','R04','R05'])
 for(const [i,source] of ['GX','CLASSIC','CLASSIC'].entries()){
   const entry=entries.nth(i)
   const link=entry.locator('a')
   assert.equal(await link.getAttribute('href'),sources[source].url)
   assert.equal(await entry.locator('blockquote[lang=zh-Hant]').textContent(),i?'從腕後直出次指內廉':'循魚際，出大指之端')
   assert.match(await entry.textContent(),lang==='en'?/Pending specialist review/:lang==='zh-Hant'?/待專業複核/:/待专业复核/)
   if(lang==='en')assert.match(await link.textContent(),i?/page unverified/:/teaching guide/)
 }
 if(lang==='en'){
   const text=await host.textContent()
   assert.match(text,/Zhongyi Dianji transcription/)
   assert.match(text,/punctuation and inline notes/)
   assert.doesNotMatch(text,/图谱关系|主线至拇指|腕后分出|内置讲解|古籍对读|创作演示|待复核/)
 }
}
async function checkChoices(buttons,{task,quiz}){
 const expected=task.lang==='en'&&task.audience==='visitor'&&/[\u3400-\u9fff]/.test(quiz.choices[0])
   ?{wrist:['Solid gold line','Dashed teal line'],digits:['Passage 1 · Spleen channel','Passage 2 · Lung channel']}[task.topic]:null
 if(!expected)return assert.deepEqual(await buttons.allTextContents(),quiz.choices)
 assert.equal(await buttons.count(),quiz.choices.length)
 assert.deepEqual(await buttons.locator('strong[lang=en]').allTextContents(),expected)
 assert.deepEqual(await buttons.locator('span[lang=zh-Hant]').allTextContents(),quiz.choices)
}
async function receive(url,play=false,name=''){
 const draft=importGuide(url)
 const {task,rows,quiz}=draft
 const popup=url.startsWith(publicGuide)
 const p=await tab(true)
 const start=performance.now()
 let canvas
 try{
   await p.goto(url)
   assert.equal(new URL(p.url()).hash,new URL(url).hash)
   if(popup){
     await p.waitForSelector('#guideMaker[open] [data-guide-shot]',{state:'attached'})
     const cards=await p.locator('[data-guide-shot]').allTextContents()
     assert.equal(cards.length,rows.length)
     for(const [i,r] of rows.entries()){
       assert.ok(cards[i].includes(r.title+' · '+r.seconds+' s'),r.title)
       if(r.citationData){
         assert.ok(cards[i].includes(r.citationData.quote))
         assert.ok(cards[i].includes(r.citationData.revision))
       }
       if(r.step.kind!=='reading'||r.basis)assert.ok(cards[i].includes(r.cues.map(c=>c[1]).join(task.lang==='en'?' ':'')))
       if(r.step.kind==='fork')await checkFork(p.locator('[data-guide-shot]').nth(i),task.lang)
     }
     if(quiz){
       assert.ok((await p.textContent('#guideQuiz summary')).includes(quiz.prompt))
       await checkChoices(p.locator('[data-guide-choice]'),draft)
       if(task.topic==='digits'&&task.lang==='en'&&task.audience==='visitor'){
         await p.click('#guideQuiz summary')
         await p.locator('[data-guide-choice]').nth(1-quiz.answer).click()
         assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
         await p.click('[data-guide-review]')
         const idx=rows.findIndex(r=>r.uid===quiz.target)
         assert.equal(await p.innerText('[data-guide-shot="'+idx+'"][open] blockquote'),rows[idx].citationData.quote)
         await p.locator('[data-guide-choice]').nth(quiz.answer).click()
         assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
       }
     }
     if(play)await p.waitForSelector('#guideListen:enabled')
     const readyMs=Math.round(performance.now()-start)
     if(play){
       await shot(p,name||'popup')
       if(!name){
         await p.tap('#guideExport summary')
         assert.equal(await scanGuide(p),url)
         await p.selectOption('#guideQr .guideReceiverChoice','fast')
         assert.equal(await scanGuide(p,rapidGuide),rapidGuide+new URL(url).hash)
         await p.selectOption('#guideQr .guideReceiverChoice','popup')
         assert.equal(await scanGuide(p),url)
         await p.tap('#guideExport summary')
       }
       await p.tap('#guidePlay:enabled')
       await p.waitForSelector('#projection:visible')
       await p.tap('#projectPause')
       assert.ok((await p.innerText('#projectTitle')).includes(rows[0].title))
       const sourceHint=()=>p.locator('#projectTitle').evaluate(e=>getComputedStyle(e,'::after').content)
       const expectedHint=({'zh-CN':'出处','zh-Hant':'出處',en:'Sources'})[task.lang]+' ↗'
       assert.ok((await sourceHint()).includes(expectedHint),task.lang+' source hint')
       await shot(p,(name||'popup')+'-3d')
       for(let n=0;n<rows.length;n++)await p.tap('#projectNext')
       await p.waitForSelector('#guideMaker[open] #guideQuiz')
       if(!await p.locator('#guideQuiz[open]').count())await p.click('#guideQuiz summary')
       await p.click('[data-guide-choice="'+(1-quiz.answer)+'"]')
       assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'wrong')
       const targetIndex=rows.findIndex(r=>r.uid===quiz.target)
       await p.click('[data-guide-review]')
       await p.waitForFunction(title=>document.querySelector('#projectTitle')?.textContent.includes(title),rows[targetIndex].title)
       assert.ok((await sourceHint()).includes(expectedHint),task.lang+' source hint after quiz review')
       await shot(p,(name||'popup')+'-review')
       for(let n=targetIndex;n<rows.length;n++)await p.tap('#projectNext')
       await p.waitForSelector('#guideMaker[open] #guideQuiz[open]')
       await p.click('[data-guide-choice="'+quiz.answer+'"]')
       assert.equal(await p.getAttribute('#guideQuizFeedback','data-guide-answer-state'),'correct')
       await shot(p,(name||'popup')+'-correct')
     }
     return {readyMs}
   }
   await p.waitForSelector('#guidePlay:enabled')
   if(p.url().includes('atlas.html')){
     const cards=await p.locator('[data-guide-shot]').allTextContents()
     assert.equal(cards.length,rows.length)
     assert.ok(cards.every((card,i)=>card.includes(rows[i].title)))
     return {readyMs:Math.round(performance.now()-start)}
   }
   assert.equal(await p.locator('#guideTranscript button').count(),rows.length)
   if(quiz)await checkChoices(p.locator('#quiz button'),draft)
   for(const [i,row] of rows.entries()){
     const parts=await p.locator('#guideTranscript button').nth(i).locator('span').allTextContents()
     assert.deepEqual(parts,row.cues.map(c=>c[1]))
   }
   const readyMs=Math.round(performance.now()-start)
   if(play){
     await p.tap('#guidePlay')
     await p.tap('#guidePlay')
     for(const [i,row] of rows.entries()){
       if(i)await p.tap('#next')
       assert.ok((await p.innerText('#projectTitle')).includes(row.title))
       if(row.step.kind==='fork')await checkFork(p.locator('#sources'),task.lang)
       if(row.citationData){
         const text=await p.textContent('#sources')
         assert.ok(text.includes(row.citationData.quote))
         assert.ok(text.includes(row.citationData.revision))
       }
     }
     await p.waitForSelector('#meshStatus',{state:'hidden'})
     await p.waitForSelector('#retryMesh',{state:'hidden'})
     canvas=await p.locator('figure canvas').screenshot({path:target((name||'fast')+'-canvas.png')})
     await shot(p,name||'fast')
   }
   if(play||(task.topic==='digits'&&task.lang==='en'&&task.audience==='visitor')){
     await p.click('#quiz summary')
     await p.locator('#quiz button').nth(1-quiz.answer).click()
     assert.match(await p.innerText('output'),/Take another look|再觀察一次|再观察一次/)
     const idx=rows.findIndex(r=>r.uid===quiz.target)
     assert.ok((await p.innerText('#projectTitle')).includes(rows[idx].title))
     if(task.lang==='en'&&task.audience==='visitor'&&/[\u3400-\u9fff]/.test(quiz.choices[0])){
       assert.ok((await p.innerText('output')).includes(rows[idx].citationData.plain))
       assert.ok(await p.locator('#quiz button').evaluateAll(nodes=>nodes.every(b=>b.scrollWidth<=b.clientWidth+1)))
     }
     await p.locator('#quiz button').nth(quiz.answer).click()
     assert.match(await p.innerText('output'),/Correct|回答正確|回答正确/)
     assert.equal(await p.locator('#quiz button').nth(quiz.answer).getAttribute('aria-pressed'),'true')
   }
   return {readyMs,canvas}
 }catch(e){
   console.error('receive',popup?'popup':'fast',task.topic,task.lang,task.seconds)
   await shot(p,'error-mobile').catch(()=>{})
   throw e
 }finally{await p.close()}
}
// Use a fresh browser context for each of the five original requests.
// Validate the actual rendered QR and a second receiver even for text-only readings.
async function originalPrompts(){
 const cases=[
   ['用一分钟带我看懂肺经为什么分成两条线。','右腕','wrist','zh-CN',60,4,'visitor','R'],
   ['给外国游客制作一份英文中医文化导览。','右腕 · 腕后两线','wrist','en',60,4,'visitor','R'],
   ['帮我比较古籍中的手大指和足大指。',null,'digits','zh-CN',30,2,'visitor'],
   ['给小学生制作一段通俗的呼吸过程讲解。',null,'breath','zh-CN',30,6,'child'],
   ['将当前三维画面制作成一段可以分享的科普内容。','二尖瓣射血 · 定格卡','frame','zh-CN',8,1,'visitor']
 ]
 for(const [text,choice,topic,lang,seconds,count,audience,side] of cases){
   const id=rounds.length+1
   const p=await tab()
   try{
     await p.goto(publicAtlas+'?agent=1')
     await p.waitForSelector('#loading',{state:'hidden'})
     await p.waitForSelector('#agentWorkshopOpen')
     await command(p,text)
     if(choice){
       assert.equal(await p.locator('canvas.agentShareQr, [data-agent-approve]').count(),0)
       await p.click('[data-agent-chip="'+choice+'"]')
       await p.waitForSelector('#agentIntentSend:enabled')
     }
     await p.waitForSelector('#agentGuideSubtitle:visible')
     await shot(p,'first-'+id)
     const link=await submit(p)
     assert.ok(link.startsWith(publicGuide))
     const {task,rows}=importGuide(link)
     assert.deepEqual([task.topic,task.lang,task.seconds,rows.length,task.audience],[topic,lang,seconds,count,audience])
     if(side)assert.equal(task.side,side)
     if(topic==='frame')assert.ok(link.includes('frame%3Acardiac.4.eject'))
     const {readyMs}=await receive(link)
     rounds.push({id,choice,topic,lang,count,seconds,audience,readyMs})
     console.log('Original prompt and popup receiver passed',id,topic,lang,choice||'direct')
   }catch(e){
     await shot(p,'first-failure-'+id)
     throw e
   }finally{await p.close()}
 }
 // A real selected frame must never be replaced by a preset or prompt.
 const p=await tab()
 try{
   const hash='#scene/1/study/cage/L/31/0~hold.inhale'
   await p.goto(publicAtlas+hash)
   await p.waitForSelector('#loading',{state:'hidden'})
   await p.waitForFunction(()=>document.querySelector('#airPhase')?.textContent?.startsWith('吸气末'))
   await p.click('#agentModeToggle')
   await p.waitForSelector('body.agentFirst #agentDock')
   await command(p,cases[4][0])
   const link=await submit(p)
   assert.equal(link,prepareDelivery(await runGuide(parseTask('当前画面',{hash}))).url)
   await receive(link)
   console.log('Original prompt on a preselected frame preserved the actual inspiration hold')
 }finally{await p.close()}
}
async function catalogue(){
 const drafts=[]
 for(const lang of ['zh-CN','zh-Hant','en'])for(const audience of ['visitor','child']){
   for(const q of ['右腕后两线','呼吸','手大指和足大指','当前画面']){
     const t=parseTask(q,{hash:'#scene/1/study/cage/L/31/0~hold.inhale'})
     drafts.push(await runGuide({...t,lang,audience}))
   }
 }
 for(const [q,seconds,from] of [['呼吸',22,1],['呼吸',20,2],['右腕后两线',16,2],['右腕后两线',30,2]]){
   drafts.push(await reviseGuide(await runGuide(parseTask(q)),{seconds,lang:'en'},from))
 }
 for(const title of ['左侧足太阴脾经图示卡','右侧足太阴脾经图示卡','二尖瓣射血定格卡']){
   drafts.push(await runGuide(parseTask('制作'+title+'导览')))
 }
 let decoded=0
 for(const draft of drafts){
   for(const choice of prepareDelivery(draft).options){
     await receive(choice.url)
     decoded++
   }
 }
 for(const task of ['左腕后两线','儿童呼吸','手大指和足大指']){
   const d=await runGuide(parseTask(task))
   const code=editionCode(prepareDelivery(d).code,{language:'zh-Hant',audience:d.task.audience,
     durations:d.rows.map(r=>r.seconds),edition:'b'+'x'.repeat(d.rows.length-1)})
   const current=prepareDelivery(importGuide(code))
   assert.equal(current.url,rapidGuide+code)
   await receive(current.url)
   decoded++
 }
 console.log('Catalogue round trips',decoded)
}
try{
 await isolatedReceiver()
 await classic()
 for(let i=1;i<=runs;i++)await primary(i)
 if(prompts)await originalPrompts()
 if(matrix)await catalogue()
 assert.deepEqual(errors,[])
 await writeFile(target('times.json'),JSON.stringify({live,runs,matrix,results,rounds},null,2)+'\n')
}finally{await browser.close()}

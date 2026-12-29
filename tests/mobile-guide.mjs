// Run after node tools/build.mjs --web && node tools/guide-page.mjs --mobile.
import assert from 'node:assert/strict'
import {shelves} from '../src/timeAtlasLibrary.js'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {chromium,devices} from './chrome.mjs'
import {runGuide} from '../src/guideRunner.js'
import {parseTask} from '../src/guideTask.js'
import {prepareDelivery,importGuide} from '../src/guideDelivery.js'

const root=new URL('../release/guide-v3/',import.meta.url)
const read=file=>readFile(new URL(file,root))
assert.ok((await read('index.html')).length<=20480)
const requests=[]
let corrupt=true
const server=createServer(async(req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^(index\.html|atlas\.html|seminar-[a-f0-9]{16}\.js|(?:mesh-[a-z]+|player|tts)-[a-f0-9]{16}\.(?:bin|mp3))$/.test(file)){
   res.writeHead(404).end()
   return
 }
 try{
   requests.push(file)
   const bytes=await read(file)
   const type=file.endsWith('html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':file.endsWith('mp3')?'audio/mpeg':'application/octet-stream'
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
   if(file.startsWith('player-')){
     assert.ok(bytes.length<600*1024)
     if(corrupt){bytes[0]^=1;corrupt=false}
     res.write(bytes.subarray(0,25000))
     setTimeout(()=>res.end(bytes.subarray(25000)),140)
   }else res.end(bytes)
 }catch{res.destroy()}
})
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader','--disable-background-networking']})
try{
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const base='http://127.0.0.1:'+server.address().port+'/'
 const ctx=await browser.newContext({...devices['Pixel 7'],deviceScaleFactor:1})
 const errors=[]
 const page=await ctx.newPage()
 await page.addInitScript(()=>{
   window.audioStarts=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     window.audioStarts.push([performance.now(),this.buffer.duration])
     return start.apply(this,args)
   }
   Object.defineProperty(window,'speechSynthesis',{value:undefined})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:undefined})
 })
 page.setDefaultTimeout(15000)
 page.on('pageerror',e=>errors.push(e.message))
 const flash=new URL((await readFile(new URL('fixtures/guide-v1/flash-guide.url',import.meta.url),'utf8')).trim()).hash
 for(const [name,question,lang] of [
   ['right','用60秒讲解右腕后两线','zh-CN'],['left',null,'en'],
   ['breath','游客呼吸','zh-Hant'],['digits','两个大指','zh-CN'],
   ['extended','用90秒讲解右腕后两线','zh-CN']
 ]){
   const code=question?prepareDelivery(await runGuide(parseTask(question,{lang}))).code:flash
   const guide=importGuide(code)
   requests.length=0
   await page.goto(base+code,{waitUntil:'domcontentloaded'})
   if(name==='right'){
     await page.waitForFunction(()=>document.querySelector('#boot progress')?.value>0)
     await page.waitForSelector('#boot button')
     assert.equal(requests.some(x=>x.startsWith('mesh-')),false)
     await page.tap('#boot button')
   }
   await page.waitForSelector('#guidePlay:enabled')
   if(name==='extended'){
     assert.equal(new URL(page.url()).pathname,'/atlas.html')
   }else{
     assert.equal(requests.includes('atlas.html'),false)
     if(name==='right'){
       const voice=requests.findIndex(f=>f.startsWith('tts-'))
       const body=requests.findIndex(f=>f.startsWith('mesh-body'))
       assert.ok(voice>=0&&voice<body,requests.join(','))
       assert.ok(!requests.some(f=>/^mesh-(hand|chest|cage|reference)/.test(f)))
     }
     if(name==='left'){
       assert.ok(!requests.some(f=>f.startsWith('mesh-body')),requests.join(','))
     }
     if(name==='digits')assert.ok(!requests.some(f=>f.startsWith('mesh-')))
     assert.equal(await page.isVisible('canvas'),name!=='digits')
     assert.equal(await page.locator('html').getAttribute('lang'),lang)
     assert.equal(await page.evaluate(()=>audioStarts.length),0)
     if(name==='right'){
       await page.tap('#listen')
       await page.waitForFunction(()=>audioStarts.length===1)
       assert.match(await page.innerText('#notice'),/普通话/)
       assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'true')
       await page.tap('#projectSound')
       assert.equal(await page.getAttribute('#projectSound','aria-pressed'),'false')
       assert.equal(await page.innerText('#notice'),'')
     }else await page.tap('#guidePlay')
     if(name==='left'){
       assert.equal(await page.evaluate(()=>audioStarts.length),0)
       await page.tap('#projectSound')
       await page.waitForFunction(()=>audioStarts.length===1)
       await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.mp3')).length>=3)
       const clips=requests.filter(f=>f.endsWith('.mp3'))
       assert.equal(new Set(clips).size,clips.length)
       assert.ok(clips.length<=3)
       await page.tap('#projectSound')
     }
     for(const [i,row] of guide.rows.entries()){
       if(i)await page.tap('#next')
       assert.ok((await page.innerText('#projectTitle')).includes(row.title))
       assert.equal(await page.textContent('#projectLine'),row.cues[0][1])
       if(row.citationData)assert.ok((await page.textContent('#sources')).includes(row.citationData.quote))
     }
     if(name==='right'){
       await page.waitForSelector('#meshStatus',{state:'hidden'})
       assert.equal(requests.filter(f=>f.startsWith('mesh-hand')).length,1)
     }
     await page.tap('#guidePlay')
     await page.locator('#quiz').evaluate(el=>el.open=true)
     await page.locator('#quiz button').nth(guide.quiz.answer).click()
     assert.ok(await page.textContent('output'))
   }
   console.log(name,guide.rows.length,'shots')
   await page.goto('about:blank')
 }
 // Keep mobile playback lightweight. Only the full atlas imports the
 // adjacent seminar file, on opening a book lesson.
 const [seminar]=new Set((await read('atlas.html')).toString().match(/seminar-[a-f0-9]{16}\.js/g))
 assert.ok(seminar)
 assert.equal(requests.includes(seminar),false)
 await page.goto(base+'atlas.html')
 await page.waitForSelector('#loading',{state:'hidden'})
 await page.tap('#openStudyAtlas')
 const atlas=page.locator('#timeAtlas')
 await atlas.locator('#studyChoose').selectOption('42')
 await atlas.locator('#studyHeading').getByText(/桂枝汤 · 桂枝、白芍/).waitFor()
 await atlas.locator('#studyChoose').selectOption('66')
 await atlas.locator('#studyHeading').getByText(/图 365.*理中汤/).waitFor()
 await atlas.locator('[data-study="chooseChart"][data-value="7"]').tap()
 await atlas.locator('[data-study="spot"][data-value="3"]').tap()
 await atlas.locator('#studyHeading').getByText(/生姜、半夏/).waitFor()
 const lessonNumbers=await atlas.locator('#studyChoose option').evaluateAll(opts=>opts.map(o=>Number(o.value)))
 assert.deepEqual(lessonNumbers.slice(0,120),Array.from({length:120},(_,i)=>i+13))
 assert.deepEqual(lessonNumbers.slice(12),shelves.map(t=>t.version))
 for(const n of new Set([72,78,84,90,97,99,100,101,...shelves.filter(t=>t.version>96&&[0,1].includes(t.version%6)).map(t=>t.version),shelves.at(-1).version,96])){
  await atlas.locator('#studyChoose').selectOption(String(n))
  assert((await atlas.locator('#studyVersion').innerText()).startsWith('V5.'+n+' ·'))
  await atlas.locator('#studyQuiz button').first().tap()
  assert.match(await atlas.locator('#studyFeedback').innerText(),/答对|再想一步/)
 }
 await atlas.locator('[data-study="branchNo"][data-value="9"]').tap()
 await atlas.locator('[data-study="chart"][data-value="2"]').tap()
 assert.match(await atlas.locator('#studyGraphic').innerText(),/向下读/)
 assert.doesNotMatch(await atlas.locator('#studyGraphic').innerText(),/向外|协调支/)
 assert.deepEqual(requests.filter(x=>x.startsWith('seminar-')),[seminar])
 await atlas.locator('#leave').click()
 console.log('V3 atlas fallback · linked books',seminar)
 // Tampered cached body must be refetched. Audio and PWA caches stay isolated.
 await page.goto(base+flash)
 await page.waitForSelector('#guidePlay:enabled')
 await page.evaluate(async()=>{
   const name=(await caches.keys()).find(n=>n.startsWith('guanluo-mobile-mesh:'))
   const cache=await caches.open(name)
   const key=(await cache.keys()).find(req=>req.url.includes('mesh-body'))
   await cache.put(key,new Response('bad'))
 })
 requests.length=0
 await page.reload()
 await page.waitForSelector('#guidePlay:enabled')
 assert.equal(requests.filter(f=>f.startsWith('mesh-body')).length,1)
 await page.goto('about:blank')
 await page.goto(base+'#guide/2/1/invalid')
 await page.waitForSelector('text=Invalid guide')
 // Force a real fetch timeout on a fresh profile with no system voices.
 const slow=await browser.newContext({...devices['Pixel 7'],deviceScaleFactor:1})
 const tab=await slow.newPage()
 tab.on('pageerror',e=>errors.push(e.message))
 await tab.addInitScript(()=>{
   Object.defineProperty(window,'speechSynthesis',{value:undefined})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:undefined})
 })
 let stalled='',count=0
 await tab.route('**/*.mp3',async route=>{
   const url=route.request().url()
   if(!stalled)stalled=url
   if(url===stalled){
     count++
     // Hold this recording through both deadlines. Other clips may play.
     return
   }
   await route.continue()
 })
 await tab.goto(base+flash)
 await tab.tap('#listen')
 await tab.waitForFunction(()=>document.querySelector('#notice').textContent.includes('captions'),null,{timeout:9000})
 assert.equal(count,2)
 const before=await tab.innerText('#projectLine')
 await tab.waitForFunction(line=>document.querySelector('#projectLine').innerText!==line,before,{timeout:9000})
 await tab.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Playing'),null,{timeout:9000})
 await tab.tap('#guidePlay')
 assert.equal(await tab.innerText('#notice'),'')
 console.log('Audio stalled twice, captions advanced, next recording recovered')
 await slow.close()
 // Simulate an installed, on-device English voice and a failed recording.
 const fallback=await browser.newPage({...devices['Pixel 7']})
 fallback.on('pageerror',e=>errors.push(e.message))
 await fallback.addInitScript(()=>{
   const voice={lang:'en-US',localService:true}
   window.spoken=[]
   Object.defineProperty(window,'speechSynthesis',{value:{
     getVoices:()=>[voice],cancel(){},
     speak(u){if(u.voice===voice){spoken.push(u.text);u.onstart()}}
   }})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
 })
 await fallback.route('**/*.mp3',r=>r.fulfill({status:503}))
 await fallback.goto(base+flash)
 await fallback.tap('#listen')
 await fallback.waitForFunction(()=>spoken.length===1)
 assert.match(await fallback.innerText('#notice'),/device voice/)
 await fallback.tap('#guidePlay')
 await fallback.close()
 // A missing graphics context must not take away evidence or the quiz.
 const reader=await browser.newPage({...devices['Pixel 7'],viewport:{width:320,height:568}})
 reader.on('pageerror',e=>errors.push(e.message))
 await reader.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){
     return /webgl/.test(name)?null:get.call(this,name,...args)
   }
 })
 const sample=importGuide(flash)
 await reader.goto(base+flash)
 await reader.waitForSelector('#guideTranscript[open]')
 assert.equal(await reader.isVisible('figure'),false)
 assert.equal(await reader.locator('#guideTranscript button').count(),sample.rows.length)
 await reader.locator('#guideTranscript button').last().click()
 assert.ok((await reader.innerText('#projectTitle')).includes(sample.rows.at(-1).title))
 assert.ok((await reader.innerText('#sources')).includes(sample.rows.at(-1).citationData.quote))
 // Start elsewhere so an incorrect answer has to move the reader back to
 // the right passage, even without a 3D canvas.
 await reader.locator('#guideTranscript button').first().click()
 assert.ok((await reader.innerText('#projectTitle')).includes(sample.rows[0].title))
 await reader.click('#quiz summary')
 assert.deepEqual(await reader.locator('#quiz button strong:lang(en)').allTextContents(),['Solid gold line','Dashed teal line'])
 assert.deepEqual(await reader.locator('#quiz button span').allTextContents(),sample.quiz.choices)
 await reader.locator('#quiz button').nth(1-sample.quiz.answer).click()
 const target=sample.rows.findIndex(row=>row.uid===sample.quiz.target)
 assert.equal(target,3)
 const reviewed=sample.rows[target]
 assert.equal(await reader.innerText('output'),'Take another look · Shot 4 · '+reviewed.citationData.plain)
 assert.ok((await reader.innerText('#projectTitle')).includes(reviewed.title))
 assert.ok((await reader.innerText('#sources')).includes(reviewed.citationData.quote))
 await reader.locator('#quiz button').nth(sample.quiz.answer).click()
 assert.equal(await reader.innerText('output'),'Correct')
 assert.deepEqual(await reader.locator('#quiz button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-pressed'))),['false','true'])
 assert.equal(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 const beforeSize=await reader.locator('#projectLine').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))
 await reader.click('#largeType')
 assert.ok(await reader.locator('#projectLine').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>beforeSize)
 for(const viewport of [{width:320,height:568},{width:780,height:360}]){
   await reader.setViewportSize(viewport)
   assert.ok(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert.equal(await reader.getAttribute('#largeType','aria-pressed'),'true')
   assert.equal(await reader.innerText('output'),'Correct')
 }
 await reader.click('#largeType')
 assert.equal(await reader.getAttribute('#largeType','aria-pressed'),'false')
 await reader.close()
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
 server.close()
}

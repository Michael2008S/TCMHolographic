// Verify the QR captured from the paid test. No provider or author session.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {preview} from './preview.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {publicGuide,importGuide} from '../src/guideDelivery.js'
import {scanGuide} from './guideQr.mjs'

const live=process.argv.includes('--public')
if(live&&process.env.GUANLUO_MOCK_ONLY)throw Error('公开验收需要联网')
const link=(await readFile('.work/next/flash-guide.url','utf8')).trim()
const expected=importGuide(link)
assert.ok(link.startsWith(publicGuide+'#guide/')&&expected.script)
const hash=new URL(link).hash
const loopback=live?null:serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 if(loopback)await once(loopback,'listening')
 const url=live?link:'http://127.0.0.1:'+loopback.address().port+'/index.html'+hash
 const requests=[]
 await preview(async({p,tap,shot})=>{
   assert.equal(p.url(),url)
   const id=await p.locator('meta[name=guanluo-build]').getAttribute('content')
   assert.equal(id,JSON.parse(await readFile('release/guide/receipt.json','utf8')).build)
   await p.waitForSelector('#guideMaker[open] #guidePlay')
   assert.match(await p.innerText('#guideMaker section'),/收到导览 · en · 30 秒/)
   assert.equal(await p.locator('#guideMaker select').count(),0)
   for(const [i,r] of expected.rows.entries()){
     const card=p.locator('[data-guide-shot="'+i+'"]')
     const text=await card.textContent()
     assert.ok(text.includes(r.title)&&text.includes(r.cues.map(c=>c[1]).join(' ')))
     if(r.citationData)assert.ok(text.includes(r.citationData.quote))
   }
   assert.ok(await p.locator('#guideMaker').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
   await shot(live?'guide-public-received':'guide-local-received')
   await tap('#guideExport summary')
   assert.equal(await scanGuide(p),link)
   await tap('#guideExport summary')
   await tap('#guideQuiz summary')
   await p.locator('#guideQuiz>button').nth(expected.quiz.answer).click()
   assert.match(await p.innerText('#guideQuiz'),/回答正确/)
   await tap('#guideQuiz p button')
   const index=expected.rows.findIndex(r=>r.uid===expected.quiz.target)
   await p.waitForFunction(text=>document.querySelector('#projectLine').textContent===text,expected.rows[index].cues[0][1])
   assert.match(await p.innerText('#projectTitle'),/Left/)
   // The caption can change before the on-demand hand geometry has arrived.
   await p.waitForSelector('#meshStatus',{state:'hidden',timeout:60000})
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   await shot(live?'guide-public-play':'guide-local-play')
   for(let i=index;i<expected.rows.length;i++)await tap('#projectNext')
   await tap('#guidePlay')
   for(const row of expected.rows){
     for(const [,line] of row.cues){
       await p.waitForFunction(text=>document.querySelector('#projectLine').textContent===text,line,{timeout:30000})
       assert.equal(await p.getAttribute('#projectLine','lang'),'en')
     }
   }
   await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
   const timing=await p.innerText('#guideTiming')
   assert.match(timing,/连续播放.*字幕模式/)
   assert.ok(parseFloat(timing.match(/播放 ([\d.]+) 秒/)[1])>=29)
   assert.ok(await p.locator('#guideQuiz').evaluate(el=>el.open))
   console.log(timing)
   assert.ok(!requests.some(s=>s.includes('#guide/')||s.includes('/agent/')||s.includes('/chat')))
   console.log(JSON.stringify({id,public:live,shots:expected.rows.length,seconds:expected.task.seconds,replay:index+1,language:expected.task.lang}))
 },{phone:true,url,setup:p=>{p.on('request',r=>requests.push(r.url()))}})
}finally{loopback?.close()}

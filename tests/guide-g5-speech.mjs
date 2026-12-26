// Offline loopback Chrome tests for G5 speech lifecycle & timing honesty (A08).
// Zero billing, zero external requests. Runs against release/guide/local/.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {preview} from './preview.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {importGuide} from '../src/guideDelivery.js'

const hash='#guide/2/1/wrist/en/visitor/contrast/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,5,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,5,-,-,w1'
const spec=importGuide(hash)
assert.equal(spec.task.lang,'en')
assert.equal(spec.task.seconds,20)
assert.equal(spec.rows.length,4)

function assertNoExternalOrModelRequests(requests,label){
 assert.ok(requests.length>0,label+': expected loopback requests')
 const bad=requests.filter(s=>{
   const u=new URL(s)
   return u.hostname!=='127.0.0.1'||s.includes('/agent/')||s.includes('/chat')
 })
 assert.deepEqual(bad,[],label+': unexpected external/model requests: '+bad.join(', '))
}

async function readTrialDownload(p){
 const [download]=await Promise.all([
   p.waitForEvent('download'),
   p.locator('[data-guide-save-trial]').click()
 ])
 const path=await download.path()
 return JSON.parse(await readFile(path,'utf8'))
}

function speechMockScript(mode){
   // Exercise the system voice fallback without the independent pre-recorded layer.
   localStorage.setItem('guanluo.voice.staticClips.v1','0')
   const listeners=new Map()
   let timers=[]
   let current=null
   const clearTimers=()=>{
     for(const id of timers)clearTimeout(id)
     timers=[]
   }
   class MockUtterance{
     constructor(text){
       this.text=text
       this.lang=''
       this.voice=null
       this.rate=1
       this.onstart=null
       this.onend=null
       this.onerror=null
     }
   }
   window.SpeechSynthesisUtterance=MockUtterance
   const mockVoice={
     name:'Mock English Local',
     lang:'en-US',
     localService:true,
     default:true,
     voiceURI:'mock-en-local'
   }
   const synth={
     speaking:false,
     pending:false,
     paused:false,
     getVoices(){
       return mode==='missing'?[]:[mockVoice]
     },
     addEventListener(type,fn){
       if(!listeners.has(type))listeners.set(type,new Set())
       listeners.get(type).add(fn)
     },
     removeEventListener(type,fn){
       listeners.get(type)?.delete(fn)
     },
     cancel(){
       clearTimers()
       this.speaking=false
       this.pending=false
       current=null
     },
     speak(u){
       clearTimers()
       current=u
       this.pending=true
       if(mode==='spoken'){
         timers.push(setTimeout(()=>{
           if(current!==u)return
           this.pending=false
           this.speaking=true
           u.onstart?.()
         },50))
         timers.push(setTimeout(()=>{
           if(current!==u)return
           this.speaking=false
           current=null
           u.onend?.()
         },160))
       }else if(mode==='error'){
         timers.push(setTimeout(()=>{
           if(current!==u)return
           this.pending=false
           this.speaking=false
           current=null
           u.onerror?.({error:'synthesis-failed'})
         },60))
       }else if(mode==='hold'){
         timers.push(setTimeout(()=>{
           if(current!==u)return
           this.pending=false
           this.speaking=true
           u.onstart?.()
         },40))
       }
     }
   }
   Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true})
}

const loopback=serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 await once(loopback,'listening')
 const base='http://127.0.0.1:'+loopback.address().port+'/index.html'
 const summary={}

 // 1. Captions-only run
 {
   const requests=[],pageErrors=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guidePlay')
     await p.waitForSelector('#projection',{state:'visible'})
     assert.equal(await p.getAttribute('#projection','data-audio-state'),'captions_only')
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
     assert.equal(await p.getAttribute('#guideTiming','data-audio-status'),'captions_only')
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/^Continuous playback · Captions only · Active playback [\d.]+ s \(pauses excluded\)$/)
     const trial=await readTrialDownload(p)
     assert.equal(trial.audioStatus,'captions_only')
     assert.equal(trial.soundRequested,false)
     assert.equal(trial.continuous,true)
     assert.equal(trial.firstUtteranceMs,null)
     assert.equal(trial.audioMs,0)
     assert.equal(pageErrors.length,0,'captions_only pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'captions_only')
     summary.captionsOnly={timing,activeMs:trial.activeMs}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 2. Sound ON with missing local English voice -> no_voice_fallback
 {
   const requests=[],pageErrors=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guidePlay')
     await p.waitForSelector('#projectSound',{state:'visible'})
     await p.locator('#projectSound').click()
     assert.equal(await p.getAttribute('#projectSound','aria-pressed'),'true')
     assert.equal(await p.getAttribute('#projection','data-audio-state'),'no_voice_fallback')
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
     assert.equal(await p.getAttribute('#guideTiming','data-audio-status'),'no_voice_fallback')
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/No local voice · Captions fallback/)
     assert.doesNotMatch(timing,/Audio completed/)
     const trial=await readTrialDownload(p)
     assert.equal(trial.audioStatus,'no_voice_fallback')
     assert.equal(trial.soundRequested,true)
     assert.equal(trial.firstUtteranceMs,null)
     assert.equal(trial.audioMs,0)
     assert.ok(trial.counts.noVoice>0)
     assert.ok(trial.counts.captionFallback>0)
     assert.equal(pageErrors.length,0,'no_voice pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'no_voice')
     summary.noVoiceFallback={timing,noVoice:trial.counts.noVoice}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.addInitScript(speechMockScript,'missing')
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 3. Sound ON with mocked local English voice -> spoken
 {
   const requests=[],pageErrors=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guidePlay')
     await p.waitForSelector('#projectSound',{state:'visible'})
     await p.locator('#projectSound').click()
     await p.waitForFunction(()=>document.querySelector('#projection')?.dataset.audioState==='speaking')
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
     assert.equal(await p.getAttribute('#guideTiming','data-audio-status'),'spoken')
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/Audio completed/)
     assert.match(timing,/First utterance [\d.]+ s/)
     const trial=await readTrialDownload(p)
     assert.equal(trial.audioStatus,'spoken')
     assert.equal(trial.soundRequested,true)
     assert.equal(typeof trial.firstUtteranceMs,'number')
     assert.ok(trial.audioMs>0)
     assert.ok(trial.counts.started>=4)
     assert.ok(trial.counts.completed>=4)
     assert.equal(trial.counts.errors,0)
     assert.equal(trial.counts.noVoice,0)
     assert.equal(trial.counts.interrupted,0)
     assert.equal(pageErrors.length,0,'spoken pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'spoken')
     summary.spoken={timing,firstUtteranceMs:trial.firstUtteranceMs,audioMs:trial.audioMs}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.addInitScript(speechMockScript,'spoken')
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 4. Sound ON with mocked speech error -> error_fallback
 {
   const requests=[],pageErrors=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guidePlay')
     await p.waitForSelector('#projectSound',{state:'visible'})
     await p.locator('#projectSound').click()
     await p.waitForFunction(()=>document.querySelector('#projection')?.dataset.audioState==='error_fallback')
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
     assert.equal(await p.getAttribute('#guideTiming','data-audio-status'),'error_fallback')
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/Speech error · Captions fallback/)
     const trial=await readTrialDownload(p)
     assert.equal(trial.audioStatus,'error_fallback')
     assert.equal(trial.soundRequested,true)
     assert.equal(trial.firstUtteranceMs,null)
     assert.ok(trial.counts.errors>0)
     assert.ok(trial.counts.captionFallback>0)
     assert.equal(pageErrors.length,0,'error_fallback pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'error_fallback')
     summary.errorFallback={timing,errors:trial.counts.errors}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.addInitScript(speechMockScript,'error')
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 // 5. Pause + next-shot jump during mocked active speech -> interrupted, continuous: false, pausedMs > 0
 {
   const requests=[],pageErrors=[]
   await preview(async({p,tap})=>{
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     await tap('#guidePlay')
     await p.waitForSelector('#projectSound',{state:'visible'})
     await p.locator('#projectSound').click()
     await p.waitForFunction(()=>document.querySelector('#projection')?.dataset.audioState==='speaking')
     await tap('#projectPause')
     await p.waitForTimeout(450)
     // Jump through remaining shots while paused
     for(let i=0;i<spec.rows.length;i++)await tap('#projectNext')
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:15000})
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/Partway or skipped/)
     assert.match(timing,/Paused [\d.]+ s/)
     const trial=await readTrialDownload(p)
     assert.equal(trial.continuous,false)
     assert.ok(trial.pausedMs>=350,'expected pausedMs >= 350, got '+trial.pausedMs)
     assert.ok(trial.counts.interrupted>=1,'expected interrupted >= 1, got '+trial.counts.interrupted)
     assert.equal(pageErrors.length,0,'interrupted pageerror: '+pageErrors.join('; '))
     assertNoExternalOrModelRequests(requests,'interrupted')
     summary.interrupted={timing,pausedMs:trial.pausedMs,interrupted:trial.counts.interrupted}
   },{phone:true,url:base+hash,setup:async p=>{
     p.on('pageerror',e=>pageErrors.push(e.message))
     p.on('request',r=>requests.push(r.url()))
     await p.addInitScript(speechMockScript,'hold')
     await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }

 console.log('guide-g5-speech: all 5 conditions passed '+JSON.stringify(summary))
}finally{loopback.close()}

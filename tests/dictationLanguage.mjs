import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,wait})=>{
 const change=lang=>p.evaluate(lang=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,lang)
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
 },lang)
 const spoken=text=>p.evaluate(text=>{
   const result=[{transcript:text}]
   result.isFinal=true
   window.listener.onresult({results:[result]})
 },text)
 const listen=async locale=>{
   await tap('#pocketMic')
   await p.waitForFunction(locale=>window.listener?.lang===locale,locale,{timeout:5000})
   assert.equal(await p.evaluate(()=>window.listener.processLocally),true)
   assert.deepEqual(await p.evaluate(()=>window.checks.at(-1)),{langs:[locale],processLocally:true})
 }
 const network=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await tap('#openPocket')
 await listen('en-US')
 await spoken('Show the left upper lobe.')
 assert.equal(await p.inputValue('#pocketQuery'),'Show the left upper lobe.')
 assert.equal(await p.innerText('#pocketAnswer'),'')
 assert.match(await p.innerText('#pocketStatus'),/Check the transcript/)
 await tap('#pocketForm button')
 assert.match(await p.innerText('#pocketAnswer'),/Left upper lobe/)
 await change('zh-Hant')
 await listen('zh-TW')
 await change('zh-CN')
 // An event queued before cancellation cannot overwrite the next question.
 await spoken('看看右手')
 await wait(50)
 assert.equal(await p.inputValue('#pocketQuery'),'')
 assert.equal(await p.getAttribute('#talk','aria-pressed'),'false')
 await listen('zh-CN')
 await spoken('看看右正中神经')
 assert.equal(await p.inputValue('#pocketQuery'),'看看右正中神经')
 await change('en')
 await p.evaluate(()=>window.support='unavailable')
 await tap('#pocketMic')
 await p.waitForFunction(()=>document.querySelector('#pocketStatus').textContent.includes('Local English dictation unavailable'))
 assert.equal(await p.inputValue('#pocketQuery'),'看看右正中神经')
 assert.equal(await p.evaluate(()=>window.starts),3)
 assert.deepEqual(network,[])
},{init:()=>{
 localStorage.setItem('guanluo.language.v1','en')
 window.checks=[];window.starts=0;window.support='available'
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{throw Error('Microphone disabled in test')}
 window.SpeechRecognition=class{
   get processLocally(){return this.local}
   set processLocally(v){this.local=v}
   static async available(config){window.checks.push(config);return window.support}
   start(){if(!this.local)throw Error('requires local');window.listener=this;window.starts++}
   abort(){this.onend?.()}
   stop(){this.onend?.()}
 }
}})

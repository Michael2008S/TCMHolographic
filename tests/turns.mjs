import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
await preview(async({p,tap,ask,wait,shot})=>{
 await tap('#openPocket')
 await ask('给我演示肺经')
 await tap('#playPlan')
 await tap('#projectNext')
 await p.locator('#projectSeek').fill('562')
 await tap('#turnAsk')
 const submit=async text=>{await p.fill('#turnText',text);await tap('#turnForm button:last-child')}
 await submit('等一下，这里为什么分开？')
 assert.match(await p.innerText('#turnReply'),/腕后分出/)
 assert(await p.isVisible('#turnEvidence'))
 await wait(820);await shot('fork')
 await submit('叠加手骨')
 await wait(490);await shot('hands')
 await p.check('#turnKeep input')
 await submit('我失眠吃什么药')
 assert.match(await p.innerText('#turnReply'),/不能/)
 assert.equal(await p.inputValue('#projectSeek'),'562')
 await tap('#turnMic')
 await p.waitForFunction(()=>!!window.listener)
 await p.evaluate(()=>{
   const result=[{transcript:'继续'}];result.isFinal=true
   window.listener.onresult({results:[result]})
 })
 await wait(400)
 assert(!await p.isVisible('#turnPanel'))
 assert(+await p.inputValue('#projectSeek')>562)
 assert.equal(await p.getAttribute('#talk','aria-pressed'),'false')
 await tap('#projectPause')
 await tap('#turnAsk')
 await submit('这里是什么')
 assert.match(await p.innerText('#turnReply'),/点一个/)
 await tap('#projectStop')
 assert(!await p.isVisible('#projection'))
},{init:()=>{
 window.SpeechRecognition=class{
   get processLocally(){return this.local}
   set processLocally(v){this.local=v}
   static async available(){return 'available'}
   start(){if(!this.local)throw Error('not local');window.listener=this}
   abort(){this.onend?.()}
   stop(){this.onend?.()}
 }
}})
